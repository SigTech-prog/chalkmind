import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, HelpCircle, Image as ImageIcon, Lightbulb, Loader2, MessageCircleQuestion, Sparkles } from 'lucide-react';
import type { AccentColor, BoardElement, ImageElement } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { MathBlock, MixedText } from './MathText';
import { ComputedGraph } from './ComputedGraph';
import { ComputedDiagram } from './ComputedDiagram';

const BoardImageCard: React.FC<{ element: ImageElement; isDark: boolean }> = ({ element, isDark }) => {
  const { settings, serverHealth } = useAppStore();
  const [generatedSrc, setGeneratedSrc] = useState<string | null>(element.src || null);
  const [loading, setLoading] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [activePin, setActivePin] = useState<number | null>(null);

  useEffect(() => {
    if (element.src || !element.prompt) return;
    const hasOpenAI = Boolean(settings.openaiApiKey.trim() || serverHealth.hasOpenAI);
    const hasGemini = Boolean(settings.geminiApiKey.trim() || serverHealth.hasGemini);

    let cancelled = false;
    setLoading(true);

    const fallbackToWikimedia = () =>
      fetch(`/api/search-image?q=${encodeURIComponent(element.title || element.prompt || '')}`)
        .then((r) => r.json())
        .then((json) => {
          if (!cancelled && json.ok && json.src) setGeneratedSrc(json.src);
          else if (!cancelled) setGenError('No matching educational diagram found.');
        })
        .catch(() => {
          if (!cancelled) setGenError('Add an OpenAI/Gemini key in Settings to generate custom illustrations.');
        });

    if (!hasOpenAI && !hasGemini) {
      fallbackToWikimedia().finally(() => {
        if (!cancelled) setLoading(false);
      });
      return () => {
        cancelled = true;
      };
    }

    fetch('/api/generate-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: element.prompt,
        provider: hasOpenAI && settings.provider === 'openai' ? 'openai' : 'gemini',
        apiKey:
          settings.provider === 'openai' ? settings.openaiApiKey.trim() : settings.geminiApiKey.trim(),
      }),
    })
      .then((r) => r.json())
      .then((json) => {
        if (!cancelled && json.ok && json.src) setGeneratedSrc(json.src);
        else return fallbackToWikimedia();
      })
      .catch(() => fallbackToWikimedia())
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [element.src, element.prompt, settings.provider, settings.openaiApiKey, settings.geminiApiKey, serverHealth]);

  return (
    <div
      className={`rounded-2xl border p-4 shadow-sm ${
        isDark ? 'bg-slate-900/90 border-slate-700' : 'bg-white border-[#e6e2d8]'
      }`}
    >
      {element.title && (
        <div className={`text-sm font-semibold mb-2.5 flex items-center gap-2 ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
          <ImageIcon className="w-4 h-4 text-blue-600" />
          {element.title}
        </div>
      )}

      {generatedSrc ? (
        <div className="relative rounded-xl overflow-hidden border border-slate-200/70 bg-[#FAF9F5]">
          <img src={generatedSrc} alt={element.alt || element.title || 'Illustration'} className="w-full h-auto block" />
          {(element.pins || []).map((pin, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setActivePin(activePin === idx ? null : idx)}
              style={{ left: `${pin.x}%`, top: `${pin.y}%`, backgroundColor: pin.color || '#E11D48' }}
              className="absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full text-white text-[11px] font-bold flex items-center justify-center shadow-lg border-2 border-white hover:scale-110 transition-transform cursor-pointer"
              title={pin.label}
            >
              {idx + 1}
            </button>
          ))}
          {activePin !== null && element.pins?.[activePin] && (
            <div className="absolute bottom-3 left-3 right-3 rounded-xl bg-slate-900/90 text-white px-3 py-2 text-xs font-semibold backdrop-blur-sm shadow-lg">
              #{activePin + 1}: {element.pins[activePin].label}
            </div>
          )}
        </div>
      ) : loading ? (
        <div className={`flex items-center justify-center gap-2.5 py-12 rounded-xl border border-dashed ${isDark ? 'border-slate-700 text-slate-300' : 'border-slate-300 text-slate-600 bg-[#FAF9F5]'}`}>
          <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
          <span className="text-xs font-semibold">Generating whiteboard illustration…</span>
        </div>
      ) : (
        <div className={`rounded-xl border border-dashed p-5 text-center space-y-1.5 ${isDark ? 'border-slate-700 bg-slate-800/40 text-slate-300' : 'border-blue-200 bg-blue-50/40 text-slate-700'}`}>
          <div className="text-xs font-bold text-blue-700">Illustrated Visual Slot</div>
          <p className="text-xs leading-relaxed">{element.prompt || element.caption || element.alt}</p>
          {genError && <p className="text-[11px] text-amber-700 pt-1">{genError}</p>}
        </div>
      )}

      {element.caption && (
        <p className={`text-xs mt-2.5 leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
          {element.caption}
        </p>
      )}
    </div>
  );
};

interface Props {
  element: BoardElement;
  isDark: boolean;
  isHighlighted: boolean;
  onAskAbout: (element: BoardElement) => void;
}

const ACCENT_LINE: Record<AccentColor, string> = {
  blue: 'bg-blue-600',
  amber: 'bg-amber-500',
  emerald: 'bg-emerald-600',
  coral: 'bg-rose-600',
  indigo: 'bg-indigo-600',
};

const ACCENT_TEXT: Record<AccentColor, string> = {
  blue: 'text-blue-700',
  amber: 'text-amber-700',
  emerald: 'text-emerald-700',
  coral: 'text-rose-700',
  indigo: 'text-indigo-700',
};

export const BoardElementCard: React.FC<Props> = ({ element, isDark, isHighlighted, onAskAbout }) => {
  const wrapClass = `group relative animate-board-in rounded-2xl transition-all duration-300 ${
    isHighlighted ? 'ring-2 ring-amber-400 ring-offset-2 shadow-lg' : ''
  }`;

  const askButton = (
    <button
      type="button"
      data-export-ignore="true"
      onClick={(e) => {
        e.stopPropagation();
        onAskAbout(element);
      }}
      className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity absolute -top-2.5 right-3 z-30 inline-flex items-center gap-1 rounded-full bg-slate-900 text-white text-[11px] font-semibold px-2.5 py-1 shadow-md hover:bg-blue-600 cursor-pointer"
      title="Ask tutor to explain this item"
    >
      <MessageCircleQuestion className="w-3 h-3" />
      Ask about this
    </button>
  );

  if (element.type === 'title') {
    const accent = element.accent || 'blue';
    return (
      <div data-element-id={element.id} className={`${wrapClass} pt-1 pb-2`}>
        {askButton}
        <h2
          className={`font-display text-2xl sm:text-3xl font-semibold tracking-tight ${
            isDark ? 'text-white' : 'text-slate-900'
          }`}
        >
          {element.text}
        </h2>
        <div className={`h-1 w-28 rounded-full mt-2 animate-underline-sweep ${ACCENT_LINE[accent]}`} />
      </div>
    );
  }

  if (element.type === 'text') {
    return (
      <div data-element-id={element.id} className={wrapClass}>
        {askButton}
        <p
          className={`${
            element.style === 'handwritten'
              ? `font-hand text-2xl leading-snug ${isDark ? 'text-amber-300' : 'text-blue-800'}`
              : element.style === 'lead'
              ? `text-base sm:text-lg leading-relaxed font-medium ${isDark ? 'text-slate-200' : 'text-slate-700'}`
              : `text-sm sm:text-base leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-700'}`
          }`}
        >
          <MixedText text={element.text} />
        </p>
      </div>
    );
  }

  if (element.type === 'equation') {
    return (
      <div
        data-element-id={element.id}
        className={`${wrapClass} px-5 py-4 border overflow-x-auto ${
          element.highlight
            ? isDark
              ? 'bg-blue-950/50 border-blue-500/60 shadow-sm'
              : 'bg-blue-50/75 border-blue-200 shadow-sm'
            : isDark
            ? 'bg-slate-900/90 border-slate-700'
            : 'bg-white border-[#e6e2d8]'
        }`}
      >
        {askButton}
        <div className="text-center text-base sm:text-lg py-1">
          <MathBlock latex={element.latex} display />
        </div>
        {element.label && (
          <div className={`text-center text-xs mt-1.5 font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            {element.label}
          </div>
        )}
      </div>
    );
  }

  if (element.type === 'step') {
    const status = element.status || 'active';
    const badgeClass =
      status === 'done'
        ? 'bg-emerald-600 text-white'
        : status === 'hint'
        ? 'bg-amber-500 text-white'
        : status === 'trap'
        ? 'bg-rose-600 text-white'
        : 'bg-blue-600 text-white';

    return (
      <div
        data-element-id={element.id}
        className={`${wrapClass} flex items-start gap-3.5 p-4 border ${
          isDark ? 'bg-slate-900/80 border-slate-700' : 'bg-white border-[#e6e2d8] shadow-xs'
        }`}
      >
        {askButton}
        <div className={`w-7 h-7 rounded-full shrink-0 flex items-center justify-center text-xs font-bold shadow-sm ${badgeClass}`}>
          {status === 'done' ? <CheckCircle2 className="w-4 h-4" /> : element.number}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className={`text-sm font-bold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
              {element.title}
            </span>
            {status === 'hint' && (
              <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                Hint
              </span>
            )}
          </div>
          {element.latex && (
            <div className="mt-2 overflow-x-auto text-sm sm:text-base">
              <MathBlock latex={element.latex} display={false} />
            </div>
          )}
          {element.text && (
            <p className={`mt-1.5 text-sm leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              <MixedText text={element.text} />
            </p>
          )}
        </div>
      </div>
    );
  }

  if (element.type === 'callout') {
    const tone = element.tone || 'insight';
    const styles = {
      trap: {
        box: isDark ? 'bg-rose-950/45 border-rose-500/50' : 'bg-rose-50/90 border-rose-200',
        bar: 'bg-rose-600',
        icon: <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />,
        title: isDark ? 'text-rose-300' : 'text-rose-800',
      },
      tip: {
        box: isDark ? 'bg-emerald-950/45 border-emerald-500/50' : 'bg-emerald-50/90 border-emerald-200',
        bar: 'bg-emerald-600',
        icon: <Lightbulb className="w-4 h-4 text-emerald-600 shrink-0" />,
        title: isDark ? 'text-emerald-300' : 'text-emerald-800',
      },
      definition: {
        box: isDark ? 'bg-indigo-950/45 border-indigo-500/50' : 'bg-indigo-50/90 border-indigo-200',
        bar: 'bg-indigo-600',
        icon: <HelpCircle className="w-4 h-4 text-indigo-600 shrink-0" />,
        title: isDark ? 'text-indigo-300' : 'text-indigo-800',
      },
      insight: {
        box: isDark ? 'bg-amber-950/40 border-amber-500/50' : 'bg-amber-50/90 border-amber-200',
        bar: 'bg-amber-500',
        icon: <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />,
        title: isDark ? 'text-amber-300' : 'text-amber-800',
      },
    }[tone];

    return (
      <div data-element-id={element.id} className={`${wrapClass} relative overflow-hidden border p-4 pl-5 ${styles.box}`}>
        {askButton}
        <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${styles.bar}`} />
        <div className="flex items-center gap-2 mb-1">
          {styles.icon}
          <span className={`text-sm font-bold ${styles.title}`}>{element.title}</span>
        </div>
        <p className={`text-sm leading-relaxed ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
          <MixedText text={element.text} />
        </p>
      </div>
    );
  }

  if (element.type === 'table') {
    return (
      <div
        data-element-id={element.id}
        className={`${wrapClass} border overflow-hidden shadow-xs ${
          isDark ? 'bg-slate-900/90 border-slate-700' : 'bg-white border-[#e6e2d8]'
        }`}
      >
        {askButton}
        {element.title && (
          <div className={`px-4 py-2.5 text-sm font-bold border-b ${isDark ? 'border-slate-700 text-slate-100' : 'border-[#ece8de] text-slate-800 bg-[#faf9f5]'}`}>
            {element.title}
          </div>
        )}
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className={isDark ? 'bg-slate-800 text-slate-200' : 'bg-slate-50 text-slate-700'}>
                {element.headers.map((h, i) => (
                  <th key={i} className={`px-4 py-2.5 text-left font-semibold border-b ${isDark ? 'border-slate-700' : 'border-[#ece8de]'}`}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {element.rows.map((row, ri) => (
                <tr key={ri} className={ri % 2 === 1 ? (isDark ? 'bg-slate-800/40' : 'bg-[#fcfbf8]') : ''}>
                  {row.map((cell, ci) => (
                    <td
                      key={ci}
                      className={`px-4 py-2.5 border-b last:border-b-0 ${isDark ? 'border-slate-800 text-slate-300' : 'border-[#f1eee5] text-slate-700'} ${ci === 0 ? `font-semibold ${ACCENT_TEXT.blue} ${isDark ? 'text-blue-300' : ''}` : ''}`}
                    >
                      <MixedText text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (element.type === 'graph') {
    return (
      <div data-element-id={element.id} className={wrapClass}>
        {askButton}
        <ComputedGraph element={element} isDark={isDark} />
      </div>
    );
  }

  if (element.type === 'diagram') {
    return (
      <div data-element-id={element.id} className={wrapClass}>
        {askButton}
        <ComputedDiagram element={element} isDark={isDark} />
      </div>
    );
  }

  if (element.type === 'image') {
    return (
      <div data-element-id={element.id} className={wrapClass}>
        {askButton}
        <BoardImageCard element={element} isDark={isDark} />
      </div>
    );
  }

  return null;
};
