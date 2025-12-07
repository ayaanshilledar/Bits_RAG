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
      <div className="min-h-screen bg-dark-bg flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-dark-card border border-dark-border rounded-lg p-8 w-full max-w-md"
        >
          <div className="text-center mb-6">
            <div className="w-16 h-16 rounded-full bg-neon-pink/20 flex items-center justify-center border border-neon-pink/30 mx-auto mb-4">
              <User className="text-neon-pink" size={32} />
            </div>
            <h1 className="text-2xl font-bold gradient-text mb-2">Patient Portal</h1>
            <p className="text-gray-400">Login to access your medical records</p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-2">Patient ID</label>
              <input
                type="text"
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                placeholder="Enter your Patient ID"
                className="w-full px-4 py-3 bg-dark-surface border border-dark-border rounded-lg 
                         text-white placeholder-gray-500 focus:outline-none focus:border-neon-pink"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-2">Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter your phone number"
                className="w-full px-4 py-3 bg-dark-surface border border-dark-border rounded-lg 
                         text-white placeholder-gray-500 focus:outline-none focus:border-neon-pink"
              />
            </div>
            <button
              onClick={handleLogin}
              disabled={loading}
              className="w-full px-6 py-3 bg-neon-pink/20 text-neon-pink border border-neon-pink/30 
                       rounded-lg hover:bg-neon-pink/30 transition-all disabled:opacity-50 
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
    <div className="min-h-screen bg-dark-bg">
      {/* Top Navigation */}
      <div className="bg-dark-surface border-b border-dark-border px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-neon-pink/20 flex items-center justify-center border border-neon-pink/30">
            <FileText className="text-neon-pink" size={20} />
          </div>
          <h1 className="text-2xl font-bold gradient-text">Scribe-Local</h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm text-white font-semibold">{patient?.name}</p>
            <p className="text-xs text-gray-400">ID: {patient?.patientId}</p>
          </div>
          <button
            onClick={() => {
              setIsLoggedIn(false);
              setPatient(null);
              setPatientId('');
              setPhone('');
            }}
            className="p-2 rounded-lg bg-dark-card border border-dark-border hover:border-neon-pink transition-all"
          >
            <LogOut className="text-gray-400" size={20} />
          </button>
        </div>
      </div>

      <div className="container mx-auto px-6 py-6">
        {/* Patient Overview */}
        <div className="mb-6 bg-dark-card border border-dark-border rounded-lg p-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-neon-pink/20 flex items-center justify-center border border-neon-pink/30">
              <User className="text-neon-pink" size={32} />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white">{patient?.name}</h2>
              <p className="text-sm text-gray-400">
                {patient?.gender || 'N/A'}, {patient?.age || 'N/A'} years
              </p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('chat')}
            className={`px-4 py-2 rounded-lg transition-all ${
              activeTab === 'chat'
                ? 'bg-neon-pink/20 text-neon-pink border border-neon-pink'
                : 'bg-dark-card text-gray-400 border border-dark-border'
            }`}
          >
            Ask Questions
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`px-4 py-2 rounded-lg transition-all ${
              activeTab === 'reports'
                ? 'bg-neon-pink/20 text-neon-pink border border-neon-pink'
                : 'bg-dark-card text-gray-400 border border-dark-border'
            }`}
          >
            <FileText size={18} className="inline mr-2" />
            Reports
          </button>
          <button
            onClick={() => setActiveTab('charts')}
            className={`px-4 py-2 rounded-lg transition-all ${
              activeTab === 'charts'
                ? 'bg-neon-pink/20 text-neon-pink border border-neon-pink'
                : 'bg-dark-card text-gray-400 border border-dark-border'
            }`}
          >
            <BarChart3 size={18} className="inline mr-2" />
            Charts
          </button>
        </div>

        {/* Tab Content */}
        <div className="h-[calc(100vh-300px)]">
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
            <div className="h-full bg-dark-surface border border-dark-border rounded-lg p-6 overflow-y-auto">
              <h3 className="text-lg font-semibold text-neon-pink mb-4">Your Medical Reports</h3>
              {patient?.reports && patient.reports.length > 0 ? (
                <div className="space-y-4">
                  {patient.reports.map((report: any) => (
                    <div
                      key={report.id}
                      className="bg-dark-card border border-dark-border rounded-lg p-4"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-white font-semibold">
                          Report - {new Date(report.createdAt).toLocaleDateString()}
                        </h4>
                        <span className="text-xs text-gray-400">
                          {new Date(report.createdAt).toLocaleTimeString()}
                        </span>
                      </div>
                      {report.diagnosis && (
                        <p className="text-gray-300 mb-2">
                          <span className="text-neon-pink font-semibold">Diagnosis:</span>{' '}
                          {report.diagnosis}
                        </p>
                      )}
                      {report.structuredJson && typeof report.structuredJson === 'object' && (
                        <div className="text-sm text-gray-400">
                          {report.structuredJson.summary && (
                            <p className="mt-2">{report.structuredJson.summary}</p>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-400 text-center py-8">No reports available</p>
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

