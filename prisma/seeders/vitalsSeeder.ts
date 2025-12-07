import { PrismaClient } from '@prisma/client';

interface VitalsData {
  patientId: string;
  date: Date;
  bloodPressure?: string;
  systolic?: number;
  diastolic?: number;
  sugarLevels?: {
    fasting: number;
    postprandial: number;
  };
  weight?: number;
  temperature?: number;
  heartRate?: number;
  cholesterol?: {
    ldl: number;
    hdl: number;
    triglycerides: number;
  };
}

function generateRandomVitals(date: Date, baseWeight?: number): Omit<VitalsData, 'patientId' | 'date'> {
  // Generate realistic vitals with some variation
  const systolic = 90 + Math.floor(Math.random() * 60); // 90-150
  const diastolic = 60 + Math.floor(Math.random() * 30); // 60-90
  const bloodPressure = `${systolic}/${diastolic}`;
  
  const fasting = 70 + Math.floor(Math.random() * 40); // 70-110
  const postprandial = 100 + Math.floor(Math.random() * 80); // 100-180
  const sugarLevels = { fasting, postprandial };
  
  // Weight with gradual changes
  const weightVariation = (Math.random() - 0.5) * 2; // -1 to +1 kg
  const weight = baseWeight ? Math.max(50, Math.min(150, baseWeight + weightVariation)) : 60 + Math.random() * 40;
  
  const temperature = 36.5 + (Math.random() - 0.5) * 1.5; // 36-38°C
  const heartRate = 60 + Math.floor(Math.random() * 50); // 60-110 bpm
  
  const ldl = 70 + Math.floor(Math.random() * 80); // 70-150
  const hdl = 40 + Math.floor(Math.random() * 30); // 40-70
  const triglycerides = 80 + Math.floor(Math.random() * 100); // 80-180
  const cholesterol = { ldl, hdl, triglycerides };

  return {
    bloodPressure,
    systolic,
    diastolic,
    sugarLevels,
    weight: Math.round(weight * 10) / 10,
    temperature: Math.round(temperature * 10) / 10,
    heartRate,
    cholesterol,
  };
}

export async function seedVitalsForPatient(
  prisma: PrismaClient,
  patientId: string,
  days: number = 365,
  startDate?: Date
): Promise<number> {
  const patient = await prisma.patient.findUnique({
    where: { patientId },
  });

  if (!patient) {
    throw new Error(`Patient ${patientId} not found`);
  }

  const start = startDate || new Date();
  start.setDate(start.getDate() - days);
  
  const vitals: VitalsData[] = [];
  let currentWeight = 65 + Math.random() * 20; // Initial weight 65-85 kg

  // Generate vitals for each day
  for (let i = 0; i < days; i++) {
    const date = new Date(start);
    date.setDate(date.getDate() + i);
    
    // Skip some days randomly (not every day has vitals)
    if (Math.random() > 0.3) { // 70% chance of having vitals on a given day
      const vitalsData = generateRandomVitals(date, currentWeight);
      currentWeight = vitalsData.weight || currentWeight;
      
      vitals.push({
        patientId: patient.id,
        date,
        ...vitalsData,
      });
    }
  }

  // Insert in batches
  const batchSize = 100;
  let inserted = 0;

  for (let i = 0; i < vitals.length; i += batchSize) {
    const batch = vitals.slice(i, i + batchSize);
    await prisma.vitals.createMany({
      data: batch.map((v) => ({
        patientId: v.patientId,
        date: v.date,
        bloodPressure: v.bloodPressure,
        systolic: v.systolic,
        diastolic: v.diastolic,
        sugarLevels: v.sugarLevels ? JSON.parse(JSON.stringify(v.sugarLevels)) : null,
        weight: v.weight,
        temperature: v.temperature,
        heartRate: v.heartRate,
        cholesterol: v.cholesterol ? JSON.parse(JSON.stringify(v.cholesterol)) : null,
      })),
      skipDuplicates: true,
    });
    inserted += batch.length;
  }

  return inserted;
}

export async function seedVitalsForAllPatients(
  prisma: PrismaClient,
  patientIds: string[],
  daysPerPatient: number = 365
): Promise<number> {
  console.log(`Seeding vitals for ${patientIds.length} patients (${daysPerPatient} days each)...`);
  let totalVitals = 0;

  for (let i = 0; i < patientIds.length; i++) {
    const patientId = patientIds[i];
    try {
      const count = await seedVitalsForPatient(prisma, patientId, daysPerPatient);
      totalVitals += count;
      
      if ((i + 1) % 10 === 0) {
        console.log(`  Processed ${i + 1}/${patientIds.length} patients (${totalVitals} vitals total)`);
      }
    } catch (error) {
      console.error(`Error seeding vitals for patient ${patientId}:`, error);
    }
  }

  console.log(`✓ Seeded ${totalVitals} vitals records`);
  return totalVitals;
}

