import { NextRequest, NextResponse } from 'next/server';
import { llmProvider } from '@/lib/llm-provider';

export async function GET(request: NextRequest) {
  try {
    const cloudModels = llmProvider.getCloudModels();
    const localModels = llmProvider.getLocalModels();
    const bestModel = await llmProvider.getBestModel();

    return NextResponse.json({
      success: true,
      bestModel,
      cloudModels: cloudModels.map(m => ({
        name: m.name,
        size: m.details?.parameter_size,
        family: m.details?.family,
        remote: !!m.remote_host,
      })),
      localModels: localModels.map(m => ({
        name: m.name,
        size: m.details?.parameter_size,
        family: m.details?.family,
      })),
      totalCloud: cloudModels.length,
      totalLocal: localModels.length,
    });
  } catch (error: any) {
    console.error('Error getting LLM models:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to get models' },
      { status: 500 }
    );
  }
}

