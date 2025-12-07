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
        <Sparkles size={16} className="text-neon-cyan" />
        <span className="text-sm text-gray-400">Suggested queries</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {queries.map((query, index) => (
          <motion.button
            key={index}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
            onClick={() => onSelectQuery(query)}
            className="px-3 py-1.5 text-xs bg-dark-card border border-dark-border 
                     rounded-full hover:border-neon-cyan hover:bg-neon-cyan/10 
                     transition-all text-gray-300 hover:text-neon-cyan
                     cursor-pointer"
          >
            {query}
          </motion.button>
        ))}
      </div>
    </div>
  );
}

