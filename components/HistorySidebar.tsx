'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Trash2, FileText, BarChart3, Plus, X } from 'lucide-react';
import { ChatSession } from '@/lib/store';

interface Props {
  sessions: ChatSession[];
  activeId?: string;
  onSelect: (session: ChatSession) => void;
  onDelete: (id: string) => void;
  onNew: () => void;
  isOpen: boolean;
  onClose: () => void;
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString();
}

export default function HistorySidebar({ sessions, activeId, onSelect, onDelete, onNew, isOpen, onClose }: Props) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40"
            style={{ background: 'rgba(0,0,0,0.3)' }}
          />
          {/* Panel */}
          <motion.div
            initial={{ x: -320, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -320, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 35 }}
            className="fixed left-0 top-0 bottom-0 w-[300px] z-50 flex flex-col glass-strong"
            style={{ boxShadow: 'var(--shadow-lg)' }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4"
                 style={{ borderBottom: '1px solid var(--border-1)' }}>
              <div className="flex items-center gap-2">
                <Clock size={14} style={{ color: 'var(--text-accent)' }} />
                <span className="text-[13px] font-semibold" style={{ color: 'var(--text-1)', fontFamily: 'var(--font-body)' }}>
                  History
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-md"
                      style={{ background: 'var(--accent-dim)', color: 'var(--text-accent)', fontFamily: 'var(--font-mono)' }}>
                  {sessions.length}
                </span>
              </div>
              <button onClick={onClose} className="p-1 rounded-lg transition-colors"
                      style={{ color: 'var(--text-3)' }}>
                <X size={16} />
              </button>
            </div>

            {/* New button */}
            <div className="px-4 py-3">
              <motion.button
                onClick={() => { onNew(); onClose(); }}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-[12px] font-medium cursor-pointer"
                style={{
                  background: 'var(--accent-dim)',
                  color: 'var(--text-accent)',
                  border: '1px solid var(--border-2)',
                }}
              >
                <Plus size={14} /> New Analysis
              </motion.button>
            </div>

            {/* Sessions list */}
            <div className="flex-1 overflow-y-auto px-3 pb-4 space-y-1">
              {sessions.length === 0 && (
                <p className="text-center py-8 text-[11px]" style={{ color: 'var(--text-3)' }}>
                  No saved analyses yet
                </p>
              )}
              <AnimatePresence initial={false}>
                {sessions.map((s) => (
                  <motion.div
                    key={s.id}
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, height: 0 }}
                    onClick={() => { onSelect(s); onClose(); }}
                    className="flex items-start gap-2.5 px-3 py-3 rounded-xl cursor-pointer group transition-all"
                    style={{
                      background: s.id === activeId ? 'var(--accent-soft)' : 'transparent',
                      border: s.id === activeId ? '1px solid var(--border-2)' : '1px solid transparent',
                    }}
                  >
                    <div className="flex-shrink-0 mt-0.5">
                      {s.mode === 'document'
                        ? <FileText size={13} style={{ color: 'var(--text-accent)' }} />
                        : <BarChart3 size={13} style={{ color: 'var(--accent-2)' }} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] font-medium truncate" style={{ color: 'var(--text-1)' }}>
                        {s.title}
                      </p>
                      <p className="text-[9px] mt-0.5" style={{ color: 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>
                        {timeAgo(s.updatedAt)} · {s.messages.length} msgs
                      </p>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.15 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={(e) => { e.stopPropagation(); onDelete(s.id); }}
                      className="flex-shrink-0 p-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{ color: 'var(--danger)' }}
                    >
                      <Trash2 size={11} />
                    </motion.button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
