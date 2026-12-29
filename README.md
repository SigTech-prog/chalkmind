# Chalkmind — Interactive AI Whiteboard Tutor

Interactive AI whiteboard tutor built from scratch with **Vite + React 19 + TypeScript + Tailwind CSS v4 + Node/Express API proxy**.

**Live Demo:** https://sigtech-prog.github.io/chalkmind/ *(all 8 interactive demo lessons + freehand whiteboard work out of the box)*

## Key Features
- **Live Synchronized Whiteboard + Animated Tutor Pointer**: Tutor speaks out loud while stagger-drawing headings, KaTeX equations, step cards, callouts, computed math graphs, animated diagrams, and illustrated images — with a glowing **Tutor pen pointer** that glides directly to each step as it explains.
- **Computed Math Graphs (`mathjs`)**: Safe expression plotting with multiple curves, dashed lines, shaded definite-integral regions, numerical tangent lines with slope badges, key labeled points, and interactive hover coordinate readouts.
- **13 Live Diagram Types + AI Custom SVG**:
  - Inclined plane / flat free-body force diagrams, supply & demand curve shifts, unit circle, right triangle, molecules, animal/plant cells, flowcharts, timelines, secant-to-tangent evolution, lab titration setup, ABG lungs-vs-kidneys seesaw, WWI alliance domino web, **plus sanitized custom AI-generated `<svg>` illustrations for any subject**.
- **AI-Generated Whiteboard Images + Free Wikimedia Lookup**: `POST /api/generate-image` (OpenAI `dall-e-3` or Gemini Imagen when configured), with automatic free fallback to Wikimedia Commons diagrams (`GET /api/search-image`), plus interactive numbered callout pins.
- **3 AI Providers + Demo Mode**: Supports **Google Gemini**, **OpenAI GPT-4o**, and **Anthropic Claude** (plus 8 built-in interactive demo lessons with zero key required).
- **Mid-Sentence Interrupt ("Raise Hand")**: Click Raise Hand, press `Space`, tap the mic, or hover any board element and click **Ask about this** to immediately stop speech, clarify visually, and resume the lesson right where you paused.
- **Mid-Lesson Camera & File Upload**: Snap a homework photo or attach an image/PDF directly inside the active lesson chat bar without leaving the whiteboard.
- **3 Specialized Lesson Modes**:
  - **Topic Mode** (visual first-principles concept lessons)
  - **Homework Mode** (Socratic hint-by-hint problem solving without spoilers)
  - **Exam Prep** (high-yield summaries, coral exam-trap callouts, and active-recall quizzes)
- **Multimodal Inputs**: Type prompts, snap a live camera photo, upload images/PDFs/slides/notes, or paste web URLs (with SSRF-protected server extraction).
- **10 Languages (Switchable Mid-Lesson)**: English, 中文, Español, Français, Deutsch, Italiano, Português, 日本語, 한국어, Bahasa Melayu.
- **Full Freehand Annotation Layer**: Pen, highlighter, arrow, rectangle, circle, sticky handwritten text, fading laser pointer, eraser, undo/redo, zoom, grid style switcher, and Light Paper / Dark Chalkboard themes.
- **Post-Lesson Recap & Active-Recall Quiz**: Key takeaways, common traps, KaTeX formula sheet, MCQ & short-answer quiz with explanations and score tracking.
- **Exports**: HD PNG whiteboard export, standalone Offline HTML study bundle, and free Markdown notes.
- **Local-First Persistence**: Course Spaces, lesson history, quiz scores, settings, and Free/Plus trial quota meter (30-min trial → 2×10-min daily free lessons + demo Plus toggle) stored in `localStorage`.

## Running Locally

```bash
cd /data/user/0/ai.antigem/files/home/projects/ahaboard
pnpm install
pnpm run dev
```

- Frontend: `http://localhost:5173`
- API Proxy: `http://localhost:3001`

### Optional Server `.env`
Copy `.env.example` to `.env` to provide server-side keys, or paste your **Gemini** or **OpenAI** API key directly in the in-app **Settings** modal. Without a key, **8 complete interactive demo lessons** work immediately out of the box!

## Production Build
```bash
pnpm run build
pnpm start
```
