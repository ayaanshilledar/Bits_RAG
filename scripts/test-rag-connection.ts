import 'dotenv/config';
import * as fs from 'fs';
import { testVectorDBConnection, getVectorStoreStats, addDocumentToVectorStore, searchDocuments } from '../lib/chromadb';

async function testRAG() {
    console.log('🧪 Testing RAG Pipeline Connection...');

    // 1. Test Connection
    const isConnected = await testVectorDBConnection();
    if (!isConnected) {
        console.error('❌ Failed to connect to ChromaDB. Is it running?');
        process.exit(1);
    }
    console.log('✅ Connected to ChromaDB');

    // 2. Add Test Document
    console.log('📝 Adding test document (using Gemini Embeddings)...');
    const key = process.env.GEMINI_API_KEY || '';
    console.log('🔑 Gemini Key Present:', !!key, 'Length:', key.length);

    try {
        await addDocumentToVectorStore({
            documentId: 'test-doc-1',
            title: 'Test Document',
            category: 'TEST',
            chunks: ['BITS Pilani Dubai Campus is located in Dubai International Academic City.', 'It offers seamless transfer to Pilani campus.'],
            metadata: { source: 'test-script' }
        });
        console.log('✅ Test document added');
    } catch (e: any) {
        const errorMsg = `Error: ${e.message}\nStack: ${e.stack}\n`;
        console.error('❌ Failed to add document:', e.message);
        fs.writeFileSync('error_log.txt', errorMsg);
        // Continue to search attempt even if add failed (to test connection)
    }

    // 3. Search Document
    console.log('🔍 Searching for "dubai campus"...');
    try {
        const results = await searchDocuments({
            query: 'Where is Dubai campus located?',
            topK: 1
        });

        if (results.results.length > 0) {
            console.log('✅ Search successful:', results.results[0].content);
        } else {
            console.error('❌ Search returned no results');
        }
    } catch (e: any) {
        console.error('❌ Failed to search:', e.message);
    }

    // 4. Stats
    try {
        const stats = await getVectorStoreStats();
        console.log('📊 Stats:', stats);
    } catch (e: any) {
        console.error('❌ Failed to get stats:', e.message);
    }
}

testRAG().catch(console.error);
