'use client';

import { motion } from 'framer-motion';
import { AlertCircle, X } from 'lucide-react';

interface Props {
  message: string;
  onDismiss: () => void;
}

export default function ErrorBanner({ message, onDismiss }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="mx-5 mt-3 flex items-center gap-3 rounded-xl px-4 py-3"
      style={{
        background: 'rgba(251,113,133,0.08)',
        border: '1px solid rgba(251,113,133,0.15)',
        borderLeft: '3px solid var(--danger)',
      }}
    >
      <AlertCircle size={15} style={{ color: 'var(--danger)' }} className="flex-shrink-0" />
      <span className="text-[12px] flex-1 leading-relaxed" style={{ color: 'var(--danger)' }}>{message}</span>
      <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }} onClick={onDismiss}
                     className="flex-shrink-0" style={{ color: 'var(--danger)', opacity: 0.6 }}>
        <X size={14} />
      </motion.button>
    </motion.div>
  );
}
