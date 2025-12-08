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
    <div className="mb-4">
      <div className="flex items-center gap-2 mb-3">
        <Sparkles size={16} className="text-secondary" />
        <span className="text-xs font-bold text-muted uppercase tracking-wider">Suggested queries</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {queries.map((query, index) => (
          <motion.button
            key={index}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
            onClick={() => onSelectQuery(query)}
            className="px-4 py-2 text-sm bg-surface border border-border 
                     hover:border-secondary hover:bg-white 
                     transition-all text-primary hover:text-primary
                     cursor-pointer font-medium text-left"
          >
            {query}
          </motion.button>
        ))}
      </div>
    </div>
  );
}

