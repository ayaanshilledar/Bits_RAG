import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ragClient } from '@/lib/rag-api';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { patientId } = body;

    if (!patientId) {
      return NextResponse.json(
        { error: 'Patient ID is required' },
        { status: 400 }
      );
    }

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

    if (!patient) {
      return NextResponse.json(
        { error: 'Patient not found' },
        { status: 404 }
      );
    }

    // Create comprehensive patient summary
    const patientSummary: string[] = [];
    
    patientSummary.push(`Patient Information: ${patient.name}, ${patient.age || 'N/A'} years old, ${patient.gender || 'N/A'}. Patient ID: ${patientId}.`);

    // Add reports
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

    // Add vitals
    if (patient.vitals.length > 0) {
      patientSummary.push(`\nRecent Vitals (${patient.vitals.length} records):`);
      const recentVitals = patient.vitals.slice(0, 20);
      recentVitals.forEach((vital) => {
        const date = new Date(vital.date).toLocaleDateString();
        const vitalsInfo: string[] = [];
        if (vital.systolic && vital.diastolic) vitalsInfo.push(`BP: ${vital.systolic}/${vital.diastolic}`);
        if (vital.sugarLevels) {
          const sugars = vital.sugarLevels as any;
          if (sugars.fasting) vitalsInfo.push(`Fasting Glucose: ${sugars.fasting} mg/dL`);
          if (sugars.postprandial) vitalsInfo.push(`Postprandial Glucose: ${sugars.postprandial} mg/dL`);
        }
        if (vital.weight) vitalsInfo.push(`Weight: ${vital.weight} kg`);
        if (vital.heartRate) vitalsInfo.push(`Heart Rate: ${vital.heartRate} bpm`);
        if (vital.temperature) vitalsInfo.push(`Temperature: ${vital.temperature}°C`);
        if (vital.cholesterol) {
          const chol = vital.cholesterol as any;
          if (chol.ldl) vitalsInfo.push(`LDL: ${chol.ldl} mg/dL`);
          if (chol.hdl) vitalsInfo.push(`HDL: ${chol.hdl} mg/dL`);
          if (chol.triglycerides) vitalsInfo.push(`Triglycerides: ${chol.triglycerides} mg/dL`);
        }
        if (vitalsInfo.length > 0) {
          patientSummary.push(`${date}: ${vitalsInfo.join(', ')}`);
        }
      });
    }

    const patientDataText = patientSummary.join('\n');

    // Insert into RAG
    const result = await ragClient.insertText({
      text: patientDataText,
      doc_id: `patient_${patientId}_summary_${Date.now()}`,
      metadata: {
        source: 'patient_data_sync',
        category: 'patient_summary',
        patientId,
        date: new Date().toISOString(),
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Patient data synced to RAG',
      doc_id: result.doc_id,
    });
  } catch (error: any) {
    console.error('RAG sync error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to sync patient data to RAG' },
      { status: 500 }
    );
  }
}

