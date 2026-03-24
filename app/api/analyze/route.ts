import { NextRequest, NextResponse } from 'next/server';
import { extractTextFromBuffer } from '@/lib/fileParser';
import {
  buildDocumentPrompt,
  buildCrossDocumentPrompt,
  generateWithChunking,
  getModel,
} from '@/lib/gemini';

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const files = formData.getAll('files') as File[];
    const customPrompt = (formData.get('customPrompt') as string) ?? '';

    if (!files || files.length === 0) {
      return NextResponse.json({ error: 'No files provided.' }, { status: 400 });
    }

    const documentTexts: string[] = [];
    for (const file of files) {
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const text = await extractTextFromBuffer(buffer, file.type, file.name);
      documentTexts.push(text.trim());
    }

    if (documentTexts.length === 1) {
      const analysis = await generateWithChunking(
        documentTexts[0],
        (chunk, index, total) => buildDocumentPrompt(chunk, customPrompt, index, total)
      );
      return NextResponse.json({ result: analysis, mode: 'single' });
    }

    const individualAnalyses: string[] = [];
    for (const text of documentTexts) {
      const analysis = await generateWithChunking(
        text,
        (chunk, index, total) => buildDocumentPrompt(chunk, customPrompt, index, total)
      );
      individualAnalyses.push(analysis);
    }

    const crossModel = getModel();
    const crossResult = await crossModel.generateContent(
      buildCrossDocumentPrompt(individualAnalyses)
    );

    const combinedResult = [
      ...individualAnalyses.map((a, i) => `# Document ${i + 1} Analysis\n\n${a}`),
      '---',
      `# Cross-Document Intelligence\n\n${crossResult.response.text()}`,
    ].join('\n\n---\n\n');

    return NextResponse.json({ result: combinedResult, mode: 'multi' });
  } catch (err: unknown) {
    console.error('[/api/analyze]', err);
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
