import { PrismaClient } from '@prisma/client';
import { seedPatients } from './seeders/patientSeeder';
import { seedVitalsForAllPatients } from './seeders/vitalsSeeder';
import { seedReportsForAllPatients } from './seeders/reportSeeder';

const prisma = new PrismaClient();

interface SeedConfig {
  patients: number;
  vitalsDaysPerPatient: number;
  reportsPerPatient: number;
  skipRAG?: boolean;
}

const defaultConfig: SeedConfig = {
  patients: 200, // Large dataset
  vitalsDaysPerPatient: 365, // 1 year of data per patient
  reportsPerPatient: 12, // 12 reports per patient (monthly)
  skipRAG: false,
};

async function main() {
  console.log('🌱 Starting database seeding...\n');

  // Parse command line arguments
  const args = process.argv.slice(2);
  const config: SeedConfig = { ...defaultConfig };

  // Parse arguments
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--patients' && args[i + 1]) {
      config.patients = parseInt(args[i + 1]);
    } else if (args[i] === '--vitals-days' && args[i + 1]) {
      config.vitalsDaysPerPatient = parseInt(args[i + 1]);
    } else if (args[i] === '--reports' && args[i + 1]) {
      config.reportsPerPatient = parseInt(args[i + 1]);
    } else if (args[i] === '--skip-rag') {
      config.skipRAG = true;
    }
  }

  console.log('Configuration:');
  console.log(`  Patients: ${config.patients}`);
  console.log(`  Vitals days per patient: ${config.vitalsDaysPerPatient}`);
  console.log(`  Reports per patient: ${config.reportsPerPatient}`);
  console.log(`  Skip RAG insertion: ${config.skipRAG}\n`);

  try {
    // Step 1: Seed Patients
    console.log('📋 Step 1: Seeding Patients');
    const patientIds = await seedPatients(prisma, config.patients);
    console.log('');

    // Step 2: Seed Vitals
    console.log('📊 Step 2: Seeding Vitals');
    const totalVitals = await seedVitalsForAllPatients(
      prisma,
      patientIds,
      config.vitalsDaysPerPatient
    );
    console.log('');

    // Step 3: Seed Reports
    console.log('📝 Step 3: Seeding Reports');
    if (config.skipRAG) {
      console.log('  (Skipping RAG insertion)');
    }
    const totalReports = await seedReportsForAllPatients(
      prisma,
      patientIds,
      config.reportsPerPatient
    );
    console.log('');

    // Summary
    console.log('✅ Seeding completed successfully!\n');
    console.log('Summary:');
    console.log(`  Patients: ${patientIds.length}`);
    console.log(`  Vitals: ${totalVitals}`);
    console.log(`  Reports: ${totalReports}`);
    console.log(`  Total records: ${patientIds.length + totalVitals + totalReports}`);
  } catch (error) {
    console.error('❌ Error during seeding:', error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

