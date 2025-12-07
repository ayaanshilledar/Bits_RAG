import jsPDF from 'jspdf';
import QRCode from 'qrcode';

export interface ReportData {
  patientId: string;
  patientName: string;
  diagnosis?: string;
  structuredJson: any;
  createdAt: Date;
}

export async function generatePDFReport(data: ReportData): Promise<string> {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  let yPos = margin;

  // Header
  doc.setFillColor(0, 255, 255);
  doc.rect(0, 0, pageWidth, 40, 'F');
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text('Scribe-Local', pageWidth / 2, 25, { align: 'center' });

  yPos = 50;

  // Patient Information
  doc.setTextColor(0, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('Patient Information', margin, yPos);
  yPos += 10;

  doc.setTextColor(0, 0, 0);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text(`Name: ${data.patientName}`, margin, yPos);
  yPos += 7;
  doc.text(`Patient ID: ${data.patientId}`, margin, yPos);
  yPos += 7;
  doc.text(`Date: ${new Date(data.createdAt).toLocaleDateString()}`, margin, yPos);
  yPos += 15;

  // Diagnosis
  if (data.diagnosis) {
    doc.setTextColor(0, 255, 255);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Diagnosis', margin, yPos);
    yPos += 7;

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    const diagnosisLines = doc.splitTextToSize(data.diagnosis, pageWidth - 2 * margin);
    doc.text(diagnosisLines, margin, yPos);
    yPos += diagnosisLines.length * 5 + 10;
  }

  // Structured Data
  if (data.structuredJson) {
    const json = data.structuredJson;

    // Symptoms
    if (json.symptoms && json.symptoms.length > 0) {
      doc.setTextColor(0, 255, 255);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('Symptoms', margin, yPos);
      yPos += 7;

      doc.setTextColor(0, 0, 0);
      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      json.symptoms.forEach((symptom: string) => {
        doc.text(`• ${symptom}`, margin + 5, yPos);
        yPos += 6;
      });
      yPos += 5;
    }

    // Treatment Plan
    if (json.treatmentPlan) {
      doc.setTextColor(0, 255, 255);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('Treatment Plan', margin, yPos);
      yPos += 7;

      doc.setTextColor(0, 0, 0);
      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');

      if (json.treatmentPlan.medications && json.treatmentPlan.medications.length > 0) {
        doc.text('Medications:', margin + 5, yPos);
        yPos += 6;
        json.treatmentPlan.medications.forEach((med: string) => {
          doc.text(`  • ${med}`, margin + 10, yPos);
          yPos += 6;
        });
      }

      if (json.treatmentPlan.instructions && json.treatmentPlan.instructions.length > 0) {
        doc.text('Instructions:', margin + 5, yPos);
        yPos += 6;
        json.treatmentPlan.instructions.forEach((inst: string) => {
          doc.text(`  • ${inst}`, margin + 10, yPos);
          yPos += 6;
        });
      }
      yPos += 5;
    }

    // Follow-up
    if (json.followUp) {
      doc.setTextColor(0, 255, 255);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('Follow-up', margin, yPos);
      yPos += 7;

      doc.setTextColor(0, 0, 0);
      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      if (json.followUp.date) {
        doc.text(`Date: ${json.followUp.date}`, margin, yPos);
        yPos += 6;
      }
      if (json.followUp.instructions) {
        const followUpLines = doc.splitTextToSize(
          json.followUp.instructions,
          pageWidth - 2 * margin
        );
        doc.text(followUpLines, margin, yPos);
        yPos += followUpLines.length * 5;
      }
      yPos += 5;
    }

    // Summary
    if (json.summary) {
      doc.setTextColor(0, 255, 255);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('Summary', margin, yPos);
      yPos += 7;

      doc.setTextColor(0, 0, 0);
      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      const summaryLines = doc.splitTextToSize(json.summary, pageWidth - 2 * margin);
      doc.text(summaryLines, margin, yPos);
      yPos += summaryLines.length * 5 + 10;
    }
  }

  // QR Code
  try {
    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
    const qrData = `${baseUrl}/patient?patientId=${data.patientId}`;
    const qrCodeDataURL = await QRCode.toDataURL(qrData, {
      width: 60,
      margin: 1,
    });

    doc.addImage(qrCodeDataURL, 'PNG', pageWidth - 80, pageHeight - 40, 60, 60);
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(8);
    doc.text('Scan to view digital report', pageWidth - 80, pageHeight - 20, {
      align: 'center',
    });
  } catch (error) {
    console.error('QR Code generation error:', error);
  }

  // Footer
  doc.setTextColor(100, 100, 100);
  doc.setFontSize(8);
  doc.text(
    `Generated by Scribe-Local on ${new Date().toLocaleString()}`,
    pageWidth / 2,
    pageHeight - 10,
    { align: 'center' }
  );

  // Generate blob URL
  const pdfBlob = doc.output('blob');
  const url = URL.createObjectURL(pdfBlob);
  return url;
}

