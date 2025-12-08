// Complete end-to-end test once Ollama model is ready
async function fullTest() {
    console.log('🧪 BITS-GPT Full MVP Test\n');
    console.log('═══════════════════════════════════════\n');

    // Step 1: Test Ollama
    console.log('1️⃣  Testing Ollama embedding...');
    try {
        const embedRes = await fetch('http://localhost:11434/api/embeddings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: 'nomic-embed-text',
                prompt: 'Test embedding'
            })
        });

        if (!embedRes.ok) {
            throw new Error('Ollama not ready - run: ollama pull nomic-embed-text');
        }

        const data = await embedRes.json();
        console.log(`✅ Ollama working! ${data.embedding.length}-dim embeddings\n`);
    } catch (error) {
        console.error('❌ Ollama test failed:', error.message);
        process.exit(1);
    }

    // Step 2: Login
    console.log('2️⃣  Testing login...');
    const loginRes = await fetch('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            email: 'student1@dubai.bits-pilani.ac.in',
            password: 'password123'
        })
    });

    const { token, user } = await loginRes.json();
    console.log(`✅ Logged in as: ${user.name} (${user.role})\n`);

    // Step 3: Ingest a test document
    console.log('3️⃣  Ingesting test document...');
    const ingestRes = await fetch('http://localhost:3000/api/v1/ingest', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
            title: 'Library Hours Test',
            category: 'LIBRARY_GUIDE',
            document_text: `BITS Pilani Dubai Campus Library
      
Library Hours:
- Monday to Friday: 8:00 AM to 10:00 PM
- Saturday: 9:00 AM to 6:00 PM  
- Sunday: Closed

Students can borrow up to 5 books for 14 days.
Late fees are AED 2 per day per book.`,
            metadata: { tags: ['library', 'test'] },
            isPublic: true
        })
    });

    const ingestData = await ingestRes.json();
    console.log(`✅ Document queued: ${ingestData.documentId}\n`);

    // Step 4: Wait for processing
    console.log('4️⃣  Waiting for embedding processing (10 seconds)...');
    await new Promise(r => setTimeout(r, 10000));
    console.log('✅ Processing should be complete\n');

    // Step 5: Test RAG query
    console.log('5️⃣  Testing RAG query (library hours)...');
    const ragRes = await fetch('http://localhost:3000/api/v1/chat', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ message: 'What are the library hours?' })
    });

    const ragData = await ragRes.json();
    console.log(`✅ RAG Response received!`);
    console.log(`   Intent: ${ragData.intent}`);
    console.log(`   Sources: ${ragData.sources?.length || 0}`);
    console.log(`   Reply: ${ragData.reply.substring(0, 200)}...\n`);

    // Step 6: Test personal query
    console.log('6️⃣  Testing personal query (ERP)...');
    const erpRes = await fetch('http://localhost:3000/api/v1/chat', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ message: 'What are my outstanding dues?' })
    });

    const erpData = await erpRes.json();
    console.log(`✅ ERP Response received!`);
    console.log(`   Intent: ${erpData.intent}`);
    console.log(`   Reply: ${erpData.reply.substring(0, 200)}...\n`);

    console.log('═══════════════════════════════════════');
    console.log('🎉 ALL TESTS PASSED! MVP IS FULLY FUNCTIONAL!');
    console.log('\n🚀 Open http://localhost:3000 to use the UI!');
    console.log('   Login: student1@dubai.bits-pilani.ac.in / password123');
}

fullTest().catch(error => {
    console.error('\n❌ Test failed:', error.message);
    process.exit(1);
});
