'use client';

import { motion } from 'framer-motion';
import { TEMPLATES, AnalysisTemplate } from '@/lib/store';

interface Props {
  onSelect: (template: AnalysisTemplate) => void;
}

export default function TemplateGrid({ onSelect }: Props) {
  return (
    <div className="grid grid-cols-3 gap-3">
      {TEMPLATES.map((t, i) => (
        <motion.button
          key={t.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
          whileHover={{ y: -4, scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onSelect(t)}
          className="flex flex-col items-start gap-2 p-4 rounded-2xl text-left cursor-pointer transition-all group"
          style={{
            background: 'var(--bg-2)',
            border: '1px solid var(--border-1)',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <div className="flex items-center gap-2.5 w-full">
            <span className="text-lg">{t.icon}</span>
            <div className="w-1.5 h-1.5 rounded-full" style={{ background: t.color }} />
          </div>
          <div>
            <p className="text-[12px] font-semibold" style={{ color: 'var(--text-1)', fontFamily: 'var(--font-body)' }}>
              {t.name}
            </p>
            <p className="text-[10px] mt-0.5 leading-relaxed" style={{ color: 'var(--text-3)' }}>
              {t.description}
            </p>
          </div>
          <span className="text-[9px] px-2 py-0.5 rounded-md mt-auto"
                style={{
                  background: 'var(--accent-soft)',
                  color: 'var(--text-accent)',
                  fontFamily: 'var(--font-mono)',
                }}>
            {t.mode === 'document' ? 'Document' : 'Strategy'}
          </span>
        </motion.button>
      ))}
    </div>
  );
}
