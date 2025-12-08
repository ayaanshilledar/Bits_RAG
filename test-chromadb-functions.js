/**
 * Test ChromaDB functions directly
 * This isolates the issue to either:
 * - Collection creation/retrieval
 * - Embedding generation
 * - Document addition
 * - Search functionality
 */

async function test() {
    console.log('🔍 Testing ChromaDB Core Functions\n');

    // Import the chromadb functions
    const chromadb = await import('./lib/chromadb.ts');

    try {
        // Test 1: Get collection
        console.log('1️⃣  Getting collection...');
        const collection = await chromadb.getDocumentCollection();
        console.log('✅ Collection retrieved\n');

        // Test 2: Generate embedding
        console.log('2️⃣  Generating test embedding...');
        const embedding = await chromadb.generateEmbedding('test document about library hours');
        console.log(`✅ Generated ${embedding.length}-dim embedding\n`);

        // Test 3: Add a test document
        console.log('3️⃣  Adding test document...');
        const addResult = await chromadb.addDocumentToVectorStore({
            documentId: 'test-doc-123',
            title: 'Test Library Document',
            category: 'academic',
            chunks: ['The library is open Monday to Friday from 8 AM to 10 PM.'],
            metadata: { test: true }
        });
        console.log(`✅ Added ${addResult.chunkCount} chunks\n`);

        // Test 4: Search
        console.log('4️⃣  Searching for library hours...');
        const searchResult = await chromadb.searchDocuments({
            query: 'What are the library hours?',
            topK: 3
        });
        console.log(`✅ Found ${searchResult.results.length} results\n`);

        if (searchResult.results.length > 0) {
            searchResult.results.forEach((r, idx) => {
                console.log(`   ${idx + 1}. ${r.metadata.title}`);
                console.log(`      Distance: ${r.distance.toFixed(4)}`);
                console.log(`      Content: ${r.content.substring(0, 80)}...\n`);
            });
        } else {
            console.log('⚠️  No results found - this is the problem!\n');
        }

        // Test 5: Get stats
        console.log('5️⃣  Collection stats...');
        const stats = await chromadb.getVectorStoreStats();
        console.log(`✅ Collection: ${stats.collectionName}`);
        console.log(`   Total chunks: ${stats.totalDocuments}\n`);

        if (stats.totalDocuments === 0) {
            console.log('⚠️  Collection is empty! Documents aren\'t being added properly.\n');
        }

        console.log('🎉 All tests completed!');

    } catch (error) {
        console.error(`❌ Error: ${error.message}`);
        console.error(error.stack);
    }
}

test();
