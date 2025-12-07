import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function getTestCredentials() {
  try {
    // Get first 5 patients
    const patients = await prisma.patient.findMany({
      take: 5,
      orderBy: { createdAt: 'asc' },
      select: {
        patientId: true,
        name: true,
        phone: true,
        age: true,
        gender: true,
      },
    });

    console.log('\n📋 Test Patient Credentials:\n');
    console.log('=' .repeat(60));
    
    patients.forEach((patient, index) => {
      console.log(`\n${index + 1}. Patient ${index + 1}:`);
      console.log(`   Name: ${patient.name}`);
      console.log(`   Patient ID: ${patient.patientId}`);
      console.log(`   Phone: ${patient.phone}`);
      console.log(`   Age: ${patient.age || 'N/A'}`);
      console.log(`   Gender: ${patient.gender || 'N/A'}`);
      console.log(`   Login URL: http://localhost:3000/patient`);
    });

    console.log('\n' + '='.repeat(60));
    console.log('\n💡 How to Login:');
    console.log('   1. Go to http://localhost:3000/patient');
    console.log('   2. Enter Patient ID and Phone number from above');
    console.log('   3. Click Login');
    
    console.log('\n👨‍⚕️ Doctor Portal:');
    console.log('   URL: http://localhost:3000/doctor');
    console.log('   Note: Doctor portal doesn\'t require login - just select a patient from the list');
    
    console.log('\n📊 Database Stats:');
    const totalPatients = await prisma.patient.count();
    const totalReports = await prisma.report.count();
    const totalVitals = await prisma.vitals.count();
    
    console.log(`   Total Patients: ${totalPatients}`);
    console.log(`   Total Reports: ${totalReports}`);
    console.log(`   Total Vitals: ${totalVitals}`);
    console.log('\n');

  } catch (error) {
    console.error('Error fetching credentials:', error);
  } finally {
    await prisma.$disconnect();
  }
}

getTestCredentials();

