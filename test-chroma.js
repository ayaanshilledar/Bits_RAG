/**
 * Test ChromaDB Connection and Vector Search
 */

async function testChroma() {
    console.log('🔍 Testing ChromaDB Connection...\n');

    try {
        // Test 1: Heartbeat
        console.log('1️⃣  Testing ChromaDB heartbeat...');
        const heartbeat = await fetch('http://localhost:8000/api/v1/heartbeat');
        if (!heartbeat.ok) {
            throw new Error('ChromaDB not responding');
        }
        console.log('✅ ChromaDB is running\n');

        // Test 2: List collections
        console.log('2️⃣  Listing collections...');
        const collections = await fetch('http://localhost:8000/api/v1/collections');
        const collData = await collections.json();
        console.log(`✅ Found ${collData.length} collections:`);
        collData.forEach(c => console.log(`   - ${c.name} (${c.metadata?.description || 'no description'})`));
        console.log();

        // Test 3: Check our collection
        console.log('3️⃣  Checking bits_gpt_documents_gemini collection...');
        try {
            const ourCollection = await fetch('http://localhost:8000/api/v1/collections/bits_gpt_documents_gemini');
            if (ourCollection.ok) {
                const colData = await ourCollection.json();
                console.log('✅ Collection exists');
                console.log(`   ID: ${colData.id}`);
                console.log(`   Metadata: ${JSON.stringify(colData.metadata)}`);

                // Get count
                const countRes = await fetch('http://localhost:8000/api/v1/collections/bits_gpt_documents_gemini/count');
                const count = await countRes.json();
                console.log(`   Document chunks: ${count}`);
            } else {
                console.log('❌ Collection does not exist yet');
            }
        } catch (e) {
            console.log('❌ Error checking collection:', e.message);
        }

    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
}

testChroma();
