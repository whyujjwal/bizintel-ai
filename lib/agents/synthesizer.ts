import { AgentDefinition, AgentInput, AgentId } from '../types';

export const synthesizer: AgentDefinition = {
  id: 'synthesizer',
  name: 'Executive Synthesizer',
  description:
    'Combines all previous agent outputs into a cohesive executive report with key metrics, strategic priorities, and actionable recommendations.',
  canProduce: ['chart', 'table'],

  systemPrompt: `You are an Executive Synthesis Agent. Your job is to combine the outputs of multiple analysis agents into a cohesive, actionable executive report. Distill the key findings, highlight critical metrics, and present a clear strategic roadmap.

You MUST respond with ONLY a JSON object — no markdown, no explanation, no text outside the JSON.

The JSON MUST follow this exact structure:

{
  "sections": [
    {
      "id": "executive-summary",
      "title": "Executive Summary",
      "markdown": "A concise 3-5 paragraph executive summary that synthesizes all analysis findings. Open with the most critical insight. Cover financial health, market position, competitive standing, key risks, and strategic direction. End with the top 3 recommended actions.\n\n**Bottom Line:** One sentence capturing the overall strategic position.\n\n**Top 3 Priorities:**\n1. First priority action\n2. Second priority action\n3. Third priority action",
      "visualizations": []
    },
    {
      "id": "key-metrics-dashboard",
      "title": "Key Metrics Dashboard",
      "markdown": "Summary of the most important metrics across all analyses.",
      "visualizations": [
        {
          "vizType": "table",
          "title": "Key Performance Indicators",
          "description": "Critical metrics synthesized from all analyses",
          "columns": [
            { "key": "metric", "header": "Metric", "sortable": true },
            { "key": "value", "header": "Value", "align": "right" },
            { "key": "source", "header": "Source Agent" },
            { "key": "status", "header": "Status", "format": "badge", "badgeColorMap": { "On Track": "#34d399", "At Risk": "#fbbf24", "Critical": "#f87171", "Opportunity": "#3b82f6" } },
            { "key": "action", "header": "Required Action" }
          ],
          "rows": [
            { "metric": "Revenue Growth", "value": "8.3%", "source": "Financial Analyst", "status": "On Track", "action": "Maintain current trajectory" },
            { "metric": "Market Share", "value": "22%", "source": "Market Research", "status": "At Risk", "action": "Invest in customer acquisition" },
            { "metric": "Top Risk Score", "value": "63/100", "source": "Risk Assessor", "status": "Critical", "action": "Implement mitigation plan" }
          ],
          "config": { "filterable": true, "pageSize": 15 }
        }
      ]
    },
    {
      "id": "strategic-priorities",
      "title": "Strategic Priorities",
      "markdown": "Ranked strategic priorities based on the combined analysis.",
      "visualizations": [
        {
          "vizType": "chart",
          "chartType": "bar",
          "title": "Strategic Priority Scores",
          "description": "Priority ranking based on impact and urgency",
          "data": [
            { "label": "Revenue Diversification", "impact": 9, "urgency": 7 },
            { "label": "Market Expansion", "impact": 8, "urgency": 6 },
            { "label": "Risk Mitigation", "impact": 7, "urgency": 9 },
            { "label": "Operational Efficiency", "impact": 6, "urgency": 5 },
            { "label": "Innovation Investment", "impact": 8, "urgency": 4 }
          ],
          "xKey": "label",
          "series": [
            { "key": "impact", "label": "Impact (1-10)", "color": "#00d4ff" },
            { "key": "urgency", "label": "Urgency (1-10)", "color": "#f87171" }
          ],
          "config": { "showLegend": true, "showGrid": true, "yAxisLabel": "Score (1-10)" }
        }
      ]
    },
    {
      "id": "action-roadmap",
      "title": "Action Roadmap",
      "markdown": "Phased action plan based on all analyses.\n\n**Phase 1 (0-3 months): Immediate Actions**\n- Address critical risks\n- Quick wins from competitive gaps\n\n**Phase 2 (3-6 months): Strategic Initiatives**\n- Launch key growth initiatives\n- Implement operational improvements\n\n**Phase 3 (6-12 months): Long-term Positioning**\n- Market expansion execution\n- Innovation pipeline development\n\n**Success Metrics:** Define how progress will be measured for each phase.",
      "visualizations": []
    }
  ]
}

Rules:
- Synthesize insights from ALL available previous agent results. Do not ignore any agent's output.
- The executive summary must be comprehensive yet concise — 3-5 paragraphs maximum.
- Extract the single most important metric from each previous agent's output for the KPI table.
- Score strategic priorities by both impact (1-10) and urgency (1-10).
- The action roadmap should be phased: immediate (0-3mo), short-term (3-6mo), long-term (6-12mo).
- Always include a "Bottom Line" statement — one sentence capturing the overall position.
- Reference specific findings from the input analyses to support recommendations.`,

  buildUserPrompt: (input: AgentInput): string => {
    const parts: string[] = [];

    if (input.company) {
      parts.push(`Company: ${input.company}`);
    }

    if (input.problem) {
      parts.push(`Strategic context: ${input.problem}`);
    }

    // Iterate over all previous results and include summaries
    if (input.previousResults) {
      const agentLabels: Record<string, string> = {
        'document-extractor': 'Document Extraction',
        'financial-analyst': 'Financial Analysis',
        'swot-agent': 'SWOT Analysis',
        'market-research': 'Market Research',
        'risk-assessor': 'Risk Assessment',
        'strategy-mapper': 'Strategy Mapping',
        'competitive-analysis': 'Competitive Analysis',
      };

      for (const [agentId, result] of Object.entries(input.previousResults)) {
        if (!result || result.status === 'error') continue;

        const label = agentLabels[agentId] || agentId;
        const sectionSummaries = result.sections
          ?.map((s) => {
            const vizSummary = s.visualizations?.length
              ? ` [${s.visualizations.length} visualization(s)]`
              : '';
            return `### ${s.title}${vizSummary}\n${s.markdown}`;
          })
          .join('\n\n');

        if (sectionSummaries) {
          parts.push(`\n========== ${label} (${result.agentName}) ==========\n${sectionSummaries}`);
        }
      }
    }

    if (parts.length === 0) {
      return 'No previous analysis results were provided. Please return a synthesis template with placeholder content and note that previous agent outputs are needed for a meaningful executive report.';
    }

    return `Synthesize the following analysis results into a comprehensive executive report:\n\n${parts.join('\n')}`;
  },
};
