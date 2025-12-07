'use client';

import { motion } from 'framer-motion';
import { User, Phone, Calendar } from 'lucide-react';

interface PatientCardProps {
  patient: {
    id: string;
    patientId: string;
    name: string;
    phone: string;
    age?: number | null;
    gender?: string | null;
    createdAt: Date;
  };
  onClick?: () => void;
}

export default function PatientCard({ patient, onClick }: PatientCardProps) {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="bg-dark-card border border-dark-border rounded-lg p-4 
               hover:border-neon-cyan transition-all cursor-pointer 
               hover:shadow-[0_0_20px_rgba(0,255,255,0.2)]"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-neon-cyan/20 flex items-center justify-center border border-neon-cyan/30">
            <User className="text-neon-cyan" size={24} />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white">{patient.name}</h3>
            <p className="text-sm text-gray-400">ID: {patient.patientId}</p>
          </div>
        </div>
      </div>
      
      <div className="space-y-2 text-sm text-gray-300">
        <div className="flex items-center gap-2">
          <Phone size={16} className="text-neon-cyan" />
          <span>{patient.phone}</span>
        </div>
        {patient.age && (
          <div className="flex items-center gap-2">
            <Calendar size={16} className="text-neon-cyan" />
            <span>{patient.age} years old{patient.gender ? `, ${patient.gender}` : ''}</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}

