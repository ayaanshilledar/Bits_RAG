// Test the ChromaDB search directly
async function testDirectSearch() {
    const { searchDocuments } = require('./lib/chromadb.ts');

    console.log('Testing direct ChromaDB search...\n');

    try {
        const results = await searchDocuments({
            query: 'What are the library hours?',
            topK: 5
        });

        console.log(`✅ Search completed! Found ${results.results.length} results\n`);
        results.results.forEach((r, idx) => {
            console.log(`${idx + 1}. [${r.metadata.title}]`);
            console.log(`   Distance: ${r.distance}`);
            console.log(`   Preview: ${r.content.substring(0, 100)}...\n`);
        });
    } catch (error) {
        console.error('❌ Search failed:', error.message);
        console.error(error.stack);
    }
}

testDirectSearch();
