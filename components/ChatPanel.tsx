'use client';

import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import AgentProgress from './AgentProgress';
import { Message, AgentProgressMap } from '@/lib/types';
import { Sparkles, Activity, Target, BarChart3, GitBranch } from 'lucide-react';

interface Props {
  messages: Message[];
  isLoading: boolean;
  agentProgress?: AgentProgressMap;
}

// Deterministic particles to avoid SSR hydration mismatch
const PARTICLES = [
  { size: 3, x: '15%', y: '18%', dur: '7s', del: '0s' },
  { size: 4, x: '72%', y: '25%', dur: '9s', del: '1.2s' },
  { size: 2, x: '45%', y: '65%', dur: '8s', del: '2s' },
  { size: 5, x: '28%', y: '78%', dur: '10s', del: '0.5s' },
  { size: 3, x: '82%', y: '42%', dur: '7.5s', del: '1.8s' },
  { size: 2, x: '58%', y: '12%', dur: '11s', del: '3s' },
  { size: 4, x: '35%', y: '55%', dur: '8.5s', del: '0.8s' },
  { size: 3, x: '90%', y: '70%', dur: '9.5s', del: '2.5s' },
  { size: 2, x: '18%', y: '45%', dur: '7s', del: '1.5s' },
  { size: 3, x: '65%', y: '85%', dur: '10s', del: '3.5s' },
  { size: 4, x: '50%', y: '30%', dur: '8s', del: '0.3s' },
  { size: 2, x: '78%', y: '58%', dur: '9s', del: '2.2s' },
];

const HINTS = [
  { icon: Activity, text: 'SWOT Radar', sub: 'Strength mapping', gradient: 'from-cyan-500/20 to-blue-500/10' },
  { icon: BarChart3, text: 'Financial', sub: 'Revenue analytics', gradient: 'from-emerald-500/20 to-teal-500/10' },
  { icon: GitBranch, text: 'Strategy Map', sub: 'Decision flows', gradient: 'from-violet-500/20 to-purple-500/10' },
  { icon: Target, text: 'Risk Matrix', sub: 'Impact scoring', gradient: 'from-rose-500/20 to-pink-500/10' },
];

export default function ChatPanel({ messages, isLoading, agentProgress }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  if (messages.length === 0 && !isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-10 p-8 select-none relative overflow-hidden">
        {/* Ambient glow */}
        <div className="absolute inset-0" style={{
          background: 'radial-gradient(ellipse 60% 50% at 50% 40%, var(--accent-soft), transparent 70%)'
        }} />

        {/* Particles */}
        {PARTICLES.map((p, i) => (
          <div key={i} className="particle" style={{
            width: p.size, height: p.size, left: p.x, top: p.y,
            ['--dur' as string]: p.dur, ['--del' as string]: p.del,
          }} />
        ))}

        {/* The Orb — cinematic floating element */}
        <motion.div
          initial={{ opacity: 0, scale: 0.6, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10"
        >
          {/* Outer orbital ring */}
          <div className="absolute -inset-6 rounded-full border border-[var(--border-1)]"
               style={{ animation: 'orbRing 20s linear infinite' }}>
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full"
                 style={{ background: 'var(--accent)', boxShadow: '0 0 10px var(--accent)' }} />
          </div>
          {/* Inner ring */}
          <div className="absolute -inset-3 rounded-full border border-[var(--border-1)]"
               style={{ animation: 'orbRing 12s linear infinite reverse' }}>
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-1.5 h-1.5 rounded-full"
                 style={{ background: 'var(--accent-2)', boxShadow: '0 0 8px var(--accent-2)' }} />
          </div>
          {/* Core orb */}
          <div
            className="w-[88px] h-[88px] rounded-[28px] flex items-center justify-center"
            style={{
              background: 'linear-gradient(145deg, var(--bg-3), var(--bg-4))',
              border: '1px solid var(--border-2)',
              animation: 'orbFloat 4s ease-in-out infinite, orbGlow 4s ease-in-out infinite',
            }}
          >
            <Sparkles size={32} style={{ color: 'var(--accent)', opacity: 0.7 }} />
          </div>
        </motion.div>

        {/* Text */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="text-center max-w-lg z-10"
        >
          <h2
            className="text-[2rem] leading-tight mb-4 tracking-[-0.02em]"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--text-1)' }}
          >
            Intelligence,{' '}
            <span className="text-gradient italic">visualized</span>
          </h2>
          <p className="text-[14px] leading-relaxed max-w-sm mx-auto" style={{ color: 'var(--text-3)' }}>
            Upload documents or describe a business problem — AI agents will generate
            interactive charts, strategy maps, and executive reports.
          </p>
        </motion.div>

        {/* Hint cards — staggered entry */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="grid grid-cols-4 gap-3 z-10 w-full max-w-xl"
        >
          {HINTS.map((hint, i) => (
            <motion.div
              key={hint.text}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.7 + i * 0.1, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -4, scale: 1.03 }}
              className={`flex flex-col items-center gap-2 py-4 px-3 rounded-2xl cursor-default
                         bg-gradient-to-b ${hint.gradient} border border-[var(--border-1)]
                         hover:border-[var(--border-2)] transition-all duration-300`}
              style={{ boxShadow: 'var(--shadow-sm)' }}
            >
              <hint.icon size={18} style={{ color: 'var(--text-accent)' }} strokeWidth={1.8} />
              <div className="text-center">
                <p className="text-[11px] font-semibold" style={{ color: 'var(--text-1)', fontFamily: 'var(--font-body)' }}>
                  {hint.text}
                </p>
                <p className="text-[9px] mt-0.5" style={{ color: 'var(--text-3)' }}>
                  {hint.sub}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-5 py-6 space-y-6 scroll-smooth">
      <AnimatePresence initial={false}>
        {messages.map((msg, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          >
            <MessageBubble message={msg} />
          </motion.div>
        ))}
      </AnimatePresence>
      <AnimatePresence>
        {isLoading && agentProgress && Object.keys(agentProgress).length > 0 ? (
          <AgentProgress progress={agentProgress} />
        ) : isLoading ? (
          <TypingIndicator />
        ) : null}
      </AnimatePresence>
      <div ref={bottomRef} />
    </div>
  );
}
