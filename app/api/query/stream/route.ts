import { NextRequest } from 'next/server';
import { ollamaClient } from '@/lib/ollama-client';
import { llmProvider } from '@/lib/llm-provider';
import { prisma } from '@/lib/prisma';
import { ragClient } from '@/lib/rag-api';

/**
 * Streaming query endpoint
 * Returns SSE (Server-Sent Events) stream for real-time responses
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { query, mode, conversationHistory, patientId, role, requestingPatientId, simplified } = body;

    if (!query) {
      return new Response(
        JSON.stringify({ error: 'Query is required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (!patientId) {
      return new Response(
        JSON.stringify({ error: 'Patient ID is required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Create a readable stream for SSE
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          // Get patient data
          const patient = await prisma.patient.findUnique({
            where: { patientId },
            include: {
              reports: { take: 10, orderBy: { createdAt: 'desc' } },
              vitals: { take: 50, orderBy: { date: 'desc' } },
            },
          });

          if (!patient) {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: 'Patient not found' })}\n\n`));
            controller.close();
            return;
          }

          // Sync patient data to RAG (optional - only if RAG is enabled)
          if (ragClient.isEnabled()) {
            try {
              const reports = await prisma.report.findMany({
                where: { patientId: patient.id },
                orderBy: { createdAt: 'desc' },
                take: 20,
              });

              const vitals = await prisma.vitals.findMany({
                where: { patientId: patient.id },
                orderBy: { date: 'desc' },
                take: 50,
              });

              const patientSummary = `Patient ${patientId} (${patient.name}):
Age: ${patient.age || 'N/A'}, Gender: ${patient.gender || 'N/A'}

Recent Reports (${reports.length}):
${reports.map((r, idx) => {
  const json = r.structuredJson as any;
  return `${idx + 1}. ${new Date(r.createdAt).toLocaleDateString()}: ${r.diagnosis || 'No diagnosis'}
     Symptoms: ${json?.symptoms?.join(', ') || 'None'}
     Medications: ${json?.treatmentPlan?.medications?.map((m: any) => typeof m === 'string' ? m : m.name).join(', ') || 'None'}`;
}).join('\n')}

Recent Vitals (${vitals.length}):
${vitals.slice(0, 10).map(v => {
  const info: string[] = [];
  if (v.systolic && v.diastolic) info.push(`BP: ${v.systolic}/${v.diastolic}`);
  if (v.sugarLevels) {
    const sugars = v.sugarLevels as any;
    if (sugars.fasting) info.push(`Glucose (fasting): ${sugars.fasting}`);
    if (sugars.postprandial) info.push(`Glucose (postprandial): ${sugars.postprandial}`);
  }
  if (v.weight) info.push(`Weight: ${v.weight}kg`);
  return `${new Date(v.date).toLocaleDateString()}: ${info.join(', ')}`;
}).join('\n')}`;

              await ragClient.insertText({
                text: patientSummary,
                doc_id: `patient_${patientId}_summary`,
                metadata: {
                  source: 'patient_summary',
                  category: 'patient_data',
                  patientId,
                  date: new Date().toISOString(),
                },
              });
            } catch (error) {
              // RAG is optional, continue without it
              console.warn('RAG sync warning (optional):', error);
            }
          }

          // Get RAG context (optional - only if RAG is enabled)
          let context = '';
          if (ragClient.isEnabled()) {
            try {
              const ragResponse = await ragClient.query({
                query: `[Patient ID: ${patientId}] ${query}`,
                mode: mode || 'mix',
                include_references: true,
              });
              context = ragResponse.response || '';
            } catch (error) {
              // RAG is optional, continue without it
              console.warn('RAG query warning (optional):', error);
            }
          }

          // Build comprehensive patient context from database
          const patientContextParts: string[] = [];
          
          patientContextParts.push(`Patient: ${patient.name}, ${patient.age || 'N/A'} years, ${patient.gender || 'N/A'}`);
          patientContextParts.push(`Patient ID: ${patientId}`);

          // Add reports
          if (patient.reports && patient.reports.length > 0) {
            patientContextParts.push(`\nMedical Reports (${patient.reports.length}):`);
            patient.reports.slice(0, 10).forEach((report: any, idx: number) => {
              const json = report.structuredJson as any;
              const date = new Date(report.createdAt).toLocaleDateString();
              patientContextParts.push(`\nReport ${idx + 1} (${date}):`);
              if (report.diagnosis) patientContextParts.push(`  Diagnosis: ${report.diagnosis}`);
              if (json?.symptoms?.length > 0) {
                patientContextParts.push(`  Symptoms: ${json.symptoms.join(', ')}`);
              }
              if (json?.treatmentPlan?.medications?.length > 0) {
                const meds = json.treatmentPlan.medications.map((m: any) => typeof m === 'string' ? m : m.name).join(', ');
                patientContextParts.push(`  Medications: ${meds}`);
              }
              if (json?.labTests?.length > 0) {
                patientContextParts.push(`  Lab Tests: ${json.labTests.join(', ')}`);
              }
              if (json?.summary) {
                patientContextParts.push(`  Summary: ${json.summary}`);
              }
            });
          }

          // Add vitals
          if (patient.vitals && patient.vitals.length > 0) {
            patientContextParts.push(`\nRecent Vitals (${patient.vitals.length} records):`);
            patient.vitals.slice(0, 20).forEach((vital: any) => {
              const date = new Date(vital.date).toLocaleDateString();
              const info: string[] = [];
              if (vital.systolic && vital.diastolic) info.push(`BP: ${vital.systolic}/${vital.diastolic}`);
              if (vital.sugarLevels) {
                const sugars = vital.sugarLevels as any;
                if (sugars.fasting) info.push(`Glucose (fasting): ${sugars.fasting}`);
                if (sugars.postprandial) info.push(`Glucose (postprandial): ${sugars.postprandial}`);
              }
              if (vital.weight) info.push(`Weight: ${vital.weight}kg`);
              if (vital.heartRate) info.push(`HR: ${vital.heartRate}bpm`);
              if (vital.temperature) info.push(`Temp: ${vital.temperature}°C`);
              if (info.length > 0) {
                patientContextParts.push(`  ${date}: ${info.join(', ')}`);
              }
            });
          }

          const patientContext = patientContextParts.join('\n');
          const fullContext = context 
            ? `${context}\n\n=== COMPLETE PATIENT DATA FROM DATABASE ===\n${patientContext}`
            : `=== COMPLETE PATIENT DATA FROM DATABASE ===\n${patientContext}`;

          // Prepare messages with comprehensive patient data
          const systemPrompt = simplified && role === 'patient'
            ? `You are a friendly medical assistant helping ${patient.name} (Patient ID: ${patientId}). You have access to their complete medical records including reports, vitals, medications, and lab results. Explain things in simple language like you would to a 12-year-old. Avoid medical jargon unless necessary. Provide actionable health tips based on their actual medical data.`
            : `You are a medical assistant helping ${patient.name} (Patient ID: ${patientId}). You have access to their complete medical records from the database including all reports, vitals, medications, lab tests, and treatment plans. Provide clear, accurate, and helpful responses based on this actual patient data. If you're speaking to a patient, use simple language. If you're speaking to a doctor, use medical terminology.`;

          const messages = [
            { role: 'system' as const, content: systemPrompt },
            { role: 'user' as const, content: `You have access to the following complete patient medical data from the database:\n\n${fullContext}\n\nQuestion: ${query}\n\nPlease answer based on the actual patient data provided above. If the data contains the information needed to answer, use it. If not, say what information is missing.` },
          ];

          // Stream response using Ollama
          const modelToUse = await llmProvider.getRecommendedModel('query');
          
          // Send initial message
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'start', model: modelToUse })}\n\n`));

          // Stream chunks
          for await (const chunk of ollamaClient.chatStream(messages, modelToUse)) {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'chunk', content: chunk })}\n\n`));
          }

          // Send completion
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'done' })}\n\n`));
          controller.close();

        } catch (error: any) {
          console.error('Streaming error:', error);
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'error', error: error.message })}\n\n`));
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error: any) {
    console.error('Query stream error:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to process query' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}

