/**
 * LLM Provider - Unified interface for cloud and local models
 * Automatically detects and uses high-performance cloud models when available
 */

import { ollamaClient } from './ollama-client';
import { OllamaModel } from './ollama-client';

export interface LLMMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface LLMOptions {
  temperature?: number;
  top_p?: number;
  top_k?: number;
  num_predict?: number;
  repeat_penalty?: number;
}

export class LLMProvider {
  private cloudModels: OllamaModel[] = [];
  private localModels: OllamaModel[] = [];
  private defaultModel: string;
  private preferredCloudModel: string | null = null;

  constructor() {
    this.defaultModel = process.env.OLLAMA_DEFAULT_MODEL || 'deepseek-v3.1:671b-cloud';
    this.initializeModels();
  }

  /**
   * Initialize and categorize available models
   */
  private async initializeModels() {
    try {
      const models = await ollamaClient.listModels();
      
      // Categorize models
      this.cloudModels = models.filter(m => 
        m.name.includes('-cloud') || 
        m.remote_host || 
        (m.details?.parameter_size && this.isLargeModel(m.details.parameter_size))
      );
      
      this.localModels = models.filter(m => 
        !m.name.includes('-cloud') && 
        !m.remote_host
      );

      // Auto-select best cloud model
      if (this.cloudModels.length > 0) {
        // Prefer largest cloud model
        const sorted = this.cloudModels.sort((a, b) => {
          const sizeA = this.parseModelSize(a.details?.parameter_size || '0');
          const sizeB = this.parseModelSize(b.details?.parameter_size || '0');
          return sizeB - sizeA;
        });
        this.preferredCloudModel = sorted[0].name;
        console.log(`✅ Using cloud model: ${this.preferredCloudModel}`);
      } else if (this.localModels.length > 0) {
        this.preferredCloudModel = this.localModels[0].name;
        console.log(`⚠️  No cloud models found, using local: ${this.preferredCloudModel}`);
      }
    } catch (error) {
      console.error('Failed to initialize models:', error);
    }
  }

  /**
   * Check if model size indicates high-performance model
   */
  private isLargeModel(size: string): boolean {
    const numSize = this.parseModelSize(size);
    return numSize >= 50; // 50B+ parameters
  }

  /**
   * Parse model size string to number (e.g., "671.0B" -> 671)
   */
  private parseModelSize(size: string): number {
    const match = size.match(/([\d.]+)([BMK]?)/i);
    if (!match) return 0;
    
    const num = parseFloat(match[1]);
    const unit = match[2].toUpperCase();
    
    if (unit === 'B') return num;
    if (unit === 'M') return num / 1000;
    if (unit === 'K') return num / 1000000;
    return num;
  }

  /**
   * Get the best available model (prefers cloud)
   */
  async getBestModel(): Promise<string> {
    if (this.preferredCloudModel) {
      return this.preferredCloudModel;
    }
    
    // Refresh models if not initialized
    if (this.cloudModels.length === 0 && this.localModels.length === 0) {
      await this.initializeModels();
    }
    
    return this.preferredCloudModel || this.defaultModel;
  }

  /**
   * Get all cloud models
   */
  getCloudModels(): OllamaModel[] {
    return this.cloudModels;
  }

  /**
   * Get all local models
   */
  getLocalModels(): OllamaModel[] {
    return this.localModels;
  }

  /**
   * Check if a model is cloud-based
   */
  isCloudModel(modelName: string): boolean {
    return this.cloudModels.some(m => m.name === modelName) ||
           modelName.includes('-cloud') ||
           modelName.includes('cloud');
  }

  /**
   * Chat with the best available model (streaming enabled by default)
   */
  async chat(
    messages: LLMMessage[],
    model?: string,
    options?: LLMOptions,
    stream: boolean = true
  ): Promise<string> {
    const modelToUse = model || await this.getBestModel();
    return await ollamaClient.chat(messages, modelToUse, options, stream);
  }

  /**
   * Generate text with the best available model (streaming enabled by default)
   */
  async generate(
    prompt: string,
    model?: string,
    options?: LLMOptions,
    stream: boolean = true
  ): Promise<string> {
    const modelToUse = model || await this.getBestModel();
    return await ollamaClient.generate(prompt, modelToUse, options, stream);
  }

  /**
   * Stream chat responses
   */
  async *chatStream(
    messages: LLMMessage[],
    model?: string,
    options?: LLMOptions
  ): AsyncGenerator<string, void, unknown> {
    const modelToUse = model || await this.getBestModel();
    yield* ollamaClient.chatStream(messages, modelToUse, options);
  }

  /**
   * Get model recommendations based on task
   */
  getRecommendedModel(task: 'query' | 'report' | 'analysis' | 'chat'): string {
    // For high-performance tasks, prefer largest cloud model
    if (task === 'report' || task === 'analysis') {
      if (this.preferredCloudModel) return this.preferredCloudModel;
    }
    
    // For queries and chat, can use any cloud model
    if (this.cloudModels.length > 0) {
      return this.preferredCloudModel || this.cloudModels[0].name;
    }
    
    return this.defaultModel;
  }
}

export const llmProvider = new LLMProvider();

