import { AgentId, AgentDefinition } from '../types';

// Re-export utilities
export { runAgent } from './base';
export { parseAgentJSON, sanitizeVizData, createFallbackResult, DEFAULT_COLORS } from './jsonParser';

// Export individual agent definitions
export { documentExtractor } from './documentExtractor';
export { financialAnalyst } from './financialAnalyst';
export { swotAgent } from './swotAgent';
export { marketResearch } from './marketResearch';
export { riskAssessor } from './riskAssessor';
export { strategyMapper } from './strategyMapper';
export { competitiveAnalysis } from './competitiveAnalysis';
export { synthesizer } from './synthesizer';

// Import for registry construction
import { documentExtractor } from './documentExtractor';
import { financialAnalyst } from './financialAnalyst';
import { swotAgent } from './swotAgent';
import { marketResearch } from './marketResearch';
import { riskAssessor } from './riskAssessor';
import { strategyMapper } from './strategyMapper';
import { competitiveAnalysis } from './competitiveAnalysis';
import { synthesizer } from './synthesizer';

/** All agent definitions as an array. */
export const allAgents: AgentDefinition[] = [
  documentExtractor,
  financialAnalyst,
  swotAgent,
  marketResearch,
  riskAssessor,
  strategyMapper,
  competitiveAnalysis,
  synthesizer,
];

/** Registry for looking up agents by ID. */
export const agentRegistry = new Map<AgentId, AgentDefinition>(
  allAgents.map((agent) => [agent.id, agent])
);
