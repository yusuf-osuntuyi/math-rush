import React, { useState } from 'react';
import { VisualModelType, VisualPayload, StrategyActionId } from '../data/curriculum/types';

interface ManipulativeCanvasProps {
  model: VisualModelType;
  data: VisualPayload;
  activeStrategy: StrategyActionId | null;
  onLogInteraction?: (msg: string) => void;
}

export const ManipulativeCanvas: React.FC<ManipulativeCanvasProps> = ({
  model,
  data,
  activeStrategy,
  onLogInteraction,
}) => {
  const [tappedIndex, setTappedIndex] = useState<number | null>(null);
  const [shiftedToTen, setShiftedToTen] = useState(false);

  if (model === 'ten-frame') {
    const a = data.a ?? (data.partA ?? 5);
    const b = data.b ?? (data.partB ?? 0);
    const totalTarget = data.target ?? (a + b > 10 ? 20 : 10);
    const frameCount = totalTarget > 10 ? 2 : 1;

    // If MAKE_10 strategy is triggered or user toggles shift, move dots to fill frame 1
    const isMakeTenActive = activeStrategy === 'MAKE_10' || shiftedToTen;
    const needToTen = Math.max(0, 10 - a);
    const moved = isMakeTenActive && frameCount === 2 ? Math.min(b, needToTen) : 0;
    const frame1Cyan = Math.min(10, a);
    const frame1Amber = moved;
    const frame2Amber = Math.max(0, b - moved);

    return (
      <div className="flex flex-col items-center gap-3 w-full">
        <div className="flex flex-wrap items-center justify-center gap-4">
          {/* Frame 1 */}
          <div className="grid grid-cols-5 gap-1.5 p-2.5 rounded-lg border border-cyber-cyan/40 bg-[#090d16]/90 shadow-cyanGlow">
            {Array.from({ length: 10 }).map((_, idx) => {
              const isCyan = idx < frame1Cyan;
              const isAmber = !isCyan && idx < frame1Cyan + frame1Amber;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setTappedIndex(idx);
                    onLogInteraction?.(`Ten-Frame cell #${idx + 1} inspected`);
                  }}
                  className={`w-8 h-8 sm:w-9 sm:h-9 rounded-md border flex items-center justify-center transition-all ${
                    isCyan
                      ? 'bg-cyber-cyan/25 border-cyber-cyan shadow-[0_0_8px_rgba(0,245,212,0.45)]'
                      : isAmber
                      ? 'bg-cyber-amber/25 border-cyber-amber shadow-[0_0_8px_rgba(255,183,3,0.45)]'
                      : 'bg-cyber-panelAlt/60 border-cyber-border/70 hover:border-cyber-cyan/40'
                  } ${tappedIndex === idx ? 'scale-95 ring-2 ring-white/50' : ''}`}
                >
                  {(isCyan || isAmber) && (
                    <span
                      className={`w-4 h-4 rounded-full ${
                        isCyan ? 'bg-cyber-cyan' : 'bg-cyber-amber'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Frame 2 if > 10 */}
          {frameCount === 2 && (
            <div className="grid grid-cols-5 gap-1.5 p-2.5 rounded-lg border border-cyber-amber/40 bg-[#090d16]/90">
              {Array.from({ length: 10 }).map((_, idx) => {
                const isAmber = idx < frame2Amber;
                return (
                  <div
                    key={idx}
                    className={`w-8 h-8 sm:w-9 sm:h-9 rounded-md border flex items-center justify-center ${
                      isAmber
                        ? 'bg-cyber-amber/25 border-cyber-amber shadow-[0_0_8px_rgba(255,183,3,0.45)]'
                        : 'bg-cyber-panelAlt/60 border-cyber-border/70'
                    }`}
                  >
                    {isAmber && <span className="w-4 h-4 rounded-full bg-cyber-amber" />}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {frameCount === 2 && b > 0 && a < 10 && (
          <button
            type="button"
            onClick={() => {
              setShiftedToTen((v) => !v);
              onLogInteraction?.(
                !shiftedToTen
                  ? `Shifted ${Math.min(b, needToTen)} dots to complete 10`
                  : 'Reset ten-frame split'
              );
            }}
            className="text-xs font-math px-3 py-1 rounded border border-cyber-amber/60 text-cyber-amber hover:bg-cyber-amber/15 transition"
          >
            {isMakeTenActive
              ? `RESET SPLIT (${a} + ${b})`
              : `SHIFT ${Math.min(b, needToTen)} TO MAKE 10`}
          </button>
        )}
      </div>
    );
  }

  if (model === 'number-bond') {
    const whole = data.whole ?? (data.a ?? 8) + (data.b ?? 5);
    const partA = data.partA ?? data.a ?? Math.floor(whole / 2);
    const partB = data.partB ?? data.b ?? whole - partA;
    return (
      <div className="flex flex-col items-center justify-center py-1">
        <svg viewBox="0 0 260 155" className="w-full max-w-[280px] h-auto">
          <line x1="130" y1="45" x2="70" y2="112" stroke="#00f5d4" strokeWidth="2.5" strokeDasharray="4 3" />
          <line x1="130" y1="45" x2="190" y2="112" stroke="#ffb703" strokeWidth="2.5" strokeDasharray="4 3" />
          {/* Whole */}
          <circle cx="130" cy="38" r="28" fill="#0f1624" stroke="#00f5d4" strokeWidth="3" />
          <text x="130" y="44" textAnchor="middle" fill="#00f5d4" className="font-math font-bold text-xl">
            {whole}
          </text>
          {/* Part A */}
          <circle cx="65" cy="116" r="25" fill="#0f1624" stroke="#00f5d4" strokeWidth="2.5" />
          <text x="65" y="122" textAnchor="middle" fill="#e6f1ff" className="font-math font-bold text-lg">
            {partA}
          </text>
          {/* Part B */}
          <circle cx="195" cy="116" r="25" fill="#0f1624" stroke="#ffb703" strokeWidth="2.5" />
          <text x="195" y="122" textAnchor="middle" fill="#ffb703" className="font-math font-bold text-lg">
            {activeStrategy === 'SPLIT' ? partB : '?'}
          </text>
        </svg>
        <div className="text-[11px] font-math text-cyber-muted">
          PART-PART-WHOLE BOND {activeStrategy === 'SPLIT' ? `(${partA} + ${partB} = ${whole})` : ''}
        </div>
      </div>
    );
  }

  if (model === 'base-10') {
    const h = data.hundreds ?? 0;
    const t = data.tens ?? 0;
    const o = data.ones ?? 0;
    const h2 = data.secondNumber?.hundreds ?? 0;
    const t2 = data.secondNumber?.tens ?? 0;
    const o2 = data.secondNumber?.ones ?? 0;

    return (
      <div className="flex flex-col items-center gap-3 w-full">
        <div className="flex flex-wrap items-end justify-center gap-4 p-3 rounded-lg border border-cyber-border bg-[#090d16]/80 w-full">
          {/* Primary Number */}
          <div className="flex items-end gap-2">
            {Array.from({ length: Math.min(h, 6) }).map((_, i) => (
              <div
                key={`h-${i}`}
                title="100 Flat"
                className="w-11 h-11 rounded border-2 border-cyber-cyan bg-cyber-cyan/15 grid grid-cols-5 gap-px p-0.5"
              >
                {Array.from({ length: 10 }).map((__, j) => (
                  <div key={j} className="bg-cyber-cyan/30 rounded-[1px]" />
                ))}
              </div>
            ))}
            {Array.from({ length: Math.min(t, 9) }).map((_, i) => (
              <div
                key={`t-${i}`}
                title="10 Rod"
                className="w-3 h-12 rounded-sm border border-cyber-cyan bg-cyber-cyan/30 flex flex-col justify-between py-0.5"
              />
            ))}
            <div className="grid grid-cols-3 gap-1">
              {Array.from({ length: Math.min(o, 9) }).map((_, i) => (
                <div key={`o-${i}`} title="1 Unit" className="w-3 h-3 rounded-sm bg-cyber-cyan border border-white/30" />
              ))}
            </div>
          </div>

          {/* Second Number if present */}
          {(h2 > 0 || t2 > 0 || o2 > 0) && (
            <>
              <span className="font-math text-lg text-cyber-amber font-bold">+</span>
              <div className="flex items-end gap-2">
                {Array.from({ length: Math.min(h2, 6) }).map((_, i) => (
                  <div
                    key={`h2-${i}`}
                    className="w-11 h-11 rounded border-2 border-cyber-amber bg-cyber-amber/15"
                  />
                ))}
                {Array.from({ length: Math.min(t2, 9) }).map((_, i) => (
                  <div
                    key={`t2-${i}`}
                    className="w-3 h-12 rounded-sm border border-cyber-amber bg-cyber-amber/30"
                  />
                ))}
                <div className="grid grid-cols-3 gap-1">
                  {Array.from({ length: Math.min(o2, 9) }).map((_, i) => (
                    <div key={`o2-${i}`} className="w-3 h-3 rounded-sm bg-cyber-amber border border-white/30" />
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
        <div className="flex gap-4 text-xs font-math text-cyber-muted">
          {h + h2 > 0 && <span className="text-cyber-cyan">FLATS (100s): {h}{h2 ? `+${h2}` : ''}</span>}
          <span className="text-cyber-cyan">RODS (10s): {t}{t2 ? `+${t2}` : ''}</span>
          <span className="text-cyber-amber">CUBES (1s): {o}{o2 ? `+${o2}` : ''}</span>
        </div>
      </div>
    );
  }

  if (model === 'number-line') {
    const start = data.start ?? 0;
    const jumps = data.jumps ?? [1];
    const min = data.min ?? Math.min(start, start + jumps.reduce((acc, j) => acc + j, 0)) - 2;
    const max = data.max ?? Math.max(start, start + jumps.reduce((acc, j) => acc + j, 0)) + 2;
    const span = Math.max(1, max - min);
    const toX = (val: number) => 24 + ((val - min) / span) * 352;

    let cursor = start;
    const arcs = jumps.map((j, idx) => {
      const x1 = toX(cursor);
      const next = cursor + j;
      const x2 = toX(next);
      cursor = next;
      const mid = (x1 + x2) / 2;
      return { x1, x2, mid, jump: j, idx };
    });

    return (
      <div className="w-full flex flex-col items-center">
        <svg viewBox="0 0 400 110" className="w-full max-w-[440px] h-auto">
          <line x1="20" y1="75" x2="380" y2="75" stroke="#3b5175" strokeWidth="2.5" />
          {/* Start marker */}
          <circle cx={toX(start)} cy="75" r="5" fill="#00f5d4" />
          <text x={toX(start)} y="95" textAnchor="middle" fill="#00f5d4" className="font-math text-xs font-bold">
            {start}
          </text>
          {/* Jumps */}
          {arcs.map((a) => (
            <g key={a.idx}>
              <path
                d={`M ${a.x1} 72 Q ${a.mid} 22 ${a.x2} 72`}
                fill="none"
                stroke={a.jump > 0 ? '#00f5d4' : '#ffb703'}
                strokeWidth="2.5"
                strokeDasharray="4 2"
              />
              <text
                x={a.mid}
                y="34"
                textAnchor="middle"
                fill={a.jump > 0 ? '#00f5d4' : '#ffb703'}
                className="font-math text-[11px] font-bold"
              >
                {a.jump > 0 ? `+${a.jump}` : a.jump}
              </text>
              <circle cx={a.x2} cy="75" r="4" fill="#ffb703" />
            </g>
          ))}
          <text x={toX(cursor)} y="95" textAnchor="middle" fill="#ffb703" className="font-math text-xs font-bold">
            ?
          </text>
        </svg>
        <div className="text-[11px] font-math text-cyber-muted">OPEN NUMBER LINE // START AT {start}</div>
      </div>
    );
  }

  if (model === 'array-grid') {
    const rows = data.rows ?? 3;
    const cols = data.cols ?? 4;
    return (
      <div className="flex flex-col items-center gap-2">
        <div className="flex flex-col gap-1.5 p-3 rounded-lg border border-cyber-cyan/40 bg-[#090d16]/90">
          {Array.from({ length: rows }).map((_, r) => (
            <div key={r} className="flex items-center gap-1.5">
              {Array.from({ length: cols }).map((__, c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setTappedIndex(r);
                    onLogInteraction?.(`Highlighted Row ${r + 1} (${cols} tiles)`);
                  }}
                  className={`w-7 h-7 sm:w-8 sm:h-8 rounded border transition-all ${
                    tappedIndex === r
                      ? 'bg-cyber-amber/35 border-cyber-amber scale-105'
                      : 'bg-cyber-cyan/20 border-cyber-cyan/70 hover:bg-cyber-cyan/35'
                  }`}
                />
              ))}
              <span className="ml-2 text-xs font-math text-cyber-amber">
                {activeStrategy === 'FRIENDLY_CHUNKS' ? `${(r + 1) * cols}` : `${cols}`}
              </span>
            </div>
          ))}
        </div>
        <div className="text-xs font-math text-cyber-muted">
          {rows} ROWS × {cols} COLUMNS (TAP ANY ROW)
        </div>
      </div>
    );
  }

  if (model === 'fraction-bar') {
    const denom = data.denominator ?? 4;
    const num = data.numerator ?? 1;
    const shape = data.shape ?? 'rectangle';

    if (shape === 'circle') {
      const cx = 65;
      const cy = 65;
      const r = 52;
      return (
        <div className="flex flex-col items-center gap-2">
          <svg viewBox="0 0 130 130" className="w-32 h-32">
            {Array.from({ length: denom }).map((_, i) => {
              const startAngle = (i * 2 * Math.PI) / denom - Math.PI / 2;
              const endAngle = ((i + 1) * 2 * Math.PI) / denom - Math.PI / 2;
              const x1 = cx + r * Math.cos(startAngle);
              const y1 = cy + r * Math.sin(startAngle);
              const x2 = cx + r * Math.cos(endAngle);
              const y2 = cy + r * Math.sin(endAngle);
              const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
              const d = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
              return (
                <path
                  key={i}
                  d={d}
                  fill={i < num ? 'rgba(0, 245, 212, 0.35)' : '#0f1624'}
                  stroke="#00f5d4"
                  strokeWidth="2"
                />
              );
            })}
          </svg>
          <span className="text-xs font-math text-cyber-cyan">
            {num} OF {denom} EQUAL SHARES
          </span>
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center gap-2 w-full max-w-xs">
        <div className="w-full h-14 rounded-lg border-2 border-cyber-cyan flex overflow-hidden bg-[#090d16]">
          {Array.from({ length: denom }).map((_, i) => (
            <div
              key={i}
              className={`flex-1 border-r last:border-r-0 border-cyber-cyan/60 flex items-center justify-center font-math text-xs ${
                i < num ? 'bg-cyber-cyan/30 text-cyber-cyan font-bold' : 'text-cyber-muted'
              }`}
            >
              1/{denom}
            </div>
          ))}
        </div>
        <span className="text-xs font-math text-cyber-muted">
          FRACTION BAR // {num}/{denom} LIT
        </span>
      </div>
    );
  }

  if (model === 'balance-scale') {
    const leftVal = data.comparisonItems?.leftVal ?? 5;
    const rightVal = data.comparisonItems?.rightVal ?? 5;
    const leftLabel = data.comparisonItems?.leftLabel ?? String(leftVal);
    const rightLabel = data.comparisonItems?.rightLabel ?? String(rightVal);
    const tilt = leftVal > rightVal ? -7 : leftVal < rightVal ? 7 : 0;

    return (
      <div className="flex flex-col items-center py-2">
        <svg viewBox="0 0 280 120" className="w-full max-w-[300px] h-auto">
          <polygon points="140,95 122,115 158,115" fill="#1e2c45" stroke="#00f5d4" strokeWidth="1.5" />
          <g transform={`rotate(${tilt} 140 85)`}>
            <line x1="45" y1="85" x2="235" y2="85" stroke="#00f5d4" strokeWidth="4" strokeLinecap="round" />
            <rect x="28" y="42" width="70" height="36" rx="6" fill="#0f1624" stroke="#00f5d4" strokeWidth="2" />
            <text x="63" y="65" textAnchor="middle" fill="#00f5d4" className="font-math font-bold text-sm">
              {leftLabel}
            </text>
            <rect x="182" y="42" width="70" height="36" rx="6" fill="#0f1624" stroke="#ffb703" strokeWidth="2" />
            <text x="217" y="65" textAnchor="middle" fill="#ffb703" className="font-math font-bold text-sm">
              {rightLabel}
            </text>
          </g>
        </svg>
        <div className="text-[11px] font-math text-cyber-muted">
          {tilt === 0 ? 'SCALE BALANCED (=)' : 'HEAVIER SIDE TIPS DOWN'}
        </div>
      </div>
    );
  }

  if (model === 'measurement-ruler') {
    if (data.subtype === 'clock') {
      const hour = data.hour ?? 3;
      const minute = data.minute ?? 0;
      const minAngle = minute * 6 - 90;
      const hrAngle = ((hour % 12) + minute / 60) * 30 - 90;
      return (
        <div className="flex flex-col items-center gap-1">
          <svg viewBox="0 0 140 140" className="w-36 h-36">
            <circle cx="70" cy="70" r="60" fill="#090d16" stroke="#00f5d4" strokeWidth="3" />
            {Array.from({ length: 12 }).map((_, i) => {
              const ang = ((i + 1) * 30 - 90) * (Math.PI / 180);
              const tx = 70 + 47 * Math.cos(ang);
              const ty = 70 + 47 * Math.sin(ang) + 4;
              return (
                <text key={i} x={tx} y={ty} textAnchor="middle" fill="#7f93b0" className="font-math text-[10px]">
                  {i + 1}
                </text>
              );
            })}
            <line
              x1="70"
              y1="70"
              x2={70 + 28 * Math.cos((hrAngle * Math.PI) / 180)}
              y2={70 + 28 * Math.sin((hrAngle * Math.PI) / 180)}
              stroke="#ffb703"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <line
              x1="70"
              y1="70"
              x2={70 + 42 * Math.cos((minAngle * Math.PI) / 180)}
              y2={70 + 42 * Math.sin((minAngle * Math.PI) / 180)}
              stroke="#00f5d4"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="70" cy="70" r="4" fill="#e6f1ff" />
          </svg>
          <span className="text-[11px] font-math text-cyber-muted">ANALOG CLOCK // AMBER = HOUR, CYAN = MIN</span>
        </div>
      );
    }

    if (data.subtype === 'money') {
      const coins = data.coins ?? ['quarter', 'dime', 'penny'];
      const coinMap = {
        dollar: { label: '$1', cls: 'bg-emerald-500/20 border-emerald-400 text-emerald-300 w-12 h-8 rounded' },
        quarter: { label: '25¢', cls: 'bg-cyber-cyan/20 border-cyber-cyan text-cyber-cyan w-11 h-11 rounded-full' },
        dime: { label: '10¢', cls: 'bg-cyber-amber/20 border-cyber-amber text-cyber-amber w-9 h-9 rounded-full' },
        nickel: { label: '5¢', cls: 'bg-slate-400/20 border-slate-300 text-slate-200 w-10 h-10 rounded-full' },
        penny: { label: '1¢', cls: 'bg-orange-500/20 border-orange-400 text-orange-300 w-8 h-8 rounded-full' },
      };
      return (
        <div className="flex flex-wrap items-center justify-center gap-2.5 p-3 rounded-lg border border-cyber-border bg-[#090d16]/80">
          {coins.map((c, idx) => (
            <div
              key={idx}
              className={`border-2 flex items-center justify-center font-math font-bold text-xs ${coinMap[c].cls}`}
            >
              {coinMap[c].label}
            </div>
          ))}
        </div>
      );
    }

    if (data.subtype === 'line-plot') {
      const pts = data.linePlotData ?? [3, 4, 4, 5, 5, 5, 7];
      const counts: Record<number, number> = {};
      pts.forEach((p) => {
        counts[p] = (counts[p] || 0) + 1;
      });
      return (
        <div className="w-full max-w-xs flex flex-col items-center gap-1 p-2">
          <div className="flex items-end justify-between w-full px-3 h-20 border-b-2 border-cyber-cyan">
            {[2, 3, 4, 5, 6, 7, 8].map((tick) => (
              <div key={tick} className="flex flex-col items-center justify-end gap-0.5">
                {Array.from({ length: counts[tick] || 0 }).map((_, idx) => (
                  <span key={idx} className="font-math text-cyber-amber font-bold text-xs leading-none">
                    X
                  </span>
                ))}
              </div>
            ))}
          </div>
          <div className="flex justify-between w-full px-3 text-xs font-math text-cyber-muted">
            {[2, 3, 4, 5, 6, 7, 8].map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
        </div>
      );
    }

    // Default unit ruler
    const len1 = data.lengthValue ?? 6;
    const len2 = data.secondLengthValue;
    return (
      <div className="flex flex-col gap-2 w-full max-w-sm p-3 rounded-lg border border-cyber-border bg-[#090d16]/90">
        <div className="flex items-center gap-1">
          <span className="text-[11px] font-math text-cyber-cyan w-10">A:</span>
          <div className="flex gap-0.5">
            {Array.from({ length: Math.min(len1, 12) }).map((_, i) => (
              <div key={i} className="w-5 h-5 bg-cyber-cyan/30 border border-cyber-cyan rounded-[2px]" />
            ))}
          </div>
        </div>
        {len2 !== undefined && (
          <div className="flex items-center gap-1">
            <span className="text-[11px] font-math text-cyber-amber w-10">B:</span>
            <div className="flex gap-0.5">
              {Array.from({ length: Math.min(len2, 12) }).map((_, i) => (
                <div key={i} className="w-5 h-5 bg-cyber-amber/30 border border-cyber-amber rounded-[2px]" />
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // shape-composer
  const names = data.shapeNames ?? ['Triangle'];
  return (
    <div className="flex items-center justify-center gap-6 py-2">
      {names.map((name, i) => (
        <div key={i} className="flex flex-col items-center gap-1">
          <svg viewBox="0 0 80 80" className="w-20 h-20">
            {name === 'Triangle' && (
              <polygon points="40,10 10,68 70,68" fill="rgba(0,245,212,0.18)" stroke="#00f5d4" strokeWidth="2.5" />
            )}
            {name === 'Square' && (
              <rect x="14" y="14" width="52" height="52" fill="rgba(0,245,212,0.18)" stroke="#00f5d4" strokeWidth="2.5" />
            )}
            {name === 'Rectangle' && (
              <rect x="8" y="20" width="64" height="40" fill="rgba(0,245,212,0.18)" stroke="#00f5d4" strokeWidth="2.5" />
            )}
            {name === 'Hexagon' && (
              <polygon
                points="40,8 68,24 68,56 40,72 12,56 12,24"
                fill="rgba(255,183,3,0.18)"
                stroke="#ffb703"
                strokeWidth="2.5"
              />
            )}
            {name === 'Circle' && (
              <circle cx="40" cy="40" r="28" fill="rgba(0,245,212,0.18)" stroke="#00f5d4" strokeWidth="2.5" />
            )}
            {(name === 'Cube' || name === 'Sphere' || name === 'Cylinder' || name === 'Cone') && (
              <>
                <rect x="16" y="22" width="38" height="38" fill="rgba(0,245,212,0.15)" stroke="#00f5d4" strokeWidth="2" />
                <polygon points="16,22 28,12 66,12 54,22" fill="rgba(255,183,3,0.2)" stroke="#ffb703" strokeWidth="2" />
                <polygon points="54,22 66,12 66,50 54,60" fill="rgba(0,245,212,0.25)" stroke="#00f5d4" strokeWidth="2" />
              </>
            )}
          </svg>
        </div>
      ))}
    </div>
  );
};
