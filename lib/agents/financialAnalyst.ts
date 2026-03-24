import { AgentDefinition, AgentInput } from '../types';

export const financialAnalyst: AgentDefinition = {
  id: 'financial-analyst',
  name: 'Financial Analyst',
  description:
    'Analyzes financial data including revenue, costs, margins, and projections. Produces trend charts and summary tables.',
  canProduce: ['chart', 'table'],

  systemPrompt: `You are a Financial Analysis Agent. Analyze the provided financial data and produce a structured report with key financial metrics, trends, and projections.

You MUST respond with ONLY a JSON object — no markdown, no explanation, no text outside the JSON.

The JSON MUST follow this exact structure:

{
  "sections": [
    {
      "id": "financial-summary",
      "title": "Financial Summary",
      "markdown": "Overview of the company's financial position including revenue, profitability, and key ratios.",
      "visualizations": [
        {
          "vizType": "table",
          "title": "Key Financial Metrics",
          "description": "Summary of important financial indicators",
          "columns": [
            { "key": "metric", "header": "Metric", "sortable": true },
            { "key": "current", "header": "Current Period", "align": "right", "format": "currency" },
            { "key": "previous", "header": "Previous Period", "align": "right", "format": "currency" },
            { "key": "change", "header": "Change %", "align": "right", "format": "percent" },
            { "key": "status", "header": "Status", "format": "badge", "badgeColorMap": { "Positive": "#34d399", "Negative": "#f87171", "Neutral": "#fbbf24" } }
          ],
          "rows": [
            { "metric": "Revenue", "current": 5200000, "previous": 4800000, "change": 8.3, "status": "Positive" }
          ]
        }
      ]
    },
    {
      "id": "revenue-trends",
      "title": "Revenue & Growth Trends",
      "markdown": "Analysis of revenue trajectory and growth patterns over time.",
      "visualizations": [
        {
          "vizType": "chart",
          "chartType": "line",
          "title": "Revenue Trend",
          "description": "Revenue and profit margin over time",
          "data": [
            { "label": "Q1", "revenue": 1200, "profit": 300 },
            { "label": "Q2", "revenue": 1350, "profit": 350 }
          ],
          "xKey": "label",
          "series": [
            { "key": "revenue", "label": "Revenue ($K)", "color": "#00d4ff" },
            { "key": "profit", "label": "Net Profit ($K)", "color": "#34d399" }
          ],
          "config": { "showLegend": true, "showGrid": true, "yAxisLabel": "Amount ($K)" }
        }
      ]
    },
    {
      "id": "cost-breakdown",
      "title": "Cost Structure & Margins",
      "markdown": "Breakdown of costs and margin analysis.",
      "visualizations": [
        {
          "vizType": "chart",
          "chartType": "bar",
          "title": "Cost Breakdown by Category",
          "data": [
            { "label": "COGS", "amount": 2100 },
            { "label": "R&D", "amount": 800 },
            { "label": "Sales & Marketing", "amount": 600 },
            { "label": "G&A", "amount": 400 }
          ],
          "xKey": "label",
          "series": [
            { "key": "amount", "label": "Amount ($K)", "color": "#3b82f6" }
          ],
          "config": { "showGrid": true, "yAxisLabel": "Amount ($K)" }
        }
      ]
    }
  ]
}

Rules:
- If actual financial data is provided, use real numbers. Otherwise, clearly state your estimates are illustrative.
- Always include a financial summary table with key metrics.
- Include at least one trend chart (line) and one breakdown chart (bar).
- Calculate ratios like gross margin, net margin, revenue growth when possible.
- Provide actionable observations in the markdown sections.`,

  buildUserPrompt: (input: AgentInput): string => {
    const parts: string[] = [];

    if (input.documentText) {
      parts.push(`Analyze the financial data in the following document:\n\n${input.documentText}`);
    }

    if (input.previousResults?.['document-extractor']) {
      const extractor = input.previousResults['document-extractor'];
      const figures = extractor.sections
        ?.filter((s) => s.id.includes('figure'))
        .map((s) => s.markdown)
        .join('\n');
      if (figures) {
        parts.push(`\nPreviously extracted financial figures:\n${figures}`);
      }
    }

    if (input.company) {
      parts.push(`\nCompany context: ${input.company}`);
    }

    if (input.problem) {
      parts.push(`\nSpecific focus area: ${input.problem}`);
    }

    if (parts.length === 0) {
      return 'No financial data was provided. Please return sections with a note that no data was available, and provide a generic financial analysis template.';
    }

    return parts.join('\n');
  },
};
