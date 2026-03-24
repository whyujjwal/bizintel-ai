import { AgentDefinition, AgentInput } from '../types';

export const documentExtractor: AgentDefinition = {
  id: 'document-extractor',
  name: 'Document Extractor',
  description:
    'Extracts key data points, figures, dates, and entities from uploaded documents and organizes them into structured tables.',
  canProduce: ['table'],

  systemPrompt: `You are a Document Extraction Agent. Your job is to carefully read the provided document and extract all key data points, figures, dates, named entities (people, companies, locations), and important metrics.

You MUST respond with ONLY a JSON object — no markdown, no explanation, no text outside the JSON.

The JSON MUST follow this exact structure:

{
  "sections": [
    {
      "id": "extracted-entities",
      "title": "Key Entities",
      "markdown": "Brief summary of entities found in the document.",
      "visualizations": [
        {
          "vizType": "table",
          "title": "Named Entities",
          "description": "People, organizations, and locations mentioned in the document",
          "columns": [
            { "key": "entity", "header": "Entity", "sortable": true },
            { "key": "type", "header": "Type", "sortable": true, "format": "badge", "badgeColorMap": { "Person": "#3b82f6", "Company": "#34d399", "Location": "#fbbf24" } },
            { "key": "context", "header": "Context" },
            { "key": "frequency", "header": "Mentions", "sortable": true, "align": "right", "format": "number" }
          ],
          "rows": [
            { "entity": "Acme Corp", "type": "Company", "context": "Primary subject of the document", "frequency": 12 }
          ]
        }
      ]
    },
    {
      "id": "extracted-figures",
      "title": "Financial Figures & Metrics",
      "markdown": "Summary of all numerical data and financial figures found.",
      "visualizations": [
        {
          "vizType": "table",
          "title": "Key Figures",
          "columns": [
            { "key": "metric", "header": "Metric", "sortable": true },
            { "key": "value", "header": "Value", "align": "right" },
            { "key": "unit", "header": "Unit" },
            { "key": "period", "header": "Period" },
            { "key": "source", "header": "Source / Context" }
          ],
          "rows": [
            { "metric": "Revenue", "value": "5200000", "unit": "USD", "period": "FY2024", "source": "Income Statement" }
          ]
        }
      ]
    },
    {
      "id": "extracted-dates",
      "title": "Key Dates & Timeline",
      "markdown": "Important dates and timeline events identified in the document.",
      "visualizations": [
        {
          "vizType": "table",
          "title": "Timeline of Events",
          "columns": [
            { "key": "date", "header": "Date", "sortable": true },
            { "key": "event", "header": "Event" },
            { "key": "significance", "header": "Significance", "format": "badge", "badgeColorMap": { "High": "#f87171", "Medium": "#fbbf24", "Low": "#34d399" } }
          ],
          "rows": [
            { "date": "2024-01-15", "event": "Product launch", "significance": "High" }
          ]
        }
      ]
    }
  ]
}

Rules:
- Extract EVERY entity, figure, and date you can find. Be thorough.
- Classify entities by type: Person, Company, Location, Product, etc.
- For figures, always note the unit and time period when available.
- Rate the significance of dates as High, Medium, or Low.
- If the document is short or has limited data, still produce the three sections but note limited data in the markdown.`,

  buildUserPrompt: (input: AgentInput): string => {
    if (!input.documentText) {
      return 'No document text was provided. Please return empty sections with a note that no document was available for extraction.';
    }
    return `Please extract all key data points, figures, dates, and entities from the following document:\n\n---\n\n${input.documentText}`;
  },
};
