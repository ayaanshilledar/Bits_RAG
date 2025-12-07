import { NextRequest, NextResponse } from 'next/server';
import { ollamaClient } from '@/lib/ollama-client';

export async function GET(request: NextRequest) {
  try {
    const models = await ollamaClient.listModels();
    return NextResponse.json({
      success: true,
      models,
    });
  } catch (error: any) {
    console.error('Error listing Ollama models:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to list models' },
      { status: 500 }
    );
  }
}

