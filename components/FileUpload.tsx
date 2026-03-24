'use client';

import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, X, FileText, File } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  files: File[];
  onChange: (files: File[]) => void;
  multiple?: boolean;
}

const EXT_META: Record<string, { icon: React.ReactNode; accent: string }> = {
  pdf:  { icon: <FileText size={13} />, accent: '#fb7185' },
  docx: { icon: <FileText size={13} />, accent: '#60a5fa' },
  txt:  { icon: <File size={13} />,     accent: '#34d399' },
  md:   { icon: <File size={13} />,     accent: '#34d399' },
};

function fmtSize(b: number) {
  if (b < 1024) return `${b} B`;
  if (b < 1048576) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / 1048576).toFixed(1)} MB`;
}

export default function FileUpload({ files, onChange, multiple = true }: Props) {
  const onDrop = useCallback((accepted: File[]) => {
    onChange(multiple ? [...files, ...accepted] : accepted.slice(0, 1));
  }, [files, multiple, onChange]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, multiple,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt', '.md'],
    },
  });

  return (
    <div className="space-y-2">
      <div
        {...getRootProps()}
        className="relative rounded-2xl p-5 cursor-pointer text-center group transition-all duration-300"
        style={{
          background: isDragActive ? 'var(--accent-dim)' : 'var(--bg-input)',
          border: isDragActive ? '2px dashed var(--accent)' : '2px dashed var(--border-2)',
          boxShadow: isDragActive ? 'var(--shadow-glow)' : 'none',
        }}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center gap-3">
          <motion.div
            animate={isDragActive ? { scale: [1, 1.12, 1], y: [0, -5, 0] } : {}}
            transition={isDragActive ? { duration: 1.2, repeat: Infinity } : {}}
            className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300"
            style={{
              background: isDragActive ? 'var(--accent-dim)' : 'var(--bg-3)',
              border: '1px solid var(--border-1)',
            }}
          >
            <Upload size={17} style={{ color: isDragActive ? 'var(--accent)' : 'var(--text-3)' }} />
          </motion.div>
          <div>
            <p className="text-[12px] font-medium" style={{ color: 'var(--text-2)' }}>
              {isDragActive ? 'Drop to upload' : 'Drag & drop files here'}
            </p>
            <p className="text-[10px] mt-1" style={{ color: 'var(--text-3)' }}>
              PDF, DOCX, TXT — up to 20 MB
            </p>
          </div>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {files.map((f, i) => {
          const ext = f.name.split('.').pop()?.toLowerCase() ?? '';
          const meta = EXT_META[ext] ?? { icon: <File size={13} />, accent: 'var(--text-3)' };
          return (
            <motion.div
              key={`${f.name}-${i}`}
              initial={{ opacity: 0, height: 0, y: -6 }}
              animate={{ opacity: 1, height: 'auto', y: 0 }}
              exit={{ opacity: 0, height: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 group/f"
              style={{
                background: 'var(--bg-2)',
                border: '1px solid var(--border-1)',
                borderLeft: `3px solid ${meta.accent}`,
              }}
            >
              <span style={{ color: meta.accent }}>{meta.icon}</span>
              <span className="text-[12px] truncate flex-1" style={{ color: 'var(--text-2)' }}>{f.name}</span>
              <span className="text-[10px] flex-shrink-0" style={{ color: 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>
                {fmtSize(f.size)}
              </span>
              <motion.button
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => onChange(files.filter((_, j) => j !== i))}
                className="flex-shrink-0 rounded-md p-1 opacity-0 group-hover/f:opacity-100 transition-opacity"
                style={{ color: 'var(--danger)' }}
              >
                <X size={12} />
              </motion.button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
