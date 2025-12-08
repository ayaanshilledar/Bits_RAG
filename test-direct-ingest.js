/**
 * Direct ingestion test - bypassing the seed script
 */

async function testDirectIngest() {
    console.log('Testing direct document ingestion...\n');

    const loginRes = await fetch('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'admin@dubai.bits-pilani.ac.in', password: 'password123' })
    });

    const { token } = await loginRes.json();
    console.log('✅ Logged in as admin\n');

    const testDoc = {
        title: 'Test Library Guide',
        category: 'LIBRARY_POLICY',
        document_text: `BITS Library Services Test Document
    
Library Hours:
Monday-Friday: 8 AM to 10 PM
Saturday: 9 AM to 6 PM
Sunday: Closed

Borrowing Policy:
Students can borrow up to 5 books for 14 days.
Late fees are AED 2 per day per book.`,
        metadata: { tags: ['library', 'test'] },
        isPublic: true
    };

    console.log('Sending ingestion request...');
    console.log(JSON.stringify(testDoc, null, 2));

    const res = await fetch('http://localhost:3000/api/v1/ingest', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(testDoc)
    });

    const responseText = await res.text();
    console.log('\nResponse status:', res.status);
    console.log('Response:', responseText);

    if (res.ok) {
        console.log('\n✅ Document ingestion started!');

        // Wait a bit for processing
        await new Promise(r => setTimeout(r, 3000));

        // Try to query it
        console.log('\n Testing search...');
        const chatRes = await fetch('http://localhost:3000/api/v1/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ message: 'What are the library hours?' })
        });

        const chatData = await chatRes.json();
        console.log('Chat response:', chatData);
    } else {
        console.log('\n❌ Ingestion failed');
    }
}

testDirectIngest().catch(console.error);
