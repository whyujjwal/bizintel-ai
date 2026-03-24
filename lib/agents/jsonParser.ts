import { VizData, AgentResult, AgentId } from '../types';

/**
 * Robustly parse JSON from Gemini's response.
 * Handles: code fences, text before/after JSON, trailing commas, single quotes.
 */
export function parseAgentJSON<T>(raw: string): T {
  let cleaned = raw.trim();

  // Strip markdown code fences
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json|JSON)?\s*\n?/, '').replace(/\n?```\s*$/, '');
  }

  // Try direct parse first
  try {
    return JSON.parse(cleaned);
  } catch {
    // Find JSON boundaries
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      const jsonStr = cleaned.slice(firstBrace, lastBrace + 1);
      try {
        return JSON.parse(jsonStr);
      } catch {
        // Try fixing common issues
        const repaired = jsonStr
          .replace(/,\s*([}\]])/g, '$1')        // trailing commas
          .replace(/'/g, '"')                    // single quotes
          .replace(/(\w+)\s*:/g, '"$1":')        // unquoted keys (simple cases)
          .replace(/""/g, '"');                   // double-double quotes from above
        try {
          return JSON.parse(repaired);
        } catch {
          // Last resort: try first array
          const firstBracket = cleaned.indexOf('[');
          const lastBracket = cleaned.lastIndexOf(']');
          if (firstBracket !== -1 && lastBracket > firstBracket) {
            try {
              return JSON.parse(cleaned.slice(firstBracket, lastBracket + 1));
            } catch {
              // Give up
            }
          }
        }
      }
    }
    throw new Error(`Failed to parse JSON from agent response: ${cleaned.slice(0, 200)}...`);
  }
}

/**
 * Default chart color palette matching the app theme.
 */
export const DEFAULT_COLORS = [
  '#00d4ff', '#3b82f6', '#34d399', '#f87171', '#a78bfa', '#fbbf24',
  '#fb923c', '#e879f9', '#22d3ee', '#84cc16',
];

/**
 * Validate and fill defaults for a VizData object.
 */
export function sanitizeVizData(viz: VizData): VizData {
  if (!viz || !viz.vizType) return viz;

  switch (viz.vizType) {
    case 'chart': {
      const chart = { ...viz };
      chart.data = chart.data || [];
      chart.series = (chart.series || []).map((s, i) => ({
        ...s,
        color: s.color || DEFAULT_COLORS[i % DEFAULT_COLORS.length],
      }));
      chart.xKey = chart.xKey || 'label';
      chart.config = {
        showLegend: true,
        showGrid: true,
        ...chart.config,
      };
      return chart;
    }
    case 'flow': {
      const flow = { ...viz };
      flow.nodes = (flow.nodes || []).map((n, i) => ({
        ...n,
        position: n.position || { x: (i % 3) * 250, y: Math.floor(i / 3) * 150 },
      }));
      flow.edges = flow.edges || [];
      flow.layoutDirection = flow.layoutDirection || 'TB';
      return flow;
    }
    case 'table': {
      const table = { ...viz };
      table.columns = table.columns || [];
      table.rows = table.rows || [];
      table.config = {
        filterable: false,
        pageSize: 10,
        ...table.config,
      };
      return table;
    }
    default:
      return viz;
  }
}

/**
 * Create a fallback AgentResult when JSON parsing fails.
 */
export function createFallbackResult(
  agentId: AgentId,
  agentName: string,
  rawText: string,
  durationMs: number
): AgentResult {
  return {
    agentId,
    agentName,
    status: 'error',
    sections: [
      {
        id: `${agentId}-fallback`,
        title: `${agentName} (Raw Output)`,
        agentId,
        markdown: rawText,
        visualizations: [],
      },
    ],
    error: 'Failed to parse structured output. Displaying raw text.',
    durationMs,
  };
}
