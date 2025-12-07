import { NextRequest, NextResponse } from 'next/server';
import { executeMCPTool } from '@/lib/mcp-tools';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { patientId, bloodPressure, systolic, diastolic, sugarLevels, weight, temperature, heartRate, cholesterol } = body;

    if (!patientId) {
      return NextResponse.json(
        { error: 'Patient ID is required' },
        { status: 400 }
      );
    }

    // Use MCP tool to add vitals
    const result = await executeMCPTool('add_vitals', {
      patientId,
      role: 'doctor',
      bloodPressure,
      systolic,
      diastolic,
      sugarLevels,
      weight,
      temperature,
      heartRate,
      cholesterol,
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Failed to create vitals' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      vitals: result.data,
    });
  } catch (error) {
    console.error('Vitals creation error:', error);
    return NextResponse.json(
      { error: 'Failed to create vitals' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const patientId = searchParams.get('patientId');
    const role = searchParams.get('role') || 'doctor';
    const requestingPatientId = searchParams.get('requestingPatientId');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : 100;

    if (!patientId) {
      return NextResponse.json(
        { error: 'Patient ID is required' },
        { status: 400 }
      );
    }

    // Use MCP tool to get vitals
    const result = await executeMCPTool('get_patient_vitals', {
      patientId,
      role: role as 'patient' | 'doctor',
      requestingPatientId: requestingPatientId || undefined,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      limit,
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Failed to fetch vitals' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      vitals: result.data,
    });
  } catch (error) {
    console.error('Vitals fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch vitals' },
      { status: 500 }
    );
  }
}

