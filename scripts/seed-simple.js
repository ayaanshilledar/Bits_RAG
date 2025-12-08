/**
 * Seed Test Documents for BITS-GPT MVP
 */

const sampleDocuments = [
    {
        title: 'Library Services Guide',
        category: 'LIBRARY_GUIDE',
        content: `BITS Pilani Dubai Campus - Library Services

LIBRARY HOURS
Monday - Friday: 8:00 AM - 10:00 PM
Saturday: 9:00 AM - 6:00 PM
Sunday: Closed (During exam periods: 9:00 AM - 6:00 PM)

BORROWING PRIVILEGES
- Undergraduate Students: 5 books for 14 days
- Graduate Students: 10 books for 21 days
- Faculty: 20 books for 90 days

LATE FEES
AED 2 per day per book for overdue materials.`,
        metadata: { tags: ['library'] }
    }
];

async function seedDocuments() {
    console.log('🌱 Seeding BITS-GPT...\n');

    const loginRes = await fetch('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            email: 'admin@dubai.bits-pilani.ac.in',
            password: 'password123'
        })
    });

    const { token } = await loginRes.json();
    console.log('✅ Admin logged in\n');

    for (const doc of sampleDocuments) {
        console.log(`Ingesting: ${doc.title}...`);

        const res = await fetch('http://localhost:3000/api/v1/ingest', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                title: doc.title,
                category: doc.category,
                document_text: doc.content,
                metadata: doc.metadata,
                isPublic: true
            })
        });

        const data = await res.json();
        console.log(res.ok ? `✅ ${data.documentId}` : `❌ ${data.error}`);
        await new Promise(r => setTimeout(r, 2000));
    }

    console.log('\n✨ Done! Test query: "What are the library hours?"');
}

seedDocuments();
