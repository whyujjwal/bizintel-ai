// ── Visualization Data Types ──────────────────────────────────────

export interface ChartDataPoint {
  label: string;
  [key: string]: string | number;
}

export type ChartType = 'bar' | 'line' | 'pie' | 'radar';

export interface ChartSeries {
  key: string;
  label: string;
  color?: string;
}

export interface ChartData {
  vizType: 'chart';
  chartType: ChartType;
  title: string;
  description?: string;
  data: ChartDataPoint[];
  xKey: string;
  series: ChartSeries[];
  config?: {
    stacked?: boolean;
    showLegend?: boolean;
    showGrid?: boolean;
    yAxisLabel?: string;
    xAxisLabel?: string;
  };
}

// For React Flow (@xyflow/react)
export interface FlowNodeData {
  label: string;
  description?: string;
  category?: string;
  metrics?: Record<string, string | number>;
}

export interface FlowNode {
  id: string;
  type?: 'default' | 'input' | 'output';
  data: FlowNodeData;
  position: { x: number; y: number };
  style?: Record<string, string>;
}

export interface FlowEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
  animated?: boolean;
  type?: 'default' | 'step' | 'smoothstep' | 'straight';
}

export interface FlowData {
  vizType: 'flow';
  title: string;
  description?: string;
  nodes: FlowNode[];
  edges: FlowEdge[];
  layoutDirection?: 'TB' | 'LR';
}

// For @tanstack/react-table
export interface TableColumn {
  key: string;
  header: string;
  sortable?: boolean;
  align?: 'left' | 'center' | 'right';
  format?: 'text' | 'number' | 'percent' | 'currency' | 'badge';
  badgeColorMap?: Record<string, string>;
}

export interface TableData {
  vizType: 'table';
  title: string;
  description?: string;
  columns: TableColumn[];
  rows: Record<string, string | number | boolean>[];
  config?: {
    filterable?: boolean;
    pageSize?: number;
    highlightRules?: {
      column: string;
      condition: 'gt' | 'lt' | 'eq';
      value: number;
      color: string;
    }[];
  };
}

// Union type for any visualization
export type VizData = ChartData | FlowData | TableData;

// ── Agent System Types ────────────────────────────────────────────

export type AgentId =
  | 'document-extractor'
  | 'financial-analyst'
  | 'swot-agent'
  | 'market-research'
  | 'risk-assessor'
  | 'strategy-mapper'
  | 'competitive-analysis'
  | 'synthesizer';

export interface AgentSection {
  id: string;
  title: string;
  agentId: AgentId;
  markdown: string;
  visualizations: VizData[];
}

export interface AgentResult {
  agentId: AgentId;
  agentName: string;
  status: 'success' | 'error' | 'skipped';
  sections: AgentSection[];
  error?: string;
  durationMs: number;
}

export interface AnalysisReport {
  id: string;
  mode: 'document' | 'strategy';
  timestamp: string;
  agentResults: AgentResult[];
  summary: {
    markdown: string;
    visualizations: VizData[];
  };
}

// ── Enhanced Message Type ─────────────────────────────────────────

export interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: Date;
  report?: AnalysisReport;
}

// ── Agent Pipeline Types ──────────────────────────────────────────

export interface AgentInput {
  documentText?: string;
  company?: string;
  problem?: string;
  customPrompt?: string;
  previousResults?: Partial<Record<AgentId, AgentResult>>;
}

export interface PipelineStep {
  agentId: AgentId;
  dependsOn: AgentId[];
  parallel: boolean;
}

export interface PipelineConfig {
  steps: PipelineStep[];
}

export type AgentStatus = 'pending' | 'running' | 'done' | 'error';

export type AgentProgressMap = Partial<Record<AgentId, AgentStatus>>;

// ── Agent Definition (used in lib/agents/) ────────────────────────

export interface AgentDefinition {
  id: AgentId;
  name: string;
  description: string;
  systemPrompt: string;
  buildUserPrompt: (input: AgentInput) => string;
  canProduce: ('chart' | 'flow' | 'table')[];
}
