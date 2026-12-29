import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Camera,
  Check,
  Crown,
  Download,
  FileText,
  Globe,
  Hand,
  Mic,
  Play,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { DEMO_LESSONS, type DemoLessonTemplate } from '../../lib/demoLessons';
import { LANGUAGES } from '../../lib/languages';
import { ComputedGraph } from '../whiteboard/ComputedGraph';
import { ComputedDiagram } from '../whiteboard/ComputedDiagram';
import { MathBlock } from '../whiteboard/MathText';
import type { LessonMode } from '../../types';

const HERO_DEMOS = [
  { id: 'calc', label: 'Calculus Graph', subject: 'Math' },
  { id: 'physics', label: 'Force Diagram', subject: 'Physics' },
  { id: 'econ', label: 'Market Shifts', subject: 'Economics' },
];

export const LandingPage: React.FC<{ onLaunchDemo: (demo: DemoLessonTemplate) => void }> = ({
  onLaunchDemo,
}) => {
  const { setView, setPricingOpen, settings, updateSettings } = useAppStore();
  const [heroTab, setHeroTab] = useState<'calc' | 'physics' | 'econ'>('calc');
  const [previewLang, setPreviewLang] = useState(settings.defaultLanguage);
  const [activeMode, setActiveMode] = useState<LessonMode>('topic');

  const selectedLangInfo = LANGUAGES.find((l) => l.code === previewLang) || LANGUAGES[0];

  return (
    <div className="min-h-screen bg-[#FAF9F5] text-[#171923]">
      {/* Sticky Navbar */}
      <header className="sticky top-0 z-40 bg-[#FAF9F5]/85 backdrop-blur-md border-b border-[#e8e4da]">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2.5 cursor-pointer"
          >
            <svg viewBox="0 0 36 36" className="w-8 h-8" aria-hidden="true">
              <rect x="2" y="2" width="32" height="32" rx="10" fill="#171923" />
              <path d="M9 24 C 13 11, 18 11, 22 20 S 27 14, 28 11" fill="none" stroke="#60A5FA" strokeWidth="2.8" strokeLinecap="round" />
              <circle cx="24" cy="24" r="3" fill="#FBBF24" />
            </svg>
            <span className="font-display text-xl font-semibold tracking-tight">chalkmind</span>
          </button>

          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-slate-600">
            <a href="#modes" className="hover:text-slate-950 transition-colors">Modes</a>
            <a href="#subjects" className="hover:text-slate-950 transition-colors">Subjects</a>
            <a href="#languages" className="hover:text-slate-950 transition-colors">Languages</a>
            <a href="#pricing" className="hover:text-slate-950 transition-colors">Pricing</a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setPricingOpen(true)}
              className="hidden sm:inline-flex px-3.5 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-200/60 cursor-pointer"
            >
              Plus Plans
            </button>
            <button
              type="button"
              onClick={() => setView('dashboard')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-bold shadow-sm hover:bg-blue-600 transition-colors cursor-pointer"
            >
              Start Learning
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-5 pt-14 pb-20 lg:pt-20 lg:pb-24">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#e6e2d8] text-xs font-bold text-slate-700 shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              Interactive AI Whiteboard Tutor · 10 Languages
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] leading-[1.08] font-semibold tracking-tight text-slate-950">
              Don’t just read the answer. <span className="text-blue-600 italic">Watch it click</span> live.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              Chalkmind talks through tough problems out loud while drawing mathematically computed graphs, force diagrams, and step-by-step derivations right on your whiteboard. Raise your hand and interrupt anytime.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setView('dashboard')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-blue-600 text-white font-bold text-sm shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition-all cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                Open Whiteboard Studio
              </button>
              <button
                type="button"
                onClick={() => onLaunchDemo(DEMO_LESSONS[0])}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-white border border-[#dedad0] text-slate-800 font-bold text-sm hover:bg-slate-50 transition-all cursor-pointer"
              >
                Try Live Derivatives Demo
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs font-semibold text-slate-500">
              <span className="inline-flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-600" /> 30-min free trial</span>
              <span className="inline-flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-600" /> No credit card needed</span>
              <span className="inline-flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-600" /> Works with Gemini, OpenAI or Demo Mode</span>
            </div>
          </div>

          {/* Interactive Live Whiteboard Preview Card */}
          <div className="lg:col-span-6">
            <div className="rounded-3xl bg-white border border-[#e3dfd4] shadow-2xl shadow-slate-900/8 overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 bg-[#F5F3EC] border-b border-[#e6e2d8]">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                </div>
                <div className="flex items-center gap-1 bg-white p-0.5 rounded-lg border border-[#e6e2d8]">
                  {HERO_DEMOS.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setHeroTab(d.id as any)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer ${
                        heroTab === d.id ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-5 board-bg-dots space-y-4">
                {heroTab === 'calc' && (
                  <>
                    <div className="text-center bg-blue-50/80 border border-blue-200 rounded-xl py-2.5 px-3">
                      <MathBlock latex="f'(x) = \lim_{h \to 0} \frac{f(x+h)-f(x)}{h} = 2x" display={false} />
                    </div>
                    <ComputedGraph
                      isDark={false}
                      element={{
                        id: 'hero_g',
                        type: 'graph',
                        title: 'f(x) = x² with Tangent at x = 1',
                        xMin: -3,
                        xMax: 3,
                        yMin: -1,
                        yMax: 9,
                        functions: [{ expr: 'x^2', label: 'x²', color: '#2563EB' }],
                        points: [{ x: 1, y: 1, label: '(1, 1)', color: '#D97706' }],
                        tangentAt: { expr: 'x^2', x: 1, label: 'slope = 2', color: '#E11D48' },
                      }}
                    />
                  </>
                )}
                {heroTab === 'physics' && (
                  <ComputedDiagram
                    isDark={false}
                    element={{
                      id: 'hero_f',
                      type: 'diagram',
                      diagramType: 'force',
                      title: 'Inclined Plane Free-Body Diagram (θ = 30°)',
                      spec: {
                        angleDeg: 30,
                        surface: 'incline',
                        massLabel: 'm = 5 kg',
                        vectors: [
                          { name: 'N', label: 'Normal N', dir: 'normal', color: '#2563EB', value: '42.4 N' },
                          { name: 'f', label: 'Friction f', dir: 'incline_up', color: '#059669' },
                          { name: 'mg', label: 'Weight mg', dir: 'down', color: '#E11D48', value: '49 N' },
                        ],
                      },
                    }}
                  />
                )}
                {heroTab === 'econ' && (
                  <ComputedDiagram
                    isDark={false}
                    element={{
                      id: 'hero_e',
                      type: 'diagram',
                      diagramType: 'supply_demand',
                      title: 'Demand Shift → New Equilibrium',
                      spec: {
                        shiftDemand: 'right',
                        note: 'Demand ↑ raises both P* and Q*',
                      },
                    }}
                  />
                )}

                {/* Live Voice & Interrupt bar mock */}
                <div className="flex items-center justify-between gap-3 rounded-2xl bg-slate-900 text-white px-4 py-2.5 shadow-lg">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="flex items-end gap-0.5 h-4 shrink-0">
                      {[0.6, 1, 0.75, 0.9, 0.5].map((h, i) => (
                        <span
                          key={i}
                          className="w-1 bg-blue-400 rounded-full origin-bottom"
                          style={{
                            height: `${h * 16}px`,
                            animation: `waveBar 0.9s ease-in-out ${i * 0.12}s infinite`,
                          }}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-slate-200 truncate">
                      “Notice the red tangent kisses the curve right at (1, 1)…”
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onLaunchDemo(DEMO_LESSONS[0])}
                    className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-amber-400 text-slate-950 px-2.5 py-1 text-[11px] font-bold hover:bg-amber-300 cursor-pointer"
                  >
                    <Hand className="w-3 h-3" />
                    Cut In
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Specialized Lesson Modes */}
      <section id="modes" className="py-20 bg-white border-y border-[#e8e4da]">
        <div className="max-w-6xl mx-auto px-5">
          <div className="max-w-2xl mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-blue-600">3 Specialized Modes</span>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold mt-2">
              One tutor that adapts to what you actually need right now.
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {[
              {
                mode: 'topic' as LessonMode,
                title: 'Topic Mode',
                badge: 'Concept Learning',
                icon: <BookOpen className="w-5 h-5" />,
                color: 'blue',
                desc: 'Turn dense textbook chapters into visual first-principles lessons with intuition before equations.',
                bullets: ['Animated progressive whiteboard beats', 'Computed interactive graphs & diagrams', 'Quick understanding checkpoints'],
              },
              {
                mode: 'homework' as LessonMode,
                title: 'Homework Mode',
                badge: 'Guided Solving',
                icon: <Target className="w-5 h-5" />,
                color: 'amber',
                desc: 'Never spoils the answer immediately. Gives incremental hints one step at a time and checks your logic.',
                bullets: ['Snap a photo of handwritten work', 'Hint 1 → Hint 2 → Step-check flow', 'Catches sign & algebra mistakes gently'],
              },
              {
                mode: 'exam' as LessonMode,
                title: 'Exam Prep Mode',
                badge: 'Cramming & Review',
                icon: <Zap className="w-5 h-5" />,
                color: 'coral',
                desc: 'Drop in study guides, PDFs, slides, or URLs. Highlights common exam traps and quizzes your shaky areas.',
                bullets: ['Coral-flagged "Exam Trap" callouts', 'High-yield cheat-sheet tables', 'Auto-generated active-recall quiz'],
              },
            ].map((card) => {
              const active = activeMode === card.mode;
              return (
                <div
                  key={card.mode}
                  onMouseEnter={() => setActiveMode(card.mode)}
                  className={`rounded-3xl p-6 border-2 transition-all flex flex-col ${
                    active ? 'border-slate-900 bg-[#FAF9F5] shadow-lg -translate-y-0.5' : 'border-[#ebe7dd] bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center ${
                        card.color === 'blue'
                          ? 'bg-blue-50 text-blue-600'
                          : card.color === 'amber'
                          ? 'bg-amber-50 text-amber-600'
                          : 'bg-rose-50 text-rose-600'
                      }`}
                    >
                      {card.icon}
                    </div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{card.badge}</span>
                  </div>
                  <h3 className="font-display text-2xl font-semibold text-slate-900">{card.title}</h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">{card.desc}</p>
                  <ul className="mt-4 space-y-2 text-xs font-medium text-slate-700 flex-1">
                    {card.bullets.map((b) => (
                      <li key={b} className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        {b}
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={() => {
                      const matched = DEMO_LESSONS.find((l) => l.mode === card.mode) || DEMO_LESSONS[0];
                      onLaunchDemo(matched);
                    }}
                    className="mt-6 w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-blue-600 transition-colors cursor-pointer"
                  >
                    Try {card.title} Demo →
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="max-w-6xl mx-auto px-5 py-20">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { icon: <Mic className="w-5 h-5 text-blue-600" />, title: 'Cut In Anytime', text: 'Interrupt mid-sentence via voice or Raise Hand. Ask "why?" and the board pivots immediately.' },
            { icon: <Camera className="w-5 h-5 text-amber-600" />, title: 'Photo, PDF & URL Input', text: 'Snap a textbook photo, upload lecture slides/PDFs, or paste any article link to build a custom lesson.' },
            { icon: <FileText className="w-5 h-5 text-emerald-600" />, title: 'Recap Notes & Quiz', text: 'Every session wraps up with crisp formula sheets, trap callouts, and an active-recall quiz.' },
            { icon: <Download className="w-5 h-5 text-indigo-600" />, title: 'Export Anywhere', text: 'Save your whiteboard as HD PNG, standalone Offline HTML bundle, or clean Markdown notes.' },
          ].map((f) => (
            <div key={f.title} className="rounded-2xl bg-white border border-[#e6e2d8] p-5 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-[#FAF9F5] flex items-center justify-center mb-3">{f.icon}</div>
              <h3 className="font-bold text-slate-900">{f.title}</h3>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 10 Languages Strip */}
      <section id="languages" className="py-16 bg-slate-900 text-white">
        <div className="max-w-6xl mx-auto px-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-blue-400">
                <Globe className="w-3.5 h-3.5" />
                Switch Mid-Lesson
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold mt-2">
                Teaches, speaks &amp; writes in 10 languages.
              </h2>
            </div>
            <p className="text-sm text-slate-300 max-w-sm">
              Tap any language below to preview how your tutor greets you — you can switch live in the middle of any lesson.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 mb-6">
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => {
                  setPreviewLang(l.code);
                  updateSettings({ defaultLanguage: l.code });
                }}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all cursor-pointer border ${
                  previewLang === l.code
                    ? 'bg-white text-slate-950 border-white shadow-md'
                    : 'bg-slate-800/80 text-slate-200 border-slate-700 hover:bg-slate-700'
                }`}
              >
                <span>{l.flag}</span>
                <span>{l.native}</span>
              </button>
            ))}
          </div>

          <div className="rounded-2xl bg-slate-800/90 border border-slate-700 px-5 py-4 flex items-center justify-between gap-4 flex-wrap">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">
                {selectedLangInfo.name} Tutor Voice Preview
              </div>
              <div className="text-base sm:text-lg font-medium mt-1">
                {selectedLangInfo.flag} “{selectedLangInfo.greeting}”
              </div>
            </div>
            <button
              type="button"
              onClick={() => setView('dashboard')}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-500 cursor-pointer"
            >
              Start in {selectedLangInfo.native} →
            </button>
          </div>
        </div>
      </section>

      {/* Supported Subjects / Instant Demos */}
      <section id="subjects" className="max-w-6xl mx-auto px-5 py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-blue-600">Interactive Demos Ready Now</span>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold mt-2">
            Math, Physics, Chemistry, Biology, Economics, History &amp; Nursing
          </h2>
          <p className="text-sm text-slate-600 mt-2">
            Click any subject below to launch a complete voiced whiteboard lesson immediately — no API key required.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {DEMO_LESSONS.map((demo) => (
            <button
              key={demo.id}
              type="button"
              onClick={() => onLaunchDemo(demo)}
              className="text-left group rounded-2xl bg-white border border-[#e6e2d8] p-5 hover:border-blue-500 hover:shadow-lg transition-all cursor-pointer flex flex-col"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-2xl">{demo.emoji}</span>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#F5F3EC] text-slate-600">
                  {demo.subject} · {demo.mode}
                </span>
              </div>
              <h3 className="font-bold text-slate-900 group-hover:text-blue-700 transition-colors">{demo.title}</h3>
              <p className="text-xs text-slate-500 mt-1.5 flex-1 leading-relaxed">{demo.tagline}</p>
              <div className="mt-4 flex items-center justify-between text-xs font-bold text-blue-600">
                <span>Launch lesson</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Pricing Summary */}
      <section id="pricing" className="py-16 bg-white border-t border-[#e8e4da]">
        <div className="max-w-4xl mx-auto px-5 text-center">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold">Start free. Upgrade only when you’re hooked.</h2>
          <p className="text-sm text-slate-600 mt-2 mb-8">
            30-minute free trial with zero credit card, then two 10-minute lessons every day — or unlock unlimited time &amp; board exports with Plus.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setView('dashboard')}
              className="px-6 py-3 rounded-2xl bg-slate-900 text-white text-sm font-bold hover:bg-blue-600 transition-colors cursor-pointer"
            >
              Start Free Trial
            </button>
            <button
              type="button"
              onClick={() => setPricingOpen(true)}
              className="inline-flex items-center gap-1.5 px-6 py-3 rounded-2xl bg-amber-100 text-amber-900 text-sm font-bold hover:bg-amber-200 transition-colors cursor-pointer"
            >
              <Crown className="w-4 h-4" />
              Compare Free vs. Plus
            </button>
          </div>
        </div>
      </section>

      <footer className="py-8 border-t border-[#e8e4da] text-center text-xs text-slate-500">
        Chalkmind — Interactive AI whiteboard tutor with computed graphs, KaTeX, live diagrams, voice &amp; 10-language support.
      </footer>
    </div>
  );
};
