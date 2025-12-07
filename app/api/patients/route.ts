import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generatePatientId } from '@/lib/utils';
import { executeMCPTool } from '@/lib/mcp-tools';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, phone, address, age, gender } = body;

    if (!name || !phone) {
      return NextResponse.json(
        { error: 'Name and phone are required' },
        { status: 400 }
      );
    }

    const patientId = generatePatientId();

    const patient = await prisma.patient.create({
      data: {
        patientId,
        name,
        phone,
        address,
        age,
        gender,
      },
    });

    return NextResponse.json({
      success: true,
      patient: {
        id: patient.id,
        patientId: patient.patientId,
        name: patient.name,
        phone: patient.phone,
      },
    });
  } catch (error) {
    console.error('Patient creation error:', error);
    return NextResponse.json(
      { error: 'Failed to create patient' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const patientId = searchParams.get('patientId');
    const phone = searchParams.get('phone');
    const role = searchParams.get('role') || 'doctor';
    const requestingPatientId = searchParams.get('requestingPatientId');
    const searchQuery = searchParams.get('query');

    // Search patients (doctor only)
    if (searchQuery && role === 'doctor') {
      const result = await executeMCPTool('search_patients', {
        query: searchQuery,
        role: 'doctor',
        limit: 20,
      });

      if (!result.success) {
        return NextResponse.json(
          { error: result.error || 'Failed to search patients' },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        patients: result.data,
      });
    }

    if (patientId && phone) {
      // Patient login - use direct query for authentication
      // Trim and normalize the inputs
      const normalizedPatientId = patientId.trim();
      let normalizedPhone = phone.trim();
      
      // Normalize phone: try with and without +
      const phoneWithPlus = normalizedPhone.startsWith('+') ? normalizedPhone : `+${normalizedPhone}`;
      const phoneWithoutPlus = normalizedPhone.startsWith('+') ? normalizedPhone.substring(1) : normalizedPhone;
      
      console.log('Login attempt:', { patientId: normalizedPatientId, phone: normalizedPhone, phoneWithPlus, phoneWithoutPlus });
      
      // Try to find patient - try exact match first, then try both formats
      let patient = await prisma.patient.findFirst({
        where: {
          patientId: normalizedPatientId,
          OR: [
            { phone: normalizedPhone },
            { phone: phoneWithPlus },
            { phone: phoneWithoutPlus },
          ],
        },
        include: {
          reports: {
            orderBy: { createdAt: 'desc' },
            take: 10,
          },
          vitals: {
            orderBy: { date: 'desc' },
            take: 50,
          },
        },
      });

      if (!patient) {
        console.log('Patient not found with:', { patientId: normalizedPatientId, phone: normalizedPhone });
        // Try to find by patientId only to give better error message
        const patientById = await prisma.patient.findFirst({
          where: { patientId: normalizedPatientId },
          select: { patientId: true, phone: true },
        });
        
        if (patientById) {
          return NextResponse.json(
            { error: `Invalid phone number. Expected: ${patientById.phone}` },
            { status: 404 }
          );
        }
        
        return NextResponse.json(
          { error: 'Patient not found. Please check your Patient ID and Phone number.' },
          { status: 404 }
        );
      }

      console.log('Login successful for:', patient.name);
      return NextResponse.json({
        success: true,
        patient,
      });
    } else if (patientId) {
      // Get patient by ID using MCP tool
      const result = await executeMCPTool('get_patient_data', {
        patientId,
        role: role as 'patient' | 'doctor',
        requestingPatientId: requestingPatientId || undefined,
        includeReports: true,
        includeVitals: true,
      });

      if (!result.success) {
        return NextResponse.json(
          { error: result.error || 'Patient not found' },
          { status: 404 }
        );
      }

      return NextResponse.json({
        success: true,
        patient: result.data,
      });
    } else {
      // List all patients (doctor only)
      if (role !== 'doctor') {
        return NextResponse.json(
          { error: 'Access denied' },
          { status: 403 }
        );
      }

      const patients = await prisma.patient.findMany({
        orderBy: { createdAt: 'desc' },
        take: 100,
      });

      return NextResponse.json({
        success: true,
        patients,
      });
    }
  } catch (error) {
    console.error('Patient fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch patient' },
      { status: 500 }
    );
  }
}

