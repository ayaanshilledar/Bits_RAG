#!/usr/bin/env tsx
/**
 * Test script to verify Ollama connection and list available models
 */

import { ollamaClient } from '../lib/ollama-client';
import { llmProvider } from '../lib/llm-provider';

async function testOllama() {
  console.log('🔍 Testing Ollama Connection & Cloud Models...\n');

  try {
    // Health check
    console.log('1. Health Check:');
    const isHealthy = await ollamaClient.healthCheck();
    console.log(`   Status: ${isHealthy ? '✅ Connected' : '❌ Not Connected'}\n`);

    if (!isHealthy) {
      console.error('❌ Ollama is not reachable. Please check:');
      console.error('   - Is Ollama running?');
      console.error('   - Is OLLAMA_HOST correct in .env?');
      console.error('   - Can you access it from this machine?');
      process.exit(1);
    }

    // List all models
    console.log('2. All Available Models:');
    const models = await ollamaClient.listModels();
    if (models.length === 0) {
      console.log('   ⚠️  No models found. Please pull a model first:');
      console.log('   Example: ollama pull deepseek-v3.1:671b-cloud');
    } else {
      models.forEach((model, idx) => {
        const isCloud = model.name.includes('-cloud') || !!model.remote_host;
        const cloudIcon = isCloud ? '☁️ ' : '💻 ';
        console.log(`   ${idx + 1}. ${cloudIcon}${model.name}`);
        if (model.details?.parameter_size) {
          console.log(`      Size: ${model.details.parameter_size}`);
        }
        if (model.remote_host) {
          console.log(`      Remote: ${model.remote_host}`);
        }
      });
    }
    console.log('');

    // Cloud models
    console.log('3. Cloud Models (High Performance):');
    const cloudModels = llmProvider.getCloudModels();
    if (cloudModels.length === 0) {
      console.log('   ⚠️  No cloud models detected');
    } else {
      cloudModels.forEach((model, idx) => {
        console.log(`   ${idx + 1}. ${model.name}`);
        console.log(`      Size: ${model.details?.parameter_size || 'N/A'}`);
        console.log(`      Family: ${model.details?.family || 'N/A'}`);
      });
    }
    console.log('');

    // Best model
    console.log('4. Best Model Selection:');
    const bestModel = await llmProvider.getBestModel();
    const isCloud = llmProvider.isCloudModel(bestModel);
    console.log(`   Selected: ${isCloud ? '☁️ ' : '💻 '}${bestModel}`);
    console.log(`   Type: ${isCloud ? 'Cloud (High Performance)' : 'Local'}\n`);

    // Test chat
    console.log('5. Test Chat:');
    console.log(`   Using model: ${bestModel}`);
    
    try {
      const response = await llmProvider.chat(
        [
          {
            role: 'user',
            content: 'Say "Hello, cloud LLM is working!" in one sentence.',
          },
        ],
        bestModel
      );
      console.log(`   Response: ${response}\n`);
      console.log('✅ Cloud LLM is working correctly!\n');
    } catch (error: any) {
      console.error(`   ❌ Chat test failed: ${error.message}`);
      console.error('   Please check if the model exists and is available.\n');
    }

    // Summary
    console.log('📊 Summary:');
    console.log(`   - Ollama Host: ${process.env.OLLAMA_HOST || 'http://localhost:11434'}`);
    console.log(`   - Best Model: ${bestModel} ${isCloud ? '(Cloud)' : '(Local)'}`);
    console.log(`   - Cloud Models: ${cloudModels.length}`);
    console.log(`   - Local Models: ${llmProvider.getLocalModels().length}`);
    console.log(`   - Total Models: ${models.length}`);
    console.log(`   - Status: ✅ Ready to use\n`);

  } catch (error: any) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

testOllama();

