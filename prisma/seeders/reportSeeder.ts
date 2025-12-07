import { PrismaClient } from '@prisma/client';

// Optional RAG client - only import if needed
let ragClient: any = null;
async function getRAGClient() {
  if (ragClient === null) {
    try {
      const ragModule = await import('../../lib/rag-api');
      ragClient = ragModule.ragClient;
    } catch (error) {
      console.warn('RAG client not available, skipping RAG insertion');
      ragClient = false; // Mark as unavailable
    }
  }
  return ragClient;
}

const diagnoses = [
  'Type 2 Diabetes Mellitus',
  'Hypertension',
  'Hyperlipidemia',
  'Asthma',
  'Chronic Obstructive Pulmonary Disease (COPD)',
  'Coronary Artery Disease',
  'Osteoarthritis',
  'Rheumatoid Arthritis',
  'Hypothyroidism',
  'Hyperthyroidism',
  'Anxiety Disorder',
  'Depression',
  'Migraine',
  'Gastroesophageal Reflux Disease (GERD)',
  'Chronic Kidney Disease',
  'Anemia',
  'Osteoporosis',
  'Sleep Apnea',
  'Atrial Fibrillation',
  'Heart Failure',
];

const symptoms = [
  ['Fatigue', 'Increased thirst', 'Frequent urination'],
  ['Headache', 'Dizziness', 'Chest pain'],
  ['Chest pain', 'Shortness of breath'],
  ['Wheezing', 'Shortness of breath', 'Cough'],
  ['Chronic cough', 'Shortness of breath', 'Wheezing'],
  ['Chest pain', 'Shortness of breath', 'Fatigue'],
  ['Joint pain', 'Stiffness', 'Reduced mobility'],
  ['Joint pain', 'Swelling', 'Morning stiffness'],
  ['Fatigue', 'Weight gain', 'Cold intolerance'],
  ['Weight loss', 'Nervousness', 'Heat intolerance'],
  ['Worry', 'Restlessness', 'Difficulty concentrating'],
  ['Sadness', 'Loss of interest', 'Fatigue'],
  ['Headache', 'Nausea', 'Sensitivity to light'],
  ['Heartburn', 'Regurgitation', 'Chest pain'],
  ['Fatigue', 'Swelling', 'Changes in urination'],
  ['Fatigue', 'Weakness', 'Pale skin'],
  ['Back pain', 'Loss of height', 'Stooped posture'],
  ['Loud snoring', 'Daytime sleepiness', 'Morning headache'],
  ['Palpitations', 'Shortness of breath', 'Fatigue'],
  ['Shortness of breath', 'Fatigue', 'Swelling'],
];

const medications = [
  ['Metformin', 'Glipizide'],
  ['Lisinopril', 'Amlodipine'],
  ['Atorvastatin', 'Simvastatin'],
  ['Albuterol', 'Fluticasone'],
  ['Tiotropium', 'Salbutamol'],
  ['Aspirin', 'Atorvastatin', 'Metoprolol'],
  ['Ibuprofen', 'Acetaminophen'],
  ['Methotrexate', 'Prednisone'],
  ['Levothyroxine'],
  ['Methimazole'],
  ['Sertraline', 'Buspirone'],
  ['Fluoxetine', 'Sertraline'],
  ['Sumatriptan', 'Ibuprofen'],
  ['Omeprazole', 'Ranitidine'],
  ['ACE Inhibitor', 'Diuretic'],
  ['Iron supplement', 'Folic acid'],
  ['Calcium', 'Vitamin D', 'Bisphosphonate'],
  ['CPAP therapy'],
  ['Warfarin', 'Metoprolol'],
  ['ACE Inhibitor', 'Beta blocker', 'Diuretic'],
];

const instructions = [
  ['Monitor blood glucose daily', 'Follow diabetic diet', 'Exercise regularly'],
  ['Monitor blood pressure', 'Reduce sodium intake', 'Exercise regularly'],
  ['Low-fat diet', 'Regular exercise', 'Annual lipid panel'],
  ['Avoid triggers', 'Use inhaler as prescribed', 'Annual flu shot'],
  ['Quit smoking', 'Pulmonary rehabilitation', 'Annual flu shot'],
  ['Low-sodium diet', 'Regular exercise', 'Cardiac rehabilitation'],
  ['Physical therapy', 'Weight management', 'Low-impact exercise'],
  ['Physical therapy', 'Joint protection', 'Regular exercise'],
  ['Take medication daily', 'Annual thyroid function test'],
  ['Take medication daily', 'Regular thyroid function tests'],
  ['Therapy sessions', 'Stress management', 'Regular exercise'],
  ['Therapy sessions', 'Medication compliance', 'Regular exercise'],
  ['Identify triggers', 'Stress management', 'Adequate sleep'],
  ['Avoid trigger foods', 'Elevate head of bed', 'Weight management'],
  ['Low-protein diet', 'Monitor kidney function', 'Blood pressure control'],
  ['Iron-rich diet', 'Take supplements with food', 'Follow-up blood work'],
  ['Calcium-rich diet', 'Weight-bearing exercise', 'Fall prevention'],
  ['Use CPAP nightly', 'Weight management', 'Avoid alcohol before bed'],
  ['Monitor heart rate', 'Take anticoagulant as prescribed', 'Regular checkups'],
  ['Low-sodium diet', 'Fluid restriction', 'Daily weight monitoring'],
];

function generateReportData(diagnosisIndex: number): any {
  const diagnosis = diagnoses[diagnosisIndex];
  const symptomList = symptoms[diagnosisIndex] || ['General symptoms'];
  const medicationList = medications[diagnosisIndex] || ['Prescribed medication'];
  const instructionList = instructions[diagnosisIndex] || ['Follow-up as needed'];

  // Generate follow-up date (2-12 weeks from now)
  const followUpWeeks = 2 + Math.floor(Math.random() * 10);
  const followUpDate = new Date();
  followUpDate.setDate(followUpDate.getDate() + followUpWeeks * 7);

  return {
    symptoms: symptomList,
    diagnosis,
    labTests: [
      'Complete Blood Count (CBC)',
      'Comprehensive Metabolic Panel (CMP)',
      'Lipid Panel',
    ],
    vitals: {
      bloodPressure: '120/80',
      heartRate: 72,
      temperature: 36.6,
    },
    treatmentPlan: {
      medications: medicationList.map((med) => ({
        name: med,
        dosage: 'As prescribed',
        frequency: 'Daily',
      })),
      instructions: instructionList,
      lifestyle: [
        'Maintain healthy diet',
        'Regular exercise',
        'Adequate sleep',
        'Stress management',
      ],
    },
    followUp: {
      date: followUpDate.toISOString().split('T')[0],
      instructions: `Follow-up appointment in ${followUpWeeks} weeks. Continue current treatment plan.`,
    },
    redFlags: [
      'Seek immediate medical attention if symptoms worsen',
      'Contact doctor if experiencing severe side effects',
    ],
    summary: `Patient diagnosed with ${diagnosis}. Treatment plan includes ${medicationList.join(', ')}. Patient advised to follow lifestyle modifications and return for follow-up in ${followUpWeeks} weeks.`,
  };
}

export async function seedReportsForPatient(
  prisma: PrismaClient,
  patientId: string,
  count: number = 10
): Promise<number> {
  const patient = await prisma.patient.findUnique({
    where: { patientId },
  });

  if (!patient) {
    throw new Error(`Patient ${patientId} not found`);
  }

  const reports = [];
  const startDate = new Date();
  startDate.setMonth(startDate.getMonth() - 12); // Last 12 months

  for (let i = 0; i < count; i++) {
    const reportDate = new Date(startDate);
    reportDate.setDate(reportDate.getDate() + Math.floor((365 / count) * i));
    
    const diagnosisIndex = Math.floor(Math.random() * diagnoses.length);
    const structuredData = generateReportData(diagnosisIndex);

    reports.push({
      patientId: patient.id,
      diagnosis: structuredData.diagnosis,
      structuredJson: structuredData,
      createdAt: reportDate,
      structuredData, // Keep reference for RAG insertion
    });
  }

  // Insert reports
  let inserted = 0;
  for (const report of reports) {
    try {
      const { structuredData, ...reportData } = report as any;
      const created = await prisma.report.create({
        data: reportData,
      });
      inserted++;

      // Insert into RAG system (if available)
      const client = await getRAGClient();
      if (client && structuredData) {
        try {
          await client.insertText({
            text: `Patient ${patientId} - Report: ${JSON.stringify(structuredData)}`,
            doc_id: `report_${created.id}`,
            metadata: {
              source: 'doctor_report',
              category: 'medical_report',
              date: report.createdAt.toISOString(),
              patientId,
            },
          });
        } catch (ragError) {
          console.warn(`Failed to insert report ${created.id} into RAG:`, ragError);
        }
      }
    } catch (error) {
      console.error(`Error creating report for patient ${patientId}:`, error);
    }
  }

  return inserted;
}

export async function seedReportsForAllPatients(
  prisma: PrismaClient,
  patientIds: string[],
  reportsPerPatient: number = 10
): Promise<number> {
  console.log(`Seeding reports for ${patientIds.length} patients (${reportsPerPatient} reports each)...`);
  let totalReports = 0;

  for (let i = 0; i < patientIds.length; i++) {
    const patientId = patientIds[i];
    try {
      const count = await seedReportsForPatient(prisma, patientId, reportsPerPatient);
      totalReports += count;
      
      if ((i + 1) % 10 === 0) {
        console.log(`  Processed ${i + 1}/${patientIds.length} patients (${totalReports} reports total)`);
      }
    } catch (error) {
      console.error(`Error seeding reports for patient ${patientId}:`, error);
    }
  }

  console.log(`✓ Seeded ${totalReports} reports`);
  return totalReports;
}

