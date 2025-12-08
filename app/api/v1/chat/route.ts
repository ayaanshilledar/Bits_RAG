import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { searchDocuments } from '@/lib/chromadb';
import { classifyIntent, generateRAGResponse, generatePersonalDataResponse, formatSources } from '@/lib/llm';
import { fetchERPData } from '@/lib/erp-connector';
import { verifyToken } from '@/lib/auth';
import { hasPermission, Permission, getRateLimit } from '@/lib/permissions';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface ChatRequest {
    message: string;
    session_id?: string;
}

export async function POST(req: NextRequest) {
    const startTime = Date.now();

    try {
        // 1. Authenticate user
        const authHeader = req.headers.get('authorization');
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return NextResponse.json(
                { error: 'Unauthorized - Missing or invalid token' },
                { status: 401 }
            );
        }

        const token = authHeader.substring(7);
        const decoded = await verifyToken(token);

        if (!decoded) {
            return NextResponse.json(
                { error: 'Unauthorized - Invalid token' },
                { status: 401 }
            );
        }

        // 2. Get user from database
        const user = await prisma.user.findUnique({
            where: { id: decoded.userId },
        });

        if (!user) {
            return NextResponse.json(
                { error: 'User not found' },
                { status: 404 }
            );
        }

        // 3. Check permissions
        if (!hasPermission(user.role, Permission.CHAT_GENERAL)) {
            return NextResponse.json(
                { error: 'Access denied - You do not have permission to use the chat' },
                { status: 403 }
            );
        }

        // 4. Check rate limiting (role-based)
        const limits = getRateLimit(user.role);
        const rateLimit = await prisma.rateLimit.findUnique({
            where: { userId: user.id },
        });

        const now = new Date();

        if (rateLimit) {
            // Check if hourly limit exceeded (role-based limits)
            if (rateLimit.hourlyReset > now && rateLimit.hourlyCount >= limits.hourly) {
                return NextResponse.json(
                    {
                        error: `Rate limit exceeded. ${user.role === 'ADMIN' ? 'Admins' : 'Students'} can ask up to ${limits.hourly} questions per hour.`
                    },
                    { status: 429 }
                );
            }

            // Reset counters if needed
            const updates: any = {};

            if (rateLimit.hourlyReset <= now) {
                updates.hourlyCount = 1;
                updates.hourlyReset = new Date(now.getTime() + 60 * 60 * 1000);
            } else {
                updates.hourlyCount = rateLimit.hourlyCount + 1;
            }

            if (rateLimit.dailyReset <= now) {
                updates.dailyCount = 1;
                updates.dailyReset = new Date(now.getTime() + 24 * 60 * 60 * 1000);
            } else {
                updates.dailyCount = rateLimit.dailyCount + 1;
            }

            await prisma.rateLimit.update({
                where: { userId: user.id },
                data: updates,
            });
        } else {
            // Create rate limit entry
            await prisma.rateLimit.create({
                data: {
                    userId: user.id,
                    hourlyCount: 1,
                    dailyCount: 1,
                    hourlyReset: new Date(now.getTime() + 60 * 60 * 1000),
                    dailyReset: new Date(now.getTime() + 24 * 60 * 60 * 1000),
                },
            });
        }

        // 4. Parse request body
        const body: ChatRequest = await req.json();
        const { message, session_id } = body;

        if (!message || message.trim().length === 0) {
            return NextResponse.json(
                { error: 'Message is required' },
                { status: 400 }
            );
        }

        // 5. Get or create chat session
        let session;
        if (session_id) {
            session = await prisma.chatSession.findUnique({
                where: { id: session_id },
                include: { messages: { orderBy: { createdAt: 'asc' }, take: 10 } },
            });
        }

        if (!session) {
            session = await prisma.chatSession.create({
                data: {
                    userId: user.id,
                    title: message.substring(0, 50),
                },
                include: { messages: true },
            });
        }

        // 6. Save user message
        await prisma.chatMessage.create({
            data: {
                sessionId: session.id,
                role: 'USER',
                content: message,
            },
        });

        // 7. Classify intent
        const classification = await classifyIntent(message);
        const intent = classification.intent;

        let reply = '';
        let sources: any[] = [];
        let tokensUsed = 0;

        // 8. Route query based on intent
        if (intent === 'GENERAL' || intent === 'MIXED') {
            console.log('[CHAT] Processing GENERAL/MIXED intent, starting RAG search...');
            try {
                // Perform vector search
                const searchResults = await searchDocuments({
                    query: message,
                    topK: 3,
                    filter: user.role === 'GUEST' ? { isPublic: true } : undefined,
                });

                console.log(`[CHAT] Search found ${searchResults.results.length} results`);

                if (searchResults.results.length > 0) {
                    const context = searchResults.results
                        .map((result, idx) => `[${idx + 1}] ${result.content}\nSource: ${result.metadata.title}`)
                        .join('\n\n');

                    sources = searchResults.results.map(r => ({
                        type: 'document',
                        title: r.metadata.title,
                        category: r.metadata.category,
                    }));

                    // Try to generate LLM response, but fallback to raw context if LLM fails
                    try {
                        const llmResponse = await generateRAGResponse({
                            query: message,
                            context,
                            conversationHistory: session.messages.map(m => ({
                                role: m.role.toLowerCase() as 'user' | 'assistant',
                                content: m.content,
                            })),
                            userRole: user.role,
                        });

                        reply = llmResponse.content;
                        tokensUsed += llmResponse.tokensUsed;
                    } catch (llmError) {
                        console.error('[CHAT] LLM generation failed, returning raw context:', llmError);
                        // Fallback: Return the search results directly
                        reply = `Based on our documentation:\n\n${context}`;
                    }

                    if (sources.length > 0) {
                        reply += formatSources(sources);
                    }
                } else {
                    // Fallback LLM response if no documents found but still try to answer generally
                    reply = "I couldn't find specific documents about that in my database, but here is what I know: ";
                    const llmResponse = await generateRAGResponse({
                        query: message,
                        context: "No specific documents found. Answer based on general knowledge if possible, but clarify.",
                        conversationHistory: session.messages.map(m => ({
                            role: m.role.toLowerCase() as 'user' | 'assistant',
                            content: m.content,
                        })),
                        userRole: user.role,
                    });
                    reply += llmResponse.content;
                    tokensUsed += llmResponse.tokensUsed;
                }
            } catch (error) {
                console.error('RAG Search Error:', error);
                console.error('Error name:', (error as any)?.name);
                console.error('Error message:', (error as any)?.message);
                console.error('Error stack:', (error as any)?.stack);
                reply = "I encountered an issue searching the knowledge base. For general university information, please check the official website.";
            }
        }

        if (intent === 'PERSONAL' || intent === 'MIXED') {
            // Check if user has access to personal data
            if (user.role === 'GUEST') {
                reply = "I'm sorry, but you need to be logged in as a student, faculty, or admin to access personal information.";
            } else {
                try {
                    // Determine what type of data is needed
                    let dataType: 'finance' | 'academics' | 'schedule' | 'all' = 'all';

                    const lowerMessage = message.toLowerCase();
                    if (lowerMessage.includes('fee') || lowerMessage.includes('due') || lowerMessage.includes('payment')) {
                        dataType = 'finance';
                    } else if (lowerMessage.includes('grade') || lowerMessage.includes('cgpa') || lowerMessage.includes('course')) {
                        dataType = 'academics';
                    } else if (lowerMessage.includes('schedule') || lowerMessage.includes('timetable') || lowerMessage.includes('exam')) {
                        dataType = 'schedule';
                    }

                    // Fetch from ERP
                    const erpResult = await fetchERPData({
                        studentId: user.universityId,
                        dataType,
                    });

                    // Log ERP request
                    await prisma.eRPRequestLog.create({
                        data: {
                            userId: user.id,
                            endpoint: `/erp/${dataType}`,
                            queryType: dataType,
                            requestParams: { studentId: user.universityId },
                            responseData: erpResult.success ? erpResult.data : null,
                            statusCode: erpResult.success ? 200 : 500,
                            latencyMs: erpResult.latencyMs,
                            success: erpResult.success,
                            errorMessage: erpResult.error,
                        },
                    });

                    if (erpResult.success) {
                        // Generate response with ERP data
                        const llmResponse = await generatePersonalDataResponse({
                            query: message,
                            erpData: erpResult.data,
                            conversationHistory: session.messages.slice(-6).map(m => ({
                                role: m.role.toLowerCase() as 'user' | 'assistant',
                                content: m.content,
                            })),
                        });

                        if (intent === 'MIXED') {
                            reply += '\n\n---\n\n' + llmResponse.content;
                        } else {
                            reply = llmResponse.content;
                        }

                        tokensUsed += llmResponse.tokensUsed;

                        sources.push({
                            type: 'erp',
                            title: 'University ERP System',
                            category: dataType,
                        });
                    } else {
                        // ERP error handling as per PRD
                        reply = intent === 'MIXED'
                            ? reply + '\n\nI cannot access personal records right now, but I can answer general questions.'
                            : 'I cannot access personal records right now. Please try again later or contact IT support if the issue persists.';
                    }
                } catch (error) {
                    console.error('ERP fetch error:', error);
                    // Graceful degradation
                    reply = intent === 'MIXED'
                        ? reply + '\n\nI encountered an issue accessing your personal information.'
                        : 'I encountered an issue accessing your personal information. Please try again later.';
                }
            }
        }

        // 9. Save assistant message
        const assistantMessage = await prisma.chatMessage.create({
            data: {
                sessionId: session.id,
                role: 'ASSISTANT',
                content: reply,
                intent: intent as any,
                sources: sources,
                tokensUsed,
            },
        });

        // 10. Record analytics
        const responseTime = Date.now() - startTime;
        await prisma.usageAnalytics.create({
            data: {
                userId: user.id,
                userRole: user.role,
                queryIntent: intent as any,
                queryCategory: intent,
                success: true,
                responseTimeMs: responseTime,
                tokensUsed,
            },
        });

        // 11. Return response
        return NextResponse.json({
            reply,
            sources,
            session_id: session.id,
            intent,
            tokensUsed,
            responseTimeMs: responseTime,
        });

    } catch (error) {
        console.error('Chat API error:', error);

        // Record failed analytics
        await prisma.usageAnalytics.create({
            data: {
                success: false,
                responseTimeMs: Date.now() - startTime,
            },
        }).catch(console.error);

        return NextResponse.json(
            { error: 'An error occurred while processing your request' },
            { status: 500 }
        );
    }
}
