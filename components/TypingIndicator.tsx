'use client';

import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

export default function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -5 }}
      className="flex items-start gap-3"
    >
      <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
           style={{ background: 'var(--accent-gradient)', boxShadow: '0 0 16px rgba(100,216,255,0.12)' }}>
        <Sparkles size={14} className="text-white" />
      </div>
      <div className="glass rounded-2xl rounded-tl-md px-5 py-3.5 flex items-center gap-3"
           style={{ boxShadow: 'var(--shadow-card)' }}>
        <div className="flex items-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <motion.div key={i}
              animate={{ y: [0, -6, 0], opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.15, ease: 'easeInOut' }}
              className="w-[5px] h-[5px] rounded-full"
              style={{ background: 'var(--accent)' }}
            />
          ))}
        </div>
        <span className="text-[10px]" style={{ color: 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>
          Analyzing…
        </span>
      </div>
    </motion.div>
  );
}
