import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generatePatientId } from '@/lib/utils';

// Helper endpoint to create a patient with sample data
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, phone, address, age, gender, addSampleVitals } = body;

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

    // Add sample vitals if requested
    if (addSampleVitals) {
      const today = new Date();
      const vitalsData = [];
      
      // Generate 30 days of sample data
      for (let i = 0; i < 30; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        
        vitalsData.push({
          patientId: patient.id,
          date,
          systolic: 110 + Math.floor(Math.random() * 20), // 110-130
          diastolic: 70 + Math.floor(Math.random() * 15), // 70-85
          sugarLevels: {
            fasting: 80 + Math.floor(Math.random() * 20), // 80-100
            postprandial: 120 + Math.floor(Math.random() * 40), // 120-160
          },
          weight: 65 + (Math.random() * 10 - 5), // 60-70 kg
          heartRate: 65 + Math.floor(Math.random() * 20), // 65-85
          cholesterol: {
            ldl: 90 + Math.floor(Math.random() * 30), // 90-120
            hdl: 40 + Math.floor(Math.random() * 20), // 40-60
            triglycerides: 100 + Math.floor(Math.random() * 50), // 100-150
          },
        });
      }

      await prisma.vitals.createMany({
        data: vitalsData,
      });
    }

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

