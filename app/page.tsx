'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '@/components/Navbar';
import LeftPanel, { AppMode, AnalyzePayload } from '@/components/LeftPanel';
import ChatPanel from '@/components/ChatPanel';
import ChatInput from '@/components/ChatInput';
import ErrorBanner from '@/components/ErrorBanner';
import StatsBadge from '@/components/StatsBadge';
import HistorySidebar from '@/components/HistorySidebar';
import TemplateGrid from '@/components/TemplateGrid';
import { Message, AnalysisReport, AgentProgressMap } from '@/lib/types';
import {
  ChatSession, getAllSessions, saveSession, deleteSession,
  createSessionId, generateTitle, AnalysisTemplate
} from '@/lib/store';
import { Download, Trash2, MessageSquarePlus, History, LayoutGrid, FileDown } from 'lucide-react';
import { generateDocx } from '@/lib/exportDocx';

export default function Home() {
  const [mode, setMode] = useState<AppMode>('document');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionStats, setSessionStats] = useState({ analyses: 0, docsProcessed: 0 });
  const [agentProgress, setAgentProgress] = useState<AgentProgressMap>({});

  // Session management
  const [sessionId, setSessionId] = useState<string>(() => createSessionId());
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);

  // Load sessions from localStorage
  useEffect(() => { setSessions(getAllSessions()); }, []);

  // Auto-save session when messages change
  useEffect(() => {
    if (messages.length > 0) {
      const lastReport = [...messages].reverse().find(m => m.report)?.report;
      const session: ChatSession = {
        id: sessionId,
        title: generateTitle(messages),
        mode,
        messages: messages.map(m => ({ ...m, timestamp: m.timestamp || new Date() })),
        createdAt: sessions.find(s => s.id === sessionId)?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        report: lastReport,
      };
      saveSession(session);
      setSessions(getAllSessions());
    }
  }, [messages]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleModeChange = (newMode: AppMode) => {
    setMode(newMode);
  };

  const handleNewSession = useCallback(() => {
    setSessionId(createSessionId());
    setMessages([]);
    setError(null);
    setAgentProgress({});
    setShowTemplates(false);
  }, []);

  const handleLoadSession = useCallback((session: ChatSession) => {
    setSessionId(session.id);
    setMode(session.mode);
    setMessages(session.messages.map(m => ({
      ...m,
      timestamp: m.timestamp ? new Date(m.timestamp) : undefined,
    })));
    setError(null);
  }, []);

  const handleDeleteSession = useCallback((id: string) => {
    deleteSession(id);
    setSessions(getAllSessions());
    if (id === sessionId) handleNewSession();
  }, [sessionId, handleNewSession]);

  const handleTemplateSelect = useCallback((template: AnalysisTemplate) => {
    setMode(template.mode);
    setShowTemplates(false);
    // The template will be applied when the user submits — for now just switch mode
    // In future, pre-fill the form fields
  }, []);

  // ── Follow-up chat ──────────────────────────────────────────────
  const handleFollowUp = useCallback(async (message: string) => {
    setIsChatLoading(true);
    setError(null);

    setMessages(prev => [...prev, { role: 'user', content: message, timestamp: new Date() }]);

    try {
      // Get analysis context from the most recent report
      const lastReport = [...messages].reverse().find(m => m.report);
      const analysisContext = lastReport?.content ?? '';

      // Get conversation history (last 10 messages for context window)
      const recentHistory = messages.slice(-10).map(m => ({
        role: m.role,
        content: m.content,
      }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          history: recentHistory,
          analysisContext,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Chat failed');

      setMessages(prev => [...prev, {
        role: 'assistant',
        content: data.response,
        timestamp: new Date(),
      }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Follow-up failed');
      setMessages(prev => prev.slice(0, -1)); // Remove optimistic user message
    } finally {
      setIsChatLoading(false);
    }
  }, [messages]);

  // ── Main analysis ──────────────────────────────────────────────
  const handleAnalyze = async (payload: AnalyzePayload) => {
    setError(null);
    setIsLoading(true);
    setShowTemplates(false);

    const userContent =
      payload.mode === 'document'
        ? [
            payload.files.length > 0
              ? `**${payload.files.length} document${payload.files.length > 1 ? 's' : ''}** uploaded: ${payload.files.map(f => f.name).join(', ')}`
              : '',
            payload.customPrompt ? `\n\n**Instructions:** ${payload.customPrompt}` : '',
          ].filter(Boolean).join('')
        : [
            payload.company ? `**Company:** ${payload.company}` : '',
            payload.problem ? `\n\n**Problem:** ${payload.problem}` : '',
            payload.files.length > 0 ? `\n\n**Reference:** ${payload.files[0].name}` : '',
            payload.customPrompt ? `\n\n**Instructions:** ${payload.customPrompt}` : '',
          ].filter(Boolean).join('');

    setMessages(prev => [...prev, { role: 'user', content: userContent.trim(), timestamp: new Date() }]);

    const agentIds = payload.mode === 'document'
      ? ['document-extractor', 'financial-analyst', 'swot-agent', 'market-research', 'risk-assessor', 'competitive-analysis', 'synthesizer'] as const
      : ['swot-agent', 'market-research', 'competitive-analysis', 'financial-analyst', 'risk-assessor', 'strategy-mapper', 'synthesizer'] as const;

    const initialProgress: AgentProgressMap = {};
    agentIds.forEach(id => { initialProgress[id] = 'pending'; });
    setAgentProgress(initialProgress);

    let progressIdx = 0;
    const progressInterval = setInterval(() => {
      if (progressIdx < agentIds.length) {
        setAgentProgress(prev => {
          const u = { ...prev };
          if (progressIdx > 0) u[agentIds[progressIdx - 1]] = 'done';
          u[agentIds[progressIdx]] = 'running';
          return u;
        });
        progressIdx++;
      }
    }, 3500);

    try {
      const formData = new FormData();
      formData.append('mode', payload.mode);
      formData.append('customPrompt', payload.customPrompt ?? '');
      if (payload.mode === 'strategy') {
        formData.append('company', payload.company ?? '');
        formData.append('problem', payload.problem ?? '');
      }
      payload.files.forEach(f => formData.append('files', f));

      const res = await fetch('/api/agents/run', { method: 'POST', body: formData });
      const data = await res.json();
      clearInterval(progressInterval);
      if (!res.ok) throw new Error(data.error ?? 'Analysis failed');

      const report: AnalysisReport = data.report;
      const finalProgress: AgentProgressMap = {};
      agentIds.forEach(id => { finalProgress[id] = 'done'; });
      report.agentResults.forEach(r => { if (r.status === 'error') finalProgress[r.agentId] = 'error'; });
      setAgentProgress(finalProgress);

      const md = report.summary.markdown ||
        report.agentResults.filter(r => r.status === 'success')
          .flatMap(r => r.sections).map(s => `## ${s.title}\n\n${s.markdown}`).join('\n\n---\n\n');

      setMessages(prev => [...prev, { role: 'assistant', content: md, timestamp: new Date(), report }]);
      setSessionStats(s => ({ analyses: s.analyses + 1, docsProcessed: s.docsProcessed + payload.files.length }));
    } catch (err) {
      clearInterval(progressInterval);
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setMessages(prev => prev.slice(0, -1));
    } finally {
      setIsLoading(false);
      setTimeout(() => setAgentProgress({}), 1000);
    }
  };

  const exportChat = () => {
    const c = messages.map(m => `### ${m.role === 'user' ? 'You' : 'BizIntel AI'}\n\n${m.content}`).join('\n\n---\n\n');
    const blob = new Blob([`# BizIntel AI — Session Export\n\n${c}`], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `bizintel-${Date.now()}.md`; a.click();
    URL.revokeObjectURL(url);
  };

  const hasAnalysis = messages.some(m => m.report);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
      className="flex flex-col h-screen overflow-hidden relative"
      style={{ background: 'var(--bg-0)' }}
    >
      <div className="aurora" />
      <div className="grain" />

      <Navbar mode={mode} onModeChange={handleModeChange} />

      {/* History Sidebar */}
      <HistorySidebar
        sessions={sessions}
        activeId={sessionId}
        onSelect={handleLoadSession}
        onDelete={handleDeleteSession}
        onNew={handleNewSession}
        isOpen={historyOpen}
        onClose={() => setHistoryOpen(false)}
      />

      <div className="flex flex-1 overflow-hidden relative z-10">
        {/* ── Left Panel ──────────────────────────────────────────── */}
        <aside className="w-[300px] flex-shrink-0 flex flex-col overflow-hidden relative">
          <div className="absolute top-0 right-0 bottom-0 w-px"
               style={{ background: 'linear-gradient(180deg, var(--border-2), var(--border-1), transparent)' }} />
          <div className="absolute inset-0 glass-strong -z-10" />

          <div className="px-5 pt-5">
            <AnimatePresence mode="wait">
              <motion.div key={mode}
                initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }} transition={{ duration: 0.2 }}
                className="mb-5">
                <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-1)', fontSize: '18px' }}>
                  {mode === 'document' ? 'Document Intelligence' : 'Strategy Generator'}
                </h2>
                <p className="text-[11px] leading-relaxed mt-1.5" style={{ color: 'var(--text-3)' }}>
                  {mode === 'document'
                    ? 'Upload documents for AI-powered analysis with charts, tables, and insights.'
                    : 'Describe a business challenge for strategic analysis with visualizations.'}
                </p>
              </motion.div>
            </AnimatePresence>
            <div className="h-px mb-5" style={{ background: 'linear-gradient(90deg, var(--border-2), transparent)' }} />
          </div>

          <div className="flex-1 overflow-hidden px-5">
            <LeftPanel mode={mode} onAnalyze={handleAnalyze} isLoading={isLoading} />
          </div>
        </aside>

        {/* ── Main ────────────────────────────────────────────────── */}
        <main className="flex-1 flex flex-col overflow-hidden">
          {/* Toolbar */}
          <div className="flex items-center justify-between px-5 py-2.5 flex-shrink-0"
               style={{ borderBottom: '1px solid var(--border-1)' }}>
            <div className="flex items-center gap-3">
              {/* History button */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setHistoryOpen(true)}
                className="flex items-center gap-1.5 text-[10px] px-2.5 py-1.5 rounded-lg cursor-pointer"
                style={{ color: 'var(--text-3)', border: '1px solid var(--border-1)' }}
              >
                <History size={12} />
                History
                {sessions.length > 0 && (
                  <span className="text-[9px] px-1 rounded"
                        style={{ background: 'var(--accent-dim)', color: 'var(--text-accent)', fontFamily: 'var(--font-mono)' }}>
                    {sessions.length}
                  </span>
                )}
              </motion.button>

              {/* Templates button */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowTemplates(!showTemplates)}
                className="flex items-center gap-1.5 text-[10px] px-2.5 py-1.5 rounded-lg cursor-pointer"
                style={{
                  color: showTemplates ? 'var(--text-accent)' : 'var(--text-3)',
                  border: showTemplates ? '1px solid var(--border-2)' : '1px solid var(--border-1)',
                  background: showTemplates ? 'var(--accent-soft)' : 'transparent',
                }}
              >
                <LayoutGrid size={12} />
                Templates
              </motion.button>

              <span className="text-[10px]" style={{ color: 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>
                {messages.length === 0 ? 'New analysis'
                  : `${Math.ceil(messages.filter(m => m.role === 'user').length)} message${messages.filter(m => m.role === 'user').length > 1 ? 's' : ''}`}
              </span>
            </div>

            <AnimatePresence>
              {messages.length > 0 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            className="flex items-center gap-1">
                  <button onClick={exportChat}
                    className="flex items-center gap-1.5 text-[10px] px-2.5 py-1.5 rounded-lg transition-colors"
                    style={{ color: 'var(--text-3)' }}>
                    <Download size={11} /> .md
                  </button>
                  <button onClick={async () => {
                    const blob = await generateDocx(messages, mode);
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a'); a.href = url; a.download = `bizintel-${Date.now()}.docx`; a.click();
                    URL.revokeObjectURL(url);
                  }}
                    className="flex items-center gap-1.5 text-[10px] px-2.5 py-1.5 rounded-lg transition-colors"
                    style={{ color: 'var(--text-3)' }}>
                    <FileDown size={11} /> .docx
                  </button>
                  <button onClick={handleNewSession}
                    className="flex items-center gap-1.5 text-[10px] px-2.5 py-1.5 rounded-lg transition-colors"
                    style={{ color: 'var(--text-3)' }}>
                    <Plus size={11} /> New
                  </button>
                  <button onClick={() => { setMessages([]); setError(null); }}
                    className="flex items-center gap-1.5 text-[10px] px-2.5 py-1.5 rounded-lg transition-colors"
                    style={{ color: 'var(--text-3)' }}>
                    <Trash2 size={11} /> Clear
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {sessionStats.analyses > 0 && (
            <StatsBadge stats={[
              { label: 'Analyses', value: String(sessionStats.analyses) },
              { label: 'Docs', value: String(sessionStats.docsProcessed) },
              { label: 'Model', value: 'Gemini 2.5 Flash', color: 'var(--text-2)' },
            ]} />
          )}

          <AnimatePresence>
            {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}
          </AnimatePresence>

          {/* Templates overlay */}
          <AnimatePresence>
            {showTemplates && messages.length === 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="px-6 py-5 overflow-y-auto flex-1"
              >
                <h3 className="text-[14px] font-semibold mb-1" style={{ color: 'var(--text-1)', fontFamily: 'var(--font-display)', fontSize: '20px' }}>
                  Analysis Templates
                </h3>
                <p className="text-[11px] mb-5" style={{ color: 'var(--text-3)' }}>
                  Pre-configured analysis frameworks for common business scenarios
                </p>
                <TemplateGrid onSelect={handleTemplateSelect} />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Chat area */}
          {!(showTemplates && messages.length === 0) && (
            <ChatPanel messages={messages} isLoading={isLoading || isChatLoading} agentProgress={agentProgress} />
          )}

          {/* Follow-up input — shown after first analysis */}
          {hasAnalysis && !isLoading && (
            <ChatInput onSend={handleFollowUp} isLoading={isChatLoading} />
          )}
        </main>
      </div>
    </motion.div>
  );
}

function Plus({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}
