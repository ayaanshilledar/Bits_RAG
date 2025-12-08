// Direct test of Ollama + ChromaDB RAG search
const { execSync } = require('child_process');

async function testDirectRAG() {
    console.log('🔍 Testing RAG Search Pipeline Directly\n');

    // Step 1: Test Ollama embedding
    console.log('1️⃣  Testing Ollama embedding generation...');
    try {
        const response = await fetch('http://localhost:11434/api/embeddings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: 'nomic-embed-text',
                prompt: 'What are the library hours?'
            })
        });
        const data = await response.json();
        console.log(`✅ Ollama generated ${data.embedding.length}-dim embedding\n`);
    } catch (error) {
        console.log(`❌ Ollama failed: ${error.message}\n`);
        return;
    }

    // Step 2: Test ChromaDB collection
    console.log('2️⃣  Testing ChromaDB collection...');
    try {
        const { ChromaClient } = require('chromadb');
        const client = new ChromaClient({ path: 'http://localhost:8000' });
        const collection = await client.getCollection({ name: 'bits_gpt_documents_ollama' });
        const count = await collection.count();
        console.log(`✅ Collection exists with ${count} documents\n`);

        if (count === 0) {
            console.log('⚠️  Collection is empty! Run: node scripts/seed-simple.js\n');
            return;
        }

        // Step 3: Test search
        console.log('3️⃣  Testing vector search...');
        const embedResponse = await fetch('http://localhost:11434/api/embeddings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: 'nomic-embed-text',
                prompt: 'What are the library hours?'
            })
        });
        const embedData = await embedResponse.json();

        const results = await collection.query({
            queryEmbeddings: [embedData.embedding],
            nResults: 3
        });

        console.log(`✅ Found ${results.ids[0].length} results:`);
        results.ids[0].forEach((id, idx) => {
            console.log(`\n   ${idx + 1}. ${results.metadatas[0][idx].title}`);
            console.log(`      Distance: ${results.distances[0][idx].toFixed(4)}`);
            console.log(`      Preview: ${results.documents[0][idx].substring(0, 100)}...`);
        });

        console.log('\n\n✅ RAG PIPELINE WORKS! The issue is in the Next.js API route.\n');
        console.log('💡 Solution: The search is working but LLM response generation is failing.');
        console.log('   The API should return raw search results when LLM fails.\n');

    } catch (error) {
        console.log(`❌ ChromaDB/Search failed: ${error.message}`);
        console.log(error.stack);
    }
}

testDirectRAG();
