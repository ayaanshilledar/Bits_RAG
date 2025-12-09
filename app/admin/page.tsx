// Admin Portal - Minimal Design
'use client';

import { useState, useEffect } from 'react';
import { User, Search, FileText, BarChart3, Settings, Download, Activity, MessageSquare } from 'lucide-react';
import ChatInterface from '@/components/ChatInterface';
import PatientCard from '@/components/PatientCard';
import PatientCharts from '@/components/PatientCharts';
import { getRecommendedQueries } from '@/lib/recommended-queries';
import { ThemeToggle } from '@/components/ThemeToggle';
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
      if (response.data.success) setPatients(response.data.patients || []);
    } catch (error) { console.error('Error fetching patients:', error); }
  };

  const handleQuery = async (message: string): Promise<string> => {
    try {
      const response = await axios.post('/api/query', {
        query: message, mode: 'mix', patientId: selectedPatient?.patientId, role: 'doctor'
      });
      return response.data.response || 'No response received';
    } catch (error) { console.error('Query error:', error); return 'Error processing query.'; }
  };

  const handleGenerateReport = async () => {
    if (!selectedPatient || !reportNotes.trim()) return;
    setIsGeneratingReport(true);
    try {
      const response = await axios.post('/api/reports/generate', {
        patientId: selectedPatient.patientId, doctorNotes: reportNotes,
      });
      if (response.data.success) {
        alert('Report generated!');
        setReportNotes('');
        const patientResponse = await axios.get(`/api/patients?patientId=${selectedPatient.patientId}`);
        if (patientResponse.data.success) setSelectedPatient(patientResponse.data.patient);
      }
    } catch (error) { alert('Failed to generate report'); } finally { setIsGeneratingReport(false); }
  };

  const handleDownloadPDF = async (reportId: string) => {
    try {
      const response = await fetch(`/api/reports/pdf?reportId=${reportId}`);
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = `report-${reportId}.pdf`;
        document.body.appendChild(a); a.click();
        window.URL.revokeObjectURL(url); document.body.removeChild(a);
      } else alert('Failed to generate PDF');
    } catch (error) { alert('Failed to generate PDF'); }
  };

  const filteredPatients = patients.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.patientId.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background font-sans flex flex-col h-screen overflow-hidden">
      <header className="h-16 border-b border-border/40 bg-background/80 backdrop-blur-md shrink-0 z-30">
        <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center">
            <Activity size={18} />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight leading-none">Health Console</h1>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Admin Dashboard</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <ThemeToggle />
          <button className="p-2 hover:bg-secondary rounded-full transition-colors"><Settings size={20} className="text-muted-foreground" /></button>
          <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center border border-border">
            <User size={16} className="text-muted-foreground" />
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-80 border-r border-border/40 bg-secondary/10 flex flex-col">
          <div className="p-4 border-b border-border/40">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 text-muted-foreground" size={16} />
              <input
                placeholder="Search patients..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-background border border-input rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary transition-all"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {filteredPatients.map(p => (
              <div key={p.id} onClick={() => setSelectedPatient(p)}
                className={`p-3 rounded-lg cursor-pointer transition-all ${selectedPatient?.id === p.id ? 'bg-primary text-primary-foreground shadow-sm' : 'hover:bg-secondary/50 text-foreground'}`}>
                <div className="font-medium text-sm">{p.name}</div>
                <div className={`text-xs mt-0.5 ${selectedPatient?.id === p.id ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>ID: {p.patientId}</div>
              </div>
            ))}
          </div>
        </aside>

        <main className="flex-1 overflow-hidden flex flex-col bg-background">
          {selectedPatient ? (
            <div className="flex-1 flex flex-col p-6 overflow-hidden">
              <div className="mb-6 flex items-center justify-between shrink-0">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight">{selectedPatient.name}</h2>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                    <span>{selectedPatient.gender}</span>
                    <span>•</span>
                    <span>{selectedPatient.age} years</span>
                    <span>•</span>
                    <span className="font-mono text-xs bg-secondary px-1.5 py-0.5 rounded">{selectedPatient.patientId}</span>
                  </div>
                </div>
                <div className="flex gap-1 bg-secondary/30 p-1 rounded-lg">
                  <button onClick={() => setActiveTab('chat')} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'chat' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}>Chat</button>
                  <button onClick={() => setActiveTab('report')} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'report' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}>Report</button>
                  <button onClick={() => setActiveTab('charts')} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'charts' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}>Charts</button>
                </div>
              </div>

              <div className="flex-1 border border-border/50 rounded-2xl overflow-hidden bg-background shadow-sm flex flex-col relative">
                {activeTab === 'chat' && (
                  <div className="h-full">
                    <ChatInterface
                      onSendMessage={handleQuery}
                      patientId={selectedPatient.patientId}
                      useStreaming={true}
                      placeholder="Analyze patient data..."
                      title="Clinical Intelligence"
                      recommendedQueries={getRecommendedQueries('doctor', selectedPatient.patientId)}
                      role="doctor"
                    />
                  </div>
                )}
                {activeTab === 'report' && (
                  <div className="h-full p-8 overflow-y-auto">
                    <textarea
                      value={reportNotes}
                      onChange={(e) => setReportNotes(e.target.value)}
                      placeholder="Enter clinical notes for report generation..."
                      className="w-full h-64 p-4 rounded-xl border border-input bg-secondary/10 resize-none focus:outline-none focus:ring-1 focus:ring-primary text-sm leading-relaxed"
                    />
                    <div className="flex justify-end mt-4">
                      <button onClick={handleGenerateReport} disabled={!reportNotes.trim() || isGeneratingReport} className="px-6 py-2.5 bg-primary text-primary-foreground rounded-lg font-medium text-sm hover:opacity-90 disabled:opacity-50 transition-all shadow-sm">
                        {isGeneratingReport ? 'Generating...' : 'Generate Clinical Report'}
                      </button>
                    </div>

                    <div className="mt-12 space-y-4">
                      <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Recent Reports</h3>
                      {selectedPatient.reports?.slice(0, 5).map((report: any) => (
                        <div key={report.id} className="flex items-center justify-between p-4 rounded-xl border border-border/50 hover:bg-secondary/20 transition-colors">
                          <div>
                            <div className="font-medium text-sm">{new Date(report.createdAt).toLocaleDateString()}</div>
                            <div className="text-xs text-muted-foreground mt-0.5 truncate max-w-md">{report.diagnosis || 'No primary diagnosis'}</div>
                          </div>
                          <button onClick={() => handleDownloadPDF(report.id)} className="p-2 hover:bg-secondary rounded-lg transition-colors text-muted-foreground hover:text-primary">
                            <Download size={18} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {activeTab === 'charts' && <PatientCharts patientId={selectedPatient.patientId} role="doctor" />}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground flex-col gap-4">
              <div className="w-16 h-16 rounded-2xl bg-secondary/30 flex items-center justify-center">
                <User size={32} />
              </div>
              <p>Select a patient to begin analysis</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
