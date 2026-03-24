'use client';

import { useState } from 'react';
import FileUpload from './FileUpload';
import { Zap, Building2, Target, MessageSquare, Loader2, ArrowRight, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import clsx from 'clsx';

export type AppMode = 'document' | 'strategy';

interface Props {
  mode: AppMode;
  onAnalyze: (payload: AnalyzePayload) => void;
  isLoading: boolean;
}

export interface AnalyzePayload {
  mode: AppMode;
  files: File[];
  company?: string;
  problem?: string;
  customPrompt?: string;
}

export default function LeftPanel({ mode, onAnalyze, isLoading }: Props) {
  const [files, setFiles] = useState<File[]>([]);
  const [company, setCompany] = useState('');
  const [problem, setProblem] = useState('');
  const [customPrompt, setCustomPrompt] = useState('');

  const canSubmit =
    !isLoading &&
    (mode === 'document' ? files.length > 0 : problem.trim().length > 0 || files.length > 0);

  const handleSubmit = () => {
    if (!canSubmit) return;
    onAnalyze({ mode, files, company, problem, customPrompt });
  };

  const stepNum = (n: number) => (
    <span className="w-[22px] h-[22px] rounded-lg flex items-center justify-center text-[10px] font-semibold flex-shrink-0"
          style={{
            background: 'var(--accent-dim)',
            color: 'var(--text-accent)',
            border: '1px solid var(--border-1)',
          }}>
      {n}
    </span>
  );

  const labelCls = 'flex items-center gap-2.5 text-[10px] font-semibold uppercase tracking-[0.1em] mb-2.5';

  let step = 1;

  return (
    <div className="h-full flex flex-col gap-6 overflow-y-auto pb-5 pr-1">
      {/* Upload */}
      <section>
        <p className={labelCls} style={{ color: 'var(--text-2)' }}>
          {stepNum(step++)}
          {mode === 'document' ? 'Upload Documents' : 'Reference Files'}
          {mode === 'strategy' && (
            <span className="text-[8px] font-normal normal-case tracking-normal"
                  style={{ color: 'var(--text-3)' }}>optional</span>
          )}
        </p>
        <FileUpload files={files} onChange={setFiles} multiple={mode === 'document'} />
      </section>

      {mode === 'strategy' && (
        <>
          <section>
            <label className={labelCls} style={{ color: 'var(--text-2)' }}>
              {stepNum(step++)}
              <Building2 size={11} style={{ color: 'var(--text-accent)', opacity: 0.6 }} />
              Company Name
            </label>
            <input
              className="input-base"
              placeholder="e.g. Tesla, Zomato, Apple…"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            />
          </section>

          <section>
            <label className={labelCls} style={{ color: 'var(--text-2)' }}>
              {stepNum(step++)}
              <Target size={11} style={{ color: 'var(--text-accent)', opacity: 0.6 }} />
              Problem Statement
              <span className="text-[8px] font-normal normal-case tracking-normal"
                    style={{ color: 'var(--danger)' }}>required</span>
            </label>
            <textarea
              className="input-base h-28 leading-relaxed"
              placeholder="Describe the core business problem, challenge, or decision to analyse…"
              value={problem}
              onChange={(e) => setProblem(e.target.value)}
            />
          </section>
        </>
      )}

      <section>
        <label className={labelCls} style={{ color: 'var(--text-2)' }}>
          {stepNum(step)}
          <MessageSquare size={11} style={{ color: 'var(--text-accent)', opacity: 0.6 }} />
          Custom Instructions
        </label>
        <textarea
          className="input-base h-20 leading-relaxed"
          placeholder={
            mode === 'document'
              ? 'e.g. Focus on financial risks, highlight ESG…'
              : "e.g. Blue-ocean strategy, Porter's Five Forces…"
          }
          value={customPrompt}
          onChange={(e) => setCustomPrompt(e.target.value)}
        />
      </section>

      <div className="flex-1" />

      {/* Action button */}
      <div className="relative group">
        {canSubmit && (
          <div className="absolute -inset-1 rounded-2xl blur-xl opacity-60 group-hover:opacity-100 transition-opacity duration-500"
               style={{ background: 'var(--accent-gradient)' }} />
        )}
        <motion.button
          onClick={handleSubmit}
          disabled={!canSubmit}
          whileHover={canSubmit ? { scale: 1.015, y: -1 } : undefined}
          whileTap={canSubmit ? { scale: 0.985 } : undefined}
          className={clsx(
            'relative w-full flex items-center justify-center gap-2.5 rounded-xl py-3.5 px-4 text-[13px] font-semibold',
            'focus:outline-none cursor-pointer',
          )}
          style={{
            fontFamily: 'var(--font-body)',
            ...(canSubmit
              ? {
                  background: 'var(--accent-gradient)',
                  color: '#fff',
                  animation: 'btnGlow 3s ease-in-out infinite',
                }
              : {
                  background: 'var(--bg-3)',
                  color: 'var(--text-3)',
                  border: '1px solid var(--border-1)',
                  cursor: 'not-allowed',
                }),
          }}
        >
          {isLoading ? (
            <>
              <Loader2 size={15} className="animate-spin" />
              Running Agents…
            </>
          ) : (
            <>
              <Sparkles size={15} strokeWidth={2} />
              {mode === 'document' ? 'Analyse Documents' : 'Generate Strategy'}
              <ArrowRight size={13} className="ml-auto opacity-60" />
            </>
          )}
        </motion.button>
      </div>

      {!canSubmit && !isLoading && (
        <p className="text-center text-[10px]" style={{ color: 'var(--text-3)' }}>
          {mode === 'document'
            ? 'Upload at least one document to begin'
            : 'Enter a problem statement or upload a file'}
        </p>
      )}
    </div>
  );
}
