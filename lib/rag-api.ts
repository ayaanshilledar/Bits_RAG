import axios from 'axios';

const RAG_API_URL = process.env.NEXT_PUBLIC_RAG_API_URL || 'http://localhost:9621';
const RAG_API_TOKEN = process.env.RAG_API_TOKEN || '';

export interface QueryRequest {
  query: string;
  mode?: 'local' | 'global' | 'hybrid' | 'naive' | 'mix' | 'bypass';
  top_k?: number;
  include_references?: boolean;
  conversation_history?: Array<{ role: 'user' | 'assistant'; content: string }>;
}

export interface QueryResponse {
  response: string;
  references?: Array<{
    doc_id: string;
    chunk_id: string;
    text: string;
  }>;
}

export interface InsertTextRequest {
  text: string;
  doc_id?: string;
  metadata?: {
    source?: string;
    category?: string;
    author?: string;
    date?: string;
    patientId?: string;
    [key: string]: any; // Allow additional metadata fields
  };
}

class RAGAPIClient {
  private baseURL: string;
  private token: string;
  private enabled: boolean;

  constructor() {
    this.baseURL = RAG_API_URL;
    this.token = RAG_API_TOKEN;
    // RAG is optional - only enable if URL is explicitly set
    this.enabled = !!process.env.NEXT_PUBLIC_RAG_API_URL && process.env.NEXT_PUBLIC_RAG_API_URL !== '';
  }

  /**
   * Check if RAG is available and enabled
   */
  isEnabled(): boolean {
    return this.enabled;
  }

  private getHeaders() {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }
    return headers;
  }

  async query(request: QueryRequest): Promise<QueryResponse> {
    // If RAG is not enabled, return empty response
    if (!this.enabled) {
      return { response: '', references: [] };
    }

    try {
      const response = await axios.post(
        `${this.baseURL}/query`,
        {
          query: request.query,
          mode: request.mode || 'mix',
          top_k: request.top_k || 10,
          include_references: request.include_references ?? true,
          conversation_history: request.conversation_history,
        },
        { headers: this.getHeaders(), timeout: 5000 }
      );
      return response.data;
    } catch (error) {
      // Silently fail - RAG is optional
      console.warn('RAG API Query Error (optional, continuing without RAG):', error);
      return { response: '', references: [] };
    }
  }

  async insertText(request: InsertTextRequest): Promise<{ status: string; doc_id: string }> {
    // If RAG is not enabled, return success without doing anything
    if (!this.enabled) {
      return { status: 'skipped', doc_id: request.doc_id || '' };
    }

    try {
      const response = await axios.post(
        `${this.baseURL}/documents/text`,
        {
          text: request.text,
          doc_id: request.doc_id,
          metadata: request.metadata,
        },
        { headers: this.getHeaders(), timeout: 5000 }
      );
      return response.data;
    } catch (error) {
      // Silently fail - RAG is optional
      console.warn('RAG API Insert Error (optional, continuing without RAG):', error);
      return { status: 'skipped', doc_id: request.doc_id || '' };
    }
  }

  async chatOllama(messages: Array<{ role: string; content: string }>): Promise<QueryResponse> {
    try {
      const response = await axios.post(
        `${this.baseURL}/api/chat`,
        {
          model: 'lightrag:latest',
          messages,
          stream: false,
        },
        { headers: { 'Content-Type': 'application/json' } }
      );
      return {
        response: response.data.message?.content || response.data.response || '',
        references: [],
      };
    } catch (error) {
      console.error('RAG API Chat Error:', error);
      throw error;
    }
  }
}

export const ragClient = new RAGAPIClient();

