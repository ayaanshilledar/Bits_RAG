#!/usr/bin/env node

/**
 * BITS-GPT Complete Ollama Setup Test
 * Tests all components: Ollama, ChromaDB, Document Ingestion, RAG Search
 */

const fetch = (...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args));

async function runCompleteTest() {
    console.log('🎓 BITS-GPT with Ollama - Complete System Test\n');
    console.log('═══════════════════════════════════════\n');

    // Test 1: Ollama
    console.log('1️⃣  Testing Ollama...');
    try {
        const res = await fetch('http://localhost:11434/api/embeddings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: 'nomic-embed-text',
                prompt: 'test'
            })
        });
        const data = await res.json();
        console.log(`✅ Ollama working! (${data.embedding.length}-dim embeddings)\n`);
    } catch (error) {
        console.log(`❌ Ollama failed: ${error.message}`);
        console.log('Make sure Ollama is running and nomic-embed-text is pulled\n');
        return;
    }

    // Test 2: ChromaDB
    console.log('2️⃣  Testing ChromaDB...');
    try {
        const res = await fetch('http://localhost:8000/api/v1/heartbeat');
        const data = await res.json();
        console.log(`✅ ChromaDB working!\n`);
    } catch (error) {
        console.log(`❌ ChromaDB failed: ${error.message}`);
        console.log('Make sure ChromaDB is running (docker-compose up -d chromadb)\n');
        return;
    }

    // Test 3: Document Ingestion
    console.log('3️⃣  Testing Document Ingestion...');
    try {
        const loginRes = await fetch('http://localhost:3000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: 'admin@dubai.bits-pilani.ac.in',
                password: 'admin123'
            })
        });
        const { token } = await loginRes.json();

        // Check if documents exist
        const countRes = await fetch('http://localhost:3000/api/v1/ingest', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const docs = await countRes.json();
        console.log(`✅ Found ${docs.documents?.length || 0} documents in database\n`);
    } catch (error) {
        console.log(`❌ Ingestion test failed: ${error.message}\n`);
    }

    // Test 4: RAG Query
    console.log('4️⃣  Testing RAG Query...');
    try {
        const loginRes = await fetch('http://localhost:3000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: 'student1@dubai.bits-pilani.ac.in',
                password: 'password123'
            })
        });
        const { token } = await loginRes.json();

        const chatRes = await fetch('http://localhost:3000/api/v1/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ message: 'What are the library hours?' })
        });

        const result = await chatRes.json();

        if (result.sources && result.sources.length > 0) {
            console.log(`✅ RAG working! Found ${result.sources.length} sources`);
            console.log(`   Reply preview: ${result.reply.substring(0, 100)}...\n`);
        } else {
            console.log(`⚠️  Query succeeded but no sources found`);
            console.log(`   Reply: ${result.reply}\n`);
            console.log('This might mean documents aren\'t properly indexed. Try reseeding.\n');
        }
    } catch (error) {
        console.log(`❌ RAG query failed: ${error.message}\n`);
    }

    console.log('═══════════════════════════════════════');
    console.log('\n✨ Test complete! Check results above.');
    console.log('\n📖 If RAG isn\'t finding sources, run:');
    console.log('   node scripts/seed-simple.js\n');
}

runCompleteTest().catch(console.error);
