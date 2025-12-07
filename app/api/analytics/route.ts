import { NextRequest, NextResponse } from 'next/server';
import { executeMCPTool } from '@/lib/mcp-tools';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const patientId = searchParams.get('patientId');
    const analysisType = searchParams.get('analysisType') as 'trends' | 'alerts' | 'summary' | 'comparison';
    const role = searchParams.get('role') as 'patient' | 'doctor' || 'doctor';
    const requestingPatientId = searchParams.get('requestingPatientId');

    if (!patientId || !analysisType) {
      return NextResponse.json(
        { error: 'Patient ID and analysis type are required' },
        { status: 400 }
      );
    }

    const result = await executeMCPTool('get_analytics', {
      patientId,
      analysisType,
      role,
      requestingPatientId: requestingPatientId || undefined,
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Failed to get analytics' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      analytics: result.data,
    });
  } catch (error) {
    console.error('Analytics error:', error);
    return NextResponse.json(
      { error: 'Failed to get analytics' },
      { status: 500 }
    );
  }
}

