'use client';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Copy, CheckCheck, Sparkles, LayoutDashboard, FileText, ChevronDown, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { Message, AgentResult } from '@/lib/types';
import { VizBlock } from '@/components/viz';

export type { Message };

function AgentSection({ result }: { result: AgentResult }) {
  const [open, setOpen] = useState(true);
  if (result.status === 'error' && result.sections.length === 0) return null;

  return (
    <div className="rounded-xl overflow-hidden mb-3"
         style={{ border: '1px solid var(--border-1)', background: 'var(--bg-1)' }}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-2.5 px-4 py-3 cursor-pointer transition-colors"
        style={{ background: open ? 'var(--bg-2)' : 'transparent' }}
      >
        {open ? <ChevronDown size={12} style={{ color: 'var(--text-3)' }} />
               : <ChevronRight size={12} style={{ color: 'var(--text-3)' }} />}
        <span className="text-[11px] font-semibold" style={{ color: 'var(--text-1)', fontFamily: 'var(--font-body)' }}>
          {result.agentName}
        </span>
        {result.status === 'error' && (
          <span className="text-[9px] px-1.5 py-0.5 rounded-md"
                style={{ color: 'var(--danger)', background: 'rgba(251,113,133,0.1)' }}>error</span>
        )}
        <span className="ml-auto text-[9px]" style={{ color: 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>
          {(result.durationMs / 1000).toFixed(1)}s
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            {result.sections.map((s) => (
              <div key={s.id} className="px-4 py-3" style={{ borderTop: '1px solid var(--border-1)' }}>
                {s.title && (
                  <h4 className="text-[12px] font-semibold mb-2" style={{ color: 'var(--text-accent)', fontFamily: 'var(--font-body)' }}>
                    {s.title}
                  </h4>
                )}
                {s.markdown && (
                  <div className="prose-bizintel mb-3">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{s.markdown}</ReactMarkdown>
                  </div>
                )}
                {s.visualizations?.length > 0 && (
                  <div className="space-y-3 mt-3">
                    {s.visualizations.map((viz, vi) => <VizBlock key={vi} data={viz} />)}
                  </div>
                )}
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function MessageBubble({ message }: { message: Message }) {
  const [copied, setCopied] = useState(false);
  const [view, setView] = useState<'report' | 'raw'>('report');

  const copy = () => { navigator.clipboard.writeText(message.content); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  if (message.role === 'user') {
    return (
      <div className="flex justify-end">
        <div className="max-w-[65%] relative group">
          <div className="rounded-2xl rounded-tr-md px-4 py-3"
               style={{
                 background: 'var(--bg-3)',
                 border: '1px solid var(--border-2)',
                 boxShadow: 'var(--shadow-sm)',
               }}>
            <div className="prose-bizintel">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
            </div>
            {message.timestamp && (
              <p className="text-[9px] mt-2 text-right" style={{ color: 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  const hasReport = message.report && message.report.agentResults.length > 0;

  return (
    <div className="flex items-start gap-3 group">
      {/* Avatar */}
      <div className="relative flex-shrink-0 mt-1">
        <div className="w-8 h-8 rounded-xl flex items-center justify-center"
             style={{
               background: 'var(--accent-gradient)',
               boxShadow: '0 0 16px rgba(100,216,255,0.12)',
             }}>
          <Sparkles size={14} className="text-white" />
        </div>
      </div>

      {/* Content */}
      <div className="relative flex-1 min-w-0">
        <div className="glass rounded-2xl rounded-tl-md overflow-hidden"
             style={{ boxShadow: 'var(--shadow-card)' }}>
          {/* Top accent */}
          <div className="h-[2px]" style={{ background: 'var(--accent-gradient)' }} />

          {/* Tabs */}
          {hasReport && (
            <div className="flex items-center gap-1 px-4 pt-3">
              <div className="flex items-center rounded-lg p-0.5 gap-0.5"
                   style={{ background: 'var(--bg-2)' }}>
                {([
                  { k: 'report' as const, icon: LayoutDashboard, label: 'Report' },
                  { k: 'raw' as const, icon: FileText, label: 'Raw' },
                ]).map(({ k, icon: Icon, label }) => (
                  <button key={k} onClick={() => setView(k)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[10px] font-medium transition-all"
                    style={{
                      fontFamily: 'var(--font-body)',
                      color: view === k ? 'var(--text-accent)' : 'var(--text-3)',
                      background: view === k ? 'var(--accent-soft)' : 'transparent',
                      border: view === k ? '1px solid var(--border-2)' : '1px solid transparent',
                    }}>
                    <Icon size={10} /> {label}
                  </button>
                ))}
              </div>
              <span className="ml-auto text-[9px]" style={{ color: 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>
                {message.report!.agentResults.length} agents
              </span>
            </div>
          )}

          {/* Body */}
          <div className="px-5 py-4">
            {hasReport && view === 'report' ? (
              <div className="space-y-2">
                {message.report!.summary.visualizations.length > 0 && (
                  <div className="space-y-3 mb-4">
                    {message.report!.summary.visualizations.map((v, i) => <VizBlock key={`s-${i}`} data={v} />)}
                  </div>
                )}
                {message.report!.agentResults.filter(r => r.agentId !== 'synthesizer').map(r => (
                  <AgentSection key={r.agentId} result={r} />
                ))}
              </div>
            ) : (
              <div className="prose-bizintel">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
              </div>
            )}
          </div>

          {message.timestamp && (
            <div className="px-5 pb-3" style={{ borderTop: '1px solid var(--border-1)' }}>
              <p className="text-[9px] pt-2" style={{ color: 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          )}
        </div>

        {/* Copy */}
        <motion.button
          onClick={copy}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="absolute top-4 right-4 p-1.5 rounded-lg glass opacity-0 group-hover:opacity-100 transition-opacity z-10"
          style={{ color: 'var(--text-3)' }}
        >
          {copied
            ? <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}><CheckCheck size={12} style={{ color: 'var(--success)' }} /></motion.div>
            : <Copy size={12} />}
        </motion.button>
      </div>
    </div>
  );
}
