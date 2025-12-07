#!/usr/bin/env node

/**
 * Quick test script for BITS-GPT API
 * Tests authentication and chat functionality
 */

const API_URL = 'http://localhost:3000';
const TEST_EMAIL = 'test@dubai.bits-pilani.ac.in';
const TEST_PASSWORD = 'password123';

async function testLogin() {
    console.log('🔐 Testing login...');

    const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            email: TEST_EMAIL,
            password: TEST_PASSWORD,
        }),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(`Login failed: ${data.error}`);
    }

    console.log('✅ Login successful!');
    console.log(`   User: ${data.user.name} (${data.user.role})`);

    return data.token;
}

async function testChat(token, message) {
    console.log(`\n💬 Testing chat: "${message}"`);

    const response = await fetch(`${API_URL}/api/v1/chat`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ message }),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(`Chat failed: ${data.error}`);
    }

    console.log('✅ Response received!');
    console.log(`   Intent: ${data.intent}`);
    console.log(`   Tokens: ${data.tokensUsed}`);
    console.log(`   Response: ${data.reply.substring(0, 100)}...`);

    return data;
}

async function main() {
    console.log('🧪 BITS-GPT API Test\n');
    console.log('═══════════════════════════════════════\n');

    try {
        // Test 1: Login
        const token = await testLogin();

        // Test 2: Personal query (ERP)
        await testChat(token, 'What are my outstanding dues?');

        // Test 3: General query (would use vector DB if documents were ingested)
        await testChat(token, 'What are the library rules?');

        console.log('\n═══════════════════════════════════════');
        console.log('✨ All tests passed!');
        console.log('\nYou can now open http://localhost:3000 and try the UI!');

    } catch (error) {
        console.error('\n❌ Test failed:', error.message);
        console.error('\nMake sure:');
        console.error('  1. npm run dev is running');
        console.error('  2. Database is set up (run setup-mvp.ps1)');
        console.error('  3. You have API keys in .env');
        console.error('  4. ChromaDB is running (docker run -p 8000:8000 chromadb/chroma)');
        process.exit(1);
    }
}

main();
