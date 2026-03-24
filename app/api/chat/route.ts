import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

export const maxDuration = 60;

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY ?? '');

interface ChatMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}

export async function POST(req: NextRequest) {
  try {
    const { message, history, analysisContext } = await req.json();

    if (!message?.trim()) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    // Build chat history with analysis context
    const chatHistory: ChatMessage[] = [];

    // Inject analysis context as the first exchange
    if (analysisContext) {
      chatHistory.push({
        role: 'user',
        parts: [{ text: `I just ran a business intelligence analysis. Here is the full report for context:\n\n${analysisContext}\n\nI may ask follow-up questions about this analysis.` }],
      });
      chatHistory.push({
        role: 'model',
        parts: [{ text: 'I have the full analysis context. Ask me anything about the findings, and I can provide deeper insights, alternative perspectives, specific recommendations, or clarify any section.' }],
      });
    }

    // Add conversation history
    if (history?.length > 0) {
      for (const msg of history) {
        chatHistory.push({
          role: msg.role === 'user' ? 'user' : 'model',
          parts: [{ text: msg.content }],
        });
      }
    }

    const chat = model.startChat({
      history: chatHistory,
      generationConfig: {
        maxOutputTokens: 4096,
      },
    });

    const result = await chat.sendMessage(`You are BizIntel AI, a world-class business intelligence analyst. Respond in clear, structured markdown with actionable insights. Be specific, use data when available, and format your response professionally.\n\nUser question: ${message}`);

    const response = result.response.text();

    return NextResponse.json({ response });
  } catch (err) {
    console.error('Chat error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Chat failed' },
      { status: 500 }
    );
  }
}
