// Student Portal - Minimal Design
'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { LogIn, User, FileText, BarChart3, LogOut, ArrowRight, Activity, Calendar, Phone } from 'lucide-react';
import ChatInterface from '@/components/ChatInterface';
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
  reports?: any[];
  vitals?: any[];
}

export default function PatientPage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [patient, setPatient] = useState<Patient | null>(null);
  const [patientId, setPatientId] = useState('');
  const [phone, setPhone] = useState('');
  const [activeTab, setActiveTab] = useState<'chat' | 'reports' | 'charts'>('chat');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!patientId.trim() || !phone.trim()) {
      alert('Please enter both Patient ID and Phone number');
      return;
    }
    setLoading(true);
    try {
      const response = await axios.get(
        `/api/patients?patientId=${encodeURIComponent(patientId.trim())}&phone=${encodeURIComponent(phone.trim())}`
      );
      if (response.data.success && response.data.patient) {
        setPatient(response.data.patient);
        setIsLoggedIn(true);
      } else {
        alert('Invalid Patient ID or Phone number');
      }
    } catch (error: any) {
      console.error('Login error:', error);
      alert(error.response?.data?.error || 'Failed to login');
    } finally {
      setLoading(false);
    }
  };

  const handleQuery = async (message: string): Promise<string> => {
    if (!patient) return 'Please login first';
    try {
      const response = await axios.post('/api/query', {
        query: message, mode: 'mix', patientId: patient.patientId, role: 'patient', requestingPatientId: patient.patientId, simplified: true
      });
      return response.data.response || 'No response received';
    } catch (error) {
      console.error('Query error:', error);
      return 'Sorry, I encountered an error.';
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm space-y-8">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Activity size={24} />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Student Portal</h1>
            <p className="text-muted-foreground">Access your medical records securely</p>
          </div>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Patient ID</label>
              <input type="text" value={patientId} onChange={(e) => setPatientId(e.target.value)}
                className="flex h-12 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50 transition-all shadow-sm"
                placeholder="e.g. PT-12345"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Phone Number</label>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
                className="flex h-12 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50 transition-all shadow-sm"
                placeholder="+971..."
              />
            </div>
            <button onClick={handleLogin} disabled={loading}
              className="w-full bg-primary text-primary-foreground h-12 rounded-md font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 mt-2 shadow-sm"
            >
              {loading ? 'Accessing...' : 'Access Records'} <ArrowRight size={16} />
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background font-sans flex flex-col">
      <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b border-border/40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary text-primary-foreground rounded-lg flex items-center justify-center">
              <Activity size={18} />
            </div>
            <span className="font-bold text-lg tracking-tight">Health Portal</span>
          </div>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium leading-none">{patient?.name}</p>
              <p className="text-xs text-muted-foreground mt-1">ID: {patient?.patientId}</p>
            </div>
            <button onClick={() => { setIsLoggedIn(false); setPatient(null); }} className="p-2 hover:bg-secondary rounded-full transition-colors">
              <LogOut size={18} className="text-muted-foreground" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-6 py-8">
        <div className="mb-8 p-6 rounded-3xl bg-secondary/30 border border-border/50">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="w-16 h-16 rounded-full bg-background flex items-center justify-center shadow-sm text-muted-foreground">
              <User size={32} />
            </div>
            <div className="text-center sm:text-left space-y-1">
              <h2 className="text-2xl font-bold">{patient?.name}</h2>
              <div className="flex items-center justify-center sm:justify-start gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1"><Calendar size={14} /> {patient?.age} years</span>
                <span>•</span>
                <span>{patient?.gender}</span>
                <span>•</span>
                <span className="flex items-center gap-1"><Phone size={14} /> {patient?.phone}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 h-[600px]">
          <div className="w-full lg:w-64 flex flex-row lg:flex-col gap-2 shrink-0 overflow-x-auto pb-4 lg:pb-0">
            <button onClick={() => setActiveTab('chat')}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${activeTab === 'chat' ? 'bg-primary text-primary-foreground shadow-md' : 'hover:bg-secondary/50 text-muted-foreground hover:text-foreground'}`}>
              <ArrowRight size={18} /> AI Assistant
            </button>
            <button onClick={() => setActiveTab('reports')}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${activeTab === 'reports' ? 'bg-primary text-primary-foreground shadow-md' : 'hover:bg-secondary/50 text-muted-foreground hover:text-foreground'}`}>
              <FileText size={18} /> Medical Reports
            </button>
            <button onClick={() => setActiveTab('charts')}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${activeTab === 'charts' ? 'bg-primary text-primary-foreground shadow-md' : 'hover:bg-secondary/50 text-muted-foreground hover:text-foreground'}`}>
              <BarChart3 size={18} /> Vitals & Trends
            </button>
          </div>

          <div className="flex-1 bg-background border border-border/50 rounded-3xl shadow-sm overflow-hidden flex flex-col">
            {activeTab === 'chat' && (
              <ChatInterface
                onSendMessage={handleQuery}
                patientId={patient?.patientId}
                useStreaming={true}
                placeholder="Ask about your health..."
                title="AI Health Assistant"
                recommendedQueries={getRecommendedQueries('patient', patient?.patientId)}
                role="patient"
              />
            )}
            {activeTab === 'reports' && (
              <div className="flex-1 p-6 overflow-y-auto space-y-4">
                <h3 className="text-lg font-semibold mb-4">Recent Reports</h3>
                {patient?.reports?.map((report: any) => (
                  <div key={report.id} className="p-5 rounded-2xl bg-secondary/20 border border-border/50 hover:border-primary/20 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                      <div className="font-medium">Medical Report</div>
                      <div className="text-xs text-muted-foreground">{new Date(report.createdAt).toLocaleDateString()}</div>
                    </div>
                    {report.diagnosis && <p className="text-sm font-medium text-foreground mb-2">Dx: {report.diagnosis}</p>}
                    {report.structuredJson?.summary && <p className="text-sm text-muted-foreground leading-relaxed">{report.structuredJson.summary}</p>}
                  </div>
                ))}
                {(!patient?.reports || patient.reports.length === 0) && (
                  <div className="text-center py-12 text-muted-foreground">No reports found</div>
                )}
              </div>
            )}
            {activeTab === 'charts' && patient && <PatientCharts patientId={patient.patientId} />}
          </div>
        </div>
      </main>
    </div>
  );
}
