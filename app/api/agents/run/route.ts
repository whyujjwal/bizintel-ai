import { NextRequest, NextResponse } from 'next/server';
import { extractTextFromBuffer } from '@/lib/fileParser';
import { chunkText } from '@/lib/gemini';
import { runPipeline } from '@/lib/agents/orchestrator';
import { documentPipeline, strategyPipeline } from '@/lib/agents/pipelines';
import { AgentInput } from '@/lib/types';

export const maxDuration = 120;

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const mode = (formData.get('mode') as string) || 'document';
    const company = (formData.get('company') as string) || '';
    const problem = (formData.get('problem') as string) || '';
    const customPrompt = (formData.get('customPrompt') as string) || '';

    // Extract text from uploaded files
    let documentText = '';
    const files = formData.getAll('files') as File[];

    if (files.length > 0) {
      const textParts: string[] = [];
      for (const file of files) {
        if (file.size === 0) continue;
        const buffer = Buffer.from(await file.arrayBuffer());
        const text = await extractTextFromBuffer(buffer, file.type, file.name);
        textParts.push(`=== ${file.name} ===\n${text}`);
      }
      documentText = textParts.join('\n\n');
    }

    // Chunk if too large (keep within reasonable token limits per agent)
    if (documentText.length > 30_000) {
      const chunks = chunkText(documentText, 30_000);
      documentText = chunks[0] + (chunks.length > 1
        ? `\n\n[Note: Document truncated. Showing first ${Math.round(30_000/1000)}K chars of ${Math.round(documentText.length/1000)}K total.]`
        : '');
    }

    const input: AgentInput = {
      documentText: documentText || undefined,
      company: company || undefined,
      problem: problem || undefined,
      customPrompt: customPrompt || undefined,
    };

    const pipeline = mode === 'strategy' ? strategyPipeline : documentPipeline;
    const report = await runPipeline(input, pipeline);

    return NextResponse.json({ report });
  } catch (err) {
    console.error('Agent pipeline error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Pipeline failed' },
      { status: 500 }
    );
  }
}
