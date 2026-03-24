import type { Metadata } from 'next';
import './globals.css';
import ThemeProvider from '@/components/ThemeProvider';

export const metadata: Metadata = {
  title: 'BizIntel AI — Unified Business Intelligence Platform',
  description:
    'Ingest heterogeneous business documents and generate structured managerial insights, case studies, and strategic recommendations powered by LLMs.',
  keywords: ['AI', 'business intelligence', 'document analysis', 'strategy', 'LLM'],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning data-theme="dark">
      <body className="antialiased">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
