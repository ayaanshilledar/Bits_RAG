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
      glucose: '#10B981', // Emerald Green (Success)
      blood_pressure: '#EF4444', // Red (Alert)
      heart_rate: '#3B82F6', // Blue (Primary)
      weight: '#8B5CF6', // Purple
      cholesterol: '#F59E0B', // Amber (Warning)
    };
    return colors[type] || '#1A365D';
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <div className="text-muted font-bold text-sm uppercase tracking-wide">Loading charts...</div>
        </div>
      </div>
    );
  }

  if (charts.length === 0) {
    return (
      <div className="h-full flex items-center justify-center p-8 text-center">
        <p className="text-muted font-medium">No health data available for visualization.</p>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto space-y-6 p-1">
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

