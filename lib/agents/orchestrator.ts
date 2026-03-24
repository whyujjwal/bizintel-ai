import {
  AgentId,
  AgentInput,
  AgentResult,
  AnalysisReport,
  PipelineConfig,
  PipelineStep,
  VizData,
} from '../types';
import { runAgent } from './base';
import { agentRegistry } from './index';

/**
 * Resolve execution order from pipeline config.
 * Groups steps into "waves" — each wave contains steps that can run in parallel.
 */
function resolveWaves(steps: PipelineStep[]): AgentId[][] {
  const waves: AgentId[][] = [];
  const completed = new Set<AgentId>();
  const remaining = [...steps];

  while (remaining.length > 0) {
    const wave: AgentId[] = [];
    const canRun: number[] = [];

    for (let i = 0; i < remaining.length; i++) {
      const step = remaining[i];
      const depsReady = step.dependsOn.every((dep) => completed.has(dep));
      if (depsReady) {
        wave.push(step.agentId);
        canRun.push(i);
      }
    }

    if (wave.length === 0) {
      // Circular dependency or missing agent — run all remaining to avoid infinite loop
      console.warn('Could not resolve dependencies, running remaining agents:', remaining.map(s => s.agentId));
      waves.push(remaining.map((s) => s.agentId));
      break;
    }

    // Remove from remaining (reverse order to preserve indices)
    for (let i = canRun.length - 1; i >= 0; i--) {
      remaining.splice(canRun[i], 1);
    }

    wave.forEach((id) => completed.add(id));
    waves.push(wave);
  }

  return waves;
}

/**
 * Run the full agent pipeline.
 */
export async function runPipeline(
  input: AgentInput,
  pipeline: PipelineConfig,
  onAgentStart?: (agentId: AgentId) => void,
  onAgentComplete?: (agentId: AgentId, result: AgentResult) => void
): Promise<AnalysisReport> {
  const waves = resolveWaves(pipeline.steps);
  const results: Partial<Record<AgentId, AgentResult>> = {};

  for (const wave of waves) {
    const promises = wave.map(async (agentId) => {
      const agent = agentRegistry.get(agentId);
      if (!agent) {
        console.warn(`Agent ${agentId} not found in registry`);
        return;
      }

      onAgentStart?.(agentId);

      const agentInput: AgentInput = {
        ...input,
        previousResults: { ...results },
      };

      const result = await runAgent(agent, agentInput);
      results[agentId] = result;
      onAgentComplete?.(agentId, result);
    });

    await Promise.all(promises);
  }

  // Build the report
  const allResults = Object.values(results).filter(Boolean) as AgentResult[];
  const synthResult = results['synthesizer'];

  // Collect summary from synthesizer or build one
  const summaryMarkdown = synthResult?.sections
    .map((s) => s.markdown)
    .join('\n\n') ?? allResults
    .filter(r => r.status === 'success')
    .flatMap(r => r.sections)
    .map(s => `## ${s.title}\n\n${s.markdown}`)
    .join('\n\n---\n\n');

  const summaryViz: VizData[] = synthResult?.sections
    .flatMap((s) => s.visualizations) ?? [];

  return {
    id: `report-${Date.now()}`,
    mode: input.company || input.problem ? 'strategy' : 'document',
    timestamp: new Date().toISOString(),
    agentResults: allResults,
    summary: {
      markdown: summaryMarkdown,
      visualizations: summaryViz,
    },
  };
}
