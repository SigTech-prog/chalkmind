import React, { useMemo, useState } from 'react';
import type { GraphElement } from '../../types';
import { evalMathExpr, numericDerivative } from '../../lib/mathEval';

interface Props {
  element: GraphElement;
  isDark: boolean;
}

function niceStep(range: number, targetTicks = 6): number {
  const raw = range / targetTicks;
  const pow = Math.pow(10, Math.floor(Math.log10(Math.max(raw, 1e-6))));
  const frac = raw / pow;
  if (frac <= 1) return 1 * pow;
  if (frac <= 2) return 2 * pow;
  if (frac <= 5) return 5 * pow;
  return 10 * pow;
}

function fmtTick(n: number): string {
  if (Math.abs(n) < 1e-9) return '0';
  if (Math.abs(n) >= 100 || Number.isInteger(n)) return String(Math.round(n));
  return Number(n.toFixed(1)).toString();
}

export const ComputedGraph: React.FC<Props> = ({ element, isDark }) => {
  const W = 560;
  const H = 310;
  const pad = { top: 24, right: 24, bottom: 38, left: 48 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const xMin = element.xMin ?? -5;
  const xMax = element.xMax ?? 5;
  const yMin = element.yMin ?? -5;
  const yMax = element.yMax ?? 10;

  const toSvgX = (x: number) => pad.left + ((x - xMin) / (xMax - xMin)) * plotW;
  const toSvgY = (y: number) => pad.top + ((yMax - y) / (yMax - yMin)) * plotH;
  const fromSvgX = (sx: number) => xMin + ((sx - pad.left) / plotW) * (xMax - xMin);

  const [hoverX, setHoverX] = useState<number | null>(null);

  const xTicks = useMemo(() => {
    const step = niceStep(xMax - xMin, 6);
    const ticks: number[] = [];
    const start = Math.ceil(xMin / step) * step;
    for (let v = start; v <= xMax + 1e-9; v += step) ticks.push(Number(v.toFixed(4)));
    return ticks;
  }, [xMin, xMax]);

  const yTicks = useMemo(() => {
    const step = niceStep(yMax - yMin, 5);
    const ticks: number[] = [];
    const start = Math.ceil(yMin / step) * step;
    for (let v = start; v <= yMax + 1e-9; v += step) ticks.push(Number(v.toFixed(4)));
    return ticks;
  }, [yMin, yMax]);

  const curves = useMemo(() => {
    const samples = 220;
    return (element.functions || []).map((fn) => {
      const segments: string[] = [];
      let current = '';
      for (let i = 0; i <= samples; i++) {
        const x = xMin + (i / samples) * (xMax - xMin);
        const y = evalMathExpr(fn.expr, x);
        if (y === null || y < yMin - (yMax - yMin) * 0.5 || y > yMax + (yMax - yMin) * 0.5) {
          if (current) {
            segments.push(current);
            current = '';
          }
          continue;
        }
        const sx = toSvgX(x).toFixed(1);
        const sy = toSvgY(y).toFixed(1);
        current += current ? ` L ${sx} ${sy}` : `M ${sx} ${sy}`;
      }
      if (current) segments.push(current);
      return { fn, d: segments.join(' ') };
    });
  }, [element.functions, xMin, xMax, yMin, yMax]);

  const shadedPath = useMemo(() => {
    const area = element.shadedArea;
    if (!area) return null;
    const from = Math.max(xMin, Math.min(area.from, area.to));
    const to = Math.min(xMax, Math.max(area.from, area.to));
    const steps = 60;
    const pts: string[] = [];
    const baseY = toSvgY(Math.max(yMin, Math.min(yMax, 0))).toFixed(1);
    pts.push(`M ${toSvgX(from).toFixed(1)} ${baseY}`);
    for (let i = 0; i <= steps; i++) {
      const x = from + (i / steps) * (to - from);
      const y = evalMathExpr(area.expr, x);
      if (y === null) continue;
      pts.push(`L ${toSvgX(x).toFixed(1)} ${toSvgY(y).toFixed(1)}`);
    }
    pts.push(`L ${toSvgX(to).toFixed(1)} ${baseY} Z`);
    return pts.join(' ');
  }, [element.shadedArea, xMin, xMax, yMin, yMax]);

  const tangentData = useMemo(() => {
    const t = element.tangentAt;
    if (!t) return null;
    const y0 = evalMathExpr(t.expr, t.x);
    const slope = numericDerivative(t.expr, t.x);
    if (y0 === null || slope === null) return null;
    const dx = (xMax - xMin) * 0.28;
    const x1 = t.x - dx;
    const x2 = t.x + dx;
    const y1 = y0 + slope * (x1 - t.x);
    const y2 = y0 + slope * (x2 - t.x);
    return { x1, y1, x2, y2, x0: t.x, y0, slope, label: t.label, color: t.color || '#E11D48' };
  }, [element.tangentAt, xMin, xMax]);

  const zeroX = toSvgX(0);
  const zeroY = toSvgY(0);
  const showZeroX = zeroX >= pad.left && zeroX <= W - pad.right;
  const showZeroY = zeroY >= pad.top && zeroY <= H - pad.bottom;

  const hoverInfo = useMemo(() => {
    if (hoverX === null || !element.functions?.length) return null;
    const primary = element.functions[0];
    const y = evalMathExpr(primary.expr, hoverX);
    if (y === null) return null;
    return { x: hoverX, y, color: primary.color || '#2563EB' };
  }, [hoverX, element.functions]);

  const gridColor = isDark ? 'rgba(148,163,184,0.16)' : 'rgba(100,116,139,0.14)';
  const axisColor = isDark ? '#94a3b8' : '#334155';
  const tickColor = isDark ? '#94a3b8' : '#64748b';
  const clipId = `clip_${element.id}`;

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * W;
    if (sx < pad.left || sx > W - pad.right) {
      setHoverX(null);
      return;
    }
    setHoverX(fromSvgX(sx));
  };

  return (
    <div
      className={`rounded-2xl border p-4 shadow-sm ${
        isDark ? 'bg-slate-900/90 border-slate-700' : 'bg-white border-[#e6e2d8]'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div className={`text-sm font-semibold ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
          {element.title || 'Computed Graph'}
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs">
          {(element.functions || []).map((fn, i) => (
            <span key={i} className="inline-flex items-center gap-1.5 font-mono-code">
              <span
                className="w-3 h-0.5 rounded-full inline-block"
                style={{ backgroundColor: fn.color || '#2563EB' }}
              />
              <span className={isDark ? 'text-slate-300' : 'text-slate-600'}>
                {fn.label || fn.expr}
              </span>
            </span>
          ))}
        </div>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto select-none cursor-crosshair"
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setHoverX(null)}
      >
        <defs>
          <clipPath id={clipId}>
            <rect x={pad.left} y={pad.top} width={plotW} height={plotH} />
          </clipPath>
        </defs>

        {/* Grid lines */}
        {xTicks.map((t) => {
          const sx = toSvgX(t);
          return (
            <g key={`x_${t}`}>
              <line x1={sx} y1={pad.top} x2={sx} y2={H - pad.bottom} stroke={gridColor} strokeWidth="1" />
              <text x={sx} y={H - pad.bottom + 16} textAnchor="middle" fontSize="11" fill={tickColor}>
                {fmtTick(t)}
              </text>
            </g>
          );
        })}
        {yTicks.map((t) => {
          const sy = toSvgY(t);
          return (
            <g key={`y_${t}`}>
              <line x1={pad.left} y1={sy} x2={W - pad.right} y2={sy} stroke={gridColor} strokeWidth="1" />
              <text x={pad.left - 8} y={sy + 4} textAnchor="end" fontSize="11" fill={tickColor}>
                {fmtTick(t)}
              </text>
            </g>
          );
        })}

        {/* Plot border */}
        <rect
          x={pad.left}
          y={pad.top}
          width={plotW}
          height={plotH}
          fill="none"
          stroke={isDark ? '#334155' : '#e2e8f0'}
          strokeWidth="1"
        />

        {/* Principal axes */}
        {showZeroY && (
          <line x1={pad.left} y1={zeroY} x2={W - pad.right} y2={zeroY} stroke={axisColor} strokeWidth="1.6" />
        )}
        {showZeroX && (
          <line x1={zeroX} y1={pad.top} x2={zeroX} y2={H - pad.bottom} stroke={axisColor} strokeWidth="1.6" />
        )}

        {/* Axis labels */}
        {element.xLabel && (
          <text
            x={pad.left + plotW / 2}
            y={H - 6}
            textAnchor="middle"
            fontSize="11.5"
            fontWeight="600"
            fill={axisColor}
          >
            {element.xLabel}
          </text>
        )}
        {element.yLabel && (
          <text
            x={14}
            y={pad.top + plotH / 2}
            textAnchor="middle"
            fontSize="11.5"
            fontWeight="600"
            fill={axisColor}
            transform={`rotate(-90 14 ${pad.top + plotH / 2})`}
          >
            {element.yLabel}
          </text>
        )}

        <g clipPath={`url(#${clipId})`}>
          {/* Shaded integral area */}
          {shadedPath && (
            <path d={shadedPath} fill={element.shadedArea?.color || 'rgba(37,99,235,0.16)'} />
          )}

          {/* Computed curves */}
          {curves.map((c, idx) => (
            <path
              key={idx}
              d={c.d}
              fill="none"
              stroke={c.fn.color || '#2563EB'}
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={c.fn.dashed ? '6 5' : undefined}
              className="animate-stroke-reveal"
            />
          ))}

          {/* Computed tangent line */}
          {tangentData && (
            <g>
              <line
                x1={toSvgX(tangentData.x1)}
                y1={toSvgY(tangentData.y1)}
                x2={toSvgX(tangentData.x2)}
                y2={toSvgY(tangentData.y2)}
                stroke={tangentData.color}
                strokeWidth="2.2"
                strokeDasharray="6 4"
              />
              <circle
                cx={toSvgX(tangentData.x0)}
                cy={toSvgY(tangentData.y0)}
                r="5"
                fill={tangentData.color}
                stroke={isDark ? '#0f172a' : '#fff'}
                strokeWidth="2"
              />
              <g transform={`translate(${toSvgX(tangentData.x0) + 10}, ${toSvgY(tangentData.y0) - 24})`}>
                <rect x="0" y="0" width={Math.max(108, (tangentData.label || '').length * 7 + 16)} height="22" rx="6" fill={tangentData.color} />
                <text x="8" y="15" fontSize="11" fontWeight="600" fill="#fff">
                  {tangentData.label || `m = ${tangentData.slope.toFixed(2)}`}
                </text>
              </g>
            </g>
          )}

          {/* Key labeled points */}
          {(element.points || []).map((pt, i) => {
            const cx = toSvgX(pt.x);
            const cy = toSvgY(pt.y);
            const color = pt.color || '#D97706';
            const anchorRight = cx > W - pad.right - 90;
            return (
              <g key={i}>
                <circle cx={cx} cy={cy} r="5.5" fill={color} stroke={isDark ? '#0f172a' : '#fff'} strokeWidth="2" />
                {pt.label && (
                  <text
                    x={anchorRight ? cx - 9 : cx + 9}
                    y={cy + 4}
                    textAnchor={anchorRight ? 'end' : 'start'}
                    fontSize="11.5"
                    fontWeight="700"
                    fill={color}
                  >
                    {pt.label}
                  </text>
                )}
              </g>
            );
          })}

          {/* Hover interactive crosshair */}
          {hoverInfo && hoverInfo.y >= yMin && hoverInfo.y <= yMax && (
            <g>
              <line
                x1={toSvgX(hoverInfo.x)}
                y1={pad.top}
                x2={toSvgX(hoverInfo.x)}
                y2={H - pad.bottom}
                stroke={hoverInfo.color}
                strokeWidth="1"
                strokeDasharray="3 3"
                opacity="0.6"
              />
              <circle
                cx={toSvgX(hoverInfo.x)}
                cy={toSvgY(hoverInfo.y)}
                r="4.5"
                fill={hoverInfo.color}
                stroke="#fff"
                strokeWidth="1.5"
              />
            </g>
          )}
        </g>
      </svg>

      <div className={`mt-1 flex items-center justify-between text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
        <span>Hover curve to inspect exact coordinates</span>
        {hoverInfo ? (
          <span className="font-mono-code font-medium text-blue-600">
            x = {hoverInfo.x.toFixed(2)}, y = {hoverInfo.y.toFixed(2)}
          </span>
        ) : (
          <span className="font-mono-code opacity-70">
            [{xMin}, {xMax}] × [{yMin}, {yMax}]
          </span>
        )}
      </div>
    </div>
  );
};
