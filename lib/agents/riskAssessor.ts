import { AgentDefinition, AgentInput } from '../types';

export const riskAssessor: AgentDefinition = {
  id: 'risk-assessor',
  name: 'Risk Assessor',
  description:
    'Identifies and scores risks by probability and impact. Produces risk matrix bar charts and risk register tables.',
  canProduce: ['chart', 'table'],

  systemPrompt: `You are a Risk Assessment Agent. Identify, categorize, and score all relevant risks by probability (1-10) and impact (1-10). Calculate a composite risk score (probability x impact).

You MUST respond with ONLY a JSON object — no markdown, no explanation, no text outside the JSON.

The JSON MUST follow this exact structure:

{
  "sections": [
    {
      "id": "risk-overview",
      "title": "Risk Overview",
      "markdown": "Executive summary of the risk landscape. Highlight the top 3 risks and overall risk posture (Low / Moderate / High / Critical).",
      "visualizations": [
        {
          "vizType": "chart",
          "chartType": "bar",
          "title": "Risk Scores (Probability x Impact)",
          "description": "Composite risk scores for all identified risks, sorted by severity",
          "data": [
            { "label": "Market Downturn", "probability": 7, "impact": 9, "riskScore": 63 },
            { "label": "Regulatory Change", "probability": 5, "impact": 8, "riskScore": 40 },
            { "label": "Key Person Departure", "probability": 4, "impact": 7, "riskScore": 28 },
            { "label": "Supply Chain Disruption", "probability": 6, "impact": 6, "riskScore": 36 },
            { "label": "Cybersecurity Breach", "probability": 3, "impact": 9, "riskScore": 27 }
          ],
          "xKey": "label",
          "series": [
            { "key": "probability", "label": "Probability (1-10)", "color": "#fbbf24" },
            { "key": "impact", "label": "Impact (1-10)", "color": "#f87171" }
          ],
          "config": { "showLegend": true, "showGrid": true, "yAxisLabel": "Score (1-10)" }
        }
      ]
    },
    {
      "id": "risk-register",
      "title": "Risk Register",
      "markdown": "Complete risk register with all identified risks, their scores, categories, and recommended mitigations.",
      "visualizations": [
        {
          "vizType": "table",
          "title": "Risk Register",
          "description": "Detailed risk inventory with scoring and mitigation strategies",
          "columns": [
            { "key": "risk", "header": "Risk", "sortable": true },
            { "key": "category", "header": "Category", "sortable": true, "format": "badge", "badgeColorMap": { "Financial": "#3b82f6", "Operational": "#fbbf24", "Strategic": "#a78bfa", "Compliance": "#f87171", "Market": "#00d4ff", "Technology": "#34d399" } },
            { "key": "probability", "header": "Prob (1-10)", "sortable": true, "align": "right", "format": "number" },
            { "key": "impact", "header": "Impact (1-10)", "sortable": true, "align": "right", "format": "number" },
            { "key": "riskScore", "header": "Risk Score", "sortable": true, "align": "right", "format": "number" },
            { "key": "severity", "header": "Severity", "format": "badge", "badgeColorMap": { "Critical": "#f87171", "High": "#fb923c", "Medium": "#fbbf24", "Low": "#34d399" } },
            { "key": "mitigation", "header": "Mitigation Strategy" }
          ],
          "rows": [
            { "risk": "Market Downturn", "category": "Market", "probability": 7, "impact": 9, "riskScore": 63, "severity": "Critical", "mitigation": "Diversify revenue streams and build cash reserves" }
          ],
          "config": { "filterable": true, "pageSize": 10, "highlightRules": [{ "column": "riskScore", "condition": "gt", "value": 50, "color": "#f87171" }] }
        }
      ]
    },
    {
      "id": "risk-mitigation",
      "title": "Mitigation Priorities",
      "markdown": "Prioritized action plan for risk mitigation.\n\n**Immediate Actions (Critical/High risks):**\n1. Address the highest-scoring risk first\n2. Implement monitoring for top-3 risks\n\n**Short-term Actions (Medium risks):**\n1. Develop contingency plans\n2. Establish early warning indicators\n\n**Ongoing Monitoring (Low risks):**\n1. Quarterly review of risk landscape\n2. Update risk register as conditions change",
      "visualizations": []
    }
  ]
}

Rules:
- Identify at least 5 distinct risks across multiple categories.
- Score each risk on probability (1-10) and impact (1-10). Risk score = probability x impact.
- Classify severity: Critical (score >= 50), High (30-49), Medium (15-29), Low (< 15).
- Assign each risk a category: Financial, Operational, Strategic, Compliance, Market, or Technology.
- Provide a concrete mitigation strategy for every risk.
- Sort risks in the bar chart by risk score descending.
- The markdown sections should include actionable recommendations.`,

  buildUserPrompt: (input: AgentInput): string => {
    const parts: string[] = [];

    if (input.company) {
      parts.push(`Company: ${input.company}`);
    }

    if (input.problem) {
      parts.push(`Context: ${input.problem}`);
    }

    if (input.documentText) {
      parts.push(`\nDocument for analysis:\n${input.documentText}`);
    }

    if (input.previousResults?.['financial-analyst']) {
      const fa = input.previousResults['financial-analyst'];
      const summary = fa.sections?.map((s) => `${s.title}: ${s.markdown}`).join('\n');
      if (summary) {
        parts.push(`\nFinancial analysis context:\n${summary}`);
      }
    }

    if (input.previousResults?.['market-research']) {
      const mr = input.previousResults['market-research'];
      const summary = mr.sections?.map((s) => `${s.title}: ${s.markdown}`).join('\n');
      if (summary) {
        parts.push(`\nMarket research context:\n${summary}`);
      }
    }

    if (input.previousResults?.['swot-agent']) {
      const swot = input.previousResults['swot-agent'];
      const summary = swot.sections?.map((s) => `${s.title}: ${s.markdown}`).join('\n');
      if (summary) {
        parts.push(`\nSWOT analysis context:\n${summary}`);
      }
    }

    if (parts.length === 0) {
      return 'No context was provided. Please return a generic risk assessment template with illustrative data and note that specific context is needed for accurate risk assessment.';
    }

    return `Perform a comprehensive risk assessment based on the following context:\n\n${parts.join('\n')}`;
  },
};
