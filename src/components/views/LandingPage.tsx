import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Camera,
  Check,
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
import { MathBlock } from '../whiteboard/MathText';

export const LandingPage: React.FC<{ onLaunchDemo: (demo: DemoLessonTemplate) => void }> = ({
  onLaunchDemo,
}) => {
  const { setView } = useAppStore();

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

          <div className="flex items-center gap-2.5">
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
              Interactive AI Whiteboard Tutor
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] leading-[1.08] font-semibold tracking-tight text-slate-950">
              Don’t just read the answer. <span className="text-blue-600 italic">Watch it click</span> live.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              Chalkmind talks through tough problems out loud while drawing step-by-step derivations, diagrams, and equations right on your whiteboard. Raise your hand and interrupt anytime.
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
              <span className="inline-flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-600" /> Unlimited lessons</span>
              <span className="inline-flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-600" /> Demo Mode — no API key needed</span>
              <span className="inline-flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-600" /> Snap a photo of any problem</span>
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
                  <button
                    type="button"
                    onClick={() => onLaunchDemo(DEMO_LESSONS[0])}
                    className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-slate-900 text-white cursor-pointer"
                  >
                    Derivatives
                  </button>
                  <button
                    type="button"
                    onClick={() => onLaunchDemo(DEMO_LESSONS[1])}
                    className="px-2.5 py-1 rounded-md text-[11px] font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                  >
                    Quadratic HW
                  </button>
                </div>
              </div>

              <div className="p-5 board-bg-dots space-y-4">
                <div className="text-center bg-blue-50/80 border border-blue-200 rounded-xl py-2.5 px-3">
                  <MathBlock latex="f'(x) = \lim_{h \to 0} \frac{f(x+h)-f(x)}{h} = 2x" display={false} />
                </div>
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

      {/* Feature Highlights */}
      <section className="max-w-6xl mx-auto px-5 py-20">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            { icon: <Mic className="w-5 h-5 text-blue-600" />, title: 'Cut In Anytime', text: 'Interrupt mid-sentence via voice or Raise Hand. Ask "why?" and the board pivots immediately.' },
            { icon: <Camera className="w-5 h-5 text-amber-600" />, title: 'Photo Input', text: 'Snap a textbook photo or upload an image of your homework problem.' },
            { icon: <Zap className="w-5 h-5 text-emerald-600" />, title: 'Socratic Hints', text: 'Homework Mode never spoils the answer — it nudges you step by step until you solve it yourself.' },
          ].map((f) => (
            <div key={f.title} className="rounded-2xl bg-white border border-[#e6e2d8] p-5 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-[#FAF9F5] flex items-center justify-center mb-3">{f.icon}</div>
              <h3 className="font-bold text-slate-900">{f.title}</h3>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Supported Subjects / Instant Demos */}
      <section className="max-w-6xl mx-auto px-5 py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-blue-600">Interactive Demos Ready Now</span>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold mt-2">
            Math, Physics, Chemistry & More
          </h2>
          <p className="text-sm text-slate-600 mt-2">
            Click any subject below to launch a complete voiced whiteboard lesson immediately — no API key required.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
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

      {/* Open Access CTA */}
      <section className="py-16 bg-white border-t border-[#e8e4da]">
        <div className="max-w-4xl mx-auto px-5 text-center">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold">Unlimited tutoring. Zero paywalls.</h2>
          <p className="text-sm text-slate-600 mt-2 mb-8">
            All lessons, voice tutoring, and demo mode are completely unlocked with no usage limits.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setView('dashboard')}
              className="px-6 py-3 rounded-2xl bg-slate-900 text-white text-sm font-bold hover:bg-blue-600 transition-colors cursor-pointer"
            >
              Open Chalkmind Studio →
            </button>
          </div>
        </div>
      </section>

      <footer className="py-8 border-t border-[#e8e4da] text-center text-xs text-slate-500">
        Chalkmind — Interactive AI whiteboard tutor with step-by-step voice tutoring.
      </footer>
    </div>
  );
};
