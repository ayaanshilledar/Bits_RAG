import { NextRequest, NextResponse } from 'next/server';
import { executeMCPTool } from '@/lib/mcp-tools';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { patientId, doctorNotes } = body;

    if (!patientId || !doctorNotes) {
      return NextResponse.json(
        { error: 'Patient ID and doctor notes are required' },
        { status: 400 }
      );
    }

    // Use MCP tool to generate report
    const result = await executeMCPTool('generate_report', {
      patientId,
      doctorNotes,
      role: 'doctor',
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Failed to generate report' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      report: result.data,
    });
  } catch (error) {
    console.error('Report generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate report' },
      { status: 500 }
    );
  }
}

