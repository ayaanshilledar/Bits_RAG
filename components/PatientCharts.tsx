'use client';

import { useState, useEffect } from 'react';
import ChartCard from './ChartCard';
import axios from 'axios';

interface PatientChartsProps {
  patientId: string;
  role?: 'patient' | 'doctor';
}

export default function PatientCharts({ patientId, role = 'patient' }: PatientChartsProps) {
  const [charts, setCharts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCharts();
  }, [patientId]);

  const loadCharts = async () => {
    setLoading(true);
    const chartTypes: Array<'glucose' | 'blood_pressure' | 'heart_rate' | 'weight' | 'cholesterol'> = [
      'glucose',
      'blood_pressure',
      'heart_rate',
      'weight',
      'cholesterol',
    ];

    try {
      const chartPromises = chartTypes.map(async (chartType) => {
        try {
          const response = await axios.get('/api/charts', {
            params: {
              patientId,
              chartType,
              role,
              requestingPatientId: role === 'patient' ? patientId : undefined,
              days: 30,
            },
          });
          if (response.data.success && response.data.chart.data.length > 0) {
            return {
              type: chartType,
              title: getChartTitle(chartType),
              data: response.data.chart.data,
              color: getChartColor(chartType),
            };
          }
          return null;
        } catch (error) {
          console.error(`Error loading ${chartType} chart:`, error);
          return null;
        }
      });

      const results = await Promise.all(chartPromises);
      setCharts(results.filter((chart) => chart !== null));
    } catch (error) {
      console.error('Error loading charts:', error);
    } finally {
      setLoading(false);
    }
  };

  const getChartTitle = (type: string): string => {
    const titles: Record<string, string> = {
      glucose: 'Blood Sugar Trends',
      blood_pressure: 'Blood Pressure',
      heart_rate: 'Heart Rate',
      weight: 'Weight Trend',
      cholesterol: 'Cholesterol Levels',
    };
    return titles[type] || type;
  };

  const getChartColor = (type: string): string => {
    const colors: Record<string, string> = {
      glucose: '#10B981', // Emerald
      blood_pressure: '#FF3B30', // Primary Red
      heart_rate: '#FFCC00', // Secondary Yellow (might need contrast, check usage)
      weight: '#8B5CF6', // Purple
      cholesterol: '#F59E0B', // Amber
    };
    // Ensure Heart Rate is visible if it's yellow. If on white background, it's okay but might be light.
    // Let's use a darker yellow/orange for charts to ensure visibility on white.
    if (type === 'heart_rate') return '#FF9500'; // Orange instead of bright yellow for visibility

    return colors[type] || '#8E8E93';
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-secondary border-t-primary rounded-full animate-spin shadow-lg"></div>
          <div className="text-primary font-black text-sm uppercase tracking-widest">Loading Vitals...</div>
        </div>
      </div>
    );
  }

  if (charts.length === 0) {
    return (
      <div className="h-full flex items-center justify-center p-8 text-center bg-surface m-4 rounded-3xl border-2 border-border border-dashed">
        <p className="text-muted font-bold uppercase tracking-wide">No health data available.</p>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto space-y-8 p-2">
      {charts.map((chart) => (
        <ChartCard
          key={chart.type}
          title={chart.title}
          data={chart.data}
          dataKey="value"
          color={chart.color}
        />
      ))}
    </div>
  );
}

