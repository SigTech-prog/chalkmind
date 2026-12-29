import React, { useRef, useState } from 'react';
import type { AnnotationItem, DrawingTool, StrokePoint } from '../../types';

interface Props {
  annotations: AnnotationItem[];
  tool: DrawingTool;
  color: string;
  width: number;
  onAdd: (item: AnnotationItem) => void;
  onErase: (id: string) => void;
}

function uid() {
  return `ann_${Math.random().toString(36).slice(2, 9)}`;
}

function pointsToPath(pts: StrokePoint[]): string {
  if (!pts.length) return '';
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y} L ${pts[0].x + 0.5} ${pts[0].y + 0.5}`;
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    d += ` L ${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)}`;
  }
  return d;
}

export const AnnotationLayer: React.FC<Props> = ({
  annotations,
  tool,
  color,
  width,
  onAdd,
  onErase,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [draft, setDraft] = useState<AnnotationItem | null>(null);
  const [laserPoints, setLaserPoints] = useState<StrokePoint[]>([]);
  const [textPrompt, setTextPrompt] = useState<{ x: number; y: number; value: string } | null>(null);

  const isInteractive = tool !== 'select';

  const getPoint = (e: React.PointerEvent<SVGSVGElement>): StrokePoint => {
    const rect = svgRef.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isInteractive) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const pt = getPoint(e);

    if (tool === 'text') {
      setTextPrompt({ x: pt.x, y: pt.y, value: '' });
      return;
    }

    if (tool === 'eraser') {
      // Eraser handled on element click/hover
      return;
    }

    e.currentTarget.setPointerCapture(e.pointerId);

    if (tool === 'laser') {
      setLaserPoints([pt]);
      return;
    }

    if (tool === 'pen' || tool === 'highlighter') {
      setDraft({
        id: uid(),
        tool,
        color,
        width: tool === 'highlighter' ? Math.max(14, width * 4) : width,
        points: [pt],
      });
    } else if (tool === 'rect' || tool === 'circle' || tool === 'arrow') {
      setDraft({
        id: uid(),
        tool,
        color,
        width,
        x1: pt.x,
        y1: pt.y,
        x2: pt.x,
        y2: pt.y,
      });
    }
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (tool === 'laser') {
      if (e.buttons === 1 || e.pointerType !== 'mouse') {
        const pt = getPoint(e);
        setLaserPoints((prev) => [...prev.slice(-26), pt]);
      }
      return;
    }
    if (!draft) return;
    const pt = getPoint(e);
    if (draft.tool === 'pen' || draft.tool === 'highlighter') {
      setDraft({ ...draft, points: [...(draft.points || []), pt] });
    } else {
      setDraft({ ...draft, x2: pt.x, y2: pt.y });
    }
  };

  const handlePointerUp = () => {
    if (tool === 'laser') {
      setTimeout(() => setLaserPoints([]), 450);
      return;
    }
    if (draft) {
      onAdd(draft);
      setDraft(null);
    }
  };

  const commitText = () => {
    if (textPrompt && textPrompt.value.trim()) {
      onAdd({
        id: uid(),
        tool: 'text',
        color,
        width: 18,
        x1: textPrompt.x,
        y1: textPrompt.y,
        text: textPrompt.value.trim(),
      });
    }
    setTextPrompt(null);
  };

  const renderItem = (item: AnnotationItem, isPreview = false) => {
    const eraseProps =
      !isPreview && tool === 'eraser'
        ? {
            className: 'cursor-pointer hover:opacity-30 transition-opacity',
            style: { pointerEvents: 'stroke' as const },
            onPointerDown: (e: React.PointerEvent) => {
              e.stopPropagation();
              onErase(item.id);
            },
          }
        : {};

    if (item.tool === 'pen' || item.tool === 'highlighter') {
      return (
        <path
          key={item.id}
          d={pointsToPath(item.points || [])}
          fill="none"
          stroke={item.color}
          strokeWidth={item.width}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={item.tool === 'highlighter' ? 0.34 : 1}
          {...eraseProps}
        />
      );
    }

    if (item.tool === 'rect') {
      const x = Math.min(item.x1 ?? 0, item.x2 ?? 0);
      const y = Math.min(item.y1 ?? 0, item.y2 ?? 0);
      const w = Math.abs((item.x2 ?? 0) - (item.x1 ?? 0));
      const h = Math.abs((item.y2 ?? 0) - (item.y1 ?? 0));
      return (
        <rect
          key={item.id}
          x={x}
          y={y}
          width={w}
          height={h}
          rx="6"
          fill="none"
          stroke={item.color}
          strokeWidth={item.width}
          {...eraseProps}
        />
      );
    }

    if (item.tool === 'circle') {
      const cx = ((item.x1 ?? 0) + (item.x2 ?? 0)) / 2;
      const cy = ((item.y1 ?? 0) + (item.y2 ?? 0)) / 2;
      const rx = Math.abs((item.x2 ?? 0) - (item.x1 ?? 0)) / 2;
      const ry = Math.abs((item.y2 ?? 0) - (item.y1 ?? 0)) / 2;
      return (
        <ellipse
          key={item.id}
          cx={cx}
          cy={cy}
          rx={rx}
          ry={ry}
          fill="none"
          stroke={item.color}
          strokeWidth={item.width}
          {...eraseProps}
        />
      );
    }

    if (item.tool === 'arrow') {
      const markerId = `ann_arr_${item.id}`;
      return (
        <g key={item.id} {...eraseProps}>
          <defs>
            <marker id={markerId} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 1 L 10 5 L 0 9 z" fill={item.color} />
            </marker>
          </defs>
          <line
            x1={item.x1}
            y1={item.y1}
            x2={item.x2}
            y2={item.y2}
            stroke={item.color}
            strokeWidth={item.width}
            strokeLinecap="round"
            markerEnd={`url(#${markerId})`}
          />
        </g>
      );
    }

    if (item.tool === 'text') {
      return (
        <text
          key={item.id}
          x={item.x1}
          y={item.y1}
          fill={item.color}
          fontSize="22"
          fontWeight="600"
          className="font-hand cursor-pointer"
          style={tool === 'eraser' ? { pointerEvents: 'auto' } : undefined}
          onPointerDown={
            tool === 'eraser'
              ? (e) => {
                  e.stopPropagation();
                  onErase(item.id);
                }
              : undefined
          }
        >
          {item.text}
        </text>
      );
    }
    return null;
  };

  return (
    <>
      <svg
        ref={svgRef}
        className={`absolute inset-0 w-full h-full z-20 ${
          isInteractive
            ? tool === 'laser'
              ? 'cursor-crosshair'
              : tool === 'eraser'
              ? 'cursor-cell'
              : tool === 'text'
              ? 'cursor-text'
              : 'cursor-crosshair'
            : 'pointer-events-none'
        }`}
        style={{ touchAction: isInteractive ? 'none' : 'auto' }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        {annotations.map((item) => renderItem(item))}
        {draft && renderItem(draft, true)}
        {laserPoints.length > 1 && (
          <path
            d={pointsToPath(laserPoints)}
            fill="none"
            stroke="#E11D48"
            strokeWidth="5"
            strokeLinecap="round"
            opacity="0.78"
            style={{ filter: 'drop-shadow(0 0 6px rgba(225,29,72,0.85))' }}
          />
        )}
      </svg>

      {textPrompt && (
        <div
          className="absolute z-30"
          style={{ left: Math.max(12, textPrompt.x), top: Math.max(12, textPrompt.y - 18) }}
          data-export-ignore="true"
        >
          <input
            autoFocus
            value={textPrompt.value}
            onChange={(e) => setTextPrompt({ ...textPrompt, value: e.target.value })}
            onBlur={commitText}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitText();
              if (e.key === 'Escape') setTextPrompt(null);
            }}
            placeholder="Write note…"
            className="px-2.5 py-1 text-xl font-hand font-semibold bg-white/95 border-2 border-blue-500 rounded-lg shadow-lg outline-none text-slate-900 min-w-[160px]"
            style={{ color }}
          />
        </div>
      )}
    </>
  );
};
