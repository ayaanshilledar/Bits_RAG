// Seed script for BITS-GPT MVP
// Creates test users and sample documents

import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../lib/auth';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Starting BITS-GPT seed...\n');

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await prisma.usageAnalytics.deleteMany();
    await prisma.eRPRequestLog.deleteMany();
    await prisma.chatMessage.deleteMany();
    await prisma.chatSession.deleteMany();
    await prisma.rateLimit.deleteMany();
    await prisma.document.deleteMany();
    await prisma.user.deleteMany();
    await prisma.systemConfig.deleteMany();

    // Create test users
    console.log('\n👥 Creating test users...');

    const passwordHash = await hashPassword('password123');

    // 1. Test Students
    const student1 = await prisma.user.create({
        data: {
            universityId: '2023A7PS001U',
            email: 'student1@dubai.bits-pilani.ac.in',
            name: 'Ahmed Al Mansouri',
            role: 'STUDENT',
            program: 'B.E. Computer Science',
            department: null,
            campus: 'Dubai',
            password: passwordHash,
            ssoProvider: null,
            ssoId: null,
        },
    });
    console.log(`   ✅ Created student: ${student1.email}`);

    const student2 = await prisma.user.create({
        data: {
            universityId: '2023A7PS002U',
            email: 'student2@dubai.bits-pilani.ac.in',
            name: 'Sara Khan',
            role: 'STUDENT',
            program: 'B.E. Electronics',
            department: null,
            campus: 'Dubai',
            password: passwordHash,
        },
    });
    console.log(`   ✅ Created student: ${student2.email}`);

    const student3 = await prisma.user.create({
        data: {
            universityId: '2023A7PS003U',
            email: 'student3@dubai.bits-pilani.ac.in',
            name: 'Raj Patel',
            role: 'STUDENT',
            program: 'B.E. Mechanical Engineering',
            department: null,
            campus: 'Dubai',
            password: passwordHash,
        },
    });
    console.log(`   ✅ Created student: ${student3.email}`);

    // 2. Test Admin
    const admin = await prisma.user.create({
        data: {
            universityId: 'ADMIN001',
            email: 'admin@dubai.bits-pilani.ac.in',
            name: 'System Administrator',
            role: 'ADMIN',
            program: null,
            department: 'IT',
            campus: 'Dubai',
            password: passwordHash,
        },
    });
    console.log(`   ✅ Created admin: ${admin.email}`);

    // Create sample documents
    console.log('\n📚 Creating sample documents...');

    const doc1 = await prisma.document.create({
        data: {
            title: 'Student Handbook 2024-2025',
            category: 'HANDBOOK',
            filename: 'student-handbook-2024.pdf',
            fileUrl: null,
            mimeType: 'application/pdf',
            academicYear: '2024-2025',
            semester: null,
            department: null,
            tags: ['handbook', 'policies', 'rules'],
            isPublic: true,
            allowedRoles: [],
            status: 'COMPLETED',
            processedAt: new Date(),
            createdBy: admin.id,
            chunkCount: 0,
            vectorStoreId: null,
        },
    });
    console.log(`   ✅ Created: ${doc1.title}`);

    const doc2 = await prisma.document.create({
        data: {
            title: 'Library Access Guide',
            category: 'LIBRARY_GUIDE',
            filename: 'library-guide.pdf',
            fileUrl: null,
            mimeType: 'application/pdf',
            tags: ['library', 'resources', 'access'],
            isPublic: true,
            allowedRoles: [],
            status: 'COMPLETED',
            processedAt: new Date(),
            createdBy: admin.id,
            chunkCount: 0,
        },
    });
    console.log(`   ✅ Created: ${doc2.title}`);

    const doc3 = await prisma.document.create({
        data: {
            title: 'Hostel Rules and Regulations',
            category: 'HOSTEL_RULES',
            filename: 'hostel-rules.pdf',
            fileUrl: null,
            mimeType: 'application/pdf',
            tags: ['hostel', 'accommodation', 'rules'],
            isPublic: true,
            allowedRoles: [],
            status: 'COMPLETED',
            processedAt: new Date(),
            createdBy: admin.id,
            chunkCount: 0,
        },
    });
    console.log(`   ✅ Created: ${doc3.title}`);

    const doc4 = await prisma.document.create({
        data: {
            title: 'Academic Regulations 2024',
            category: 'ACADEMIC_REGULATIONS',
            filename: 'academic-regulations.pdf',
            fileUrl: null,
            mimeType: 'application/pdf',
            academicYear: '2024-2025',
            tags: ['academics', 'regulations', 'grading'],
            isPublic: true,
            allowedRoles: [],
            status: 'COMPLETED',
            processedAt: new Date(),
            createdBy: admin.id,
            chunkCount: 0,
        },
    });
    console.log(`   ✅ Created: ${doc4.title}`);

    // Create system config
    console.log('\n⚙️  Creating system configuration...');

    await prisma.systemConfig.create({
        data: {
            key: 'llm_provider',
            value: 'claude',
            category: 'llm',
        },
    });

    await prisma.systemConfig.create({
        data: {
            key: 'rate_limit_hourly',
            value: '50',
            category: 'general',
        },
    });

    await prisma.systemConfig.create({
        data: {
            key: 'erp_enabled',
            value: 'true',
            category: 'erp',
        },
    });

    console.log('   ✅ System configuration created');

    console.log('\n✨ Seed completed successfully!\n');
    console.log('📝 Test Credentials:');
    console.log('─────────────────────────────────────────');
    console.log('🎓 Student 1:');
    console.log('   Email: student1@dubai.bits-pilani.ac.in');
    console.log('   Password: password123');
    console.log('   University ID: 2023A7PS001U\n');
    console.log('🎓 Student 2:');
    console.log('   Email: student2@dubai.bits-pilani.ac.in');
    console.log('   Password: password123');
    console.log('   University ID: 2023A7PS002U\n');
    console.log('🎓 Student 3:');
    console.log('   Email: student3@dubai.bits-pilani.ac.in');
    console.log('   Password: password123');
    console.log('   University ID: 2023A7PS003U\n');
    console.log('👤 Admin:');
    console.log('   Email: admin@dubai.bits-pilani.ac.in');
    console.log('   Password: password123\n');
    console.log('─────────────────────────────────────────');
    console.log('📋 Summary:');
    console.log('   - 3 Students created');
    console.log('   - 1 Admin created');
    console.log('   - All users have password: password123\n');
}

main()
    .catch((e) => {
        console.error('❌ Seed failed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
