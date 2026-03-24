import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY ?? '');

export const getModel = () =>
  genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

// ── Chunk text to stay within token limits ───────────────────────────────────
export function chunkText(text: string, maxChars = 18_000): string[] {
  const chunks: string[] = [];
  let i = 0;
  while (i < text.length) {
    chunks.push(text.slice(i, i + maxChars));
    i += maxChars;
  }
  return chunks;
}

// ── Generate with auto-chunking & merged summary ─────────────────────────────
export async function generateWithChunking(
  fullText: string,
  promptBuilder: (chunk: string, index: number, total: number) => string
): Promise<string> {
  const chunks = chunkText(fullText);
  if (chunks.length === 1) {
    const model = getModel();
    const result = await model.generateContent(promptBuilder(chunks[0], 0, 1));
    return result.response.text();
  }

  // Multi-chunk: process individually then synthesise
  const partials: string[] = [];
  for (let i = 0; i < chunks.length; i++) {
    const model = getModel();
    const result = await model.generateContent(promptBuilder(chunks[i], i, chunks.length));
    partials.push(result.response.text());
  }

  const synthesisModel = getModel();
  const synthesisResult = await synthesisModel.generateContent(`
You are a synthesis AI. Below are partial analyses from ${chunks.length} sections of a large document.
Merge them into ONE coherent, well-structured final report. Remove redundancies, unify insights, and produce
executive-level markdown with clear headings.

PARTIAL ANALYSES:
${partials.map((p, i) => `--- Section ${i + 1} ---\n${p}`).join('\n\n')}

Produce the merged final report now:
`);
  return synthesisResult.response.text();
}

// ── Document Intelligence prompt ─────────────────────────────────────────────
export function buildDocumentPrompt(text: string, customPrompt: string, chunkIndex: number, totalChunks: number): string {
  const chunkNote = totalChunks > 1
    ? `\n[Note: This is section ${chunkIndex + 1} of ${totalChunks}. Analyse this section only; a synthesis pass will follow.]\n`
    : '';

  return `
You are an elite business intelligence analyst. Perform a deep analysis of the following document and produce a
structured, executive-level report in **Markdown**.

${chunkNote}

DOCUMENT CONTENT:
\`\`\`
${text}
\`\`\`

${customPrompt ? `ADDITIONAL INSTRUCTIONS FROM USER:\n${customPrompt}\n` : ''}

---

Produce your report with the following sections (use exact headings):

## 🗂 Executive Summary
Concise 3–4 sentence overview for a C-suite executive.

## 💡 Key Insights
- At least 5 high-signal insights extracted from the document.
- Each insight must be specific, actionable, and data-backed where possible.

## ⚠️ Risks & Challenges
Identify material risks (market, operational, regulatory, financial).

## 🚀 Opportunities
Growth vectors, untapped markets, or strategic opportunities.

## 📊 Business Implications
What does this mean for strategy, resource allocation, and decision-making?

## 🔍 Supporting Evidence
Quotes or specific data from the text that back your analysis.

---

Format: Professional markdown. Use bullet points. Be precise and avoid filler language.
`;
}

// ── Strategy & Case Study prompt ─────────────────────────────────────────────
export function buildStrategyPrompt(
  company: string,
  problem: string,
  context: string,
  customPrompt: string
): string {
  return `
You are a McKinsey-level strategic management consultant AND Harvard Business School case writer.

COMPANY: ${company || 'Unnamed Company'}
PROBLEM STATEMENT: ${problem || 'General strategic analysis requested'}
${context ? `\nADDITIONAL CONTEXT (from uploaded documents):\n${context}\n` : ''}
${customPrompt ? `\nUSER INSTRUCTIONS:\n${customPrompt}\n` : ''}

---

Produce a COMPLETE strategic analysis AND Harvard-style case study in **Markdown**:

## 🏢 Company Overview
Brief background of ${company || 'the company'} and the competitive landscape.

## 📋 Problem Statement
Reframe and sharpen the core problem.

## 🔬 Root Cause Analysis
Apply the 5-Why framework. Identify systemic causes, not symptoms.

## 📊 SWOT Analysis
| | **Strengths** | **Weaknesses** |
|---|---|---|
| **Internal** | ... | ... |

| | **Opportunities** | **Threats** |
|---|---|---|
| **External** | ... | ... |

## ⚔️ Porter's Five Forces
Rate each force (Low / Medium / High) and explain.

## 🛤 Strategic Options
Present 3 distinct strategic options with:
- Description
- Pros / Cons
- Estimated effort and impact

## ✅ Final Recommendation
Which option to pursue and why. Include a 90-day implementation roadmap.

## 📖 Harvard-Style Case Study
Write a 300-word case study narrative (situation → complications → resolution).
Include a "Teaching Note" with 2 discussion questions.

## 📌 Key Takeaways
3–5 memorable lessons.

---

Format: Professional markdown. Be specific, insightful, and avoid generic platitudes.
`;
}

// ── Cross-document intelligence prompt ───────────────────────────────────────
export function buildCrossDocumentPrompt(summaries: string[]): string {
  return `
You are an intelligence synthesis engine. You have received analyses of ${summaries.length} separate documents.

DOCUMENT ANALYSES:
${summaries.map((s, i) => `=== Document ${i + 1} ===\n${s}`).join('\n\n')}

---

Produce a **Cross-Document Intelligence Report** in Markdown:

## 🔗 Common Themes & Trends
What patterns appear across multiple documents?

## 💥 Contradictions & Conflicts
Where do the documents disagree? What is the implication?

## 📈 Emerging Signals
Weak signals that, in aggregate, suggest a significant shift.

## 🧠 Synthesised Strategic Insight
One integrated recommendation that accounts for all documents.

---

Format: Professional markdown. Cross-reference specific documents by number.
`;
}
