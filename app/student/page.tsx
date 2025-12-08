'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { LogIn, User, FileText, BarChart3, LogOut } from 'lucide-react';
import ChatInterface from '@/components/ChatInterface';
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
      // URL encode the parameters to handle special characters
      const encodedPatientId = encodeURIComponent(patientId.trim());
      const encodedPhone = encodeURIComponent(phone.trim());

      const response = await axios.get(
        `/api/patients?patientId=${encodedPatientId}&phone=${encodedPhone}`
      );

      if (response.data.success && response.data.patient) {
        setPatient(response.data.patient);
        setIsLoggedIn(true);
      } else {
        alert('Invalid Patient ID or Phone number');
      }
    } catch (error: any) {
      console.error('Login error:', error);
      const errorMessage = error.response?.data?.error || error.message || 'Failed to login. Please check your credentials.';
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleQuery = async (message: string): Promise<string> => {
    if (!patient) return 'Please login first';

    try {
      const response = await axios.post('/api/query', {
        query: message,
        mode: 'mix',
        patientId: patient.patientId,
        role: 'patient',
        requestingPatientId: patient.patientId,
        simplified: true,
      });
      return response.data.response || 'No response received';
    } catch (error) {
      console.error('Query error:', error);
      return 'Sorry, I encountered an error processing your query.';
    }
  };


  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border border-border p-8 w-full max-w-md shadow-sm"
        >
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-primary flex items-center justify-center mx-auto mb-6">
              <User className="text-white" size={32} />
            </div>
            <h1 className="text-2xl font-bold text-primary mb-2 uppercase tracking-wide">Patient Portal</h1>
            <p className="text-muted text-sm font-medium">Login to access your medical records</p>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-primary mb-2 uppercase tracking-wide">Patient ID</label>
              <input
                type="text"
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                placeholder="Enter your Patient ID"
                className="w-full px-4 py-3 bg-white border border-border 
                         text-primary placeholder-muted focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-primary mb-2 uppercase tracking-wide">Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter your phone number"
                className="w-full px-4 py-3 bg-white border border-border 
                         text-primary placeholder-muted focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary transition-all"
              />
            </div>
            <button
              onClick={handleLogin}
              disabled={loading}
              className="w-full px-6 py-4 bg-secondary text-primary font-bold uppercase tracking-wider 
                       hover:bg-secondary/90 transition-all disabled:opacity-50 
                       flex items-center justify-center gap-2"
            >
              <LogIn size={20} />
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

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
        <div className="flex items-center gap-6">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold text-primary uppercase tracking-wide">{patient?.name}</p>
            <p className="text-xs text-muted font-bold">ID: {patient?.patientId}</p>
          </div>
          <button
            onClick={() => {
              setIsLoggedIn(false);
              setPatient(null);
              setPatientId('');
              setPhone('');
            }}
            className="p-2 rounded-none hover:bg-surface border border-transparent hover:border-border transition-all"
          >
            <LogOut className="text-muted" size={20} />
          </button>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        {/* Patient Overview */}
        <div className="mb-8 bg-white border border-border p-6 shadow-sm">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-surface flex items-center justify-center border border-border">
              <User className="text-muted" size={32} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-primary tracking-tight">{patient?.name}</h2>
              <div className="flex items-center gap-3 text-sm text-muted mt-1 uppercase tracking-wide font-medium">
                <span>{patient?.gender || 'N/A'}</span>
                <span className="w-1 h-1 bg-muted rounded-full"></span>
                <span>{patient?.age || 'N/A'} years</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-8 border-b border-border">
          <button
            onClick={() => setActiveTab('chat')}
            className={`px-6 py-3 font-bold text-sm uppercase tracking-wide transition-all border-b-2 ${activeTab === 'chat'
                ? 'border-secondary text-primary'
                : 'border-transparent text-muted hover:text-primary'
              }`}
          >
            Ask Questions
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`px-6 py-3 font-bold text-sm uppercase tracking-wide transition-all border-b-2 ${activeTab === 'reports'
                ? 'border-secondary text-primary'
                : 'border-transparent text-muted hover:text-primary'
              }`}
          >
            <FileText size={16} className="inline mr-2" />
            Reports
          </button>
          <button
            onClick={() => setActiveTab('charts')}
            className={`px-6 py-3 font-bold text-sm uppercase tracking-wide transition-all border-b-2 ${activeTab === 'charts'
                ? 'border-secondary text-primary'
                : 'border-transparent text-muted hover:text-primary'
              }`}
          >
            <BarChart3 size={16} className="inline mr-2" />
            Charts
          </button>
        </div>

        {/* Tab Content */}
        <div className="h-[calc(100vh-320px)] bg-white border border-border shadow-sm overflow-hidden">
          {activeTab === 'chat' && (
            <ChatInterface
              onSendMessage={handleQuery}
              patientId={patient?.patientId}
              useStreaming={true}
              placeholder="Ask questions about your health, reports, or medical conditions..."
              title="Health Assistant"
              recommendedQueries={getRecommendedQueries('patient', patient?.patientId)}
              role="patient"
            />
          )}

          {activeTab === 'reports' && (
            <div className="h-full bg-white p-8 overflow-y-auto">
              <h3 className="text-lg font-bold text-primary mb-6 uppercase tracking-wide">Medical Records</h3>
              {patient?.reports && patient.reports.length > 0 ? (
                <div className="space-y-4">
                  {patient.reports.map((report: any) => (
                    <div
                      key={report.id}
                      className="bg-surface border border-border p-5 hover:border-secondary transition-colors"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="text-primary font-bold">
                          Report - {new Date(report.createdAt).toLocaleDateString()}
                        </h4>
                        <span className="text-xs text-muted font-bold uppercase">
                          {new Date(report.createdAt).toLocaleTimeString()}
                        </span>
                      </div>
                      {report.diagnosis && (
                        <p className="text-muted mb-3 font-medium">
                          <span className="text-primary/70 uppercase text-xs font-bold mr-2">Diagnosis:</span>
                          {report.diagnosis}
                        </p>
                      )}
                      {report.structuredJson && typeof report.structuredJson === 'object' && (
                        <div className="text-sm text-muted leading-relaxed">
                          {report.structuredJson.summary && (
                            <p className="mt-2 text-justify">{report.structuredJson.summary}</p>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16">
                  <p className="text-muted font-medium">No medical reports available yet.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'charts' && patient && (
            <PatientCharts patientId={patient.patientId} />
          )}
        </div>
      </div>
    </div>
  );
}

