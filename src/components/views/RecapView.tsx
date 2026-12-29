import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Copy,
  Download,
  FileCode2,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { MathBlock, MixedText } from '../whiteboard/MathText';
import { exportLessonAsMarkdown, exportLessonAsOfflineHtml } from '../../lib/exporters';

export const RecapView: React.FC = () => {
  const { getActiveLesson, setView, setRecap, quota, setPricingOpen } = useAppStore();
  const lesson = getActiveLesson();
  const recap = lesson?.recap;

  const [answers, setAnswers] = useState<Record<string, number | string>>(recap?.quizAnswers || {});
  const [revealedShort, setRevealedShort] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState(false);

  if (!lesson || !recap) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FAF9F5] gap-4 p-6 text-center">
        <p className="text-slate-600">No recap notes generated yet for this session.</p>
        <button
          type="button"
          onClick={() => setView(lesson ? 'studio' : 'dashboard')}
          className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold cursor-pointer"
        >
          Go Back
        </button>
      </div>
    );
  }

  const mcqs = recap.quiz.filter((q) => q.type === 'mcq');
  const answeredMcqs = mcqs.filter((q) => typeof answers[q.id] === 'number');
  const correctCount = mcqs.filter((q) => answers[q.id] === q.answerIndex).length;
  const scorePct = mcqs.length > 0 ? Math.round((correctCount / mcqs.length) * 100) : 100;

  const selectMcq = (qid: string, idx: number) => {
    const next = { ...answers, [qid]: idx };
    setAnswers(next);
    const nextCorrect = mcqs.filter((q) => next[q.id] === q.answerIndex).length;
    const nextScore = mcqs.length > 0 ? Math.round((nextCorrect / mcqs.length) * 100) : 100;
    setRecap({ ...recap, quizAnswers: next, quizScore: nextScore });
  };

  const handleCopySummary = () => {
    const txt = [
      recap.title,
      '',
      recap.summary,
      '',
      'Key Takeaways:',
      ...recap.keyTakeaways.map((t) => `- ${t}`),
      '',
      'Common Traps:',
      ...recap.commonTraps.map((t) => `- ${t}`),
    ].join('\n');
    navigator.clipboard?.writeText(txt);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="min-h-screen bg-[#FAF9F5] pb-16">
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-[#e6e2d8]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setView('studio')}
              className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              title="Back to whiteboard"
            >
              <ArrowLeft className="w-4.5 h-4.5" />
            </button>
            <span className="font-bold text-sm text-slate-900 truncate">Post-Lesson Recap &amp; Quiz</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => exportLessonAsMarkdown(lesson)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#F5F3EC] text-xs font-bold text-slate-700 hover:bg-slate-200 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Markdown
            </button>
            <button
              type="button"
              onClick={() => {
                if (quota.plan !== 'plus') {
                  setPricingOpen(true);
                  return;
                }
                exportLessonAsOfflineHtml(lesson);
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-blue-600 cursor-pointer"
            >
              <FileCode2 className="w-3.5 h-3.5" />
              Offline HTML
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-8 space-y-8">
        {/* Summary Hero */}
        <section className="rounded-3xl bg-white border border-[#e6e2d8] p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700">
                <Sparkles className="w-3 h-3" /> Lesson Completed
              </span>
              <h1 className="font-display text-3xl font-semibold text-slate-950 mt-2">{recap.title}</h1>
            </div>
            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#e2ded3] text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              {copied ? 'Copied!' : 'Copy Notes'}
            </button>
          </div>

          <p className="text-base text-slate-700 leading-relaxed">
            <MixedText text={recap.summary} />
          </p>

          <div className="grid md:grid-cols-2 gap-5 pt-2">
            <div className="rounded-2xl bg-[#FAF9F5] border border-[#ebe7dd] p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-blue-700 mb-3">Key Takeaways</h3>
              <ul className="space-y-2 text-sm text-slate-700">
                {recap.keyTakeaways.map((t, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><MixedText text={t} /></span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl bg-rose-50/70 border border-rose-200 p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-rose-700 mb-3 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                Common Exam Traps
              </h3>
              <ul className="space-y-2 text-sm text-slate-800">
                {recap.commonTraps.map((t, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0 mt-2" />
                    <span><MixedText text={t} /></span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {recap.formulas.length > 0 && (
            <div className="pt-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">Formula Cheat Sheet</h3>
              <div className="grid sm:grid-cols-2 gap-3">
                {recap.formulas.map((f, i) => (
                  <div key={i} className="rounded-2xl bg-blue-50/60 border border-blue-200 p-4 text-center overflow-x-auto">
                    <div className="text-xs font-bold text-blue-800 mb-1">{f.name}</div>
                    <MathBlock latex={f.latex} display />
                    {f.note && <div className="text-[11px] text-slate-600 mt-1"><MixedText text={f.note} /></div>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Active-Recall Quiz */}
        <section className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h2 className="font-display text-2xl font-semibold text-slate-950">Active-Recall Quiz</h2>
              <p className="text-xs text-slate-500">Test yourself now to lock these ideas into long-term memory.</p>
            </div>
            {answeredMcqs.length === mcqs.length && mcqs.length > 0 && (
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-emerald-600 text-white text-sm font-bold shadow-md">
                <Trophy className="w-4 h-4" />
                Score: {correctCount}/{mcqs.length} ({scorePct}%)
              </div>
            )}
          </div>

          <div className="space-y-4">
            {recap.quiz.map((q, qi) => {
              const userAns = answers[q.id];
              return (
                <div key={q.id} className="rounded-3xl bg-white border border-[#e6e2d8] p-5 sm:p-6 shadow-xs space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Question {qi + 1} · {q.type === 'mcq' ? 'Multiple Choice' : 'Active Recall'}
                  </div>
                  <p className="text-base font-semibold text-slate-900">
                    <MixedText text={q.prompt} />
                  </p>

                  {q.type === 'mcq' && q.options && (
                    <div className="grid sm:grid-cols-2 gap-2.5">
                      {q.options.map((opt, oi) => {
                        const isPicked = userAns === oi;
                        const isRight = oi === q.answerIndex;
                        const answered = typeof userAns === 'number';
                        return (
                          <button
                            key={oi}
                            type="button"
                            onClick={() => selectMcq(q.id, oi)}
                            className={`text-left flex items-center justify-between gap-2 px-4 py-3 rounded-xl text-sm font-semibold border-2 transition-all cursor-pointer ${
                              answered
                                ? isRight
                                  ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                                  : isPicked
                                  ? 'border-rose-400 bg-rose-50 text-rose-900'
                                  : 'border-slate-100 bg-slate-50 text-slate-400'
                                : 'border-[#e6e2d8] bg-[#FAF9F5] hover:border-blue-500 text-slate-800'
                            }`}
                          >
                            <span><MixedText text={opt} /></span>
                            {answered && isRight && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                            {answered && isPicked && !isRight && <XCircle className="w-4 h-4 text-rose-500 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {q.type === 'short' && (
                    <div className="space-y-2.5">
                      <textarea
                        rows={3}
                        value={typeof userAns === 'string' ? userAns : ''}
                        onChange={(e) => setAnswers((p) => ({ ...p, [q.id]: e.target.value }))}
                        placeholder="Type your recall answer before peeking…"
                        className="w-full rounded-xl bg-[#FAF9F5] border border-[#e2ded3] p-3 text-sm outline-none focus:border-blue-500"
                      />
                      <button
                        type="button"
                        onClick={() => setRevealedShort((p) => ({ ...p, [q.id]: !p[q.id] }))}
                        className="px-4 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer"
                      >
                        {revealedShort[q.id] ? 'Hide Sample Answer' : 'Check Sample Answer'}
                      </button>
                      {revealedShort[q.id] && (
                        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-sm text-emerald-950">
                          <strong>Model answer:</strong> <MixedText text={q.sampleAnswer || ''} />
                        </div>
                      )}
                    </div>
                  )}

                  {(typeof userAns === 'number' || revealedShort[q.id]) && (
                    <p className="text-xs sm:text-sm text-slate-600 bg-[#F5F3EC] rounded-xl p-3">
                      <strong>Explanation:</strong> <MixedText text={q.explanation} />
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => setView('studio')}
            className="px-6 py-3 rounded-2xl bg-white border border-[#dedad0] text-slate-800 text-sm font-bold hover:bg-slate-50 cursor-pointer"
          >
            Back to Whiteboard
          </button>
          <button
            type="button"
            onClick={() => setView('dashboard')}
            className="px-6 py-3 rounded-2xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 cursor-pointer"
          >
            Start Another Lesson
          </button>
        </div>
      </main>
    </div>
  );
};
