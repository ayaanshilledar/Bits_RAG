import { NextRequest, NextResponse } from 'next/server';
import { ollamaClient } from '@/lib/ollama-client';
import { llmProvider } from '@/lib/llm-provider';

export async function GET(request: NextRequest) {
  try {
    const isHealthy = await ollamaClient.healthCheck();
    const models = isHealthy ? await ollamaClient.listModels() : [];
    const bestModel = await llmProvider.getBestModel();
    const cloudModels = llmProvider.getCloudModels();

    return NextResponse.json({
      success: isHealthy,
      healthy: isHealthy,
      models: models.map((m) => m.name),
      cloudModels: cloudModels.map((m) => m.name),
      bestModel,
      defaultModel: process.env.OLLAMA_DEFAULT_MODEL || 'deepseek-v3.1:671b-cloud',
      usingCloud: llmProvider.isCloudModel(bestModel),
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      healthy: false,
      error: error.message,
    });
  }
}

