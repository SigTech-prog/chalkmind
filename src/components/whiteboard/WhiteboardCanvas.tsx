import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Circle,
  Eraser,
  Grid3X3,
  Highlighter,
  Minus,
  Moon,
  MousePointer2,
  PenLine,
  Plus,
  Redo2,
  Sparkles,
  Square,
  Sun,
  Trash2,
  Type,
  Undo2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { BoardElement, BoardPage, DrawingTool, GridStyle } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { BoardElementCard } from './BoardElementCard';
import { AnnotationLayer } from './AnnotationLayer';

interface Props {
  page: BoardPage;
  pages: BoardPage[];
  isThinking: boolean;
  onAskAboutElement: (el: BoardElement) => void;
  exportRef: React.RefObject<HTMLDivElement | null>;
}

const PEN_COLORS = ['#1E293B', '#2563EB', '#E11D48', '#059669', '#D97706', '#7C3AED'];

const TOOL_BUTTONS: { id: DrawingTool; label: string; icon: React.ReactNode }[] = [
  { id: 'select', label: 'Select & Ask', icon: <MousePointer2 className="w-4 h-4" /> },
  { id: 'pen', label: 'Pen', icon: <PenLine className="w-4 h-4" /> },
  { id: 'highlighter', label: 'Highlighter', icon: <Highlighter className="w-4 h-4" /> },
  { id: 'arrow', label: 'Arrow', icon: <ArrowRight className="w-4 h-4" /> },
  { id: 'rect', label: 'Rectangle', icon: <Square className="w-4 h-4" /> },
  { id: 'circle', label: 'Circle', icon: <Circle className="w-4 h-4" /> },
  { id: 'text', label: 'Sticky Text', icon: <Type className="w-4 h-4" /> },
  { id: 'laser', label: 'Laser Pointer', icon: <Sparkles className="w-4 h-4" /> },
  { id: 'eraser', label: 'Eraser', icon: <Eraser className="w-4 h-4" /> },
];

export const WhiteboardCanvas: React.FC<Props> = ({
  page,
  pages,
  isThinking,
  onAskAboutElement,
  exportRef,
}) => {
  const {
    tool,
    strokeColor,
    strokeWidth,
    zoom,
    settings,
    undoStack,
    redoStack,
    highlightedElementId,
    setTool,
    setStrokeColor,
    setStrokeWidth,
    setZoom,
    updateSettings,
    addAnnotation,
    removeAnnotationById,
    clearPageAnnotations,
    undoAnnotation,
    redoAnnotation,
    setActivePage,
    addBoardPage,
  } = useAppStore();

  const isDark = settings.boardTheme === 'dark';
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const prevCountRef = useRef(page.elements.length);
  const [pointerPos, setPointerPos] = useState<{ x: number; y: number } | null>(null);

  // Move the animated tutor pen pointer smoothly to whichever element is active
  useEffect(() => {
    if (!highlightedElementId || !exportRef.current) {
      setPointerPos(null);
      return;
    }
    const target = exportRef.current.querySelector(`[data-element-id="${highlightedElementId}"]`) as HTMLElement | null;
    if (!target) return;
    const containerRect = exportRef.current.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const x = Math.max(24, (targetRect.left - containerRect.left) / zoom + Math.min(targetRect.width / zoom - 32, 48));
    const y = Math.max(24, (targetRect.top - containerRect.top) / zoom + Math.min(42, targetRect.height / zoom / 2));
    setPointerPos({ x, y });
  }, [highlightedElementId, page.elements.length, zoom, exportRef]);

  // Auto-scroll smoothly when tutor draws a new element
  useEffect(() => {
    if (page.elements.length > prevCountRef.current && scrollRef.current) {
      setTimeout(() => {
        scrollRef.current?.scrollTo({
          top: scrollRef.current.scrollHeight,
          behavior: 'smooth',
        });
      }, 120);
    }
    prevCountRef.current = page.elements.length;
  }, [page.elements.length]);

  const bgClass =
    settings.gridStyle === 'dots'
      ? isDark
        ? 'board-bg-dots-dark'
        : 'board-bg-dots'
      : settings.gridStyle === 'grid'
      ? isDark
        ? 'board-bg-grid-dark'
        : 'board-bg-grid'
      : settings.gridStyle === 'ruled'
      ? isDark
        ? 'board-bg-ruled-dark'
        : 'board-bg-ruled'
      : '';

  const cycleGrid = () => {
    const order: GridStyle[] = ['dots', 'grid', 'ruled', 'blank'];
    const next = order[(order.indexOf(settings.gridStyle) + 1) % order.length];
    updateSettings({ gridStyle: next });
  };

  return (
    <div className={`relative flex flex-col h-full overflow-hidden ${isDark ? 'bg-[#0f172a] dark-board' : 'bg-[#FAF9F5]'}`}>
      {/* Top Board Toolbar (Drawing tools + Page tabs) */}
      <div
        className={`flex items-center justify-between gap-2 px-3 py-2 border-b overflow-x-auto shrink-0 z-30 ${
          isDark ? 'bg-slate-900/95 border-slate-800' : 'bg-white/90 border-[#e8e4da] backdrop-blur-md'
        }`}
      >
        {/* Multi-page tabs */}
        <div className="flex items-center gap-1.5 shrink-0">
          {pages.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setActivePage(p.id)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                p.id === page.id
                  ? isDark
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-900 text-white'
                  : isDark
                  ? 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {p.title || `Board ${idx + 1}`}
            </button>
          ))}
          <button
            type="button"
            onClick={() => addBoardPage()}
            className={`p-1 rounded-lg transition-colors cursor-pointer ${
              isDark ? 'text-slate-400 hover:bg-slate-800 hover:text-white' : 'text-slate-500 hover:bg-slate-100'
            }`}
            title="New whiteboard page"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Drawing Tool Palette */}
        <div
          className={`flex items-center gap-0.5 rounded-xl p-1 border shrink-0 ${
            isDark ? 'bg-slate-800 border-slate-700' : 'bg-[#F5F3EC] border-[#e6e2d8]'
          }`}
        >
          {TOOL_BUTTONS.map((tb) => {
            const active = tool === tb.id;
            return (
              <button
                key={tb.id}
                type="button"
                onClick={() => setTool(tb.id)}
                title={tb.label}
                className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                  active
                    ? tb.id === 'laser'
                      ? 'bg-rose-600 text-white shadow-sm'
                      : 'bg-blue-600 text-white shadow-sm'
                    : isDark
                    ? 'text-slate-300 hover:bg-slate-700'
                    : 'text-slate-600 hover:bg-white/80'
                }`}
              >
                {tb.icon}
              </button>
            );
          })}
        </div>

        {/* Colors, Undo/Redo, Grid, Theme, Zoom */}
        <div className="flex items-center gap-1.5 shrink-0">
          {tool !== 'select' && tool !== 'eraser' && tool !== 'laser' && (
            <div className="hidden sm:flex items-center gap-1 mr-1">
              {PEN_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setStrokeColor(c)}
                  className={`w-4.5 h-4.5 rounded-full transition-transform cursor-pointer ${
                    strokeColor === c ? 'scale-125 ring-2 ring-blue-500 ring-offset-1' : 'hover:scale-110'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
              <button
                type="button"
                onClick={() => setStrokeWidth(Math.max(1.5, strokeWidth - 1.5))}
                className="p-0.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                title="Thinner stroke"
              >
                <Minus className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => setStrokeWidth(Math.min(10, strokeWidth + 1.5))}
                className="p-0.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                title="Thicker stroke"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={undoAnnotation}
            disabled={undoStack.length === 0}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-30 cursor-pointer disabled:cursor-default"
            title="Undo annotation"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={redoAnnotation}
            disabled={redoStack.length === 0}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-30 cursor-pointer disabled:cursor-default"
            title="Redo annotation"
          >
            <Redo2 className="w-4 h-4" />
          </button>
          {page.annotations.length > 0 && (
            <button
              type="button"
              onClick={clearPageAnnotations}
              className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
              title="Clear freehand strokes"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
          <div className={`w-px h-5 mx-0.5 ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`} />
          <button
            type="button"
            onClick={cycleGrid}
            className={`p-1.5 rounded-lg cursor-pointer ${isDark ? 'text-slate-300 hover:bg-slate-800' : 'text-slate-600 hover:bg-slate-100'}`}
            title={`Grid: ${settings.gridStyle} (click to cycle)`}
          >
            <Grid3X3 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => updateSettings({ boardTheme: isDark ? 'light' : 'dark' })}
            className={`p-1.5 rounded-lg cursor-pointer ${isDark ? 'text-amber-300 hover:bg-slate-800' : 'text-slate-600 hover:bg-slate-100'}`}
            title="Toggle Chalkboard / Paper theme"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <div className="hidden md:flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => setZoom(zoom - 0.1)}
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              title="Zoom out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-mono-code w-9 text-center text-slate-500">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom(zoom + 0.1)}
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              title="Zoom in"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Scrollable Canvas */}
      <div
        ref={scrollRef}
        className={`relative flex-1 overflow-y-auto overflow-x-auto ${bgClass}`}
      >
        <div
          ref={exportRef}
          className={`relative min-h-full mx-auto w-full max-w-[880px] px-5 sm:px-10 py-8 pb-32 ${bgClass}`}
          style={{
            transform: zoom === 1 ? undefined : `scale(${zoom})`,
            transformOrigin: 'top center',
          }}
        >
          {/* Live Animated Tutor Pen Pointer */}
          {pointerPos && (
            <div
              data-export-ignore="true"
              className="pointer-events-none absolute z-30 transition-all duration-500 ease-out"
              style={{ left: pointerPos.x, top: pointerPos.y }}
            >
              <span className="absolute -inset-3 rounded-full bg-amber-400/35 animate-ping" />
              <div className="relative flex items-center gap-1.5 -translate-x-1 -translate-y-1">
                <div className="w-5 h-5 rounded-full bg-blue-600 border-2 border-white shadow-lg flex items-center justify-center">
                  <PenLine className="w-2.5 h-2.5 text-white" />
                </div>
                <span className="px-2 py-0.5 rounded-full bg-slate-900 text-white text-[10px] font-bold shadow-md whitespace-nowrap">
                  Tutor
                </span>
              </div>
            </div>
          )}

          {/* Freehand Annotation Layer */}
          <AnnotationLayer
            annotations={page.annotations}
            tool={tool}
            color={strokeColor}
            width={strokeWidth}
            onAdd={addAnnotation}
            onErase={removeAnnotationById}
          />

          {/* Empty Board Placeholder */}
          {page.elements.length === 0 && !isThinking && (
            <div className="flex flex-col items-center justify-center py-24 text-center select-none opacity-80">
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 border ${
                isDark ? 'bg-slate-800 border-slate-700 text-blue-400' : 'bg-white border-[#e6e2d8] text-blue-600 shadow-sm'
              }`}>
                <PenLine className="w-7 h-7" />
              </div>
              <h3 className={`font-display text-2xl font-semibold ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
                Your live whiteboard is ready
              </h3>
              <p className={`text-sm mt-2 max-w-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Your tutor will draw equations, computed graphs, and step-by-step diagrams right here as it speaks. You can also sketch or raise your hand anytime!
              </p>
            </div>
          )}

          {/* AI Drawn Live Board Elements */}
          <div className="relative z-10 flex flex-col gap-5">
            {page.elements.map((el) => (
              <BoardElementCard
                key={el.id}
                element={el}
                isDark={isDark}
                isHighlighted={highlightedElementId === el.id}
                onAskAbout={onAskAboutElement}
              />
            ))}

            {isThinking && (
              <div
                data-export-ignore="true"
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl border animate-pulse ${
                  isDark ? 'bg-slate-800/80 border-slate-700 text-slate-300' : 'bg-white border-[#e6e2d8] text-slate-600'
                }`}
              >
                <div className="flex gap-1">
                  <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
                <span className="text-sm font-medium">Chalkmind is sketching the next step…</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
