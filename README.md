# 🧠 BizIntel AI
### Unified AI-Powered Business Intelligence & Case Synthesis Platform

> "This system ingests heterogeneous business documents (research papers, case studies, pitch decks) and uses LLMs to generate structured managerial insights, case studies, and strategic recommendations."

---

## ✨ Features

| Mode | What it does |
|------|-------------|
| **Document Intelligence** | Upload PDF/DOCX/TXT → Executive summary, Key insights, Risks & Opportunities, Business Implications |
| **Strategy Generator** | Input company + problem → SWOT, Porter's Five Forces, Strategic options, Harvard case study |
| **Cross-Document Intelligence** | Multiple files → Common trends, contradictions, emergent patterns |

---

## 🏗 Project Structure

```
bizintel/
├── app/
│   ├── api/
│   │   ├── analyze/route.ts     ← Document Intelligence endpoint
│   │   └── strategy/route.ts    ← Strategy Generator endpoint
│   ├── globals.css              ← Design system / typography
│   ├── layout.tsx
│   └── page.tsx                 ← Main app shell
├── components/
│   ├── Navbar.tsx               ← Top nav + mode toggle
│   ├── LeftPanel.tsx            ← Upload + input form
│   ├── ChatPanel.tsx            ← Scrollable chat interface
│   ├── MessageBubble.tsx        ← User / AI message rendering
│   ├── FileUpload.tsx           ← Drag-and-drop uploader
│   ├── TypingIndicator.tsx      ← Animated "AI thinking" indicator
│   ├── ErrorBanner.tsx          ← Inline error display
│   ├── StatsBadge.tsx           ← Session KPI chips
│   └── SkeletonLoader.tsx       ← Loading skeleton
├── lib/
│   ├── gemini.ts                ← Gemini API + prompt engineering
│   └── fileParser.ts            ← PDF / DOCX / TXT text extraction
├── .env.local.example
├── next.config.js
├── tailwind.config.ts
└── package.json
```

---

## ⚙️ Local Setup

### 1. Prerequisites
- Node.js ≥ 18
- npm / yarn / pnpm

### 2. Clone & install
```bash
git clone <your-repo-url>
cd bizintel
npm install
```

### 3. Environment variables
```bash
cp .env.local.example .env.local
```
Open `.env.local` and paste your Gemini API key:
```
GEMINI_API_KEY=your_key_here
```

### 4. Run
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000)

---

## 🔑 How to Get a Gemini API Key

1. Visit **[https://aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)**
2. Sign in with a Google account
3. Click **"Create API Key"**
4. Copy the key into `.env.local`

> The free tier includes generous usage — enough for demos and development.

---

## 🌐 Vercel Deployment

```bash
npm install -g vercel
vercel
```

In the Vercel dashboard → **Settings → Environment Variables**, add:
```
GEMINI_API_KEY = your_key_here
```

Then redeploy:
```bash
vercel --prod
```

> Set **Function max duration** to 60s in `vercel.json` if needed for large documents.

---

## 🧪 Sample Demo Walkthrough

### Mode 1 — Document Intelligence
1. Toggle **"Document Intelligence"** in the top bar
2. Drag & drop a PDF annual report, research paper, or pitch deck
3. (Optional) Add instructions: *"Focus on competitive threats"*
4. Click **Analyse Documents**
5. Receive: Executive Summary → Key Insights → Risks → Opportunities → Business Implications

### Mode 2 — Strategy Generator
1. Toggle **"Strategy Generator"**
2. Enter Company: `Zomato`
3. Enter Problem: `Declining order frequency in Tier-2 cities amid rising delivery costs`
4. Click **Generate Strategy**
5. Receive: Root Cause Analysis → SWOT → Porter's Five Forces → 3 Strategic Options → Final Recommendation → Harvard Case Study

---

## 🎯 Presentation Talking Points (For Professors)

1. **LLM Orchestration Pipeline** — Structured prompt chains guide the model through frameworks (SWOT, Porter's Five Forces, 5-Why) producing frameworks-grounded output rather than generic text.

2. **Cognitive Document Processing** — The system chunks large documents, processes them in parallel, and synthesises results — mimicking how a consultant would read, annotate, and integrate multiple sources.

3. **Multi-Modal Document Intelligence** — Accepts heterogeneous inputs (PDF, DOCX, TXT) and transforms unstructured business text into structured, executive-level insight.

4. **Decision Augmentation System** — Not a replacement for human judgment, but a decision-support layer that surfaces evidence, frameworks, and options for managers.

5. **Cross-Document Contradiction Detection** — When multiple files are uploaded, the system identifies where sources disagree — a critical skill in real due-diligence workflows.

---

## 🧨 Buzzwords Glossary

| Term | Meaning in this product |
|------|------------------------|
| **Multi-modal document intelligence** | Processing PDF, DOCX, and TXT through the same LLM pipeline |
| **LLM orchestration pipeline** | Structured prompt chains that invoke strategic frameworks automatically |
| **Cognitive document processing** | Chunk → Analyse → Synthesise architecture that mirrors human reading |
| **Decision augmentation system** | AI-powered insight layer that enhances (not replaces) managerial judgment |
| **Cross-document synthesis** | Detecting trends, patterns, and contradictions across multiple source files |
| **Prompt engineering** | Precision-crafted instructions that force the LLM to output executive-quality markdown |

---

## ⚡ Optional Enhancements

- **Chat with document** — Add a follow-up question input below the AI response
- **Export to PDF** — Use `jsPDF` or `html2pdf.js` to export chat as a formatted PDF report
- **Multi-model toggle** — Add OpenAI GPT-4o as a fallback via `openai` SDK
- **Auth** — Add Clerk or NextAuth for multi-user SaaS
- **History** — Persist sessions to a database (Supabase / PlanetScale)

---

## 📄 License
MIT
