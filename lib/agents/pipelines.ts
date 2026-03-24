import { PipelineConfig } from '../types';

/**
 * Document Intelligence Pipeline:
 * Extract → [Financial, SWOT, Market] in parallel → [Risk, Competitive] in parallel → Synthesize
 */
export const documentPipeline: PipelineConfig = {
  steps: [
    { agentId: 'document-extractor', dependsOn: [], parallel: false },
    { agentId: 'financial-analyst', dependsOn: ['document-extractor'], parallel: true },
    { agentId: 'swot-agent', dependsOn: ['document-extractor'], parallel: true },
    { agentId: 'market-research', dependsOn: ['document-extractor'], parallel: true },
    { agentId: 'risk-assessor', dependsOn: ['financial-analyst', 'market-research'], parallel: true },
    { agentId: 'competitive-analysis', dependsOn: ['market-research', 'swot-agent'], parallel: true },
    { agentId: 'synthesizer', dependsOn: ['financial-analyst', 'swot-agent', 'market-research', 'risk-assessor', 'competitive-analysis'], parallel: false },
  ],
};

/**
 * Strategy Generator Pipeline:
 * [SWOT, Market, Competitive] in parallel → [Financial, Risk] in parallel → Strategy Map → Synthesize
 */
export const strategyPipeline: PipelineConfig = {
  steps: [
    { agentId: 'swot-agent', dependsOn: [], parallel: true },
    { agentId: 'market-research', dependsOn: [], parallel: true },
    { agentId: 'competitive-analysis', dependsOn: [], parallel: true },
    { agentId: 'financial-analyst', dependsOn: ['swot-agent', 'market-research'], parallel: true },
    { agentId: 'risk-assessor', dependsOn: ['financial-analyst', 'market-research', 'swot-agent'], parallel: true },
    { agentId: 'strategy-mapper', dependsOn: ['swot-agent', 'market-research', 'competitive-analysis', 'financial-analyst', 'risk-assessor'], parallel: false },
    { agentId: 'synthesizer', dependsOn: ['swot-agent', 'market-research', 'competitive-analysis', 'financial-analyst', 'risk-assessor', 'strategy-mapper'], parallel: false },
  ],
};
