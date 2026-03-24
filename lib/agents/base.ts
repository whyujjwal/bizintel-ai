import { GoogleGenerativeAI } from '@google/generative-ai';
import { AgentDefinition, AgentInput, AgentResult, AgentSection } from '../types';
import { parseAgentJSON, sanitizeVizData, createFallbackResult } from './jsonParser';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY ?? '');

/**
 * Run a single agent: sends prompt to Gemini, parses structured JSON response.
 */
export async function runAgent(
  agent: AgentDefinition,
  input: AgentInput
): Promise<AgentResult> {
  const start = Date.now();

  try {
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      generationConfig: {
        responseMimeType: 'application/json',
      },
    });

    const userPrompt = agent.buildUserPrompt(input);
    const fullPrompt = `${agent.systemPrompt}\n\n---\n\n${userPrompt}`;

    const result = await model.generateContent(fullPrompt);
    const rawText = result.response.text();
    const durationMs = Date.now() - start;

    try {
      const parsed = parseAgentJSON<{ sections: AgentSection[] }>(rawText);

      // Sanitize all visualizations
      const sections: AgentSection[] = (parsed.sections || []).map((section) => ({
        ...section,
        agentId: agent.id,
        visualizations: (section.visualizations || []).map(sanitizeVizData),
      }));

      return {
        agentId: agent.id,
        agentName: agent.name,
        status: 'success',
        sections,
        durationMs,
      };
    } catch {
      // JSON parsing failed — fallback to raw text
      return createFallbackResult(agent.id, agent.name, rawText, durationMs);
    }
  } catch (err) {
    const durationMs = Date.now() - start;
    return {
      agentId: agent.id,
      agentName: agent.name,
      status: 'error',
      sections: [],
      error: err instanceof Error ? err.message : 'Unknown error',
      durationMs,
    };
  }
}
