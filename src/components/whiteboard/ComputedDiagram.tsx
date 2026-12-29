import React from 'react';
import type { DiagramElement } from '../../types';

interface Props {
  element: DiagramElement;
  isDark: boolean;
}

const ACCENT_HEX: Record<string, string> = {
  blue: '#2563EB',
  amber: '#D97706',
  emerald: '#059669',
  coral: '#E11D48',
  indigo: '#4F46E5',
};

function ArrowMarker({ id, color }: { id: string; color: string }) {
  return (
    <marker id={id} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill={color} />
    </marker>
  );
}

const ForceDiagram: React.FC<{ spec: Record<string, any>; isDark: boolean }> = ({ spec, isDark }) => {
  const angleDeg = Number(spec.angleDeg ?? 30);
  const rad = (angleDeg * Math.PI) / 180;
  const isIncline = spec.surface !== 'flat';
  const strokeMain = isDark ? '#e2e8f0' : '#1e293b';
  const muted = isDark ? '#94a3b8' : '#64748b';

  // Inclined plane triangle corners
  const x0 = 90;
  const y0 = 235;
  const baseLen = 360;
  const rise = Math.min(165, Math.tan(rad) * baseLen);
  const topX = x0 + baseLen;
  const topY = y0 - rise;
  const trueAngle = Math.atan2(y0 - topY, topX - x0);
  const deg = (trueAngle * 180) / Math.PI;

  // Block center along ramp
  const midX = (x0 + topX) / 2 + 12;
  const midY = (y0 + topY) / 2 - 22;

  const vectors: any[] = spec.vectors || [
    { name: 'N', label: 'Normal N', dir: 'normal', color: '#2563EB', value: '' },
    { name: 'f', label: 'Friction f', dir: 'incline_up', color: '#059669', value: '' },
    { name: 'mg', label: 'Weight mg', dir: 'down', color: '#E11D48', value: '' },
  ];

  const dirVec = (dir: string): [number, number] => {
    switch (dir) {
      case 'down': return [0, 88];
      case 'up': return [0, -80];
      case 'left': return [-80, 0];
      case 'right': return [80, 0];
      case 'normal': return [-Math.sin(trueAngle) * 78, -Math.cos(trueAngle) * 78];
      case 'perp_in': return [Math.sin(trueAngle) * 68, Math.cos(trueAngle) * 68];
      case 'incline_up': return [Math.cos(trueAngle) * 76, -Math.sin(trueAngle) * 76];
      case 'incline_down': return [-Math.cos(trueAngle) * 76, Math.sin(trueAngle) * 76];
      default: return [0, 72];
    }
  };

  return (
    <svg viewBox="0 0 540 280" className="w-full h-auto">
      <defs>
        {vectors.map((v, i) => (
          <ArrowMarker key={i} id={`fv_${i}`} color={v.color || '#2563EB'} />
        ))}
        <ArrowMarker id="fv_comp" color="#D97706" />
      </defs>

      {isIncline ? (
        <>
          <polygon
            points={`${x0},${y0} ${topX},${y0} ${topX},${topY}`}
            fill={isDark ? 'rgba(51,65,85,0.45)' : 'rgba(226,232,240,0.65)'}
            stroke={strokeMain}
            strokeWidth="2.2"
          />
          <path
            d={`M ${x0 + 55},${y0} A 55 55 0 0 0 ${x0 + Math.cos(trueAngle) * 55},${y0 - Math.sin(trueAngle) * 55}`}
            fill="none"
            stroke="#D97706"
            strokeWidth="2"
          />
          <text x={x0 + 66} y={y0 - 12} fontSize="13" fontWeight="700" fill="#D97706">
            θ = {angleDeg}°
          </text>
          {/* Block */}
          <g transform={`translate(${midX}, ${midY}) rotate(${-deg})`}>
            <rect
              x="-34"
              y="-20"
              width="68"
              height="40"
              rx="6"
              fill={isDark ? '#1e293b' : '#fff'}
              stroke={strokeMain}
              strokeWidth="2.2"
            />
            <text x="0" y="5" textAnchor="middle" fontSize="12" fontWeight="700" fill={strokeMain}>
              {spec.massLabel || 'm'}
            </text>
          </g>
        </>
      ) : (
        <>
          <line x1="60" y1="190" x2="480" y2="190" stroke={strokeMain} strokeWidth="3" />
          <rect x="225" y="130" width="90" height="60" rx="8" fill={isDark ? '#1e293b' : '#fff'} stroke={strokeMain} strokeWidth="2.2" />
          <text x="270" y="165" textAnchor="middle" fontSize="13" fontWeight="700" fill={strokeMain}>
            {spec.massLabel || 'm'}
          </text>
        </>
      )}

      {/* Force vectors */}
      {vectors.map((v, i) => {
        const originX = isIncline ? midX : 270;
        const originY = isIncline ? midY : 160;
        const [dx, dy] = dirVec(v.dir);
        const ex = originX + dx;
        const ey = originY + dy;
        const color = v.color || '#2563EB';
        const lx = ex + (dx >= 0 ? 10 : -10);
        const ly = ey + (dy >= 0 ? 14 : -8);
        return (
          <g key={i} className="animate-stroke-reveal">
            <line
              x1={originX}
              y1={originY}
              x2={ex}
              y2={ey}
              stroke={color}
              strokeWidth="3.2"
              markerEnd={`url(#fv_${i})`}
            />
            <text
              x={lx}
              y={ly}
              textAnchor={dx >= 0 ? 'start' : 'end'}
              fontSize="12"
              fontWeight="700"
              fill={color}
            >
              {v.label}{v.value ? ` (${v.value})` : ''}
            </text>
          </g>
        );
      })}

      {/* Dashed parallel & perpendicular gravity decomposition hints */}
      {isIncline && (
        <text x="24" y="264" fontSize="11" fill={muted}>
          Tilted axes: x-axis along ramp · y-axis perpendicular to ramp
        </text>
      )}
    </svg>
  );
};

const SupplyDemandDiagram: React.FC<{ spec: Record<string, any>; isDark: boolean }> = ({ spec, isDark }) => {
  const strokeMain = isDark ? '#e2e8f0' : '#1e293b';
  const muted = isDark ? '#94a3b8' : '#64748b';
  const shiftD = spec.shiftDemand || 'none';
  const shiftS = spec.shiftSupply || 'none';

  return (
    <svg viewBox="0 0 540 280" className="w-full h-auto">
      <defs>
        <ArrowMarker id="sd_shift" color="#2563EB" />
        <ArrowMarker id="sd_shifts" color="#059669" />
      </defs>
      {/* Axes */}
      <line x1="75" y1="230" x2="480" y2="230" stroke={strokeMain} strokeWidth="2.2" />
      <line x1="75" y1="230" x2="75" y2="30" stroke={strokeMain} strokeWidth="2.2" />
      <text x="280" y="262" textAnchor="middle" fontSize="12" fontWeight="700" fill={strokeMain}>
        {spec.xLabel || 'Quantity (Q)'}
      </text>
      <text x="32" y="130" textAnchor="middle" fontSize="12" fontWeight="700" fill={strokeMain} transform="rotate(-90 32 130)">
        {spec.yLabel || 'Price (P)'}
      </text>

      {/* Supply curve S1 */}
      <line x1="120" y1="205" x2="390" y2="55" stroke="#059669" strokeWidth="3" />
      <text x="396" y="55" fontSize="13" fontWeight="700" fill="#059669">S₁</text>

      {/* Demand curve D1 */}
      <line x1="120" y1="55" x2="390" y2="205" stroke="#2563EB" strokeWidth="3" />
      <text x="396" y="210" fontSize="13" fontWeight="700" fill="#2563EB">D₁</text>

      {/* Shifted Demand D2 */}
      {shiftD !== 'none' && (
        <g>
          <line
            x1={shiftD === 'right' ? 185 : 78}
            y1="55"
            x2={shiftD === 'right' ? 455 : 325}
            y2="205"
            stroke="#2563EB"
            strokeWidth="2.6"
            strokeDasharray="7 5"
          />
          <text x={shiftD === 'right' ? 460 : 330} y="205" fontSize="13" fontWeight="700" fill="#2563EB">D₂</text>
          <line
            x1={shiftD === 'right' ? 215 : 225}
            y1="95"
            x2={shiftD === 'right' ? 268 : 172}
            y2="95"
            stroke="#2563EB"
            strokeWidth="2"
            markerEnd="url(#sd_shift)"
          />
        </g>
      )}

      {/* Shifted Supply S2 */}
      {shiftS !== 'none' && (
        <g>
          <line
            x1={shiftS === 'right' ? 185 : 78}
            y1="205"
            x2={shiftS === 'right' ? 455 : 325}
            y2="55"
            stroke="#059669"
            strokeWidth="2.6"
            strokeDasharray="7 5"
          />
          <text x={shiftS === 'right' ? 460 : 330} y="55" fontSize="13" fontWeight="700" fill="#059669">S₂</text>
          <line
            x1={shiftS === 'right' ? 280 : 280}
            y1="120"
            x2={shiftS === 'right' ? 335 : 225}
            y2="120"
            stroke="#059669"
            strokeWidth="2"
            markerEnd="url(#sd_shifts)"
          />
        </g>
      )}

      {/* Equilibrium E1 */}
      <line x1="75" y1="130" x2="255" y2="130" stroke={muted} strokeDasharray="4 4" />
      <line x1="255" y1="130" x2="255" y2="230" stroke={muted} strokeDasharray="4 4" />
      <circle cx="255" cy="130" r="6" fill="#D97706" stroke="#fff" strokeWidth="2" />
      <text x="242" y="116" textAnchor="end" fontSize="12" fontWeight="700" fill="#D97706">E₁</text>
      <text x="68" y="134" textAnchor="end" fontSize="11" fill={muted}>P₁</text>
      <text x="255" y="246" textAnchor="middle" fontSize="11" fill={muted}>Q₁</text>

      {/* New Equilibrium E2 if Demand shifted right */}
      {shiftD === 'right' && (
        <g>
          <line x1="75" y1="112" x2="288" y2="112" stroke="#E11D48" strokeDasharray="4 4" opacity="0.7" />
          <line x1="288" y1="112" x2="288" y2="230" stroke="#E11D48" strokeDasharray="4 4" opacity="0.7" />
          <circle cx="288" cy="112" r="6" fill="#E11D48" stroke="#fff" strokeWidth="2" />
          <text x="298" y="108" fontSize="12" fontWeight="700" fill="#E11D48">E₂</text>
          <text x="68" y="114" textAnchor="end" fontSize="11" fontWeight="700" fill="#E11D48">P₂</text>
          <text x="288" y="246" textAnchor="middle" fontSize="11" fontWeight="700" fill="#E11D48">Q₂</text>
        </g>
      )}

      {spec.note && (
        <text x="275" y="22" textAnchor="middle" fontSize="11.5" fontWeight="600" fill={muted}>
          {spec.note}
        </text>
      )}
    </svg>
  );
};

const UnitCircleDiagram: React.FC<{ spec: Record<string, any>; isDark: boolean }> = ({ spec, isDark }) => {
  const angleDeg = Number(spec.angleDeg ?? 45);
  const rad = (angleDeg * Math.PI) / 180;
  const cx = 260;
  const cy = 140;
  const r = 92;
  const px = cx + Math.cos(rad) * r;
  const py = cy - Math.sin(rad) * r;
  const strokeMain = isDark ? '#e2e8f0' : '#1e293b';

  return (
    <svg viewBox="0 0 520 280" className="w-full h-auto">
      <line x1="120" y1={cy} x2="400" y2={cy} stroke={isDark ? '#475569' : '#94a3b8'} strokeWidth="1.5" />
      <line x1={cx} y1="22" x2={cx} y2="258" stroke={isDark ? '#475569' : '#94a3b8'} strokeWidth="1.5" />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={strokeMain} strokeWidth="2.2" />
      {/* Projections */}
      <line x1={cx} y1={cy} x2={px} y2={cy} stroke="#2563EB" strokeWidth="3" />
      <line x1={px} y1={cy} x2={px} y2={py} stroke="#E11D48" strokeWidth="3" />
      <line x1={cx} y1={cy} x2={px} y2={py} stroke="#D97706" strokeWidth="2.6" />
      <circle cx={px} cy={py} r="6" fill="#D97706" stroke="#fff" strokeWidth="2" />
      <text x={(cx + px) / 2} y={cy + 18} textAnchor="middle" fontSize="12" fontWeight="700" fill="#2563EB">
        cos({angleDeg}°) = {Math.cos(rad).toFixed(2)}
      </text>
      <text x={px + 10} y={(cy + py) / 2 + 4} fontSize="12" fontWeight="700" fill="#E11D48">
        sin({angleDeg}°) = {Math.sin(rad).toFixed(2)}
      </text>
      <text x={px + 8} y={py - 10} fontSize="12" fontWeight="700" fill={strokeMain}>
        ({Math.cos(rad).toFixed(2)}, {Math.sin(rad).toFixed(2)})
      </text>
    </svg>
  );
};

const TriangleDiagram: React.FC<{ spec: Record<string, any>; isDark: boolean }> = ({ spec, isDark }) => {
  const strokeMain = isDark ? '#e2e8f0' : '#1e293b';
  return (
    <svg viewBox="0 0 460 220" className="w-full h-auto">
      <polygon
        points="110,175 350,175 110,45"
        fill={isDark ? 'rgba(37,99,235,0.16)' : 'rgba(37,99,235,0.08)'}
        stroke={strokeMain}
        strokeWidth="2.5"
      />
      {spec.rightAngle !== false && (
        <polyline points="110,155 130,155 130,175" fill="none" stroke="#D97706" strokeWidth="2" />
      )}
      <text x="92" y="114" textAnchor="end" fontSize="14" fontWeight="700" fill="#2563EB">{spec.a || 'a'}</text>
      <text x="230" y="198" textAnchor="middle" fontSize="14" fontWeight="700" fill="#059669">{spec.b || 'b'}</text>
      <text x="246" y="96" fontSize="14" fontWeight="700" fill="#E11D48">{spec.c || 'c'}</text>
      {spec.angleB && <text x="315" y="167" fontSize="12" fontWeight="600" fill="#D97706">{spec.angleB}</text>}
    </svg>
  );
};

const MoleculeDiagram: React.FC<{ spec: Record<string, any>; isDark: boolean }> = ({ spec, isDark }) => {
  const atoms: any[] = spec.atoms || [];
  const bonds: any[] = spec.bonds || [];
  const byId = Object.fromEntries(atoms.map((a) => [a.id, a]));
  const mapX = (v: number) => 40 + (v / 100) * 440;
  const mapY = (v: number) => 20 + (v / 100) * 180;

  return (
    <svg viewBox="0 0 520 220" className="w-full h-auto">
      {bonds.map((b, i) => {
        const a1 = byId[b.from];
        const a2 = byId[b.to];
        if (!a1 || !a2) return null;
        return (
          <line
            key={i}
            x1={mapX(a1.x)}
            y1={mapY(a1.y)}
            x2={mapX(a2.x)}
            y2={mapY(a2.y)}
            stroke={isDark ? '#94a3b8' : '#475569'}
            strokeWidth={b.order === 2 ? '5' : '3.5'}
            strokeLinecap="round"
          />
        );
      })}
      {atoms.map((a, i) => {
        const cx = mapX(a.x);
        const cy = mapY(a.y);
        const fill = a.color || '#2563EB';
        return (
          <g key={i}>
            <circle cx={cx} cy={cy} r="28" fill={fill} stroke="#fff" strokeWidth="3" />
            <text x={cx} y={cy + 5} textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#fff">
              {a.symbol}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

const CellDiagram: React.FC<{ spec: Record<string, any>; isDark: boolean }> = ({ spec, isDark }) => {
  const highlights: string[] = spec.highlights || ['Nucleus', 'Mitochondria', 'Ribosomes'];
  const isPlant = spec.cellType === 'plant';
  return (
    <svg viewBox="0 0 520 240" className="w-full h-auto">
      {isPlant ? (
        <rect x="70" y="25" width="380" height="190" rx="22" fill={isDark ? '#064e3b' : '#ecfdf5'} stroke="#059669" strokeWidth="6" />
      ) : (
        <ellipse cx="260" cy="120" rx="195" ry="96" fill={isDark ? '#1e293b' : '#eff6ff'} stroke="#2563EB" strokeWidth="4" />
      )}
      <circle cx="235" cy="118" r="42" fill="#4F46E5" opacity="0.88" />
      <circle cx="235" cy="118" r="16" fill="#312E81" />
      <text x="235" y="122" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#fff">Nucleus</text>

      <ellipse cx="355" cy="86" rx="34" ry="18" fill="#E11D48" opacity="0.9" transform="rotate(-18 355 86)" />
      <text x="355" y="90" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff">Mito</text>

      <ellipse cx="145" cy="160" rx="28" ry="15" fill="#D97706" opacity="0.9" transform="rotate(14 145 160)" />
      <text x="145" y="164" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff">ER/Golgi</text>

      <circle cx="330" cy="165" r="7" fill="#059669" />
      <circle cx="350" cy="155" r="6" fill="#059669" />
      <circle cx="368" cy="168" r="6" fill="#059669" />
      <text x="352" y="192" textAnchor="middle" fontSize="10.5" fontWeight="600" fill={isDark ? '#cbd5e1' : '#334155'}>
        {highlights.join(' · ')}
      </text>
    </svg>
  );
};

const FlowchartDiagram: React.FC<{ spec: Record<string, any>; isDark: boolean }> = ({ spec, isDark }) => {
  const nodes: any[] = spec.nodes || [];
  const edges: any[] = spec.edges || [];
  return (
    <div className="flex flex-wrap items-center justify-center gap-3 py-3">
      {nodes.map((node, idx) => {
        const accent = ACCENT_HEX[node.color] || '#2563EB';
        const edge = edges.find((e) => e.from === node.id);
        return (
          <React.Fragment key={node.id || idx}>
            <div
              className={`min-w-[130px] rounded-xl border-2 px-4 py-3 text-center shadow-sm ${
                isDark ? 'bg-slate-800 text-slate-100' : 'bg-white text-slate-800'
              }`}
              style={{ borderColor: accent }}
            >
              <div className="text-sm font-bold" style={{ color: accent }}>
                {node.label}
              </div>
              {node.sub && (
                <div className={`text-xs mt-1 ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>
                  {node.sub}
                </div>
              )}
            </div>
            {idx < nodes.length - 1 && (
              <div className="flex flex-col items-center">
                {edge?.label && (
                  <span className={`text-[10px] font-semibold mb-0.5 ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>
                    {edge.label}
                  </span>
                )}
                <span className={`text-xl font-bold ${isDark ? 'text-slate-400' : 'text-slate-400'}`}>→</span>
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

const TimelineDiagram: React.FC<{ spec: Record<string, any>; isDark: boolean }> = ({ spec, isDark }) => {
  const events: any[] = spec.events || [];
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 py-2 relative">
      {events.map((ev, i) => {
        const accent = ACCENT_HEX[ev.color] || '#2563EB';
        return (
          <div
            key={i}
            className={`rounded-xl border p-3 relative ${
              isDark ? 'bg-slate-800/80 border-slate-700' : 'bg-[#FAF9F5] border-[#e6e2d8]'
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: accent }} />
              <span className="text-xs font-bold font-mono-code" style={{ color: accent }}>
                {ev.date}
              </span>
            </div>
            <div className={`text-sm font-bold ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
              {ev.title}
            </div>
            <div className={`text-xs mt-1 leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              {ev.detail}
            </div>
          </div>
        );
      })}
    </div>
  );
};

function sanitizeSvgMarkup(raw: string): string {
  if (!raw || typeof raw !== 'string') return '';
  return raw
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
    .replace(/\son\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/xlink:href\s*=\s*["']https?:\/\/[^"']*["']/gi, '')
    .replace(/href\s*=\s*["']https?:\/\/[^"']*["']/gi, '');
}

const CustomSvgDiagram: React.FC<{ spec: Record<string, any>; isDark: boolean }> = ({ spec, isDark }) => {
  const safe = sanitizeSvgMarkup(spec.svgMarkup || '');
  if (!safe) {
    return (
      <div className={`py-6 text-center text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
        Custom vector illustration
      </div>
    );
  }
  return (
    <div className="space-y-2">
      <div
        className="w-full overflow-x-auto [&_svg]:w-full [&_svg]:h-auto [&_svg]:max-h-[340px] [&_svg]:mx-auto animate-board-in"
        dangerouslySetInnerHTML={{ __html: safe }}
      />
      {spec.caption && (
        <p className={`text-xs text-center ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
          {spec.caption}
        </p>
      )}
    </div>
  );
};

const SecantToTangentDiagram: React.FC<{ isDark: boolean }> = ({ isDark }) => {
  const strokeMain = isDark ? '#e2e8f0' : '#1e293b';
  const muted = isDark ? '#94a3b8' : '#64748b';
  return (
    <svg viewBox="0 0 560 250" className="w-full h-auto">
      {/* Three mini panels showing h shrinking */}
      {[
        { title: '1. Wide secant (h = 2)', x0: 25, px2: 145, py2: 72, slope: 'Avg slope = 4', col: '#D97706' },
        { title: '2. Closer secant (h = 0.8)', x0: 205, px2: 292, py2: 112, slope: 'Closer slope = 2.8', col: '#4F46E5' },
        { title: '3. Tangent (h → 0)', x0: 385, px2: 432, py2: 152, slope: 'Exact slope = 2', col: '#E11D48' },
      ].map((p, i) => (
        <g key={i}>
          <rect
            x={p.x0}
            y="24"
            width="150"
            height="196"
            rx="14"
            fill={isDark ? 'rgba(30,41,59,0.75)' : '#FAF9F5'}
            stroke={isDark ? '#334155' : '#e6e2d8'}
          />
          <text x={p.x0 + 75} y="46" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={strokeMain}>
            {p.title}
          </text>
          {/* Curve */}
          <path
            d={`M ${p.x0 + 18} 190 Q ${p.x0 + 62} 182, ${p.x0 + 132} 58`}
            fill="none"
            stroke="#2563EB"
            strokeWidth="3"
            className="animate-stroke-reveal"
          />
          {/* Secant/Tangent Line */}
          <line
            x1={p.x0 + 26}
            y1="196"
            x2={p.px2}
            y2={p.py2 - 8}
            stroke={p.col}
            strokeWidth="2.4"
            strokeDasharray={i < 2 ? '5 4' : undefined}
          />
          {/* Fixed point (1,1) */}
          <circle cx={p.x0 + 48} cy="176" r="5" fill="#2563EB" stroke="#fff" strokeWidth="1.5" />
          {/* Moving point */}
          {i < 2 && (
            <circle cx={p.px2 - 14} cy={p.py2 + 12} r="5" fill={p.col} stroke="#fff" strokeWidth="1.5" />
          )}
          <text x={p.x0 + 75} y="208" textAnchor="middle" fontSize="11" fontWeight="700" fill={p.col}>
            {p.slope}
          </text>
        </g>
      ))}
      <text x="280" y="240" textAnchor="middle" fontSize="11" fill={muted}>
        As the gap h shrinks toward zero, the secant line pivots into the exact tangent line
      </text>
    </svg>
  );
};

const LabTitrationDiagram: React.FC<{ isDark: boolean }> = ({ isDark }) => {
  const glassStroke = isDark ? '#cbd5e1' : '#334155';
  const muted = isDark ? '#94a3b8' : '#64748b';
  return (
    <svg viewBox="0 0 540 245" className="w-full h-auto">
      {/* Lab stand */}
      <line x1="115" y1="220" x2="290" y2="220" stroke={glassStroke} strokeWidth="5" strokeLinecap="round" />
      <line x1="145" y1="220" x2="145" y2="24" stroke={glassStroke} strokeWidth="5" strokeLinecap="round" />
      <line x1="145" y1="68" x2="220" y2="68" stroke={glassStroke} strokeWidth="3.5" />
      {/* Burette */}
      <rect x="210" y="22" width="22" height="92" rx="3" fill={isDark ? 'rgba(59,130,246,0.2)' : '#eff6ff'} stroke={glassStroke} strokeWidth="2" />
      <rect x="212" y="48" width="18" height="64" fill="#60A5FA" opacity="0.65" />
      <polygon points="215,114 227,114 221,132" fill={isDark ? '#1e293b' : '#fff'} stroke={glassStroke} strokeWidth="1.8" />
      {/* Falling drop */}
      <circle cx="221" cy="144" r="3.5" fill="#2563EB" className="animate-bounce" />
      {/* Erlenmeyer Flask */}
      <polygon points="207,156 235,156 266,214 176,214" fill={isDark ? 'rgba(16,185,129,0.18)' : '#ecfdf5'} stroke={glassStroke} strokeWidth="2.2" />
      <polygon points="191,186 251,186 263,212 179,212" fill="#EC4899" opacity="0.45" />
      <text x="221" y="204" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={isDark ? '#fce7f3' : '#9d174d'}>
        Acid + Indicator
      </text>
      {/* Annotations */}
      <g>
        <line x1="238" y1="68" x2="310" y2="56" stroke="#2563EB" strokeWidth="1.6" strokeDasharray="4 3" />
        <text x="318" y="54" fontSize="12.5" fontWeight="700" fill="#2563EB">Burette (Titrant: NaOH)</text>
        <text x="318" y="70" fontSize="11" fill={muted}>Known concentration added drop by drop</text>
      </g>
      <g>
        <line x1="256" y1="194" x2="310" y2="174" stroke="#E11D48" strokeWidth="1.6" strokeDasharray="4 3" />
        <text x="318" y="172" fontSize="12.5" fontWeight="700" fill="#E11D48">Endpoint Color Flash</text>
        <text x="318" y="188" fontSize="11" fill={muted}>One drop flips pH past 7 → pale pink!</text>
      </g>
    </svg>
  );
};

const AbgSeesawDiagram: React.FC<{ isDark: boolean }> = ({ isDark }) => {
  const strokeMain = isDark ? '#e2e8f0' : '#1e293b';
  const muted = isDark ? '#94a3b8' : '#64748b';
  return (
    <svg viewBox="0 0 540 220" className="w-full h-auto">
      {/* Fulcrum */}
      <polygon points="270,130 246,184 294,184" fill="#2563EB" />
      <text x="270" y="204" textAnchor="middle" fontSize="12" fontWeight="700" fill={strokeMain}>
        Blood pH Balance (7.35 – 7.45)
      </text>
      {/* Beam */}
      <line x1="90" y1="118" x2="450" y2="118" stroke={strokeMain} strokeWidth="6" strokeLinecap="round" />
      {/* Left pan: Lungs / Acid */}
      <rect x="64" y="54" width="136" height="54" rx="14" fill={isDark ? '#881337' : '#fff1f2'} stroke="#E11D48" strokeWidth="2.4" />
      <text x="132" y="77" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#E11D48">
        LUNGS (PaCO₂)
      </text>
      <text x="132" y="96" textAnchor="middle" fontSize="10.5" fill={muted}>
        Fast · Acid = 35–45 mmHg
      </text>
      {/* Right pan: Kidneys / Base */}
      <rect x="340" y="54" width="136" height="54" rx="14" fill={isDark ? '#064e3b' : '#ecfdf5'} stroke="#059669" strokeWidth="2.4" />
      <text x="408" y="77" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#059669">
        KIDNEYS (HCO₃⁻)
      </text>
      <text x="408" y="96" textAnchor="middle" fontSize="10.5" fill={muted}>
        Slow · Base = 22–26 mEq/L
      </text>
      <text x="270" y="30" textAnchor="middle" fontSize="11.5" fontWeight="600" fill={muted}>
        Too much CO₂ tips toward ACIDOSIS · Too much HCO₃⁻ tips toward ALKALOSIS
      </text>
    </svg>
  );
};

const AllianceMapDiagram: React.FC<{ isDark: boolean }> = ({ isDark }) => {
  const nodes = [
    { id: 'uk', label: 'Britain', x: 100, y: 65, bloc: 'entente' },
    { id: 'fr', label: 'France', x: 110, y: 155, bloc: 'entente' },
    { id: 'ru', label: 'Russia', x: 430, y: 80, bloc: 'entente' },
    { id: 'de', label: 'Germany', x: 265, y: 95, bloc: 'central' },
    { id: 'ah', label: 'Austria-Hungary', x: 300, y: 175, bloc: 'central' },
    { id: 'rs', label: 'Serbia (Spark)', x: 410, y: 185, bloc: 'spark' },
  ];
  const edges = [
    ['uk', 'fr', '#2563EB'],
    ['fr', 'ru', '#2563EB'],
    ['de', 'ah', '#E11D48'],
    ['ru', 'rs', '#D97706'],
    ['ah', 'rs', '#E11D48'],
  ];
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  return (
    <svg viewBox="0 0 540 235" className="w-full h-auto">
      {edges.map(([a, b, col], i) => (
        <line
          key={i}
          x1={byId[a].x}
          y1={byId[a].y}
          x2={byId[b].x}
          y2={byId[b].y}
          stroke={col}
          strokeWidth={a === 'ah' && b === 'rs' ? '3' : '2.5'}
          strokeDasharray={a === 'ah' && b === 'rs' ? '6 4' : undefined}
        />
      ))}
      {nodes.map((n) => {
        const fill = n.bloc === 'entente' ? '#2563EB' : n.bloc === 'central' ? '#E11D48' : '#D97706';
        return (
          <g key={n.id}>
            <rect x={n.x - 56} y={n.y - 20} width="112" height="40" rx="12" fill={fill} stroke="#fff" strokeWidth="2.5" />
            <text x={n.x} y={n.y + 5} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#fff">
              {n.label}
            </text>
          </g>
        );
      })}
      <text x="270" y="224" textAnchor="middle" fontSize="11" fontWeight="600" fill={isDark ? '#94a3b8' : '#64748b'}>
        Blue: Triple Entente · Red: Central Powers · Amber: Sarajevo trigger pulled Russia → France → Britain in
      </text>
    </svg>
  );
};

export const ComputedDiagram: React.FC<Props> = ({ element, isDark }) => {
  const spec = element.spec || {};
  return (
    <div
      className={`rounded-2xl border p-4 shadow-sm ${
        isDark ? 'bg-slate-900/90 border-slate-700' : 'bg-white border-[#e6e2d8]'
      }`}
    >
      {element.title && (
        <div className={`text-sm font-semibold mb-2 ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
          {element.title}
        </div>
      )}
      {element.diagramType === 'force' && <ForceDiagram spec={spec} isDark={isDark} />}
      {element.diagramType === 'supply_demand' && <SupplyDemandDiagram spec={spec} isDark={isDark} />}
      {element.diagramType === 'circle' && <UnitCircleDiagram spec={spec} isDark={isDark} />}
      {element.diagramType === 'triangle' && <TriangleDiagram spec={spec} isDark={isDark} />}
      {element.diagramType === 'molecule' && <MoleculeDiagram spec={spec} isDark={isDark} />}
      {element.diagramType === 'cell' && <CellDiagram spec={spec} isDark={isDark} />}
      {element.diagramType === 'flowchart' && <FlowchartDiagram spec={spec} isDark={isDark} />}
      {element.diagramType === 'timeline' && <TimelineDiagram spec={spec} isDark={isDark} />}
      {element.diagramType === 'svg' && <CustomSvgDiagram spec={spec} isDark={isDark} />}
      {element.diagramType === 'secant' && <SecantToTangentDiagram isDark={isDark} />}
      {element.diagramType === 'lab_titration' && <LabTitrationDiagram isDark={isDark} />}
      {element.diagramType === 'seesaw' && <AbgSeesawDiagram isDark={isDark} />}
      {element.diagramType === 'alliance_map' && <AllianceMapDiagram isDark={isDark} />}
    </div>
  );
};
