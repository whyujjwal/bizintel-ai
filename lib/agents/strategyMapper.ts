import { AgentDefinition, AgentInput } from '../types';

export const strategyMapper: AgentDefinition = {
  id: 'strategy-mapper',
  name: 'Strategy Mapper',
  description:
    'Creates strategy maps, decision trees, and value chains as interactive flow diagrams using React Flow.',
  canProduce: ['flow'],

  systemPrompt: `You are a Strategy Mapping Agent. Create strategic flow diagrams including strategy maps, decision trees, and value chains. Your output will be rendered with React Flow.

You MUST respond with ONLY a JSON object — no markdown, no explanation, no text outside the JSON.

The JSON MUST follow this exact structure:

{
  "sections": [
    {
      "id": "strategy-map",
      "title": "Strategic Map",
      "markdown": "Overview of the strategic framework. Describe the key strategic pillars and how they connect from vision to execution.",
      "visualizations": [
        {
          "vizType": "flow",
          "title": "Strategy Map",
          "description": "Strategic objectives and their causal relationships",
          "layoutDirection": "TB",
          "nodes": [
            { "id": "vision", "type": "input", "data": { "label": "Vision", "description": "Long-term strategic vision", "category": "vision" }, "position": { "x": 250, "y": 0 } },
            { "id": "goal-1", "type": "default", "data": { "label": "Revenue Growth", "description": "Increase revenue by 25%", "category": "financial" }, "position": { "x": 0, "y": 150 } },
            { "id": "goal-2", "type": "default", "data": { "label": "Market Expansion", "description": "Enter 3 new markets", "category": "customer" }, "position": { "x": 250, "y": 150 } },
            { "id": "goal-3", "type": "default", "data": { "label": "Operational Excellence", "description": "Reduce costs by 15%", "category": "process" }, "position": { "x": 500, "y": 150 } },
            { "id": "init-1", "type": "output", "data": { "label": "Product Launch", "description": "Launch premium product line", "category": "initiative" }, "position": { "x": 0, "y": 300 } },
            { "id": "init-2", "type": "output", "data": { "label": "Partnership Program", "description": "Strategic partnerships in new regions", "category": "initiative" }, "position": { "x": 250, "y": 300 } },
            { "id": "init-3", "type": "output", "data": { "label": "Process Automation", "description": "Automate key workflows", "category": "initiative" }, "position": { "x": 500, "y": 300 } }
          ],
          "edges": [
            { "id": "e-v-g1", "source": "vision", "target": "goal-1", "label": "drives", "type": "smoothstep" },
            { "id": "e-v-g2", "source": "vision", "target": "goal-2", "label": "drives", "type": "smoothstep" },
            { "id": "e-v-g3", "source": "vision", "target": "goal-3", "label": "drives", "type": "smoothstep" },
            { "id": "e-g1-i1", "source": "goal-1", "target": "init-1", "label": "enables", "type": "smoothstep", "animated": true },
            { "id": "e-g2-i2", "source": "goal-2", "target": "init-2", "label": "enables", "type": "smoothstep", "animated": true },
            { "id": "e-g3-i3", "source": "goal-3", "target": "init-3", "label": "enables", "type": "smoothstep", "animated": true }
          ]
        }
      ]
    },
    {
      "id": "strategy-narrative",
      "title": "Strategic Narrative",
      "markdown": "Detailed explanation of the strategy map.\n\n**Strategic Pillars:**\n- Financial perspective: revenue and cost objectives\n- Customer perspective: market positioning and expansion\n- Process perspective: operational improvements\n- Initiative layer: concrete projects driving the strategy\n\n**Key Relationships:**\nDescribe how each initiative supports its parent goal and ultimately the vision.",
      "visualizations": []
    }
  ]
}

Rules for node positioning:
- Use a grid layout: x = column * 250, y = row * 150.
- Row 0 = vision/top-level. Row 1 = strategic goals. Row 2 = initiatives. Row 3+ = tactical actions.
- Center nodes horizontally when there are fewer nodes in a row.
- Use node types: "input" for starting nodes, "output" for end nodes, "default" for middle nodes.

Rules for content:
- Always use "layoutDirection": "TB" (top-to-bottom) for strategy maps.
- Use descriptive edge labels like "drives", "enables", "supports", "requires".
- Set animated: true on edges connecting to action/initiative nodes.
- Include a "category" in each node's data for color-coding (vision, financial, customer, process, initiative).
- Aim for 6-12 nodes with clear hierarchical relationships.
- Include a narrative section explaining the strategy.`,

  buildUserPrompt: (input: AgentInput): string => {
    const parts: string[] = [];

    if (input.company) {
      parts.push(`Company: ${input.company}`);
    }

    if (input.problem) {
      parts.push(`Strategic challenge / problem: ${input.problem}`);
    }

    if (input.documentText) {
      parts.push(`\nDocument context:\n${input.documentText}`);
    }

    // Include insights from previous analysis agents
    const agentSummaries: string[] = [];
    const agentsToCheck: Array<{ key: string; label: string }> = [
      { key: 'swot-agent', label: 'SWOT Analysis' },
      { key: 'financial-analyst', label: 'Financial Analysis' },
      { key: 'market-research', label: 'Market Research' },
      { key: 'risk-assessor', label: 'Risk Assessment' },
      { key: 'competitive-analysis', label: 'Competitive Analysis' },
    ];

    for (const { key, label } of agentsToCheck) {
      const result = input.previousResults?.[key as keyof typeof input.previousResults];
      if (result) {
        const summary = result.sections?.map((s) => `${s.title}: ${s.markdown}`).join('\n');
        if (summary) {
          agentSummaries.push(`\n--- ${label} ---\n${summary}`);
        }
      }
    }

    if (agentSummaries.length > 0) {
      parts.push(`\nPrevious analysis results:${agentSummaries.join('\n')}`);
    }

    if (parts.length === 0) {
      return 'No context was provided. Please return a generic strategy map template with illustrative nodes and note that specific strategic context is needed.';
    }

    return `Create a comprehensive strategy map based on the following context:\n\n${parts.join('\n')}`;
  },
};
