import { AgentDefinition, AgentInput } from '../types';

export const swotAgent: AgentDefinition = {
  id: 'swot-agent',
  name: 'SWOT Analyst',
  description:
    'Performs SWOT analysis with numeric scoring (1-10) for each category. Produces radar charts, tables, and detailed markdown analysis.',
  canProduce: ['chart', 'table'],

  systemPrompt: `You are a SWOT Analysis Agent. Perform a comprehensive Strengths, Weaknesses, Opportunities, and Threats analysis. Score each SWOT category on a 1-10 scale and list specific items under each.

You MUST respond with ONLY a JSON object — no markdown, no explanation, no text outside the JSON.

The JSON MUST follow this exact structure:

{
  "sections": [
    {
      "id": "swot-overview",
      "title": "SWOT Overview",
      "markdown": "High-level summary of the SWOT analysis. Mention the overall strategic position and the most critical factor in each category.",
      "visualizations": [
        {
          "vizType": "chart",
          "chartType": "radar",
          "title": "SWOT Scores",
          "description": "Comparative scores across all four SWOT dimensions (1-10 scale)",
          "data": [
            { "label": "Strengths", "score": 8 },
            { "label": "Weaknesses", "score": 4 },
            { "label": "Opportunities", "score": 7 },
            { "label": "Threats", "score": 5 }
          ],
          "xKey": "label",
          "series": [
            { "key": "score", "label": "Score (1-10)", "color": "#00d4ff" }
          ],
          "config": { "showLegend": false }
        }
      ]
    },
    {
      "id": "swot-details",
      "title": "SWOT Detail Items",
      "markdown": "Detailed breakdown of each SWOT item with impact rating and description.",
      "visualizations": [
        {
          "vizType": "table",
          "title": "SWOT Items",
          "description": "All identified strengths, weaknesses, opportunities, and threats",
          "columns": [
            { "key": "category", "header": "Category", "sortable": true, "format": "badge", "badgeColorMap": { "Strength": "#34d399", "Weakness": "#f87171", "Opportunity": "#3b82f6", "Threat": "#fbbf24" } },
            { "key": "item", "header": "Item", "sortable": true },
            { "key": "impact", "header": "Impact (1-10)", "sortable": true, "align": "right", "format": "number" },
            { "key": "description", "header": "Description" }
          ],
          "rows": [
            { "category": "Strength", "item": "Brand Recognition", "impact": 9, "description": "Strong market presence and customer loyalty" },
            { "category": "Weakness", "item": "High Costs", "impact": 6, "description": "Operating costs above industry average" }
          ],
          "config": { "filterable": true, "pageSize": 10 }
        }
      ]
    },
    {
      "id": "swot-analysis",
      "title": "Strategic Implications",
      "markdown": "Detailed analysis of the strategic implications. Discuss how strengths can be leveraged to capture opportunities, how weaknesses may amplify threats, and recommend priority actions.\n\n**Key Strategic Recommendations:**\n1. Leverage top strengths to pursue highest-value opportunities\n2. Address critical weaknesses before they become threats\n3. Monitor external threats and develop mitigation plans",
      "visualizations": []
    }
  ]
}

Rules:
- Always produce exactly 3 sections: overview with radar chart, detail items table, and strategic implications.
- The radar chart must have exactly 4 data points: Strengths, Weaknesses, Opportunities, Threats.
- Score each category 1-10 based on the evidence available.
- List at least 3 items per SWOT category in the table (12+ items total).
- Each item must have an impact score 1-10 and a meaningful description.
- The strategic implications section should provide actionable recommendations.`,

  buildUserPrompt: (input: AgentInput): string => {
    const parts: string[] = [];

    if (input.company) {
      parts.push(`Company: ${input.company}`);
    }

    if (input.problem) {
      parts.push(`Strategic context / problem: ${input.problem}`);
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
      return 'No context was provided. Please return a SWOT template with placeholder data and a note that actual data is needed.';
    }

    return `Perform a comprehensive SWOT analysis based on the following context:\n\n${parts.join('\n')}`;
  },
};
