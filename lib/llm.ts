// LLM Integration for BITS-GPT
// Supports Ollama (Local LLM) exclusively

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
 * Generate chat completion using Ollama
 */
async function generateWithOllama(
    messages: ChatMessage[],
    systemPrompt?: string,
    temperature: number = 0.7,
    maxTokens: number = 512
): Promise<LLMResponse> {
    const ollamaUrl = process.env.OLLAMA_HOST || 'http://localhost:11434';
    const model = process.env.OLLAMA_MODEL || process.env.OLLAMA_DEFAULT_MODEL || 'tinyllama';

    try {
        // Combine system prompt with messages if needed, or send as system role if supported
        // Ollama supports system messages
        const allMessages = [];
        if (systemPrompt) {
            allMessages.push({ role: 'system', content: systemPrompt });
        } else {
            const sysMsg = messages.find(m => m.role === 'system');
            if (sysMsg) allMessages.push(sysMsg);
        }

        // Add conversation messages
        messages.filter(m => m.role !== 'system').forEach(m => {
            allMessages.push({ role: m.role, content: m.content });
        });

        const response = await fetch(`${ollamaUrl}/api/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: model,
                messages: allMessages,
                stream: false,
                options: {
                    temperature: temperature,
                    num_predict: maxTokens
                }
            })
        });

        if (!response.ok) {
            throw new Error(`Ollama API error: ${response.statusText}`);
        }

        const data = await response.json();

        return {
            content: data.message.content,
            tokensUsed: data.prompt_eval_count + data.eval_count,
            model: data.model,
            finishReason: data.done_reason || 'stop',
        };
    } catch (error: any) {
        console.error('Ollama API error:', error);
        throw new Error(`Failed to generate response with Ollama: ${error.message}`);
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
    }
): Promise<LLMResponse> {
    const {
        systemPrompt,
        temperature = 0.7,
        maxTokens = 512,
    } = options || {};

    return await generateWithOllama(messages, systemPrompt, temperature, maxTokens);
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

        // Small model fix: sometimes they output non-json text or markdown. sanitize.
        let content = response.content;

        // Remove markdown code blocks if present
        content = content.replace(/```json/g, '').replace(/```/g, '');

        // Find the first '{' and last '}' to isolate JSON
        const firstOpen = content.indexOf('{');
        const lastClose = content.lastIndexOf('}');

        if (firstOpen !== -1 && lastClose !== -1 && lastClose > firstOpen) {
            content = content.substring(firstOpen, lastClose + 1);
        } else {
            // If no JSON object found, maybe it returned just the classification word?
            if (content.includes('GENERAL')) return { intent: 'GENERAL', confidence: 0.8, reasoning: 'Fallback extraction' };
            if (content.includes('PERSONAL')) return { intent: 'PERSONAL', confidence: 0.8, reasoning: 'Fallback extraction' };
        }

        try {
            const parsed = JSON.parse(content);

            // Validate schema
            if (!parsed.intent || !['GENERAL', 'PERSONAL', 'MIXED'].includes(parsed.intent)) {
                console.warn('Invalid intent from LLM:', parsed);
                throw new Error('Invalid intent schema');
            }

            return parsed;
        } catch (e) {
            console.warn('JSON Parse/Schema error:', e);
            console.warn('Raw content:', content);
            throw e; // Caught by outer block
        }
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
