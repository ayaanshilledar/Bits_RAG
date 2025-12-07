import { prisma } from './prisma';
import { ragClient } from './rag-api';
import { ollamaClient } from './ollama-client';
import { llmProvider } from './llm-provider';
import { mcpServer } from './mcp-server';
import axios from 'axios';

/**
 * MCP Tools for Patient and Doctor Interfaces
 * These tools provide secure access to patient data, reports, vitals, and analytics
 */

export interface MCPTool {
  name: string;
  description: string;
  inputSchema: {
    type: string;
    properties: Record<string, any>;
    required?: string[];
  };
}

export interface MCPToolResult {
  success: boolean;
  data?: any;
  error?: string;
}

// Tool Definitions
export const MCP_TOOLS: Record<string, MCPTool> = {
  getPatientData: {
    name: 'get_patient_data',
    description: 'Get patient information including demographics, reports, and vitals. For patients, only their own data. For doctors, any patient data.',
    inputSchema: {
      type: 'object',
      properties: {
        patientId: { type: 'string', description: 'Patient ID' },
        includeReports: { type: 'boolean', description: 'Include medical reports', default: true },
        includeVitals: { type: 'boolean', description: 'Include vitals data', default: true },
        role: { type: 'string', enum: ['patient', 'doctor'], description: 'User role for access control' },
        requestingPatientId: { type: 'string', description: 'If role is patient, their own patient ID for verification' },
      },
      required: ['patientId', 'role'],
    },
  },
  getPatientReports: {
    name: 'get_patient_reports',
    description: 'Get all medical reports for a patient. Patients can only see their own reports.',
    inputSchema: {
      type: 'object',
      properties: {
        patientId: { type: 'string', description: 'Patient ID' },
        limit: { type: 'number', description: 'Maximum number of reports to return', default: 10 },
        role: { type: 'string', enum: ['patient', 'doctor'], description: 'User role' },
        requestingPatientId: { type: 'string', description: 'If role is patient, their own patient ID' },
      },
      required: ['patientId', 'role'],
    },
  },
  getPatientVitals: {
    name: 'get_patient_vitals',
    description: 'Get vitals data for a patient. Supports filtering by date range and type.',
    inputSchema: {
      type: 'object',
      properties: {
        patientId: { type: 'string', description: 'Patient ID' },
        startDate: { type: 'string', description: 'Start date (ISO format)', format: 'date' },
        endDate: { type: 'string', description: 'End date (ISO format)', format: 'date' },
        limit: { type: 'number', description: 'Maximum number of records', default: 100 },
        role: { type: 'string', enum: ['patient', 'doctor'], description: 'User role' },
        requestingPatientId: { type: 'string', description: 'If role is patient, their own patient ID' },
      },
      required: ['patientId', 'role'],
    },
  },
  generateChart: {
    name: 'generate_chart',
    description: 'Generate chart data for patient vitals (glucose, blood pressure, heart rate, weight, cholesterol).',
    inputSchema: {
      type: 'object',
      properties: {
        patientId: { type: 'string', description: 'Patient ID' },
        chartType: {
          type: 'string',
          enum: ['glucose', 'blood_pressure', 'heart_rate', 'weight', 'cholesterol', 'temperature'],
          description: 'Type of chart to generate',
        },
        days: { type: 'number', description: 'Number of days to include', default: 30 },
        role: { type: 'string', enum: ['patient', 'doctor'], description: 'User role' },
        requestingPatientId: { type: 'string', description: 'If role is patient, their own patient ID' },
      },
      required: ['patientId', 'chartType', 'role'],
    },
  },
  queryPatientHistory: {
    name: 'query_patient_history',
    description: 'Query patient medical history using natural language. Uses RAG to search through reports and vitals.',
    inputSchema: {
      type: 'object',
      properties: {
        patientId: { type: 'string', description: 'Patient ID' },
        query: { type: 'string', description: 'Natural language query about patient history' },
        mode: {
          type: 'string',
          enum: ['local', 'global', 'hybrid', 'naive', 'mix', 'bypass'],
          description: 'Query mode',
          default: 'mix',
        },
        role: { type: 'string', enum: ['patient', 'doctor'], description: 'User role' },
        requestingPatientId: { type: 'string', description: 'If role is patient, their own patient ID' },
        simplified: { type: 'boolean', description: 'Use simplified language for patients', default: false },
      },
      required: ['patientId', 'query', 'role'],
    },
  },
  generateReport: {
    name: 'generate_report',
    description: 'Generate a structured medical report from doctor notes. Only available to doctors.',
    inputSchema: {
      type: 'object',
      properties: {
        patientId: { type: 'string', description: 'Patient ID' },
        doctorNotes: { type: 'string', description: 'Doctor consultation notes' },
        role: { type: 'string', enum: ['doctor'], description: 'Must be doctor role' },
      },
      required: ['patientId', 'doctorNotes', 'role'],
    },
  },
  addVitals: {
    name: 'add_vitals',
    description: 'Add vitals data for a patient. Only available to doctors.',
    inputSchema: {
      type: 'object',
      properties: {
        patientId: { type: 'string', description: 'Patient ID' },
        bloodPressure: { type: 'string', description: 'Blood pressure (e.g., "120/80")' },
        systolic: { type: 'number', description: 'Systolic pressure' },
        diastolic: { type: 'number', description: 'Diastolic pressure' },
        sugarLevels: {
          type: 'object',
          properties: {
            fasting: { type: 'number' },
            postprandial: { type: 'number' },
          },
        },
        weight: { type: 'number', description: 'Weight in kg' },
        temperature: { type: 'number', description: 'Temperature in Celsius' },
        heartRate: { type: 'number', description: 'Heart rate (bpm)' },
        cholesterol: {
          type: 'object',
          properties: {
            ldl: { type: 'number' },
            hdl: { type: 'number' },
            triglycerides: { type: 'number' },
          },
        },
        role: { type: 'string', enum: ['doctor'], description: 'Must be doctor role' },
      },
      required: ['patientId', 'role'],
    },
  },
  getAnalytics: {
    name: 'get_analytics',
    description: 'Get analytics and insights for a patient including trends, alerts, and summaries.',
    inputSchema: {
      type: 'object',
      properties: {
        patientId: { type: 'string', description: 'Patient ID' },
        analysisType: {
          type: 'string',
          enum: ['trends', 'alerts', 'summary', 'comparison'],
          description: 'Type of analysis',
        },
        role: { type: 'string', enum: ['patient', 'doctor'], description: 'User role' },
        requestingPatientId: { type: 'string', description: 'If role is patient, their own patient ID' },
      },
      required: ['patientId', 'analysisType', 'role'],
    },
  },
  searchPatients: {
    name: 'search_patients',
    description: 'Search for patients by name or ID. Only available to doctors.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Search query (name or patient ID)' },
        limit: { type: 'number', description: 'Maximum results', default: 20 },
        role: { type: 'string', enum: ['doctor'], description: 'Must be doctor role' },
      },
      required: ['query', 'role'],
    },
  },
  insertPatientDataToRAG: {
    name: 'insert_patient_data_to_rag',
    description: 'Insert patient data into RAG system for better querying. Automatically called when reports are generated.',
    inputSchema: {
      type: 'object',
      properties: {
        patientId: { type: 'string', description: 'Patient ID' },
        data: { type: 'string', description: 'Data to insert' },
        docId: { type: 'string', description: 'Document ID' },
        metadata: { type: 'object', description: 'Additional metadata' },
        role: { type: 'string', enum: ['doctor'], description: 'Must be doctor role' },
      },
      required: ['patientId', 'data', 'role'],
    },
  },
};

// Tool Implementations
export async function executeMCPTool(
  toolName: string,
  args: Record<string, any>
): Promise<MCPToolResult> {
  try {
    switch (toolName) {
      case 'get_patient_data':
        return await getPatientData(args);
      case 'get_patient_reports':
        return await getPatientReports(args);
      case 'get_patient_vitals':
        return await getPatientVitals(args);
      case 'generate_chart':
        return await generateChart(args);
      case 'query_patient_history':
        return await queryPatientHistory(args);
      case 'generate_report':
        return await generateReport(args);
      case 'add_vitals':
        return await addVitals(args);
      case 'get_analytics':
        return await getAnalytics(args);
      case 'search_patients':
        return await searchPatients(args);
      case 'insert_patient_data_to_rag':
        return await insertPatientDataToRAG(args);
      default:
        return { success: false, error: `Unknown tool: ${toolName}` };
    }
  } catch (error: any) {
    return { success: false, error: error.message || 'Unknown error' };
  }
}

// Access control helper
async function verifyAccess(
  patientId: string,
  role: string,
  requestingPatientId?: string
): Promise<boolean> {
  if (role === 'doctor') return true;
  if (role === 'patient') {
    if (!requestingPatientId) return false;
    const patient = await prisma.patient.findUnique({
      where: { patientId: requestingPatientId },
    });
    return patient?.patientId === patientId;
  }
  return false;
}

async function getPatientData(args: any): Promise<MCPToolResult> {
  const { patientId, includeReports = true, includeVitals = true, role, requestingPatientId } = args;

  if (!(await verifyAccess(patientId, role, requestingPatientId))) {
    return { success: false, error: 'Access denied' };
  }

  const patient = await prisma.patient.findUnique({
    where: { patientId },
    include: {
      reports: includeReports
        ? {
            orderBy: { createdAt: 'desc' },
            take: 10,
          }
        : false,
      vitals: includeVitals
        ? {
            orderBy: { date: 'desc' },
            take: 50,
          }
        : false,
    },
  });

  if (!patient) {
    return { success: false, error: 'Patient not found' };
  }

  return { success: true, data: patient };
}

async function getPatientReports(args: any): Promise<MCPToolResult> {
  const { patientId, limit = 10, role, requestingPatientId } = args;

  if (!(await verifyAccess(patientId, role, requestingPatientId))) {
    return { success: false, error: 'Access denied' };
  }

  const patient = await prisma.patient.findUnique({
    where: { patientId },
  });

  if (!patient) {
    return { success: false, error: 'Patient not found' };
  }

  const reports = await prisma.report.findMany({
    where: { patientId: patient.id },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });

  return { success: true, data: reports };
}

async function getPatientVitals(args: any): Promise<MCPToolResult> {
  const { patientId, startDate, endDate, limit = 100, role, requestingPatientId } = args;

  if (!(await verifyAccess(patientId, role, requestingPatientId))) {
    return { success: false, error: 'Access denied' };
  }

  const patient = await prisma.patient.findUnique({
    where: { patientId },
  });

  if (!patient) {
    return { success: false, error: 'Patient not found' };
  }

  const where: any = { patientId: patient.id };
  if (startDate || endDate) {
    where.date = {};
    if (startDate) where.date.gte = new Date(startDate);
    if (endDate) where.date.lte = new Date(endDate);
  }

  const vitals = await prisma.vitals.findMany({
    where,
    orderBy: { date: 'desc' },
    take: limit,
  });

  return { success: true, data: vitals };
}

async function generateChart(args: any): Promise<MCPToolResult> {
  const { patientId, chartType, days = 30, role, requestingPatientId } = args;

  if (!(await verifyAccess(patientId, role, requestingPatientId))) {
    return { success: false, error: 'Access denied' };
  }

  const patient = await prisma.patient.findUnique({
    where: { patientId },
  });

  if (!patient) {
    return { success: false, error: 'Patient not found' };
  }

  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const vitals = await prisma.vitals.findMany({
    where: {
      patientId: patient.id,
      date: { gte: startDate },
    },
    orderBy: { date: 'asc' },
  });

  let chartData: Array<{ date: string; value: number }> = [];

  switch (chartType) {
    case 'glucose':
      chartData = vitals
        .filter((v) => v.sugarLevels)
        .map((v) => {
          const sugars = v.sugarLevels as any;
          return {
            date: new Date(v.date).toLocaleDateString(),
            value: sugars.fasting || sugars.postprandial || 0,
          };
        });
      break;
    case 'blood_pressure':
      chartData = vitals
        .filter((v) => v.systolic)
        .map((v) => ({
          date: new Date(v.date).toLocaleDateString(),
          value: v.systolic || 0,
        }));
      break;
    case 'heart_rate':
      chartData = vitals
        .filter((v) => v.heartRate)
        .map((v) => ({
          date: new Date(v.date).toLocaleDateString(),
          value: v.heartRate || 0,
        }));
      break;
    case 'weight':
      chartData = vitals
        .filter((v) => v.weight)
        .map((v) => ({
          date: new Date(v.date).toLocaleDateString(),
          value: v.weight || 0,
        }));
      break;
    case 'cholesterol':
      chartData = vitals
        .filter((v) => v.cholesterol)
        .map((v) => {
          const chol = v.cholesterol as any;
          return {
            date: new Date(v.date).toLocaleDateString(),
            value: chol.ldl || 0,
          };
        });
      break;
    case 'temperature':
      chartData = vitals
        .filter((v) => v.temperature)
        .map((v) => ({
          date: new Date(v.date).toLocaleDateString(),
          value: v.temperature || 0,
        }));
      break;
  }

  return { success: true, data: { chartType, data: chartData } };
}

async function syncPatientDataToRAG(patientId: string): Promise<void> {
  // Skip if RAG is not enabled
  if (!ragClient.isEnabled()) {
    return;
  }
  try {
    const patient = await prisma.patient.findUnique({
      where: { patientId },
      include: {
        reports: {
          orderBy: { createdAt: 'desc' },
          take: 50, // Sync recent reports
        },
        vitals: {
          orderBy: { date: 'desc' },
          take: 100, // Sync recent vitals
        },
      },
    });

    if (!patient) return;

    // Create a comprehensive patient summary for RAG
    const patientSummary: string[] = [];
    
    patientSummary.push(`Patient Information: ${patient.name}, ${patient.age || 'N/A'} years old, ${patient.gender || 'N/A'}. Patient ID: ${patientId}.`);

    // Add reports summary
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
      });
    }

    // Add vitals summary
    if (patient.vitals.length > 0) {
      patientSummary.push(`\nRecent Vitals (${patient.vitals.length} records):`);
      const recentVitals = patient.vitals.slice(0, 10);
      recentVitals.forEach((vital) => {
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
        if (vitalsInfo.length > 0) {
          patientSummary.push(`${date}: ${vitalsInfo.join(', ')}`);
        }
      });
    }

    const patientDataText = patientSummary.join('\n');

    // Insert into RAG (only if enabled)
    if (ragClient.isEnabled()) {
      try {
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
      } catch (error) {
        // RAG is optional, continue without it
        console.warn(`Error syncing patient ${patientId} data to RAG (optional):`, error);
      }
    }
  } catch (error) {
    console.error(`Error syncing patient ${patientId} data:`, error);
  }
}

async function queryPatientHistory(args: any): Promise<MCPToolResult> {
  const { patientId, query, mode = 'mix', role, requestingPatientId, simplified = false, model } = args;

  if (!(await verifyAccess(patientId, role, requestingPatientId))) {
    return { success: false, error: 'Access denied' };
  }

  // Sync patient data to RAG if not already there (optional)
  if (ragClient.isEnabled()) {
    await syncPatientDataToRAG(patientId);
  }

  try {
    // Use MCP Server with Ollama for better responses
    const result = await mcpServer.executeTool('query_patient_data', {
      patientId,
      query,
      model: model || process.env.OLLAMA_DEFAULT_MODEL,
      useRAG: true,
    });

    // If simplified language requested for patients
    if (simplified && role === 'patient') {
      const simplifiedPrompt = `Explain the following in simple language like you would to a 12-year-old. Avoid medical jargon unless necessary. Provide actionable health tips.\n\n${result.response}`;
      
      // Use cloud model for better quality responses
      const modelToUse = model || await llmProvider.getRecommendedModel('chat');
      const simplifiedResponse = await llmProvider.chat(
        [
          {
            role: 'system',
            content: 'You are a friendly medical assistant that explains things simply.',
          },
          {
            role: 'user',
            content: simplifiedPrompt,
          },
        ],
        modelToUse
      );

      return {
        success: true,
        data: {
          response: simplifiedResponse,
          references: [],
        },
      };
    }

    return {
      success: true,
      data: {
        response: result.response,
        references: [],
      },
    };
  } catch (error: any) {
    console.error('MCP query error, falling back to RAG:', error);
    
    // Fallback to RAG if MCP fails
    let enhancedQuery = query;
    if (simplified && role === 'patient') {
      enhancedQuery = `Explain the following in simple language like you would to a 12-year-old. Avoid medical jargon unless necessary. Provide actionable health tips. Question: ${query}`;
    }

    enhancedQuery = `[Patient ID: ${patientId}] ${enhancedQuery}`;

    // Only use RAG if enabled
    if (ragClient.isEnabled()) {
      try {
        const response = await ragClient.query({
          query: enhancedQuery,
          mode,
          include_references: true,
        });
        return { success: true, data: response };
      } catch (error) {
        // RAG failed, return empty response
        console.warn('RAG query failed (optional):', error);
        return { success: true, data: { response: '', references: [] } };
      }
    }

    // RAG not enabled, return empty response
    return { success: true, data: { response: '', references: [] } };
  }
}

async function generateReport(args: any): Promise<MCPToolResult> {
  const { patientId, doctorNotes, role, model } = args;

  if (role !== 'doctor') {
    return { success: false, error: 'Only doctors can generate reports' };
  }

  try {
    // Use MCP Server with Ollama for report generation
    const result = await mcpServer.executeTool('generate_medical_report', {
      patientId,
      notes: doctorNotes,
      model: model || process.env.OLLAMA_DEFAULT_MODEL,
    });

    const patient = await prisma.patient.findUnique({
      where: { patientId },
    });

    if (!patient) {
      return { success: false, error: 'Patient not found' };
    }

    const report = await prisma.report.findFirst({
      where: { id: result.reportId },
    });

    return { success: true, data: report || result };
  } catch (error: any) {
    console.error('MCP report generation error, falling back to Ollama:', error);
    
    // Fallback to direct Ollama if MCP fails
    const patient = await prisma.patient.findUnique({
      where: { patientId },
    });

    if (!patient) {
      return { success: false, error: 'Patient not found' };
    }

    const prompt = `You are a clinical report generator. Convert the following doctor notes into a fully structured medical report. Include symptoms, diagnosis, lab-test references, treatment plan, follow-up instructions, and red-flag indicators. Output a JSON object with the following structure:
{
  "symptoms": [],
  "diagnosis": "",
  "labTests": [],
  "vitals": {},
  "treatmentPlan": {
    "medications": [],
    "instructions": [],
    "lifestyle": []
  },
  "followUp": {
    "date": "",
    "instructions": ""
  },
  "redFlags": [],
  "summary": ""
}

Doctor Notes: ${doctorNotes}`;

    // Use cloud model for report generation
    const modelToUse = model || await llmProvider.getRecommendedModel('report');
    const llmResponse = await llmProvider.generate(prompt, modelToUse, {
      temperature: 0.3,
    });

    let structuredData;
    try {
      const jsonMatch = llmResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        structuredData = JSON.parse(jsonMatch[0]);
      } else {
        structuredData = {
          symptoms: [],
          diagnosis: llmResponse,
          labTests: [],
          vitals: {},
          treatmentPlan: { medications: [], instructions: [], lifestyle: [] },
          followUp: { date: '', instructions: '' },
          redFlags: [],
          summary: llmResponse,
        };
      }
    } catch (error) {
      structuredData = {
        symptoms: [],
        diagnosis: llmResponse,
        labTests: [],
        vitals: {},
        treatmentPlan: { medications: [], instructions: [], lifestyle: [] },
        followUp: { date: '', instructions: '' },
        redFlags: [],
        summary: llmResponse,
      };
    }

    const report = await prisma.report.create({
      data: {
        patientId: patient.id,
        diagnosis: structuredData.diagnosis || '',
        structuredJson: structuredData,
      },
    });

    // Insert into RAG (optional - only if RAG is enabled)
    if (ragClient.isEnabled()) {
      try {
        await ragClient.insertText({
          text: `Patient ${patientId} - Report: ${JSON.stringify(structuredData)}`,
          doc_id: `report_${report.id}`,
          metadata: {
            source: 'doctor_report',
            category: 'medical_report',
            date: new Date().toISOString(),
            patientId,
          },
        });
      } catch (error) {
        // RAG is optional, continue without it
        console.warn('RAG insert failed (optional):', error);
      }
    }

    return { success: true, data: report };
  }
}

async function addVitals(args: any): Promise<MCPToolResult> {
  const { patientId, role, ...vitalsData } = args;

  if (role !== 'doctor') {
    return { success: false, error: 'Only doctors can add vitals' };
  }

  const patient = await prisma.patient.findUnique({
    where: { patientId },
  });

  if (!patient) {
    return { success: false, error: 'Patient not found' };
  }

  const vitals = await prisma.vitals.create({
    data: {
      patientId: patient.id,
      bloodPressure: vitalsData.bloodPressure,
      systolic: vitalsData.systolic,
      diastolic: vitalsData.diastolic,
      sugarLevels: vitalsData.sugarLevels ? JSON.parse(JSON.stringify(vitalsData.sugarLevels)) : null,
      weight: vitalsData.weight,
      temperature: vitalsData.temperature,
      heartRate: vitalsData.heartRate,
      cholesterol: vitalsData.cholesterol ? JSON.parse(JSON.stringify(vitalsData.cholesterol)) : null,
    },
  });

  return { success: true, data: vitals };
}

async function getAnalytics(args: any): Promise<MCPToolResult> {
  const { patientId, analysisType, role, requestingPatientId } = args;

  if (!(await verifyAccess(patientId, role, requestingPatientId))) {
    return { success: false, error: 'Access denied' };
  }

  const patient = await prisma.patient.findUnique({
    where: { patientId },
    include: {
      vitals: {
        orderBy: { date: 'desc' },
        take: 100,
      },
      reports: {
        orderBy: { createdAt: 'desc' },
        take: 10,
      },
    },
  });

  if (!patient) {
    return { success: false, error: 'Patient not found' };
  }

  let analytics: any = {};

  switch (analysisType) {
    case 'trends':
      analytics = {
        glucoseTrend: patient.vitals
          .filter((v) => v.sugarLevels)
          .slice(0, 30)
          .map((v) => {
            const sugars = v.sugarLevels as any;
            return { date: v.date, value: sugars.fasting || sugars.postprandial };
          }),
        bloodPressureTrend: patient.vitals
          .filter((v) => v.systolic)
          .slice(0, 30)
          .map((v) => ({ date: v.date, systolic: v.systolic, diastolic: v.diastolic })),
        weightTrend: patient.vitals
          .filter((v) => v.weight)
          .slice(0, 30)
          .map((v) => ({ date: v.date, value: v.weight })),
      };
      break;
    case 'alerts':
      const recentVitals = patient.vitals[0];
      const alerts: string[] = [];
      if (recentVitals) {
        if (recentVitals.systolic && recentVitals.systolic > 140) {
          alerts.push('High blood pressure detected');
        }
        if (recentVitals.systolic && recentVitals.systolic < 90) {
          alerts.push('Low blood pressure detected');
        }
        const sugars = recentVitals.sugarLevels as any;
        if (sugars && (sugars.fasting > 126 || sugars.postprandial > 200)) {
          alerts.push('Elevated blood sugar levels');
        }
        if (recentVitals.heartRate && recentVitals.heartRate > 100) {
          alerts.push('Elevated heart rate');
        }
      }
      analytics = { alerts, vitals: recentVitals };
      break;
    case 'summary':
      analytics = {
        totalReports: patient.reports.length,
        totalVitals: patient.vitals.length,
        latestReport: patient.reports[0] || null,
        latestVitals: patient.vitals[0] || null,
      };
      break;
    case 'comparison':
      if (patient.vitals.length >= 2) {
        const latest = patient.vitals[0];
        const previous = patient.vitals[1];
        analytics = {
          bloodPressure: {
            current: { systolic: latest.systolic, diastolic: latest.diastolic },
            previous: { systolic: previous.systolic, diastolic: previous.diastolic },
            change: {
              systolic: (latest.systolic || 0) - (previous.systolic || 0),
              diastolic: (latest.diastolic || 0) - (previous.diastolic || 0),
            },
          },
          weight: {
            current: latest.weight,
            previous: previous.weight,
            change: (latest.weight || 0) - (previous.weight || 0),
          },
        };
      }
      break;
  }

  return { success: true, data: analytics };
}

async function searchPatients(args: any): Promise<MCPToolResult> {
  const { query, limit = 20, role } = args;

  if (role !== 'doctor') {
    return { success: false, error: 'Only doctors can search patients' };
  }

  const patients = await prisma.patient.findMany({
    where: {
      OR: [
        { name: { contains: query, mode: 'insensitive' } },
        { patientId: { contains: query, mode: 'insensitive' } },
      ],
    },
    take: limit,
    orderBy: { createdAt: 'desc' },
  });

  return { success: true, data: patients };
}

async function insertPatientDataToRAG(args: any): Promise<MCPToolResult> {
  const { patientId, data, docId, metadata, role } = args;

  if (role !== 'doctor') {
    return { success: false, error: 'Only doctors can insert data to RAG' };
  }

  // Check if RAG is enabled
  if (!ragClient.isEnabled()) {
    return { success: true, data: { status: 'skipped', doc_id: docId || '', message: 'RAG is not enabled' } };
  }

  try {
    const result = await ragClient.insertText({
      text: data,
      doc_id: docId || `patient_${patientId}_${Date.now()}`,
      metadata: metadata || {
        source: 'patient_data',
        category: 'medical',
        patientId,
        date: new Date().toISOString(),
      },
    });

    return { success: true, data: result };
  } catch (error: any) {
    // RAG is optional, return success with skipped status
    console.warn('RAG insert failed (optional):', error);
    return { success: true, data: { status: 'skipped', doc_id: docId || '', error: error.message } };
  }
}

