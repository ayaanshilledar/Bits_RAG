// Simple direct test - bypass Next.js entirely
const fetch = require('node-fetch');

async function directTest() {
    console.log('Testing Ollama embedding directly...\n');

    const ollamaUrl = 'http://localhost:11434';
    const testText = 'This is a test document about library hours.';

    try {
        console.log('1. Generating embedding...');
        const res = await fetch(`${ollamaUrl}/api/embeddings`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: 'nomic-embed-text',
                prompt: testText
            })
        });

        const data = await res.json();
        console.log(`✅ Generated ${data.embedding.length}-dim embedding\n`);

        console.log('2. Testing ChromaDB connection...');
        const chromaUrl = 'http://localhost:8000';

        // Get or create collection
        const { ChromaClient } = require('chromadb');
        const client = new ChromaClient({ path: chromaUrl });

        console.log('3. Creating/getting collection...');
        const collection = await client.getOrCreateCollection({
            name: 'test_ollama_embeddings',
            metadata: { description: 'Test collection' }
        });
        console.log('✅ Collection ready\n');

        console.log('4. Adding test document...');
        await collection.add({
            ids: ['test-1'],
            embeddings: [data.embedding],
            documents: [testText],
            metadatas: [{ source: 'test' }]
        });
        console.log('✅ Document added\n');

        console.log('5. Searching...');
        const searchRes = await collection.query({
            queryEmbeddings: [data.embedding],
            nResults: 1
        });
        console.log(`✅ Found: "${searchRes.documents[0][0]}"\n`);

        console.log('🎉 COMPLETE PIPELINE WORKS!');
        console.log('The issue is likely in the Next.js server code.');

    } catch (error) {
        console.error('❌ Error:', error.message);
        console.error(error.stack);
    }
}

directTest();
