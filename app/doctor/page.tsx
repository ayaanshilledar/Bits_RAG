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
    <div className="min-h-screen bg-dark-bg">
      {/* Top Navigation */}
      <div className="bg-dark-surface border-b border-dark-border px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-neon-cyan/20 flex items-center justify-center border border-neon-cyan/30">
            <FileText className="text-neon-cyan" size={20} />
          </div>
          <h1 className="text-2xl font-bold gradient-text">Scribe-Local</h1>
        </div>
        <div className="flex items-center gap-4">
          <button className="p-2 rounded-lg bg-dark-card border border-dark-border hover:border-neon-cyan transition-all">
            <Settings className="text-gray-400" size={20} />
          </button>
          <div className="w-10 h-10 rounded-full bg-neon-pink/20 flex items-center justify-center border border-neon-pink/30">
            <User className="text-neon-pink" size={20} />
          </div>
        </div>
      </div>

      <div className="flex h-[calc(100vh-80px)]">
        {/* Left Sidebar - Patient List */}
        <div className="w-80 bg-dark-surface border-r border-dark-border p-4 overflow-y-auto">
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search patients..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-dark-card border border-dark-border rounded-lg 
                         text-white placeholder-gray-500 focus:outline-none focus:border-neon-cyan"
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
        <div className="flex-1 flex flex-col p-6">
          {selectedPatient ? (
            <>
              {/* Patient Overview */}
              <div className="mb-4 bg-dark-card border border-dark-border rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-neon-cyan/20 flex items-center justify-center border border-neon-cyan/30">
                      <User className="text-neon-cyan" size={32} />
                    </div>
                    <div>
                      <h2 className="text-xl font-semibold text-white">{selectedPatient.name}</h2>
                      <p className="text-sm text-gray-400">
                        {selectedPatient.gender || 'N/A'}, {selectedPatient.age || 'N/A'} years
                      </p>
                      <p className="text-xs text-neon-cyan">ID: {selectedPatient.patientId}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tabs */}
              <div className="flex gap-2 mb-4">
                <button
                  onClick={() => setActiveTab('chat')}
                  className={`px-4 py-2 rounded-lg transition-all ${
                    activeTab === 'chat'
                      ? 'bg-neon-cyan/20 text-neon-cyan border border-neon-cyan'
                      : 'bg-dark-card text-gray-400 border border-dark-border'
                  }`}
                >
                  Chat
                </button>
                <button
                  onClick={() => setActiveTab('report')}
                  className={`px-4 py-2 rounded-lg transition-all ${
                    activeTab === 'report'
                      ? 'bg-neon-cyan/20 text-neon-cyan border border-neon-cyan'
                      : 'bg-dark-card text-gray-400 border border-dark-border'
                  }`}
                >
                  Generate Report
                </button>
                <button
                  onClick={() => setActiveTab('charts')}
                  className={`px-4 py-2 rounded-lg transition-all ${
                    activeTab === 'charts'
                      ? 'bg-neon-cyan/20 text-neon-cyan border border-neon-cyan'
                      : 'bg-dark-card text-gray-400 border border-dark-border'
                  }`}
                >
                  <BarChart3 size={18} className="inline mr-2" />
                  Charts
                </button>
              </div>

              {/* Tab Content */}
              <div className="flex-1 overflow-hidden">
                {activeTab === 'chat' && (
                  <div className="h-full">
                    <ChatInterface
                      onSendMessage={handleQuery}
                      patientId={selectedPatient?.patientId}
                      useStreaming={true}
                      placeholder="Ask about patient history, trends, or medical queries..."
                      title="Patient Chatbot"
                      recommendedQueries={getRecommendedQueries('doctor', selectedPatient?.patientId)}
                      role="doctor"
                    />
                  </div>
                )}

                {activeTab === 'report' && (
                  <div className="h-full bg-dark-surface border border-dark-border rounded-lg p-6 overflow-y-auto">
                    <h3 className="text-lg font-semibold text-neon-cyan mb-4">Generate Medical Report</h3>
                    <textarea
                      value={reportNotes}
                      onChange={(e) => setReportNotes(e.target.value)}
                      placeholder="Enter your consultation notes here. The AI will structure them into a medical report..."
                      className="w-full h-64 bg-dark-card border border-dark-border rounded-lg p-4 
                               text-white placeholder-gray-500 focus:outline-none focus:border-neon-cyan mb-4"
                    />
                    <div className="flex gap-4">
                      <button
                        onClick={handleGenerateReport}
                        disabled={!reportNotes.trim() || isGeneratingReport}
                        className="px-6 py-3 bg-neon-cyan/20 text-neon-cyan border border-neon-cyan 
                                 rounded-lg hover:bg-neon-cyan/30 transition-all disabled:opacity-50"
                      >
                        {isGeneratingReport ? 'Generating...' : 'Generate Report'}
                      </button>
                    </div>
                    
                    {/* Recent Reports */}
                    {selectedPatient.reports && selectedPatient.reports.length > 0 && (
                      <div className="mt-8">
                        <h4 className="text-md font-semibold text-neon-cyan mb-4">Recent Reports</h4>
                        <div className="space-y-3">
                          {selectedPatient.reports.slice(0, 5).map((report: any) => (
                            <div
                              key={report.id}
                              className="bg-dark-card border border-dark-border rounded-lg p-4 flex items-center justify-between"
                            >
                              <div>
                                <p className="text-white font-semibold">
                                  {new Date(report.createdAt).toLocaleDateString()}
                                </p>
                                {report.diagnosis && (
                                  <p className="text-sm text-gray-400 mt-1">{report.diagnosis}</p>
                                )}
                              </div>
                              <button
                                onClick={() => handleDownloadPDF(report.id)}
                                className="px-4 py-2 bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/30 
                                         rounded-lg hover:bg-neon-cyan/30 transition-all flex items-center gap-2"
                              >
                                <Download size={16} />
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
            <div className="flex items-center justify-center h-full text-gray-400">
              <div className="text-center">
                <User size={64} className="mx-auto mb-4 opacity-50" />
                <p>Select a patient to view their information</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

