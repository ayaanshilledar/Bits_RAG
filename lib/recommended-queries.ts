/**
 * Recommended queries for doctors and patients
 */

export const DOCTOR_QUERIES = [
  "What was this patient's glucose trend over the last 6 months?",
  "Show me the blood pressure readings for the last 10 visits",
  "What medications is this patient currently taking?",
  "Generate a chart comparing blood pressure readings for last 10 visits",
  "What are the main health concerns for this patient?",
  "Show me the patient's weight trend over the past year",
  "What was the latest diagnosis for this patient?",
  "Compare this patient's vitals from last month to this month",
  "What are the red flags or alerts for this patient?",
  "Show me all reports for this patient in the last 3 months",
  "What is the patient's heart rate variability?",
  "Generate a summary of this patient's medical history",
];

export const PATIENT_QUERIES = [
  "What medications am I currently taking?",
  "What was my latest diagnosis?",
  "What are my recent blood pressure readings?",
  "Show me my recent glucose levels",
  "What are my recent vitals?",
  "Explain my latest medical report in simple language",
  "What symptoms were noted in my recent visits?",
  "What follow-up instructions do I have?",
  "What is my treatment plan?",
  "Show me a summary of my health data",
  "What lifestyle recommendations do I have?",
  "What are my recent test results?",
];

export function getRecommendedQueries(role: 'doctor' | 'patient', patientId?: string): string[] {
  if (role === 'doctor') {
    return DOCTOR_QUERIES;
  } else {
    return PATIENT_QUERIES;
  }
}

