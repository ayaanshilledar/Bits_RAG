'use client';

import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';

interface ChartCardProps {
  title: string;
  data: Array<{ date: string; value: number; [key: string]: any }>;
  dataKey: string;
  color?: string;
  type?: 'line' | 'area';
}

export default function ChartCard({ title, data, dataKey, color = '#00FFFF', type = 'area' }: ChartCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-dark-card border border-dark-border rounded-lg p-6 
               hover:border-neon-cyan transition-all"
    >
      <h3 className="text-lg font-semibold text-neon-cyan mb-4">{title}</h3>
      <ResponsiveContainer width="100%" height={300}>
        {type === 'area' ? (
          <AreaChart data={data}>
            <defs>
              <linearGradient id={`gradient-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                <stop offset="95%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#2A2A3E" />
            <XAxis 
              dataKey="date" 
              stroke="#666" 
              tick={{ fill: '#999' }}
            />
            <YAxis 
              stroke="#666" 
              tick={{ fill: '#999' }}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#1A1A2E', 
                border: '1px solid #00FFFF',
                borderRadius: '8px',
                color: '#fff'
              }}
            />
            <Area
              type="monotone"
              dataKey={dataKey}
              stroke={color}
              fill={`url(#gradient-${dataKey})`}
              strokeWidth={2}
            />
          </AreaChart>
        ) : (
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2A2A3E" />
            <XAxis 
              dataKey="date" 
              stroke="#666" 
              tick={{ fill: '#999' }}
            />
            <YAxis 
              stroke="#666" 
              tick={{ fill: '#999' }}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#1A1A2E', 
                border: '1px solid #00FFFF',
                borderRadius: '8px',
                color: '#fff'
              }}
            />
            <Line
              type="monotone"
              dataKey={dataKey}
              stroke={color}
              strokeWidth={2}
              dot={{ fill: color, r: 4 }}
            />
          </LineChart>
        )}
      </ResponsiveContainer>
    </motion.div>
  );
}

