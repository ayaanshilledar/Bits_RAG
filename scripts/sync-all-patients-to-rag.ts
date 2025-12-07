import { PrismaClient } from '@prisma/client';
import { ragClient } from '../lib/rag-api';

const prisma = new PrismaClient();

async function syncPatientToRAG(patientId: string) {
  try {
    const patient = await prisma.patient.findUnique({
      where: { patientId },
      include: {
        reports: {
          orderBy: { createdAt: 'desc' },
          take: 50,
        },
        vitals: {
          orderBy: { date: 'desc' },
          take: 100,
        },
      },
    });

    if (!patient) return;

    const patientSummary: string[] = [];
    
    patientSummary.push(`Patient Information: ${patient.name}, ${patient.age || 'N/A'} years old, ${patient.gender || 'N/A'}. Patient ID: ${patientId}.`);

    if (patient.reports.length > 0) {
      patientSummary.push(`\nMedical Reports (${patient.reports.length} total):`);
      patient.reports.forEach((report, idx) => {
        const json = report.structuredJson as any;
        const date = new Date(report.createdAt).toLocaleDateString();
        patientSummary.push(`\nReport ${idx + 1} (${date}):`);
        if (report.diagnosis) patientSummary.push(`Diagnosis: ${report.diagnosis}`);
        if (json?.symptoms?.length > 0) patientSummary.push(`Symptoms: ${json.symptoms.join(', ')}`);
        if (json?.treatmentPlan?.medications?.length > 0) {
          const meds = json.treatmentPlan.medications.map((m: any) => typeof m === 'string' ? m : m.name).join(', ');
          patientSummary.push(`Medications: ${meds}`);
        }
        if (json?.summary) patientSummary.push(`Summary: ${json.summary}`);
        if (json?.followUp?.instructions) patientSummary.push(`Follow-up: ${json.followUp.instructions}`);
      });
    }

    if (patient.vitals.length > 0) {
      patientSummary.push(`\nRecent Vitals (${patient.vitals.length} records):`);
      patient.vitals.slice(0, 20).forEach((vital) => {
        const date = new Date(vital.date).toLocaleDateString();
        const vitalsInfo: string[] = [];
        if (vital.systolic && vital.diastolic) vitalsInfo.push(`BP: ${vital.systolic}/${vital.diastolic}`);
        if (vital.sugarLevels) {
          const sugars = vital.sugarLevels as any;
          if (sugars.fasting) vitalsInfo.push(`Fasting Glucose: ${sugars.fasting}`);
          if (sugars.postprandial) vitalsInfo.push(`Postprandial Glucose: ${sugars.postprandial}`);
        }
        if (vital.weight) vitalsInfo.push(`Weight: ${vital.weight} kg`);
        if (vital.heartRate) vitalsInfo.push(`Heart Rate: ${vital.heartRate} bpm`);
        if (vital.temperature) vitalsInfo.push(`Temperature: ${vital.temperature}°C`);
        if (vital.cholesterol) {
          const chol = vital.cholesterol as any;
          if (chol.ldl) vitalsInfo.push(`LDL: ${chol.ldl}`);
          if (chol.hdl) vitalsInfo.push(`HDL: ${chol.hdl}`);
          if (chol.triglycerides) vitalsInfo.push(`Triglycerides: ${chol.triglycerides}`);
        }
        if (vitalsInfo.length > 0) {
          patientSummary.push(`${date}: ${vitalsInfo.join(', ')}`);
        }
      });
    }

    const patientDataText = patientSummary.join('\n');

    await ragClient.insertText({
      text: patientDataText,
      doc_id: `patient_${patientId}_summary`,
      metadata: {
        source: 'patient_data_sync',
        category: 'patient_summary',
        patientId,
        date: new Date().toISOString(),
      },
    });

    return true;
  } catch (error) {
    console.error(`Error syncing patient ${patientId}:`, error);
    return false;
  }
}

async function main() {
  const limit = process.argv[2] ? parseInt(process.argv[2]) : 50;
  
  console.log(`Syncing up to ${limit} patients to RAG...\n`);

  const patients = await prisma.patient.findMany({
    take: limit,
    orderBy: { createdAt: 'desc' },
    select: { patientId: true, name: true },
  });

  let synced = 0;
  for (let i = 0; i < patients.length; i++) {
    const patient = patients[i];
    const success = await syncPatientToRAG(patient.patientId);
    if (success) synced++;
    
    if ((i + 1) % 10 === 0) {
      console.log(`  Synced ${i + 1}/${patients.length} patients`);
    }
  }

  console.log(`\n✓ Synced ${synced}/${patients.length} patients to RAG`);
  await prisma.$disconnect();
}

main();

