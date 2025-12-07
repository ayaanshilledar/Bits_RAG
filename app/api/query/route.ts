import { NextRequest, NextResponse } from 'next/server';
import { executeMCPTool } from '@/lib/mcp-tools';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { query, mode, conversationHistory, patientId, role, requestingPatientId, simplified } = body;

    if (!query) {
      return NextResponse.json(
        { error: 'Query is required' },
        { status: 400 }
      );
    }

    if (!patientId) {
      return NextResponse.json(
        { error: 'Patient ID is required' },
        { status: 400 }
      );
    }

    // Use MCP tool for patient history query
    const result = await executeMCPTool('query_patient_history', {
      patientId,
      query,
      mode: mode || 'mix',
      role: role || 'doctor',
      requestingPatientId,
      simplified: simplified ?? (role === 'patient'),
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Failed to process query' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      response: result.data.response,
      references: result.data.references || [],
    });
  } catch (error) {
    console.error('Query error:', error);
    return NextResponse.json(
      { error: 'Failed to process query' },
      { status: 500 }
    );
  }
}

