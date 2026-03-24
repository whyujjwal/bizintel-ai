'use client';

import { motion } from 'framer-motion';
import { VizData } from '@/lib/types';
import ChartRenderer from './ChartRenderer';
import FlowRenderer from './FlowRenderer';
import DataTable from './DataTable';

interface Props {
  data: VizData;
}

export default function VizBlock({ data }: Props) {
  if (!data) return null;

  const renderContent = () => {
    switch (data.vizType) {
      case 'chart': return <ChartRenderer data={data} />;
      case 'flow':  return <FlowRenderer data={data} />;
      case 'table': return <DataTable data={data} />;
      default: return (
        <div className="flex items-center justify-center h-32 text-[12px]"
             style={{ color: 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>
          Unsupported visualization type
        </div>
      );
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="rounded-2xl overflow-hidden"
      style={{ background: 'var(--bg-2)', border: '1px solid var(--border-1)', boxShadow: 'var(--shadow-sm)' }}
    >
      <div className="px-4 py-3" style={{ borderBottom: '1px solid var(--border-1)' }}>
        <h3 className="text-[12px] font-semibold text-gradient" style={{ fontFamily: 'var(--font-body)' }}>
          {data.title}
        </h3>
        {data.description && (
          <p className="text-[10px] mt-1 leading-relaxed" style={{ color: 'var(--text-3)' }}>
            {data.description}
          </p>
        )}
      </div>
      <div className="p-4">{renderContent()}</div>
    </motion.div>
  );
}
