import axios from 'axios';

/**
 * Ollama Client - Direct integration with Ollama API
 * Connects to local Ollama instance for LLM operations
 */
export interface OllamaModel {
  name: string;
  model: string;
  size: number;
  digest: string;
  modified_at: string;
  remote_model?: string;
  remote_host?: string;
  details?: {
    parent_model?: string;
    format?: string;
    family?: string;
    families?: string[];
    parameter_size?: string;
    quantization_level?: string;
  };
}

export interface OllamaChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface OllamaChatRequest {
  model: string;
  messages: OllamaChatMessage[];
  stream?: boolean;
  options?: {
    temperature?: number;
    top_p?: number;
    top_k?: number;
    num_predict?: number;
    repeat_penalty?: number;
  };
}

export interface OllamaChatResponse {
  model: string;
  created_at: string;
  message: {
    role: string;
    content: string;
  };
  done: boolean;
  total_duration?: number;
  load_duration?: number;
  prompt_eval_count?: number;
  prompt_eval_duration?: number;
  eval_count?: number;
  eval_duration?: number;
}

export interface OllamaGenerateRequest {
  model: string;
  prompt: string;
  stream?: boolean;
  options?: {
    temperature?: number;
    top_p?: number;
    top_k?: number;
    num_predict?: number;
  };
}

export interface OllamaGenerateResponse {
  model: string;
  created_at: string;
  response: string;
  done: boolean;
  total_duration?: number;
  load_duration?: number;
  prompt_eval_count?: number;
  prompt_eval_duration?: number;
  eval_count?: number;
  eval_duration?: number;
}

class OllamaClient {
  private baseURL: string;
  private defaultModel: string;
  private timeout: number;

  constructor() {
    this.baseURL = process.env.OLLAMA_HOST || 'http://localhost:11434';
    this.defaultModel = process.env.OLLAMA_DEFAULT_MODEL || 'llama3.2';
    this.timeout = parseInt(process.env.OLLAMA_TIMEOUT || '300000'); // 5 minutes default
  }

  /**
   * List available models
   */
  async listModels(): Promise<OllamaModel[]> {
    try {
      const response = await axios.get(`${this.baseURL}/api/tags`, {
        timeout: 10000,
      });
      return response.data.models || [];
    } catch (error: any) {
      console.error('Ollama list models error:', error.message);
      throw new Error(`Failed to list Ollama models: ${error.message}`);
    }
  }

  /**
   * Get model information
   */
  async getModelInfo(model: string): Promise<any> {
    try {
      const response = await axios.post(
        `${this.baseURL}/api/show`,
        { name: model },
        { timeout: 10000 }
      );
      return response.data;
    } catch (error: any) {
      console.error(`Ollama model info error for ${model}:`, error.message);
      throw new Error(`Failed to get model info: ${error.message}`);
    }
  }

  /**
   * Chat with model (conversational) - Now uses streaming by default
   */
  async chat(
    messages: OllamaChatMessage[],
    model?: string,
    options?: OllamaChatRequest['options'],
    stream: boolean = true
  ): Promise<string> {
    // If streaming is requested, collect all chunks
    if (stream) {
      let fullResponse = '';
      for await (const chunk of this.chatStream(messages, model, options)) {
        fullResponse += chunk;
      }
      return fullResponse;
    }

    // Non-streaming fallback
    try {
      const modelName = model || this.defaultModel;
      
      const response = await axios.post<OllamaChatResponse>(
        `${this.baseURL}/api/chat`,
        {
          model: modelName,
          messages,
          stream: false,
          options: {
            temperature: 0.7,
            top_p: 0.9,
            ...options,
          },
        },
        {
          timeout: this.timeout,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      return response.data.message?.content || '';
    } catch (error: any) {
      console.error('Ollama chat error:', error.message);
      if (error.response?.data?.error) {
        throw new Error(`Ollama error: ${error.response.data.error}`);
      }
      throw new Error(`Failed to chat with Ollama: ${error.message}`);
    }
  }

  /**
   * Generate text (non-conversational) - Now uses streaming by default
   */
  async generate(
    prompt: string,
    model?: string,
    options?: OllamaGenerateRequest['options'],
    stream: boolean = true
  ): Promise<string> {
    // If streaming is requested, use stream mode
    if (stream) {
      // Convert generate to chat format for streaming
      const messages: OllamaChatMessage[] = [
        { role: 'user', content: prompt }
      ];
      let fullResponse = '';
      for await (const chunk of this.chatStream(messages, model, options)) {
        fullResponse += chunk;
      }
      return fullResponse;
    }

    // Non-streaming fallback
    try {
      const modelName = model || this.defaultModel;
      
      const response = await axios.post<OllamaGenerateResponse>(
        `${this.baseURL}/api/generate`,
        {
          model: modelName,
          prompt,
          stream: false,
          options: {
            temperature: 0.7,
            top_p: 0.9,
            ...options,
          },
        },
        {
          timeout: this.timeout,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      return response.data.response || '';
    } catch (error: any) {
      console.error('Ollama generate error:', error.message);
      if (error.response?.data?.error) {
        throw new Error(`Ollama error: ${error.response.data.error}`);
      }
      throw new Error(`Failed to generate with Ollama: ${error.message}`);
    }
  }

  /**
   * Stream chat (for real-time responses)
   */
  async *chatStream(
    messages: OllamaChatMessage[],
    model?: string,
    options?: OllamaChatRequest['options']
  ): AsyncGenerator<string, void, unknown> {
    try {
      const modelName = model || this.defaultModel;
      
      const response = await axios.post(
        `${this.baseURL}/api/chat`,
        {
          model: modelName,
          messages,
          stream: true,
          options: {
            temperature: 0.7,
            top_p: 0.9,
            ...options,
          },
        },
        {
          timeout: this.timeout,
          headers: {
            'Content-Type': 'application/json',
          },
          responseType: 'stream',
        }
      );

      for await (const chunk of response.data) {
        const lines = chunk.toString().split('\n').filter((line: string) => line.trim());
        for (const line of lines) {
          try {
            const data = JSON.parse(line);
            if (data.message?.content) {
              yield data.message.content;
            }
            if (data.done) {
              return;
            }
          } catch (e) {
            // Skip invalid JSON lines
          }
        }
      }
    } catch (error: any) {
      console.error('Ollama stream error:', error.message);
      throw new Error(`Failed to stream from Ollama: ${error.message}`);
    }
  }

  /**
   * Check if Ollama is available
   */
  async healthCheck(): Promise<boolean> {
    try {
      const response = await axios.get(`${this.baseURL}/api/tags`, {
        timeout: 5000,
      });
      return response.status === 200;
    } catch (error) {
      return false;
    }
  }
}

export const ollamaClient = new OllamaClient();

