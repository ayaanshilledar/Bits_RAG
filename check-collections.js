// Check ChromaDB collections - updated for latest API
const { ChromaClient } = require('chromadb');

async function checkCollections() {
    const client = new ChromaClient({ path: 'http://localhost:8000' });

    try {
        console.log('📦 Checking ChromaDB collections...\n');

        const collections = await client.listCollections();
        console.log(`Found ${collections.length} collection(s):\n`);

        for (const coll of collections) {
            const name = coll.name || coll.id || 'unknown';
            console.log(`- ${name}`);

            try {
                const collection = await client.getCollection({ name });
                const count = await collection.count();
                console.log(`  Documents: ${count}`);
                console.log(`  ID: ${coll.id}`);
                console.log(`  Metadata: ${JSON.stringify(coll.metadata || {})}\n`);
            } catch (err) {
                console.log(`  Error getting details: ${err.message}\n`);
            }
        }

        // Check  if our target collection exists
        const targetName = 'bits_gpt_documents_ollama';
        const geminiName = 'bits_gpt_documents_gemini';

        const hasOllama = collections.some(c => c.name === targetName);
        const hasGemini = collections.some(c => c.name === geminiName);

        if (!hasOllama) {
            console.log(`⚠️  Target collection "${targetName}" not found!`);
            console.log('   Run: node scripts/seed-simple.js\n');
        } else {
            const ollcoll = await client.getCollection({ name: targetName });
            const count = await ollcoll.count();
            if (count === 0) {
                console.log(`⚠️  Collection "${targetName}" exists but has 0 documents!`);
                console.log('   Run: node scripts/seed-simple.js\n');
            } else {
                console.log(`✅ Collection "${targetName}" has ${count} documents\n`);
            }
        }

        if (hasGemini) {
            console.log(`ℹ️  Old Gemini collection found - you may want to delete it\n`);
        }

    } catch (error) {
        console.error('Error:', error.message);
        console.error(error.stack);
    }
}

checkCollections();
