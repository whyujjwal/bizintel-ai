'use client';

import { useMemo } from 'react';
import { ReactFlow, Background, MiniMap, Controls } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { FlowData } from '@/lib/types';

interface Props {
  data: FlowData;
}

/* ── Category-based border color map ────────────────────────────── */

const CATEGORY_COLORS: Record<string, string> = {
  input: '#00d4ff',
  process: '#3b82f6',
  output: '#34d399',
  decision: '#fbbf24',
  risk: '#f87171',
  strategy: '#a78bfa',
  default: '#00d4ff',
};

/* ── Default node styling ───────────────────────────────────────── */

function buildNodeStyle(category?: string, existingStyle?: Record<string, string>) {
  const borderColor = CATEGORY_COLORS[category ?? 'default'] ?? CATEGORY_COLORS.default;
  return {
    background: 'rgba(8,16,32,0.9)',
    border: '1px solid rgba(0,212,255,0.15)',
    borderLeft: `3px solid ${borderColor}`,
    color: '#e2e8f0',
    fontSize: 12,
    fontFamily: 'var(--font-inter)',
    padding: '10px 15px',
    borderRadius: 12,
    ...existingStyle,
  };
}

/* ── Edge defaults ──────────────────────────────────────────────── */

const defaultEdgeOptions = {
  style: { stroke: 'rgba(0,212,255,0.3)', strokeWidth: 1.5 },
  animated: true,
};

/* ── Component ──────────────────────────────────────────────────── */

export default function FlowRenderer({ data }: Props) {
  const styledNodes = useMemo(
    () =>
      (data.nodes ?? []).map((node) => ({
        ...node,
        data: { ...node.data } as Record<string, unknown>,
        style: buildNodeStyle(node.data?.category, node.style),
      })),
    [data.nodes],
  );

  const edges = useMemo(
    () =>
      (data.edges ?? []).map((edge) => ({
        ...edge,
        animated: edge.animated ?? true,
        style: { stroke: 'rgba(0,212,255,0.3)', strokeWidth: 1.5, ...((edge as any).style ?? {}) },
        labelStyle: { fill: '#94a3b8', fontSize: 10, fontFamily: 'var(--font-jetbrains)' },
        labelBgStyle: { fill: 'rgba(8,16,32,0.8)', stroke: 'rgba(0,212,255,0.1)' },
        labelBgPadding: [6, 4] as [number, number],
        labelBgBorderRadius: 6,
      })),
    [data.edges],
  );

  if (!styledNodes.length) {
    return (
      <div
        className="flex items-center justify-center h-[400px] text-[var(--text-muted)] text-xs"
        style={{ fontFamily: 'var(--font-jetbrains)' }}
      >
        No flow data available
      </div>
    );
  }

  return (
    <div className="h-[400px] rounded-xl overflow-hidden border border-[var(--border-subtle)]">
      <ReactFlow
        nodes={styledNodes}
        edges={edges}
        defaultEdgeOptions={defaultEdgeOptions}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        proOptions={{ hideAttribution: true }}
        minZoom={0.3}
        maxZoom={1.5}
        style={{ background: 'var(--bg-deep)' }}
      >
        <Background color="rgba(0,212,255,0.05)" gap={20} />
        <MiniMap
          style={{ background: '#0c1628' }}
          nodeColor="#00d4ff"
          maskColor="rgba(3,8,16,0.7)"
          pannable
        />
        <Controls
          style={{
            button: { background: '#0c1628', color: '#e2e8f0', border: '1px solid rgba(0,212,255,0.15)' },
          } as any}
        />
      </ReactFlow>
    </div>
  );
}
