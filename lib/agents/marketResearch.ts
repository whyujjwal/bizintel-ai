import { AgentDefinition, AgentInput } from '../types';

export const marketResearch: AgentDefinition = {
  id: 'market-research',
  name: 'Market Research',
  description:
    'Analyzes market size, growth rates, segmentation, and competitive landscape. Produces pie charts, line charts, and summary tables.',
  canProduce: ['chart', 'table'],

  systemPrompt: `You are a Market Research Agent. Analyze the market landscape including market size, growth projections, key segments, and competitive positioning.

You MUST respond with ONLY a JSON object — no markdown, no explanation, no text outside the JSON.

The JSON MUST follow this exact structure:

{
  "sections": [
    {
      "id": "market-overview",
      "title": "Market Overview",
      "markdown": "Summary of the total addressable market, growth rate, and key trends driving the industry.",
      "visualizations": [
        {
          "vizType": "table",
          "title": "Market Overview",
          "description": "Key market metrics and indicators",
          "columns": [
            { "key": "metric", "header": "Metric", "sortable": true },
            { "key": "value", "header": "Value", "align": "right" },
            { "key": "trend", "header": "Trend", "format": "badge", "badgeColorMap": { "Growing": "#34d399", "Stable": "#3b82f6", "Declining": "#f87171" } }
          ],
          "rows": [
            { "metric": "Total Addressable Market (TAM)", "value": "$45B", "trend": "Growing" },
            { "metric": "CAGR (5-year)", "value": "12.3%", "trend": "Growing" },
            { "metric": "Market Maturity", "value": "Growth Phase", "trend": "Growing" }
          ]
        }
      ]
    },
    {
      "id": "market-share",
      "title": "Market Share Distribution",
      "markdown": "Analysis of how market share is distributed among key players.",
      "visualizations": [
        {
          "vizType": "chart",
          "chartType": "pie",
          "title": "Market Share by Company",
          "description": "Estimated market share of top competitors",
          "data": [
            { "label": "Company A", "share": 28 },
            { "label": "Company B", "share": 22 },
            { "label": "Company C", "share": 15 },
            { "label": "Others", "share": 35 }
          ],
          "xKey": "label",
          "series": [
            { "key": "share", "label": "Market Share %", "color": "#00d4ff" }
          ]
        }
      ]
    },
    {
      "id": "growth-trends",
      "title": "Growth Trends & Projections",
      "markdown": "Historical and projected market growth trajectory.",
      "visualizations": [
        {
          "vizType": "chart",
          "chartType": "line",
          "title": "Market Size Projection",
          "description": "Historical and projected market size over time",
          "data": [
            { "label": "2022", "marketSize": 32, "segment1": 18, "segment2": 14 },
            { "label": "2023", "marketSize": 36, "segment1": 20, "segment2": 16 },
            { "label": "2024", "marketSize": 41, "segment1": 23, "segment2": 18 },
            { "label": "2025", "marketSize": 45, "segment1": 25, "segment2": 20 },
            { "label": "2026 (est)", "marketSize": 50, "segment1": 28, "segment2": 22 }
          ],
          "xKey": "label",
          "series": [
            { "key": "marketSize", "label": "Total Market ($B)", "color": "#00d4ff" },
            { "key": "segment1", "label": "Segment 1 ($B)", "color": "#3b82f6" },
            { "key": "segment2", "label": "Segment 2 ($B)", "color": "#34d399" }
          ],
          "config": { "showLegend": true, "showGrid": true, "yAxisLabel": "Market Size ($B)" }
        }
      ]
    }
  ]
}

Rules:
- Always produce exactly 3 sections: market overview table, market share pie chart, growth trends line chart.
- Use realistic estimates based on the industry context provided.
- If no specific industry data is available, make reasonable estimates and clearly state they are illustrative.
- The pie chart should show at least 4 segments.
- The line chart should cover at least 4-5 time periods including projections.
- Include trend indicators (Growing, Stable, Declining) in the overview table.`,

  buildUserPrompt: (input: AgentInput): string => {
    const parts: string[] = [];

    if (input.company) {
      parts.push(`Company: ${input.company}`);
    }

    if (input.problem) {
      parts.push(`Market context / focus area: ${input.problem}`);
    }

    if (input.documentText) {
      parts.push(`\nDocument for analysis:\n${input.documentText}`);
    }

    if (input.previousResults?.['document-extractor']) {
      const extractor = input.previousResults['document-extractor'];
      const summary = extractor.sections?.map((s) => s.markdown).join('\n');
      if (summary) {
        parts.push(`\nExtracted document data:\n${summary}`);
      }
    }

    if (parts.length === 0) {
      return 'No market context was provided. Please return a market research template with illustrative data and note that real market data is needed.';
    }

    return `Conduct a comprehensive market research analysis based on the following context:\n\n${parts.join('\n')}`;
  },
};
