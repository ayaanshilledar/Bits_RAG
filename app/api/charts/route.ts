import { NextRequest, NextResponse } from 'next/server';
import { executeMCPTool } from '@/lib/mcp-tools';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const patientId = searchParams.get('patientId');
    const chartType = searchParams.get('chartType') as 'glucose' | 'blood_pressure' | 'heart_rate' | 'weight' | 'cholesterol' | 'temperature';
    const role = searchParams.get('role') as 'patient' | 'doctor' || 'doctor';
    const requestingPatientId = searchParams.get('requestingPatientId');
    const days = searchParams.get('days') ? parseInt(searchParams.get('days')!) : 30;

    if (!patientId || !chartType) {
      return NextResponse.json(
        { error: 'Patient ID and chart type are required' },
        { status: 400 }
      );
    }

    const result = await executeMCPTool('generate_chart', {
      patientId,
      chartType,
      role,
      requestingPatientId: requestingPatientId || undefined,
      days,
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Failed to generate chart' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      chart: result.data,
    });
  } catch (error) {
    console.error('Chart generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate chart' },
      { status: 500 }
    );
  }
}

