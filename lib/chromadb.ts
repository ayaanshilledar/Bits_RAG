// ChromaDB Vector Store Integration for BITS-GPT
// Handles document embeddings and semantic search
// Server-side only to avoid browser import issues

const COLLECTION_NAME = 'bits_gpt_documents_ollama';
const EMBEDDING_MODEL = 'nomic-embed-text';

// Initialize ChromaDB client (server-side only)
const getChromaClient = () => {
    if (typeof window !== 'undefined') {
        throw new Error('ChromaDB can only be used on the server');
    }

    const { ChromaClient } = require('chromadb');
    const chromaUrl = process.env.CHROMA_URL || 'http://localhost:8000';
    return new ChromaClient({ path: chromaUrl });
};



/**
 * Get or create the main document collection
 */
export async function getDocumentCollection(): Promise<any> {
    const client = getChromaClient();

    try {
        return await client.getOrCreateCollection({
            name: COLLECTION_NAME,
            metadata: { description: 'BITS-GPT institutional knowledge base (Ollama Embeddings)' },
        });
    } catch (error) {
        console.error('Error creating collection:', error);
        throw new Error('Failed to initialize vector database');
    }
}

/**
 * Generate embeddings for text using Ollama
 */
export async function generateEmbedding(text: string): Promise<number[]> {
    // Use OLLAMA_HOST from env, fallback to localhost
    const ollamaUrl = process.env.OLLAMA_HOST || process.env.OLLAMA_URL || 'http://localhost:11434';

    try {
        const response = await fetch(`${ollamaUrl}/api/embeddings`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: 'nomic-embed-text',
                prompt: text
            })
        });

        if (!response.ok) {
            throw new Error(`Ollama API error: ${response.statusText}`);
        }

        const data = await response.json();
        return data.embedding;
    } catch (error: any) {
        console.error('[CHROMADB] Error generating embedding with Ollama:', error);
        console.error('[CHROMADB] Ollama URL:', ollamaUrl);
        throw new Error(`Failed to generate embedding: ${error.message}`);
    }
}

/**
 * Generate embeddings for multiple texts (batch processing)
 */
export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
    // Gemini doesn't have a batch embed endpoint in the simplified SDK, 
    // so we map over them. In production, use batchEmbedContents.
    return Promise.all(texts.map(text => generateEmbedding(text)));
}

/**
 * Chunk document text into smaller pieces for embedding
 */
export function chunkText(
    text: string,
    chunkSize: number = 500,
    overlap: number = 100
): string[] {
    const chunks: string[] = [];
    const words = text.split(/\s+/);

    for (let i = 0; i < words.length; i += chunkSize - overlap) {
        const chunk = words.slice(i, i + chunkSize).join(' ');
        if (chunk.trim()) {
            chunks.push(chunk.trim());
        }
    }

    return chunks;
}

/**
 * Add document chunks to vector store
 */
export async function addDocumentToVectorStore(params: {
    documentId: string;
    title: string;
    category: string;
    chunks: string[];
    metadata?: Record<string, any>;
}): Promise<{ success: boolean; chunkCount: number }> {
    const { documentId, title, category, chunks, metadata = {} } = params;

    try {
        const collection = await getDocumentCollection();

        // Generate embeddings for all chunks
        const embeddings = await generateEmbeddings(chunks);

        // Prepare IDs and metadata for each chunk
        const ids = chunks.map((_, idx) => `${documentId}_chunk_${idx}`);
        const metadatas = chunks.map((chunk, idx) => ({
            documentId,
            title,
            category,
            chunkIndex: idx,
            totalChunks: chunks.length,
            ...metadata,
        }));

        // Add to ChromaDB
        await collection.add({
            ids,
            embeddings,
            documents: chunks,
            metadatas,
        });

        return { success: true, chunkCount: chunks.length };
    } catch (error: any) {
        console.error('Error adding document to vector store:', error);
        throw new Error(`Failed to add document to vector store: ${error.message}`);
    }
}

/**
 * Search for relevant document chunks
 */
export async function searchDocuments(params: {
    query: string;
    topK?: number;
    filter?: Record<string, any>;
}): Promise<{
    results: Array<{
        id: string;
        content: string;
        metadata: Record<string, any>;
        distance: number;
    }>;
}> {
    const { query, topK = 5, filter } = params;

    try {
        const collection = await getDocumentCollection();

        // Generate embedding for the query
        const queryEmbedding = await generateEmbedding(query);

        // Search in ChromaDB
        const results = await collection.query({
            queryEmbeddings: [queryEmbedding],
            nResults: topK,
            where: filter,
        });

        // Format results
        const formattedResults = results.ids[0].map((id: any, idx: number) => ({
            id,
            content: results.documents[0][idx] as string,
            metadata: results.metadatas[0][idx] as Record<string, any>,
            distance: results.distances?.[0]?.[idx] || 0,
        }));

        return { results: formattedResults };
    } catch (error) {
        console.error('Error searching documents:', error);
        throw new Error('Failed to search documents');
    }
}

/**
 * Delete document from vector store
 */
export async function deleteDocumentFromVectorStore(documentId: string): Promise<void> {
    try {
        const collection = await getDocumentCollection();

        // Delete all chunks related to this document
        await collection.delete({
            where: { documentId },
        });
    } catch (error) {
        console.error('Error deleting document from vector store:', error);
        throw new Error('Failed to delete document from vector store');
    }
}

/**
 * Get collection statistics
 */
export async function getVectorStoreStats(): Promise<{
    totalDocuments: number;
    collectionName: string;
}> {
    try {
        const collection = await getDocumentCollection();
        const count = await collection.count();

        return {
            totalDocuments: count,
            collectionName: COLLECTION_NAME,
        };
    } catch (error) {
        console.error('Error getting vector store stats:', error);
        throw new Error('Failed to get vector store statistics');
    }
}

/**
 * Test vector database connection
 */
export async function testVectorDBConnection(): Promise<boolean> {
    try {
        const client = getChromaClient();
        await client.heartbeat();
        return true;
    } catch {
        return false;
    }
}
