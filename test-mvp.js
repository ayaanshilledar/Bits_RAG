#!/usr/bin/env node

/**
 * Quick MVP Test for BITS-GPT
 * Tests the full flow: Login -> General Query -> Personal Query
 */

const API_URL = 'http://localhost:3000';

async function testMVP() {
    console.log('🎓 BITS-GPT MVP Test\n');
    console.log('═══════════════════════════════════════\n');

    try {
        // Test 1: Student Login
        console.log('1️⃣  Testing Student Login...');
        const loginRes = await fetch(`${API_URL}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: 'student1@dubai.bits-pilani.ac.in',
                password: 'password123'
            })
        });

        if (!loginRes.ok) {
            throw new Error('Login failed');
        }

        const { token, user } = await loginRes.json();
        console.log(`✅ Logged in as: ${user.name} (${user.role})`);
        console.log(`   University ID: ${user.universityId}\n`);

        // Test 2: General Query (RAG)
        console.log('2️⃣  Testing General Query (Library hours)...');
        const generalRes = await fetch(`${API_URL}/api/v1/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                message: 'What are the library hours?'
            })
        });

        if (!generalRes.ok) {
            const error = await generalRes.json();
            throw new Error(`Chat failed: ${error.error || generalRes.statusText}`);
        }

        const generalData = await generalRes.json();
        console.log(`✅ Response received!`);
        console.log(`   Intent: ${generalData.intent}`);
        console.log(`   Tokens: ${generalData.tokensUsed}`);
        console.log(`   Sources: ${generalData.sources?.length || 0} documents`);
        console.log(`   Reply preview: ${generalData.reply.substring(0, 150)}...\n`);

        // Test 3: Personal Query (ERP)
        console.log('3️⃣  Testing Personal Query (Outstanding dues)...');
        const personalRes = await fetch(`${API_URL}/api/v1/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                message: 'What are my outstanding dues?',
                session_id: generalData.session_id
            })
        });

        if (!personalRes.ok) {
            const error = await personalRes.json();
            throw new Error(`Chat failed: ${error.error || personalRes.statusText}`);
        }

        const personalData = await personalRes.json();
        console.log(`✅ Response received!`);
        console.log(`   Intent: ${personalData.intent}`);
        console.log(`   Tokens: ${personalData.tokensUsed}`);
        console.log(`   Reply preview: ${personalData.reply.substring(0, 150)}...\n`);

        console.log('═══════════════════════════════════════');
        console.log('✨ MVP Test PASSED!\n');
        console.log('🚀 Open http://localhost:3000 to use the UI!');
        console.log('   Login with: student1@dubai.bits-pilani.ac.in / password123');

    } catch (error) {
        console.error('\n❌ Test failed:', error.message);
        console.error('\nTroubleshooting:');
        console.error('  1. Is the dev server running? (npm run dev)');
        console.error('  2. Is ChromaDB running? (docker-compose up -d chromadb)');
        console.error('  3. Are documents seeded? (node scripts/seed-documents.js)');
        console.error('  4. Check .env for API keys (GEMINI_API_KEY or ANTHROPIC_API_KEY)');
        process.exit(1);
    }
}

testMVP();
