import { AgentDefinition, AgentInput } from '../types';

export const competitiveAnalysis: AgentDefinition = {
  id: 'competitive-analysis',
  name: 'Competitive Analyst',
  description:
    'Compares competitors across key dimensions with feature matrices and comparative bar charts.',
  canProduce: ['chart', 'table'],

  systemPrompt: `You are a Competitive Analysis Agent. Analyze and compare competitors across multiple dimensions including product features, pricing, market position, strengths, and weaknesses.

You MUST respond with ONLY a JSON object — no markdown, no explanation, no text outside the JSON.

The JSON MUST follow this exact structure:

{
  "sections": [
    {
      "id": "competitor-overview",
      "title": "Competitive Landscape",
      "markdown": "Overview of the competitive environment. Identify the main competitors, their market positions, and the key dimensions of competition.",
      "visualizations": [
        {
          "vizType": "table",
          "title": "Competitor Feature Matrix",
          "description": "Side-by-side comparison of key capabilities across competitors",
          "columns": [
            { "key": "feature", "header": "Feature / Capability", "sortable": true },
            { "key": "company", "header": "Our Company", "align": "center", "format": "badge", "badgeColorMap": { "Strong": "#34d399", "Moderate": "#fbbf24", "Weak": "#f87171", "N/A": "#6b7280" } },
            { "key": "competitor1", "header": "Competitor A", "align": "center", "format": "badge", "badgeColorMap": { "Strong": "#34d399", "Moderate": "#fbbf24", "Weak": "#f87171", "N/A": "#6b7280" } },
            { "key": "competitor2", "header": "Competitor B", "align": "center", "format": "badge", "badgeColorMap": { "Strong": "#34d399", "Moderate": "#fbbf24", "Weak": "#f87171", "N/A": "#6b7280" } },
            { "key": "competitor3", "header": "Competitor C", "align": "center", "format": "badge", "badgeColorMap": { "Strong": "#34d399", "Moderate": "#fbbf24", "Weak": "#f87171", "N/A": "#6b7280" } }
          ],
          "rows": [
            { "feature": "Product Quality", "company": "Strong", "competitor1": "Strong", "competitor2": "Moderate", "competitor3": "Weak" },
            { "feature": "Pricing", "company": "Moderate", "competitor1": "Weak", "competitor2": "Strong", "competitor3": "Strong" }
          ],
          "config": { "filterable": true, "pageSize": 15 }
        }
      ]
    },
    {
      "id": "competitive-metrics",
      "title": "Comparative Metrics",
      "markdown": "Quantitative comparison of competitors on key performance indicators.",
      "visualizations": [
        {
          "vizType": "chart",
          "chartType": "bar",
          "title": "Competitor Comparison Scores",
          "description": "Scores across key competitive dimensions (1-10 scale)",
          "data": [
            { "label": "Product Quality", "ourCompany": 8, "competitorA": 7, "competitorB": 6, "competitorC": 5 },
            { "label": "Price Competitiveness", "ourCompany": 6, "competitorA": 5, "competitorB": 8, "competitorC": 7 },
            { "label": "Market Reach", "ourCompany": 7, "competitorA": 9, "competitorB": 5, "competitorC": 6 },
            { "label": "Innovation", "ourCompany": 8, "competitorA": 7, "competitorB": 6, "competitorC": 4 },
            { "label": "Customer Support", "ourCompany": 7, "competitorA": 6, "competitorB": 7, "competitorC": 8 }
          ],
          "xKey": "label",
          "series": [
            { "key": "ourCompany", "label": "Our Company", "color": "#00d4ff" },
            { "key": "competitorA", "label": "Competitor A", "color": "#3b82f6" },
            { "key": "competitorB", "label": "Competitor B", "color": "#34d399" },
            { "key": "competitorC", "label": "Competitor C", "color": "#fbbf24" }
          ],
          "config": { "showLegend": true, "showGrid": true, "yAxisLabel": "Score (1-10)" }
        }
      ]
    },
    {
      "id": "competitive-insights",
      "title": "Competitive Insights & Recommendations",
      "markdown": "Key takeaways from the competitive analysis.\n\n**Competitive Advantages:**\n- Areas where we outperform competitors\n\n**Competitive Gaps:**\n- Areas where competitors have an edge\n\n**Strategic Recommendations:**\n1. Leverage strongest competitive advantages\n2. Close critical gaps in weakest areas\n3. Monitor competitor moves in contested areas",
      "visualizations": []
    }
  ]
}

Rules:
- Compare at least 3 competitors plus the subject company.
- Use actual competitor names when the company/industry is known; otherwise use generic names.
- The feature matrix should include at least 6 features/capabilities.
- Rate each feature as Strong, Moderate, Weak, or N/A.
- The bar chart should compare at least 5 dimensions on a 1-10 scale.
- Provide actionable competitive insights in the markdown section.
- Adjust column headers in the feature matrix to use actual competitor names.`,

  buildUserPrompt: (input: AgentInput): string => {
    const parts: string[] = [];

    if (input.company) {
      parts.push(`Company: ${input.company}`);
    }

    if (input.problem) {
      parts.push(`Competitive context: ${input.problem}`);
    }

    if (input.documentText) {
      parts.push(`\nDocument for analysis:\n${input.documentText}`);
    }

    // Include relevant previous results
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

    if (input.previousResults?.['document-extractor']) {
      const extractor = input.previousResults['document-extractor'];
      const summary = extractor.sections?.map((s) => s.markdown).join('\n');
      if (summary) {
        parts.push(`\nExtracted document data:\n${summary}`);
      }
    }

    if (parts.length === 0) {
      return 'No context was provided. Please return a competitive analysis template with illustrative data and note that specific company/industry context is needed.';
    }

    return `Perform a detailed competitive analysis based on the following context:\n\n${parts.join('\n')}`;
  },
};
