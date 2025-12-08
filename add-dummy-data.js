// Quick script to add dummy RAG data directly
const { ChromaClient } = require('chromadb');

async function addDummyData() {
    console.log('📝 Adding dummy RAG data...\n');

    try {
        // 1. Connect to ChromaDB
        const client = new ChromaClient({ path: 'http://localhost:8000' });

        // 2. Get or create collection
        const collection = await client.getOrCreateCollection({
            name: 'bits_gpt_documents_ollama',
            metadata: { description: 'BITS-GPT with dummy data' }
        });

        // 3. Generate embeddings using Ollama
        console.log('Generating embeddings with Ollama...');
        const docs = [
            "The library is open Monday to Friday from 8 AM to 10 PM, and on weekends from 9 AM to 6 PM.",
            "Students can borrow up to 5 books at a time for a period of 2 weeks.",
            "The cafeteria serves breakfast from 7 AM to 10 AM, lunch from 12 PM to 2 PM, and dinner from 6 PM to 9 PM.",
            "Exam schedules are posted on the university portal 2 weeks before the examination period begins."
        ];

        const embeddings = [];
        for (const doc of docs) {
            const response = await fetch('http://localhost:11434/api/embeddings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    model: 'nomic-embed-text',
                    prompt: doc
                })
            });
            const data = await response.json();
            embeddings.push(data.embedding);
        }

        // 4. Add to ChromaDB
        await collection.add({
            ids: ['doc1', 'doc2', 'doc3', 'doc4'],
            embeddings: embeddings,
            documents: docs,
            metadatas: [
                { title: 'Library Guide', category: 'academic' },
                { title: 'Library Guide', category: 'academic' },
                { title: 'Cafeteria Guide', category: 'facilities' },
                { title: 'Exam Information', category: 'academic' }
            ]
        });

        console.log('✅ Added 4 dummy documents\n');

        // 5. Test search
        console.log('Testing search: "What are the library hours?"\n');
        const queryResp = await fetch('http://localhost:11434/api/embeddings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: 'nomic-embed-text',
                prompt: 'What are the library hours?'
            })
        });
        const queryData = await queryResp.json();

        const results = await collection.query({
            queryEmbeddings: [queryData.embedding],
            nResults: 2
        });

        console.log('Search Results:');
        results.documents[0].forEach((doc, idx) => {
            console.log(`${idx + 1}. ${doc}`);
        });

        console.log('\n🎉 DONE! RAG data is ready. Now test with: node test-rag-query.js\n');

    } catch (error) {
        console.error('Error:', error.message);
    }
}

addDummyData();
