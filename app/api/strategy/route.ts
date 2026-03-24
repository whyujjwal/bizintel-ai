import { NextRequest, NextResponse } from 'next/server';
import { extractTextFromBuffer } from '@/lib/fileParser';
import { buildStrategyPrompt, generateWithChunking, getModel } from '@/lib/gemini';

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const company = (formData.get('company') as string) ?? '';
    const problem = (formData.get('problem') as string) ?? '';
    const customPrompt = (formData.get('customPrompt') as string) ?? '';
    const file = formData.get('file') as File | null;

    let context = '';
    if (file) {
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const text = await extractTextFromBuffer(buffer, file.type, file.name);
      // Summarise large context docs before injecting
      if (text.length > 10_000) {
        const model = getModel();
        const summary = await model.generateContent(
          `Summarise this document in 500 words for strategic context:\n\n${text.slice(0, 20_000)}`
        );
        context = summary.response.text();
      } else {
        context = text;
      }
    }

    const prompt = buildStrategyPrompt(company, problem, context, customPrompt);
    const model = getModel();
    const result = await model.generateContent(prompt);

    return NextResponse.json({ result: result.response.text() });
  } catch (err: unknown) {
    console.error('[/api/strategy]', err);
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
