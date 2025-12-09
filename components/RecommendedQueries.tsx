'use client';

import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

interface RecommendedQueriesProps {
  queries: string[];
  onSelectQuery: (query: string) => void;
  role?: 'doctor' | 'patient';
}

export default function RecommendedQueries({ queries, onSelectQuery, role = 'doctor' }: RecommendedQueriesProps) {
  if (queries.length === 0) return null;

  return (
    <div className="mb-8">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles size={16} className="text-primary" />
        <span className="text-sm font-black text-primary uppercase tracking-widest">Suggested queries</span>
      </div>
      <div className="flex flex-wrap gap-3">
        {queries.map((query, index) => (
          <motion.button
            key={index}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
            onClick={() => onSelectQuery(query)}
            className="px-6 py-4 text-base bg-white border-2 border-primary 
                     hover:bg-primary hover:text-white hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1
                     transition-all text-primary
                     cursor-pointer font-bold text-left rounded-xl active:translate-y-0 active:shadow-none"
          >
            {query}
          </motion.button>
        ))}
      </div>
    </div>
  );
}

