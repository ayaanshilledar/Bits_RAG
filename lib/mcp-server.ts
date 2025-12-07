/**
 * MCP Server Implementation
 * Standard Model Context Protocol server for medical data processing
 */

import { ollamaClient } from './ollama-client';
import { llmProvider } from './llm-provider';
import { ragClient } from './rag-api';
import { prisma } from './prisma';

export interface MCPRequest {
  method: string;
  params?: Record<string, any>;
}

export interface MCPResponse {
  result?: any;
  error?: {
    code: number;
    message: string;
    data?: any;
  };
}

export interface MCPTool {
  name: string;
  description: string;
  inputSchema: any;
}

/**
 * MCP Server - Handles tool execution with Ollama LLM
 */
class MCPServer {
  private defaultModel: string;

  constructor() {
    // Prefer cloud models - will auto-detect best cloud model
    this.defaultModel = process.env.OLLAMA_DEFAULT_MODEL || 'deepseek-v3.1:671b-cloud';
  }

  /**
   * List available tools
   */
  async listTools(): Promise<MCPTool[]> {
    return [
      {
        name: 'query_patient_data',
        description: 'Query patient medical data using RAG and Ollama',
        inputSchema: {
          type: 'object',
          properties: {
            patientId: { type: 'string' },
            query: { type: 'string' },
            model: { type: 'string' },
            useRAG: { type: 'boolean', default: true },
          },
          required: ['patientId', 'query'],
        },
      },
      {
        name: 'generate_medical_report',
        description: 'Generate structured medical report from notes using Ollama',
        inputSchema: {
          type: 'object',
          properties: {
            patientId: { type: 'string' },
            notes: { type: 'string' },
            model: { type: 'string' },
          },
          required: ['patientId', 'notes'],
        },
      },
      {
        name: 'analyze_vitals',
        description: 'Analyze patient vitals and provide insights using Ollama',
        inputSchema: {
          type: 'object',
          properties: {
            patientId: { type: 'string' },
            vitals: { type: 'array' },
            model: { type: 'string' },
          },
          required: ['patientId', 'vitals'],
        },
      },
    ];
  }

  /**
   * Execute a tool with Ollama LLM
   */
  async executeTool(toolName: string, params: Record<string, any>): Promise<any> {
    switch (toolName) {
      case 'query_patient_data':
        return await this.queryPatientData(params as {
          patientId: string;
          query: string;
          model?: string;
          useRAG?: boolean;
        });
      case 'generate_medical_report':
        return await this.generateMedicalReport(params as {
          patientId: string;
          notes: string;
          model?: string;
        });
      case 'analyze_vitals':
        return await this.analyzeVitals(params as {
          patientId: string;
          vitals: any[];
          model?: string;
        });
      default:
        throw new Error(`Unknown tool: ${toolName}`);
    }
  }

  /**
   * Query patient data using RAG + Ollama
   */
  private async queryPatientData(params: {
    patientId: string;
    query: string;
    model?: string;
    useRAG?: boolean;
  }): Promise<any> {
    const { patientId, query, model, useRAG = true } = params;

    // Get patient data from database
    const patient = await prisma.patient.findUnique({
      where: { patientId },
      include: {
        reports: { take: 10, orderBy: { createdAt: 'desc' } },
        vitals: { take: 50, orderBy: { date: 'desc' } },
      },
    });

    if (!patient) {
      throw new Error('Patient not found');
    }

    let context = '';
    
    if (useRAG && ragClient.isEnabled()) {
      // Use RAG to get relevant context (optional)
      try {
        const ragResponse = await ragClient.query({
          query: `[Patient ID: ${patientId}] ${query}`,
          mode: 'mix',
          include_references: true,
        });
        context = ragResponse.response || '';
      } catch (error) {
        // RAG is optional, continue without it
        console.warn('RAG query failed (optional), using direct data:', error);
      }
    }

    // Build comprehensive context from database
    const patientContext = this.buildPatientContext(patient);
    
    // Combine contexts
    const fullContext = context 
      ? `${context}\n\nAdditional Patient Information:\n${patientContext}`
      : patientContext;

    // Use LLM Provider (prefers cloud models) to generate response
    const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
      {
        role: 'system',
        content: `You are a medical assistant helping ${patient.name} (Patient ID: ${patientId}). 
Provide clear, accurate, and helpful responses based on the patient's medical data. 
If you're speaking to a patient, use simple language. If you're speaking to a doctor, use medical terminology.`,
      },
      {
        role: 'user',
        content: `Patient Data:\n${fullContext}\n\nQuestion: ${query}`,
      },
    ];

    // Use recommended model for queries (prefers cloud)
    const modelToUse = model || await llmProvider.getRecommendedModel('query');
    const response = await llmProvider.chat(messages, modelToUse);
    
    return {
      response,
      context: fullContext,
      patientId,
    };
  }

  /**
   * Generate medical report using Ollama
   */
  private async generateMedicalReport(params: {
    patientId: string;
    notes: string;
    model?: string;
  }): Promise<any> {
    const { patientId, notes, model } = params;

    const patient = await prisma.patient.findUnique({
      where: { patientId },
    });

    if (!patient) {
      throw new Error('Patient not found');
    }

    const prompt = `You are a clinical report generator. Convert the following doctor notes into a fully structured medical report in JSON format.

Patient: ${patient.name} (${patient.age || 'N/A'} years, ${patient.gender || 'N/A'})
Patient ID: ${patientId}

Doctor Notes:
${notes}

Generate a structured medical report with the following JSON structure:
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

Return ONLY valid JSON, no additional text.`;

    // Use recommended model for report generation (prefers high-performance cloud models)
    const modelToUse = model || await llmProvider.getRecommendedModel('report');
    const response = await llmProvider.generate(prompt, modelToUse, {
      temperature: 0.3, // Lower temperature for more structured output
    });

    // Parse JSON from response
    let structuredData;
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        structuredData = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found in response');
      }
    } catch (error) {
      // Fallback: create basic structure
      structuredData = {
        symptoms: [],
        diagnosis: response,
        labTests: [],
        vitals: {},
        treatmentPlan: { medications: [], instructions: [], lifestyle: [] },
        followUp: { date: '', instructions: '' },
        redFlags: [],
        summary: response,
      };
    }

    // Save to database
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
            patientId,
            date: new Date().toISOString(),
          },
        });
      } catch (error) {
        // RAG is optional, continue without it
        console.warn('RAG insert failed (optional):', error);
      }
    }

    return {
      reportId: report.id,
      structuredData,
      summary: structuredData.summary,
    };
  }

  /**
   * Analyze vitals using Ollama
   */
  private async analyzeVitals(params: {
    patientId: string;
    vitals: any[];
    model?: string;
  }): Promise<any> {
    const { patientId, vitals, model } = params;

    const vitalsSummary = vitals.map((v) => {
      const info: string[] = [];
      if (v.systolic && v.diastolic) info.push(`BP: ${v.systolic}/${v.diastolic}`);
      if (v.sugarLevels) {
        const sugars = v.sugarLevels as any;
        if (sugars.fasting) info.push(`Fasting: ${sugars.fasting}`);
        if (sugars.postprandial) info.push(`Postprandial: ${sugars.postprandial}`);
      }
      if (v.weight) info.push(`Weight: ${v.weight}kg`);
      if (v.heartRate) info.push(`HR: ${v.heartRate}bpm`);
      return `${new Date(v.date).toLocaleDateString()}: ${info.join(', ')}`;
    }).join('\n');

    const prompt = `Analyze the following patient vitals data and provide insights:

${vitalsSummary}

Provide:
1. Trends observed
2. Any concerning values
3. Recommendations
4. Overall health assessment

Format your response in clear, structured markdown.`;

    // Use recommended model for analysis (prefers cloud models)
    const modelToUse = model || await llmProvider.getRecommendedModel('analysis');
    const analysis = await llmProvider.generate(prompt, modelToUse);

    return {
      analysis,
      vitalsCount: vitals.length,
    };
  }

  /**
   * Build patient context string from database
   */
  private buildPatientContext(patient: any): string {
    const context: string[] = [];
    
    context.push(`Patient: ${patient.name}, ${patient.age || 'N/A'} years, ${patient.gender || 'N/A'}`);
    context.push(`Patient ID: ${patient.patientId}`);

    if (patient.reports && patient.reports.length > 0) {
      context.push(`\nMedical Reports (${patient.reports.length}):`);
      patient.reports.slice(0, 5).forEach((report: any, idx: number) => {
        const json = report.structuredJson as any;
        const date = new Date(report.createdAt).toLocaleDateString();
        context.push(`\nReport ${idx + 1} (${date}):`);
        if (report.diagnosis) context.push(`  Diagnosis: ${report.diagnosis}`);
        if (json?.symptoms?.length > 0) context.push(`  Symptoms: ${json.symptoms.join(', ')}`);
        if (json?.treatmentPlan?.medications?.length > 0) {
          const meds = json.treatmentPlan.medications.map((m: any) => typeof m === 'string' ? m : m.name).join(', ');
          context.push(`  Medications: ${meds}`);
        }
        if (json?.summary) context.push(`  Summary: ${json.summary}`);
      });
    }

    if (patient.vitals && patient.vitals.length > 0) {
      context.push(`\nRecent Vitals (${patient.vitals.length} records):`);
      patient.vitals.slice(0, 10).forEach((vital: any) => {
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
        if (info.length > 0) {
          context.push(`  ${date}: ${info.join(', ')}`);
        }
      });
    }

    return context.join('\n');
  }
}

export const mcpServer = new MCPServer();

