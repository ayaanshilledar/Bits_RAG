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
      whileHover={{ y: -2 }}
      onClick={onClick}
      className="bg-white border border-border p-5 
               hover:border-secondary transition-all cursor-pointer 
               shadow-sm hover:shadow-md group"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-surface flex items-center justify-center border border-border group-hover:border-secondary transition-colors">
            <User className="text-muted group-hover:text-primary transition-colors" size={24} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-primary tracking-tight">{patient.name}</h3>
            <p className="text-xs text-secondary font-bold uppercase tracking-wide">ID: {patient.patientId}</p>
          </div>
        </div>
      </div>

      <div className="space-y-2.5 text-sm text-muted">
        <div className="flex items-center gap-3">
          <Phone size={14} className="text-primary/70" />
          <span className="font-medium">{patient.phone}</span>
        </div>
        {patient.age && (
          <div className="flex items-center gap-3">
            <Calendar size={14} className="text-primary/70" />
            <span className="font-medium uppercase">{patient.age} years • {patient.gender || 'N/A'}</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}

