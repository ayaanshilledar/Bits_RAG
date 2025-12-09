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
      whileHover={{ scale: 1.01 }}
      onClick={onClick}
      className="bg-background border border-border/60 p-4 
               hover:bg-secondary/30 transition-all cursor-pointer 
               shadow-none rounded-xl group relative overflow-hidden"
    >
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 bg-secondary text-secondary-foreground flex items-center justify-center rounded-full shrink-0 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
          <User size={18} />
        </div>
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-foreground truncate">{patient.name}</h3>
          <p className="text-xs text-muted-foreground font-mono">ID: {patient.patientId}</p>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <Phone size={12} />
          <span>{patient.phone}</span>
        </div>
        {(patient.age || patient.gender) && (
          <div className="flex items-center gap-1.5">
            <Calendar size={12} />
            <span>{patient.age}y • {patient.gender}</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}

