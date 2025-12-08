// Simple test to see RAG query errors
const fetch = require('node-fetch');

async function testRAG() {
    try {
        // Login
        const loginRes = await fetch('http://localhost:3000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: 'student1@dubai.bits-pilani.ac.in',
                password: 'password123'
            })
        });
        const { token } = await loginRes.json();
        console.log('✅ Logged in');

        // Send query
        console.log('\n📤 Sending query: "What are the library hours?"...\n');
        const chatRes = await fetch('http://localhost:3000/api/v1/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ message: 'What are the library hours?' })
        });

        const result = await chatRes.json();
        console.log('Response:');
        console.log(JSON.stringify(result, null, 2));

    } catch (error) {
        console.error('Error:', error);
    }
}

testRAG();
