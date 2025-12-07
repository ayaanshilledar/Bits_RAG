// LLM Integration for BITS-GPT
// Supports Google Gemini (primary), Claude 3 Haiku, and GPT-4o (fallback)

import Anthropic from '@anthropic-ai/sdk';
import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';

const LLM_PROVIDER = process.env.LLM_PROVIDER || 'gemini'; // 'gemini' | 'claude' | 'openai'

// Initialize clients
const anthropic = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY || '',
});

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || '',
});

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export interface ChatMessage {
    role: 'user' | 'assistant' | 'system';
    content: string;
}

export interface LLMResponse {
    content: string;
    tokensUsed: number;
    model: string;
    finishReason: string;
}

/**
 * Generate chat completion using Claude
 */
async function generateWithClaude(
    messages: ChatMessage[],
    systemPrompt?: string,
    temperature: number = 0.7,
    maxTokens: number = 1024
): Promise<LLMResponse> {
    try {
        // Separate system messages from conversation
        const conversationMessages = messages.filter(m => m.role !== 'system');
        const system = systemPrompt || messages.find(m => m.role === 'system')?.content || '';

        const response = await anthropic.messages.create({
            model: 'claude-3-haiku-20240307',
            max_tokens: maxTokens,
            temperature,
            system,
            messages: conversationMessages.map(m => ({
                role: m.role as 'user' | 'assistant',
                content: m.content,
            })),
        });

        return {
            content: response.content[0].type === 'text' ? response.content[0].text : '',
            tokensUsed: response.usage.input_tokens + response.usage.output_tokens,
            model: response.model,
            finishReason: response.stop_reason || 'end_turn',
        };
    } catch (error) {
        console.error('Claude API error:', error);
        throw new Error('Failed to generate response with Claude');
    }
}

/**
 * Generate chat completion using Google Gemini
 */
async function generateWithGemini(
    messages: ChatMessage[],
    systemPrompt?: string,
    temperature: number = 0.7,
    maxTokens: number = 1024
): Promise<LLMResponse> {
    try {
        const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

        // Combine system prompt with messages
        const conversationMessages = messages.filter(m => m.role !== 'system');
        const systemMessage = systemPrompt || messages.find(m => m.role === 'system')?.content || '';

        // Format messages for Gemini
        const prompt = systemMessage + '\n\n' + conversationMessages.map(m =>
            `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`
        ).join('\n\n') + '\n\nAssistant:';

        const result = await model.generateContent(prompt);
        const response = result.response;
        const text = response.text();

        return {
            content: text,
            tokensUsed: text.length / 4, // Approximate
            model: 'gemini-pro',
            finishReason: 'stop',
        };
    } catch (error) {
        console.error('Gemini API error:', error);
        throw new Error('Failed to generate response with Gemini');
    }
}

/**
 * Generate chat completion using OpenAI
 */
async function generateWithOpenAI(
    messages: ChatMessage[],
    temperature: number = 0.7,
    maxTokens: number = 1024
): Promise<LLMResponse> {
    try {
        const response = await openai.chat.completions.create({
            model: 'gpt-4o',
            messages: messages.map(m => ({
                role: m.role,
                content: m.content,
            })),
            temperature,
            max_tokens: maxTokens,
        });

        const choice = response.choices[0];

        return {
            content: choice.message.content || '',
            tokensUsed: response.usage?.total_tokens || 0,
            model: response.model,
            finishReason: choice.finish_reason || 'stop',
        };
    } catch (error) {
        console.error('OpenAI API error:', error);
        throw new Error('Failed to generate response with OpenAI');
    }
}

/**
 * Main function to generate LLM response
 */
export async function generateLLMResponse(
    messages: ChatMessage[],
    options?: {
        systemPrompt?: string;
        temperature?: number;
        maxTokens?: number;
        preferredProvider?: 'gemini' | 'claude' | 'openai';
    }
): Promise<LLMResponse> {
    const {
        systemPrompt,
        temperature = 0.7,
        maxTokens = 1024,
        preferredProvider = LLM_PROVIDER as 'gemini' | 'claude' | 'openai',
    } = options || {};

    try {
        if (preferredProvider === 'gemini') {
            return await generateWithGemini(messages, systemPrompt, temperature, maxTokens);
        } else if (preferredProvider === 'claude') {
            return await generateWithClaude(messages, systemPrompt, temperature, maxTokens);
        } else {
            return await generateWithOpenAI(messages, temperature, maxTokens);
        }
    } catch (error) {
        // Fallback to alternative provider
        console.warn(`Primary LLM provider failed, trying fallback...`);

        try {
            if (preferredProvider === 'gemini') {
                return await generateWithClaude(messages, systemPrompt, temperature, maxTokens);
            } else if (preferredProvider === 'claude') {
                return await generateWithGemini(messages, systemPrompt, temperature, maxTokens);
            } else {
                return await generateWithGemini(messages, systemPrompt, temperature, maxTokens);
            }
        } catch (fallbackError) {
            console.error('All LLM providers failed');
            throw new Error('Failed to generate response with any LLM provider');
        }
    }
}

/**
 * Generate RAG-enhanced response
 */
export async function generateRAGResponse(params: {
    query: string;
    context: string;
    conversationHistory?: ChatMessage[];
    userRole: string;
}): Promise<LLMResponse> {
    const { query, context, conversationHistory = [], userRole } = params;

    const systemPrompt = `You are BITS-GPT, an AI assistant for BITS Pilani University.

Your role is to help ${userRole}s with information about the university.

CRITICAL RULES:
1. Only answer based on the provided context
2. If information is not in the context, say "I don't have information about that"
3. Never make up facts or hallucinate information
4. Always cite sources when providing information
5. Be concise and helpful
6. Use proper formatting for better readability

Context Information:
${context}

Remember: You are serving a ${userRole}. Tailor your response appropriately.`;

    const messages: ChatMessage[] = [
        { role: 'system', content: systemPrompt },
        ...conversationHistory,
        { role: 'user', content: query },
    ];

    return generateLLMResponse(messages, { systemPrompt });
}

/**
 * Generate response for personal (ERP) data
 */
export async function generatePersonalDataResponse(params: {
    query: string;
    erpData: any;
    conversationHistory?: ChatMessage[];
}): Promise<LLMResponse> {
    const { query, erpData, conversationHistory = [] } = params;

    const systemPrompt = `You are BITS-GPT, an AI assistant for BITS Pilani University.

You are helping a student with their personal academic and financial information.

CRITICAL RULES:
1. Present the data clearly and accurately
2. Use tables for structured data (fees, grades, schedules)
3. Be empathetic and helpful
4. Protect privacy - never share data with others
5. If data seems incomplete, mention it

Student Data:
${JSON.stringify(erpData, null, 2)}`;

    const messages: ChatMessage[] = [
        { role: 'system', content: systemPrompt },
        ...conversationHistory,
        { role: 'user', content: query },
    ];

    return generateLLMResponse(messages, { systemPrompt });
}

/**
 * Classify user intent (GENERAL vs PERSONAL)
 */
export async function classifyIntent(query: string): Promise<{
    intent: 'GENERAL' | 'PERSONAL' | 'MIXED';
    confidence: number;
    reasoning: string;
}> {
    const systemPrompt = `You are an intent classifier for BITS-GPT university assistant.

Classify the user's query into one of these categories:
- GENERAL: Questions about university policies, rules, facilities, general information
- PERSONAL: Questions about the user's own data (grades, fees, attendance, schedule)
- MIXED: Questions that require both general and personal information

Respond with JSON only:
{
  "intent": "GENERAL" | "PERSONAL" | "MIXED",
  "confidence": 0.0 to 1.0,
  "reasoning": "brief explanation"
}`;

    const messages: ChatMessage[] = [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Classify this query: "${query}"` },
    ];

    try {
        const response = await generateLLMResponse(messages, {
            systemPrompt,
            temperature: 0.3, // Lower temperature for classification
            maxTokens: 150,
        });

        const parsed = JSON.parse(response.content);
        return parsed;
    } catch (error) {
        console.error('Intent classification error:', error);
        // Default to GENERAL if classification fails
        return {
            intent: 'GENERAL',
            confidence: 0.5,
            reasoning: 'Classification failed, defaulting to GENERAL',
        };
    }
}

/**
 * Format sources for citation
 */
export function formatSources(sources: Array<{
    title: string;
    category?: string;
    page?: number;
}>): string {
    if (sources.length === 0) return '';

    return '\n\n**Sources:**\n' + sources.map((source, idx) => {
        let citation = `[${idx + 1}] ${source.title}`;
        if (source.page) citation += `, Page ${source.page}`;
        if (source.category) citation += ` (${source.category})`;
        return citation;
    }).join('\n');
}
