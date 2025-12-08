'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Search, FileText, BarChart3, Settings, Download } from 'lucide-react';
import ChatInterface from '@/components/ChatInterface';
import PatientCard from '@/components/PatientCard';
import PatientCharts from '@/components/PatientCharts';
import { getRecommendedQueries } from '@/lib/recommended-queries';
import axios from 'axios';

interface Patient {
  id: string;
  patientId: string;
  name: string;
  phone: string;
  age?: number | null;
  gender?: string | null;
  createdAt: Date;
  reports?: any[];
  vitals?: any[];
}

export default function DoctorPage() {
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'chat' | 'report' | 'charts'>('chat');
  const [reportNotes, setReportNotes] = useState('');
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      const response = await axios.get('/api/patients');
      if (response.data.success) {
        setPatients(response.data.patients || []);
      }
    } catch (error) {
      console.error('Error fetching patients:', error);
    }
  };

  const handleQuery = async (message: string): Promise<string> => {
    try {
      const response = await axios.post('/api/query', {
        query: message,
        mode: 'mix',
        patientId: selectedPatient?.patientId,
        role: 'doctor',
      });
      return response.data.response || 'No response received';
    } catch (error) {
      console.error('Query error:', error);
      return 'Sorry, I encountered an error processing your query.';
    }
  };

  const handleGenerateReport = async () => {
    if (!selectedPatient || !reportNotes.trim()) return;

    setIsGeneratingReport(true);
    try {
      const response = await axios.post('/api/reports/generate', {
        patientId: selectedPatient.patientId,
        doctorNotes: reportNotes,
      });

      if (response.data.success) {
        alert('Report generated successfully!');
        setReportNotes('');
        // Refresh patient data
        const patientResponse = await axios.get(`/api/patients?patientId=${selectedPatient.patientId}`);
        if (patientResponse.data.success) {
          setSelectedPatient(patientResponse.data.patient);
        }
      }
    } catch (error) {
      console.error('Report generation error:', error);
      alert('Failed to generate report');
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const handleDownloadPDF = async (reportId: string) => {
    try {
      const response = await fetch(`/api/reports/pdf?reportId=${reportId}`);
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `report-${reportId}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        alert('Failed to generate PDF');
      }
    } catch (error) {
      console.error('PDF download error:', error);
      alert('Failed to generate PDF');
    }
  };

  const filteredPatients = patients.filter((patient) =>
    patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    patient.patientId.toLowerCase().includes(searchQuery.toLowerCase())
  );


  return (
    <div className="min-h-screen bg-background text-primary">
      {/* Top Navigation */}
      <div className="bg-white border-b border-border px-6 py-4 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary flex items-center justify-center">
            <FileText className="text-white" size={20} />
          </div>
          <h1 className="text-2xl font-bold text-primary tracking-tight">Scribe-Local</h1>
        </div>
        <div className="flex items-center gap-4">
          <button className="p-2 rounded-none hover:bg-surface border border-transparent hover:border-border transition-all">
            <Settings className="text-muted" size={20} />
          </button>
          <div className="w-10 h-10 bg-secondary flex items-center justify-center">
            <User className="text-primary" size={20} />
          </div>
        </div>
      </div>

      <div className="flex h-[calc(100vh-80px)]">
        {/* Left Sidebar - Patient List */}
        <div className="w-80 bg-surface border-r border-border p-4 overflow-y-auto">
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted" size={20} />
              <input
                type="text"
                placeholder="Search patients..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-white border border-border 
                         text-primary placeholder-muted focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
              />
            </div>
          </div>

          <div className="space-y-3">
            {filteredPatients.map((patient) => (
              <PatientCard
                key={patient.id}
                patient={patient}
                onClick={() => setSelectedPatient(patient)}
              />
            ))}
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col p-6 overflow-hidden">
          {selectedPatient ? (
            <>
              {/* Patient Overview */}
              <div className="mb-6 bg-white border border-border p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-6">
                    <div className="w-16 h-16 bg-surface flex items-center justify-center border border-border">
                      <User className="text-muted" size={32} />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-primary tracking-tight">{selectedPatient.name}</h2>
                      <div className="flex items-center gap-3 text-sm text-muted mt-1 uppercase tracking-wide font-medium">
                        <span>{selectedPatient.gender || 'N/A'}</span>
                        <span className="w-1 h-1 bg-muted rounded-full"></span>
                        <span>{selectedPatient.age || 'N/A'} years</span>
                      </div>
                      <p className="text-xs text-secondary font-bold mt-2 uppercase">ID: {selectedPatient.patientId}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tabs */}
              <div className="flex gap-1 mb-6 border-b border-border">
                <button
                  onClick={() => setActiveTab('chat')}
                  className={`px-6 py-3 font-bold text-sm uppercase tracking-wide transition-all border-b-2 ${activeTab === 'chat'
                      ? 'border-secondary text-primary'
                      : 'border-transparent text-muted hover:text-primary'
                    }`}
                >
                  Analysis Chat
                </button>
                <button
                  onClick={() => setActiveTab('report')}
                  className={`px-6 py-3 font-bold text-sm uppercase tracking-wide transition-all border-b-2 ${activeTab === 'report'
                      ? 'border-secondary text-primary'
                      : 'border-transparent text-muted hover:text-primary'
                    }`}
                >
                  Generate Report
                </button>
                <button
                  onClick={() => setActiveTab('charts')}
                  className={`px-6 py-3 font-bold text-sm uppercase tracking-wide transition-all border-b-2 ${activeTab === 'charts'
                      ? 'border-secondary text-primary'
                      : 'border-transparent text-muted hover:text-primary'
                    }`}
                >
                  Charts & Vitals
                </button>
              </div>

              {/* Tab Content */}
              <div className="flex-1 overflow-hidden bg-white border border-border shadow-sm">
                {activeTab === 'chat' && (
                  <div className="h-full">
                    <ChatInterface
                      onSendMessage={handleQuery}
                      patientId={selectedPatient?.patientId}
                      useStreaming={true}
                      placeholder="Ask about patient history, trends, or medical queries..."
                      title="AI Analysis"
                      recommendedQueries={getRecommendedQueries('doctor', selectedPatient?.patientId)}
                      role="doctor"
                    />
                  </div>
                )}

                {activeTab === 'report' && (
                  <div className="h-full p-8 overflow-y-auto">
                    <h3 className="text-lg font-bold text-primary mb-4 uppercase tracking-wide">Doctor's Evaluation</h3>
                    <textarea
                      value={reportNotes}
                      onChange={(e) => setReportNotes(e.target.value)}
                      placeholder="Enter consultation notes. The AI will structure them into a formal medical report..."
                      className="w-full h-64 bg-surface border border-border p-4 
                               text-primary placeholder-muted focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary mb-6 resize-none font-sans"
                    />
                    <div className="flex justify-end">
                      <button
                        onClick={handleGenerateReport}
                        disabled={!reportNotes.trim() || isGeneratingReport}
                        className="px-8 py-4 bg-secondary text-primary font-bold uppercase tracking-wider 
                                 hover:bg-secondary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isGeneratingReport ? 'Processing...' : 'Generate Report'}
                      </button>
                    </div>

                    {/* Recent Reports */}
                    {selectedPatient.reports && selectedPatient.reports.length > 0 && (
                      <div className="mt-10 border-t border-border pt-8">
                        <h4 className="text-sm font-bold text-muted uppercase tracking-wide mb-4">History</h4>
                        <div className="space-y-3">
                          {selectedPatient.reports.slice(0, 5).map((report: any) => (
                            <div
                              key={report.id}
                              className="bg-surface border border-border p-4 flex items-center justify-between hover:border-secondary transition-colors group"
                            >
                              <div>
                                <p className="text-primary font-bold">
                                  {new Date(report.createdAt).toLocaleDateString()}
                                </p>
                                {report.diagnosis && (
                                  <p className="text-sm text-muted mt-1">{report.diagnosis}</p>
                                )}
                              </div>
                              <button
                                onClick={() => handleDownloadPDF(report.id)}
                                className="px-4 py-2 bg-white border border-border text-primary font-medium 
                                         hover:bg-secondary hover:border-secondary transition-all flex items-center gap-2 text-sm"
                              >
                                <Download size={14} />
                                PDF
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'charts' && selectedPatient && (
                  <PatientCharts patientId={selectedPatient.patientId} role="doctor" />
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-full text-muted">
              <div className="text-center">
                <div className="w-20 h-20 bg-surface rounded-none flex items-center justify-center mx-auto mb-6">
                  <User size={40} className="text-muted" />
                </div>
                <p className="text-lg font-medium">Select a patient to view records</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

