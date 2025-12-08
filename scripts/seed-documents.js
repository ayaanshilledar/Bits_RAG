/**

2. Grading System
The institute follows a 10-point GPA scale where:
- A (Outstanding): 10
- A- (Excellent): 9
- B (Very Good): 8
- B- (Good): 7
- C (Average): 6
- C- (Below Average): 5
- D (Marginal): 4
- E (Poor): 2
- F (Very Poor): 0

3. Course Registration
Students must register for courses during the specified registration period. Late registration incurs a penalty fee of AED 500.
Password: Default is your date of birth (DDMMYYYY), change upon first login

Coverage: Available across all academic buildings, library, and hostel areas

VPN ACCESS

Students can access on-campus resources from off-campus using the university VPN.

Download: https://it.bits-dubai.ac.ae/vpn
Setup Guide: Available on the IT portal

SOFTWARE LICENSES

Free software available to all students:
- Microsoft Office 365
- MATLAB
- AutoCAD
- Adobe Creative Cloud
- JetBrains IDEs
- Visual Studio Enterprise

Access through the university portal with your credentials.

IT HELP DESK

Location: Ground Floor, Academic Building A
Hours: Sunday - Thursday, 9:00 AM - 5:00 PM
Email: ithelpdesk@dubai.bits-pilani.ac.in
Phone: +971-4-XXX-XXXX

For urgent issues outside office hours, email the IT emergency hotline.

COMPUTER LABS

5 computer labs with 50 workstations each, available for student use:
- Lab A: Windows machines (CAD/Design software)
- Lab B: Linux machines (Programming)
- Lab C: Mac machines (Media production)
- Lab D & E: General purpose

Booking: Online through the student portal`,
        metadata: { tags: ['IT', 'wifi', 'software', 'support'] }
    }
];

async function seedDocuments() {
    console.log('🌱 Seeding BITS-GPT Knowledge Base...\n');

    const token = process.env.ADMIN_TOKEN;
    if (!token) {
        // Login first
        console.log('1️⃣  Logging in as Admin...');
        const loginRes = await fetch('http://localhost:3000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: 'admin@dubai.bits-pilani.ac.in',
                password: 'password123'
            })
        });

        if (!loginRes.ok) {
            console.error('❌ Admin login failed');
            process.exit(1);
        }

        const { token: adminToken } = await loginRes.json();
        console.log('✅ Admin logged in\n');
        process.env.ADMIN_TOKEN = adminToken;
    }

    console.log('2️⃣  Ingesting documents...\n');

    for (let i = 0; i < sampleDocuments.length; i++) {
        const doc = sampleDocuments[i];
        console.log(`   [${i + 1}/${sampleDocuments.length}] ${doc.title}...`);

        try {
            const res = await fetch('http://localhost:3000/api/v1/ingest', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${process.env.ADMIN_TOKEN}`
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

            if (res.ok) {
                console.log(`   ✅ Started processing (ID: ${data.documentId})`);
            } else {
                console.log(`   ❌ Failed: ${data.error}`);
            }
        } catch (error) {
            console.log(`   ❌ Error: ${error.message}`);
        }

        // Small delay to avoid overwhelming the server
        await new Promise(resolve => setTimeout(resolve, 1000));
    }

    console.log('\n3️⃣  Waiting for document processing...');
    console.log('   (Documents are being chunked and embedded in the background)');

    // Wait a bit for processing
    await new Promise(resolve => setTimeout(resolve, 5000));

    console.log('\n✨ Seeding complete!');
    console.log('\n📚 Knowledge Base now contains:');
    sampleDocuments.forEach((doc, i) => {
        console.log(`   ${i + 1}. ${doc.title} (${doc.category})`);
    });
    console.log('\n🎓 You can now chat with BITS-GPT about:');
    console.log('   • Academic policies and grading');
    console.log('   • Hostel rules and mess timings');
    console.log('   • Library services and resources');
    console.log('   • Placement statistics and career guidance');
    console.log('   • IT services and WiFi setup');
    console.log('\n🚀 Open http://localhost:3000 to start chatting!');
}

seedDocuments();
