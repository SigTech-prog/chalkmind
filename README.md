# Chalkmind — Interactive AI Whiteboard Tutor

Interactive AI whiteboard tutor rebuilt to feel like **Ahaboard** — type a question or snap a photo, and your tutor explains step-by-step out loud while drawing equations and diagrams on a live whiteboard, then checks your understanding before moving on.

Built with **Vite + React 19 + TypeScript + Tailwind CSS v4 + Node/Express API proxy**.

**Live Demo:** https://sigtech-prog.github.io/chalkmind/

## Core Flow (like Ahaboard)

1. **Ask** — type a topic or homework problem, or snap a photo of your work
2. **Watch** — your tutor speaks out loud while drawing each step on the whiteboard (equations, step cards, callouts)
3. **Check** — a quick understanding check appears before moving on; raise your hand anytime to interrupt

## Key Features

- **Step-by-step voice tutoring** — tutor speaks each beat while drawing elements on the board, with a glowing tutor pen pointer that glides to each step
- **KaTeX equations** — beautifully rendered math on the whiteboard
- **Topic Mode** — visual first-principles concept lessons (intuition before equations)
- **Homework Mode** — Socratic hint-by-hint problem solving without spoilers
- **Mid-sentence interrupt ("Raise Hand")** — click Raise Hand, press `Space`, or tap the mic to pause and clarify
- **Photo input** — snap a homework photo or upload an image directly in the lesson chat
- **Freehand annotation** — pen, highlighter, arrows, shapes, sticky text, eraser, undo/redo, zoom, light/dark themes
- **3 built-in demo lessons** (zero API key needed): Derivatives & Tangent Lines, Solve 2x² − 8x + 6 (Homework), Forces on an Inclined Plane
- **Gemini AI provider** — add your own Gemini API key in Settings for live tutoring on any topic
- **Local-first** — settings stored in `localStorage`, 100% free, no subscriptions

## Running Locally

```bash
cd /data/user/0/ai.antigem/files/home/projects/chalkmind
pnpm install
pnpm run dev
```

- Frontend: `http://localhost:5173`
- API Proxy: `http://localhost:3001`

### Optional Server `.env`

Copy `.env.example` to `.env` to provide a server-side Gemini key, or paste your **Gemini** API key directly in the in-app **Settings** modal. Without a key, the 3 built-in demo lessons work immediately out of the box!

## Production Build

```bash
pnpm run build
pnpm start
```
