import {
  Document, Packer, Paragraph, TextRun, HeadingLevel,
  TableRow, TableCell, Table, WidthType, BorderStyle,
  AlignmentType, ShadingType, PageBreak,
} from 'docx';
import { Message, AnalysisReport } from './types';

/**
 * Convert markdown-like text to docx paragraphs (simplified).
 */
function mdToParagraphs(md: string): Paragraph[] {
  const lines = md.split('\n');
  const paragraphs: Paragraph[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // Headings
    if (trimmed.startsWith('### ')) {
      paragraphs.push(new Paragraph({
        heading: HeadingLevel.HEADING_3,
        children: [new TextRun({ text: trimmed.replace(/^###\s*/, '').replace(/[🔍📊⚠️🚀💡🏢📋🔬⚔️🛤✅📖📌]/g, '').trim(), bold: true, size: 24 })],
        spacing: { before: 240, after: 120 },
      }));
    } else if (trimmed.startsWith('## ')) {
      paragraphs.push(new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun({ text: trimmed.replace(/^##\s*/, '').replace(/[🔍📊⚠️🚀💡🏢📋🔬⚔️🛤✅📖📌🗂]/g, '').trim(), bold: true, size: 28, color: '0D7ABB' })],
        spacing: { before: 360, after: 160 },
      }));
    } else if (trimmed.startsWith('# ')) {
      paragraphs.push(new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun({ text: trimmed.replace(/^#\s*/, '').replace(/[🔍📊⚠️🚀💡🏢📋🔬⚔️🛤✅📖📌🗂]/g, '').trim(), bold: true, size: 32, color: '0891B2' })],
        spacing: { before: 480, after: 200 },
      }));
    }
    // Bullet points
    else if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      const text = trimmed.replace(/^[-*]\s*/, '');
      paragraphs.push(new Paragraph({
        bullet: { level: 0 },
        children: parseInlineFormatting(text),
        spacing: { after: 60 },
      }));
    }
    // Numbered items
    else if (/^\d+\.\s/.test(trimmed)) {
      const text = trimmed.replace(/^\d+\.\s*/, '');
      paragraphs.push(new Paragraph({
        numbering: { reference: 'default-numbering', level: 0 },
        children: parseInlineFormatting(text),
        spacing: { after: 60 },
      }));
    }
    // Horizontal rule
    else if (trimmed === '---' || trimmed === '***') {
      paragraphs.push(new Paragraph({
        children: [new TextRun({ text: '' })],
        border: { bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' } },
        spacing: { before: 200, after: 200 },
      }));
    }
    // Normal paragraph
    else {
      paragraphs.push(new Paragraph({
        children: parseInlineFormatting(trimmed),
        spacing: { after: 120 },
      }));
    }
  }

  return paragraphs;
}

/**
 * Parse **bold** and *italic* inline formatting.
 */
function parseInlineFormatting(text: string): TextRun[] {
  const runs: TextRun[] = [];
  const regex = /(\*\*(.+?)\*\*|\*(.+?)\*|`(.+?)`|([^*`]+))/g;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match[2]) {
      runs.push(new TextRun({ text: match[2], bold: true, size: 22 }));
    } else if (match[3]) {
      runs.push(new TextRun({ text: match[3], italics: true, size: 22 }));
    } else if (match[4]) {
      runs.push(new TextRun({ text: match[4], font: 'Courier New', size: 20, color: '0891B2' }));
    } else if (match[5]) {
      runs.push(new TextRun({ text: match[5], size: 22 }));
    }
  }

  if (runs.length === 0) {
    runs.push(new TextRun({ text, size: 22 }));
  }

  return runs;
}

/**
 * Generate a DOCX document from an analysis session.
 */
export async function generateDocx(
  messages: Message[],
  mode: string
): Promise<Blob> {
  const sections: Paragraph[] = [];

  // Title page
  sections.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 2400 },
    children: [new TextRun({ text: 'BizIntel AI', size: 48, bold: true, color: '0891B2', font: 'Calibri' })],
  }));
  sections.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 200 },
    children: [new TextRun({ text: mode === 'document' ? 'Document Intelligence Report' : 'Strategy Analysis Report', size: 28, color: '666666', font: 'Calibri' })],
  }));
  sections.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 600 },
    children: [new TextRun({ text: `Generated on ${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`, size: 20, color: '999999' })],
  }));

  sections.push(new Paragraph({
    children: [new TextRun({ text: '', break: 1 })],
    pageBreakBefore: true,
  }));

  // Table of Contents header
  sections.push(new Paragraph({
    heading: HeadingLevel.HEADING_1,
    children: [new TextRun({ text: 'Analysis Report', bold: true, size: 32, color: '0891B2' })],
    spacing: { after: 300 },
  }));

  // Process each message
  for (const msg of messages) {
    if (msg.role === 'user') {
      sections.push(new Paragraph({
        shading: { type: ShadingType.SOLID, color: 'F0F4F8' },
        children: [
          new TextRun({ text: '📝 User Input', bold: true, size: 22, color: '333333' }),
        ],
        spacing: { before: 300, after: 100 },
      }));
      sections.push(...mdToParagraphs(msg.content));
    } else {
      // If it has a structured report, process agent results
      if (msg.report) {
        for (const result of msg.report.agentResults) {
          if (result.status !== 'success') continue;
          for (const section of result.sections) {
            if (section.markdown) {
              sections.push(...mdToParagraphs(section.markdown));
            }
          }
        }
      } else {
        sections.push(...mdToParagraphs(msg.content));
      }
    }
  }

  // Footer
  sections.push(new Paragraph({
    children: [new TextRun({ text: '' })],
    border: { top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' } },
    spacing: { before: 600 },
  }));
  sections.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: 'Generated by BizIntel AI · Powered by Gemini 2.5 Flash', size: 18, color: '999999', italics: true })],
  }));

  const doc = new Document({
    styles: {
      default: {
        document: {
          run: { font: 'Calibri', size: 22 },
        },
      },
    },
    numbering: {
      config: [{
        reference: 'default-numbering',
        levels: [{
          level: 0,
          format: 'decimal' as any,
          text: '%1.',
          alignment: AlignmentType.LEFT,
        }],
      }],
    },
    sections: [{
      properties: {
        page: {
          margin: {
            top: 1440, bottom: 1440,
            left: 1440, right: 1440,
          },
        },
      },
      children: sections,
    }],
  });

  return Packer.toBlob(doc);
}
