import axios from 'axios';

/**
 * Client for interacting with MCP tools
 */
class MCPClient {
  private baseURL: string;

  constructor() {
    this.baseURL = '/api/mcp';
  }

  async getAvailableTools() {
    try {
      const response = await axios.get(this.baseURL);
      return response.data;
    } catch (error) {
      console.error('Error fetching MCP tools:', error);
      throw error;
    }
  }

  async executeTool(toolName: string, args: Record<string, any>) {
    try {
      const response = await axios.post(this.baseURL, {
        toolName,
        args,
      });
      return response.data;
    } catch (error) {
      console.error(`Error executing tool ${toolName}:`, error);
      throw error;
    }
  }

  // Convenience methods
  async getPatientData(patientId: string, role: 'patient' | 'doctor', requestingPatientId?: string, options?: { includeReports?: boolean; includeVitals?: boolean }) {
    return this.executeTool('get_patient_data', {
      patientId,
      role,
      requestingPatientId,
      includeReports: options?.includeReports ?? true,
      includeVitals: options?.includeVitals ?? true,
    });
  }

  async getPatientReports(patientId: string, role: 'patient' | 'doctor', requestingPatientId?: string, limit?: number) {
    return this.executeTool('get_patient_reports', {
      patientId,
      role,
      requestingPatientId,
      limit,
    });
  }

  async getPatientVitals(patientId: string, role: 'patient' | 'doctor', requestingPatientId?: string, filters?: { startDate?: string; endDate?: string; limit?: number }) {
    return this.executeTool('get_patient_vitals', {
      patientId,
      role,
      requestingPatientId,
      ...filters,
    });
  }

  async generateChart(patientId: string, chartType: 'glucose' | 'blood_pressure' | 'heart_rate' | 'weight' | 'cholesterol' | 'temperature', role: 'patient' | 'doctor', requestingPatientId?: string, days?: number) {
    return this.executeTool('generate_chart', {
      patientId,
      chartType,
      role,
      requestingPatientId,
      days,
    });
  }

  async queryPatientHistory(patientId: string, query: string, role: 'patient' | 'doctor', requestingPatientId?: string, options?: { mode?: string; simplified?: boolean }) {
    return this.executeTool('query_patient_history', {
      patientId,
      query,
      role,
      requestingPatientId,
      mode: options?.mode || 'mix',
      simplified: options?.simplified ?? (role === 'patient'),
    });
  }

  async generateReport(patientId: string, doctorNotes: string) {
    return this.executeTool('generate_report', {
      patientId,
      doctorNotes,
      role: 'doctor',
    });
  }

  async addVitals(patientId: string, vitalsData: any) {
    return this.executeTool('add_vitals', {
      patientId,
      role: 'doctor',
      ...vitalsData,
    });
  }

  async getAnalytics(patientId: string, analysisType: 'trends' | 'alerts' | 'summary' | 'comparison', role: 'patient' | 'doctor', requestingPatientId?: string) {
    return this.executeTool('get_analytics', {
      patientId,
      analysisType,
      role,
      requestingPatientId,
    });
  }

  async searchPatients(query: string, limit?: number) {
    return this.executeTool('search_patients', {
      query,
      role: 'doctor',
      limit,
    });
  }
}

export const mcpClient = new MCPClient();

