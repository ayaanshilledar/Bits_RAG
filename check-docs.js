// Check document processing status in database
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkStatus() {
    console.log('Checking document processing status...\n');

    const docs = await prisma.document.findMany({
        orderBy: { createdAt: 'desc' },
        take: 5
    });

    docs.forEach(doc => {
        console.log(`[${doc.status}] ${doc.title}`);
        console.log(`  ID: ${doc.id}`);
        console.log(`  Chunks: ${doc.chunkCount || 'Not processed'}`);
        console.log(`  Processed: ${doc.processedAt || 'Pending'}`);
        console.log();
    });

    await prisma.$disconnect();
}

checkStatus();
