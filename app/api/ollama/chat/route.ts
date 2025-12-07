import { NextRequest, NextResponse } from 'next/server';
import { ollamaClient } from '@/lib/ollama-client';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { messages, model, options } = body;

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: 'Messages array is required' },
        { status: 400 }
      );
    }

    const response = await ollamaClient.chat(messages, model, options);

    return NextResponse.json({
      success: true,
      response,
    });
  } catch (error: any) {
    console.error('Ollama chat error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to chat with Ollama' },
      { status: 500 }
    );
  }
}

