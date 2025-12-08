// Direct test of ChromaDB embedding process
const { generateEmbedding, addDocumentToVectorStore, chunkText, searchDocuments } = require('./lib/chromadb.ts');

async function testVectorStore() {
    console.log('Testing vector store directly...\n');

    try {
        // Test 1: Generate embedding
        console.log('1. Testing embedding generation...');
        const testEmbed = await generateEmbedding('Hello world');
        console.log(`✅ Generated ${testEmbed.length}-dim embedding\n`);

        // Test 2: Chunk text
        console.log('2. Testing text chunking...');
        const testText = 'Library hours are Monday to Friday 8 AM to 10 PM. Saturday 9 AM to 6 PM. 'const chunks = chunkText(testText, 20, 5);
        console.log(`✅ Created ${chunks.length} chunks\n`);

        // Test 3: Add document
        console.log('3. Adding test document...');
        const result = await addDocumentToVectorStore({
            documentId: 'test-001',
            title: 'Test Library Doc',
            category: 'LIBRARY_GUIDE',
            chunks: chunks,
            metadata: { test: true }
        });
        console.log(`✅ Added ${result.chunkCount} chunks\n`);

        // Test 4: Search
        console.log('4. Searching for "library hours"...');
        const searchResult = await searchDocuments({
            query: 'library hours',
            topK: 3
        });
        console.log(`✅ Found ${searchResult.results.length} results:`);
        searchResult.results.forEach((r, i) => {
            console.log(`   ${i + 1}. ${r.content.substring(0, 50)}... (distance: ${r.distance})`);
        });

        console.log('\n✨ All tests passed!');
    } catch (error) {
        console.error('❌ Error:', error.message);
        console.error(error.stack);
    }
}

testVectorStore();
