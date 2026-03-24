'use client';

import { AppMode } from './LeftPanel';
import { useTheme } from './ThemeProvider';
import { BarChart3, Layers, Sun, Moon, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  mode: AppMode;
  onModeChange: (mode: AppMode) => void;
}

export default function Navbar({ mode, onModeChange }: Props) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="relative h-[60px] flex items-center justify-between px-6 z-50">
      {/* Bottom glow line */}
      <div className="absolute bottom-0 left-0 right-0 h-px"
           style={{ background: 'linear-gradient(90deg, transparent, var(--border-2), transparent)' }} />
      <div className="absolute inset-0 glass-strong -z-10" />

      {/* Logo */}
      <div className="flex items-center gap-3.5">
        <motion.div
          whileHover={{ scale: 1.1, rotate: -6 }}
          whileTap={{ scale: 0.92 }}
          className="relative w-9 h-9 rounded-[13px] flex items-center justify-center cursor-pointer overflow-hidden"
          style={{
            background: 'var(--accent-gradient)',
            boxShadow: '0 0 20px rgba(100,216,255,0.15), inset 0 1px 0 rgba(255,255,255,0.2)',
          }}
        >
          <Zap size={16} className="text-white" strokeWidth={2.5} />
          {/* Shimmer sweep */}
          <motion.div
            className="absolute inset-0"
            style={{
              background: 'linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.15) 50%, transparent 60%)',
            }}
            animate={{ x: ['-100%', '200%'] }}
            transition={{ duration: 3, repeat: Infinity, repeatDelay: 4, ease: 'easeInOut' }}
          />
        </motion.div>
        <div>
          <span
            className="text-[17px] tracking-[-0.02em]"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--text-1)' }}
          >
            BizIntel
          </span>
          <span className="text-gradient text-[17px] ml-0.5" style={{ fontFamily: 'var(--font-display)' }}>.ai</span>
        </div>
      </div>

      {/* Mode Toggle */}
      <div className="relative flex items-center rounded-2xl p-1 gap-1"
           style={{ background: 'var(--bg-2)', border: '1px solid var(--border-1)' }}>
        {(['document', 'strategy'] as const).map((m) => (
          <motion.button
            key={m}
            onClick={() => onModeChange(m)}
            whileTap={{ scale: 0.97 }}
            className="relative flex items-center gap-2.5 px-5 py-2.5 rounded-xl text-[12px] font-medium z-10 cursor-pointer"
            style={{
              fontFamily: 'var(--font-body)',
              color: mode === m ? 'var(--text-1)' : 'var(--text-3)',
              fontWeight: mode === m ? 600 : 400,
            }}
          >
            {mode === m && (
              <motion.div
                layoutId="navPill"
                className="absolute inset-0 rounded-xl"
                style={{
                  background: 'var(--accent-soft)',
                  border: '1px solid var(--border-2)',
                  boxShadow: 'var(--shadow-glow)',
                }}
                transition={{ type: 'spring', stiffness: 500, damping: 32 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-2">
              {m === 'document' ? <Layers size={13} /> : <BarChart3 size={13} />}
              {m === 'document' ? 'Document Intelligence' : 'Strategy Generator'}
            </span>
          </motion.button>
        ))}
      </div>

      {/* Right */}
      <div className="flex items-center gap-3">
        {/* Theme toggle */}
        <motion.button
          onClick={toggleTheme}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          className="w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer"
          style={{
            background: 'var(--bg-2)',
            border: '1px solid var(--border-1)',
            color: 'var(--text-3)',
          }}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={theme}
              initial={{ y: -12, opacity: 0, rotate: -45 }}
              animate={{ y: 0, opacity: 1, rotate: 0 }}
              exit={{ y: 12, opacity: 0, rotate: 45 }}
              transition={{ duration: 0.2 }}
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </motion.div>
          </AnimatePresence>
        </motion.button>

        {/* Status */}
        <div className="flex items-center gap-2.5 rounded-full px-3.5 py-2"
             style={{
               background: 'var(--bg-2)',
               border: '1px solid var(--border-1)',
               color: 'var(--success)',
             }}>
          <span className="relative flex h-[6px] w-[6px]">
            <span className="animate-ping absolute inset-0 rounded-full opacity-40"
                  style={{ background: 'var(--success)' }} />
            <span className="relative rounded-full h-[6px] w-[6px]"
                  style={{ background: 'var(--success)' }} />
          </span>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.04em', color: 'var(--text-2)' }}>
            Gemini 2.5 Flash
          </span>
        </div>
      </div>
    </header>
  );
}
