'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Loader2, CheckCircle2, XCircle, Circle } from 'lucide-react';
import { AgentId, AgentProgressMap } from '@/lib/types';

const LABELS: Record<AgentId, string> = {
  'document-extractor': 'Data Extraction',
  'financial-analyst': 'Financial Analysis',
  'swot-agent': 'SWOT Analysis',
  'market-research': 'Market Research',
  'risk-assessor': 'Risk Assessment',
  'strategy-mapper': 'Strategy Mapping',
  'competitive-analysis': 'Competitive Intel',
  'synthesizer': 'Synthesis',
};

export default function AgentProgress({ progress }: { progress: AgentProgressMap }) {
  const entries = Object.entries(progress) as [AgentId, string][];
  const done = entries.filter(([, s]) => s === 'done').length;
  const total = entries.length;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="flex items-start gap-3">
      <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
           style={{ background: 'var(--accent-gradient)', boxShadow: '0 0 16px rgba(100,216,255,0.12)' }}>
        <Sparkles size={14} className="text-white" />
      </div>

      <div className="glass rounded-2xl rounded-tl-md px-4 py-3.5 min-w-[260px]"
           style={{ boxShadow: 'var(--shadow-card)' }}>
        <div className="flex items-center gap-2 mb-3 pb-2.5" style={{ borderBottom: '1px solid var(--border-1)' }}>
          <Loader2 size={12} className="animate-spin" style={{ color: 'var(--accent)' }} />
          <span className="text-[11px] font-semibold" style={{ color: 'var(--text-1)', fontFamily: 'var(--font-body)' }}>
            AI Agents Running
          </span>
          <span className="ml-auto text-[10px]" style={{ color: 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>
            {done}/{total}
          </span>
        </div>

        <div className="space-y-1">
          <AnimatePresence initial={false}>
            {entries.map(([id, status]) => (
              <motion.div key={id} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-2.5 py-1.5 px-2 rounded-lg transition-all"
                style={{ background: status === 'running' ? 'var(--accent-soft)' : 'transparent' }}>
                {status === 'pending' && <Circle size={10} style={{ color: 'var(--text-3)', opacity: 0.4 }} />}
                {status === 'running' && <Loader2 size={10} className="animate-spin" style={{ color: 'var(--accent)' }} />}
                {status === 'done' && <CheckCircle2 size={10} style={{ color: 'var(--success)' }} />}
                {status === 'error' && <XCircle size={10} style={{ color: 'var(--danger)' }} />}
                <span className="text-[10px]"
                  style={{
                    fontFamily: 'var(--font-mono)',
                    color: status === 'running' ? 'var(--text-accent)' : status === 'done' ? 'var(--text-2)' : 'var(--text-3)',
                    fontWeight: status === 'running' ? 500 : 400,
                  }}>
                  {LABELS[id] || id}
                </span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {total > 0 && (
          <div className="mt-3 h-[3px] rounded-full overflow-hidden" style={{ background: 'var(--bg-3)' }}>
            <motion.div className="h-full rounded-full"
              style={{ background: 'var(--accent-gradient)' }}
              initial={{ width: '0%' }}
              animate={{ width: `${(done / total) * 100}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            />
          </div>
        )}
      </div>
    </motion.div>
  );
}
