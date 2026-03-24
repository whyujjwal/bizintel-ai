import { Message, AnalysisReport } from './types';

// ── Chat Session ──────────────────────────────────────────────────

export interface ChatSession {
  id: string;
  title: string;
  mode: 'document' | 'strategy';
  messages: Message[];
  createdAt: string;
  updatedAt: string;
  report?: AnalysisReport;
}

const STORAGE_KEY = 'bizintel-sessions';
const MAX_SESSIONS = 50;

function getSessions(): ChatSession[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function saveSessions(sessions: ChatSession[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions.slice(0, MAX_SESSIONS)));
}

export function getAllSessions(): ChatSession[] {
  return getSessions().sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
}

export function saveSession(session: ChatSession) {
  const sessions = getSessions();
  const idx = sessions.findIndex(s => s.id === session.id);
  if (idx >= 0) {
    sessions[idx] = { ...session, updatedAt: new Date().toISOString() };
  } else {
    sessions.unshift({ ...session, updatedAt: new Date().toISOString() });
  }
  saveSessions(sessions);
}

export function deleteSession(id: string) {
  saveSessions(getSessions().filter(s => s.id !== id));
}

export function createSessionId(): string {
  return `session-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function generateTitle(messages: Message[]): string {
  const firstUser = messages.find(m => m.role === 'user');
  if (!firstUser) return 'New Analysis';
  const text = firstUser.content.replace(/\*\*/g, '').replace(/\n/g, ' ').trim();
  return text.length > 50 ? text.slice(0, 50) + '…' : text;
}

// ── Templates ─────────────────────────────────────────────────────

export interface AnalysisTemplate {
  id: string;
  name: string;
  icon: string;
  description: string;
  mode: 'document' | 'strategy';
  company?: string;
  problem?: string;
  customPrompt: string;
  color: string;
}

export const TEMPLATES: AnalysisTemplate[] = [
  {
    id: 'due-diligence',
    name: 'Due Diligence',
    icon: '🔍',
    description: 'Comprehensive investment due diligence analysis',
    mode: 'document',
    customPrompt: 'Perform thorough due diligence analysis. Focus on: financial health, legal risks, market position, management quality, competitive moat, red flags, and investment thesis. Rate overall risk as Low/Medium/High with justification.',
    color: '#64d8ff',
  },
  {
    id: 'market-entry',
    name: 'Market Entry',
    icon: '🚀',
    description: 'Evaluate a new market entry opportunity',
    mode: 'strategy',
    problem: 'Evaluate the feasibility and strategy for entering a new market segment',
    customPrompt: 'Analyze market entry feasibility using: TAM/SAM/SOM sizing, competitive landscape mapping, entry barriers, go-to-market strategy options, resource requirements, and a phased 12-month roadmap. Include risk-adjusted financial projections.',
    color: '#34d399',
  },
  {
    id: 'ma-analysis',
    name: 'M&A Analysis',
    icon: '🤝',
    description: 'Merger & acquisition strategic evaluation',
    mode: 'document',
    customPrompt: 'Evaluate this as a potential M&A target. Analyze: strategic fit, synergy potential (revenue + cost), cultural compatibility, integration complexity, valuation indicators, deal structure considerations, and post-merger integration risks. Provide a BUY/PASS/CONDITIONAL recommendation.',
    color: '#a78bfa',
  },
  {
    id: 'product-launch',
    name: 'Product Launch',
    icon: '📦',
    description: 'New product launch strategy and roadmap',
    mode: 'strategy',
    problem: 'Develop a comprehensive product launch strategy',
    customPrompt: 'Create a product launch strategy covering: target customer personas, value proposition canvas, pricing strategy (with competitor benchmarks), channel strategy, launch timeline (pre-launch/launch/post-launch phases), KPI framework, and contingency plans for top 5 risks.',
    color: '#fb7185',
  },
  {
    id: 'competitive-intel',
    name: 'Competitive Intel',
    icon: '⚔️',
    description: 'Deep competitive intelligence report',
    mode: 'strategy',
    problem: 'Provide comprehensive competitive intelligence and positioning analysis',
    customPrompt: 'Build a competitive intelligence report: map all key competitors, analyze their strategies/strengths/weaknesses, identify our defensible advantages, spot market gaps, and recommend competitive positioning. Include a competitive feature matrix and strategic response playbook.',
    color: '#fbbf24',
  },
  {
    id: 'esg-audit',
    name: 'ESG Audit',
    icon: '🌱',
    description: 'Environmental, Social & Governance assessment',
    mode: 'document',
    customPrompt: 'Conduct a comprehensive ESG analysis. Score Environmental (carbon footprint, resource usage, waste), Social (diversity, labor practices, community), and Governance (board structure, transparency, ethics) on a 1-10 scale. Identify material ESG risks, benchmark against industry, and recommend improvements with expected impact.',
    color: '#34d399',
  },
];
