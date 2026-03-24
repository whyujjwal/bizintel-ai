'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

interface Props {
  onSend: (message: string) => void;
  isLoading: boolean;
  disabled?: boolean;
}

export default function ChatInput({ onSend, isLoading, disabled }: Props) {
  const [value, setValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize
  useEffect(() => {
    const el = textareaRef.current;
    if (el) {
      el.style.height = 'auto';
      el.style.height = `${Math.min(el.scrollHeight, 150)}px`;
    }
  }, [value]);

  const handleSubmit = () => {
    if (!value.trim() || isLoading || disabled) return;
    onSend(value.trim());
    setValue('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="px-5 pb-4 pt-2 flex-shrink-0">
      <div className="relative flex items-end gap-2 rounded-2xl px-4 py-3"
           style={{
             background: 'var(--bg-2)',
             border: '1px solid var(--border-1)',
             boxShadow: 'var(--shadow-sm)',
           }}>
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask a follow-up question about the analysis…"
          disabled={isLoading || disabled}
          rows={1}
          className="flex-1 bg-transparent outline-none resize-none text-[13px] leading-relaxed max-h-[150px]"
          style={{
            color: 'var(--text-1)',
            fontFamily: 'var(--font-body)',
          }}
        />
        <motion.button
          onClick={handleSubmit}
          disabled={!value.trim() || isLoading || disabled}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center cursor-pointer transition-all"
          style={{
            background: value.trim() && !isLoading ? 'var(--accent-gradient)' : 'var(--bg-3)',
            color: value.trim() && !isLoading ? '#fff' : 'var(--text-3)',
            opacity: !value.trim() || isLoading ? 0.5 : 1,
          }}
        >
          {isLoading ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
        </motion.button>
      </div>
      <p className="text-center text-[9px] mt-2" style={{ color: 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>
        Shift+Enter for new line · AI responses may be inaccurate
      </p>
    </div>
  );
}
