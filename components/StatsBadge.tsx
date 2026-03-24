'use client';

import { motion } from 'framer-motion';

interface Stat {
  label: string;
  value: string;
  color?: string;
}

export default function StatsBadge({ stats }: { stats: Stat[] }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-4 px-5 py-2 flex-shrink-0"
      style={{ borderBottom: '1px solid var(--border-1)' }}
    >
      {stats.map((s, i) => (
        <div key={s.label} className="flex items-center gap-4">
          {i > 0 && <div className="w-px h-3" style={{ background: 'var(--border-1)' }} />}
          <span className="flex items-center gap-1.5">
            <span className="text-[9px] uppercase tracking-[0.08em] font-semibold"
                  style={{ color: 'var(--text-3)', fontFamily: 'var(--font-body)' }}>
              {s.label}
            </span>
            <span className="text-[11px] font-semibold"
                  style={{ color: s.color || 'var(--text-accent)', fontFamily: 'var(--font-mono)', fontFeatureSettings: '"tnum"' }}>
              {s.value}
            </span>
          </span>
        </div>
      ))}
    </motion.div>
  );
}
