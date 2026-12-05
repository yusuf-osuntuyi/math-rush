import React, { useState, useEffect } from 'react';
import { VisualModelType, VisualPayload, StrategyActionId } from '../data/curriculum/types';
import { Play, RotateCcw } from 'lucide-react';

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
  const [demoStep, setDemoStep] = useState<number>(0);
  const [isDemoPlaying, setIsDemoPlaying] = useState<boolean>(true);
  const [groupedPlaceValue, setGroupedPlaceValue] = useState<boolean>(false);

  useEffect(() => {
    setTappedIndex(null);
    setShiftedToTen(false);
    setGroupedPlaceValue(false);
    setDemoStep(0);
    setIsDemoPlaying(true);
  }, [model, data]);

  useEffect(() => {
    if (!isDemoPlaying) return;
    const maxSteps =
      model === 'number-line'
        ? (data.jumps?.length ?? 1) + 1
        : model === 'array-grid'
        ? (data.rows ?? 3) + 1
        : model === 'ten-frame'
        ? 3
        : 2;

    if (demoStep >= maxSteps) {
      setIsDemoPlaying(false);
      return;
    }

    const timer = window.setTimeout(() => {
      setDemoStep((s) => s + 1);
    }, 520);
    return () => window.clearTimeout(timer);
  }, [isDemoPlaying, demoStep, model, data]);

  const replayDemo = () => {
    setDemoStep(0);
    setIsDemoPlaying(true);
    onLogInteraction?.(`Replayed ${model} visual demonstration`);
  };

  if (model === 'ten-frame') {
    const a = data.a ?? data.partA ?? 5;
    const b = data.b ?? data.partB ?? 0;
    const totalTarget = data.target ?? (a + b > 10 ? 20 : 10);
    const frameCount = totalTarget > 10 ? 2 : 1;

    const isMakeTenActive = activeStrategy === 'MAKE_10' || shiftedToTen;
    const needToTen = Math.max(0, 10 - a);
    const moved = isMakeTenActive && frameCount === 2 ? Math.min(b, needToTen) : 0;
    const frame1Cyan = Math.min(10, a);
    const frame1Amber = moved;
    const frame2Amber = Math.max(0, b - moved);
    const emptyInFrame1 = Math.max(0, 10 - frame1Cyan - frame1Amber);

    return (
      <div className="flex flex-col items-center gap-2.5 w-full max-w-full">
        <div className="flex flex-wrap items-start justify-center gap-3 sm:gap-4 w-full">
          {/* Frame 1 */}
          <div className="flex flex-col items-center gap-1">
            <span className="text-[10px] font-math font-bold text-cyber-cyan">
              FRAME 1 (10-FRAME)
            </span>
            <div className="grid grid-cols-5 gap-1 sm:gap-1.5 p-2 rounded-lg border border-cyber-cyan/50 bg-[#090d16]/90 shadow-cyanGlow">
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
                    className={`w-7 h-7 sm:w-9 sm:h-9 rounded-md border flex items-center justify-center transition-all duration-300 ${
                      isCyan
                        ? 'bg-cyber-cyan/25 border-cyber-cyan shadow-[0_0_8px_rgba(0,245,212,0.45)]'
                        : isAmber
                        ? 'bg-cyber-amber/30 border-cyber-amber shadow-[0_0_12px_rgba(255,183,3,0.65)] scale-105'
                        : 'bg-cyber-panelAlt/60 border-cyber-border/70 hover:border-cyber-cyan/40'
                    } ${tappedIndex === idx ? 'scale-95 ring-2 ring-white/60' : ''}`}
                  >
                    {(isCyan || isAmber) && (
                      <span
                        style={{ animationDelay: `${idx * 35}ms` }}
                        className={`w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full animate-pop-in ${
                          isCyan ? 'bg-cyber-cyan' : 'bg-cyber-amber'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
            <span className="text-[10px] font-math text-cyber-muted">
              TOP = 5 • BOTTOM = 5
            </span>
          </div>

          {/* Frame 2 if > 10 */}
          {frameCount === 2 && (
            <div className="flex flex-col items-center gap-1">
              <span className="text-[10px] font-math font-bold text-cyber-amber">
                FRAME 2 (EXTRA ONES)
              </span>
              <div className="grid grid-cols-5 gap-1 sm:gap-1.5 p-2 rounded-lg border border-cyber-amber/40 bg-[#090d16]/90">
                {Array.from({ length: 10 }).map((_, idx) => {
                  const isAmber = idx < frame2Amber;
                  const wasMoved = !isAmber && idx < b && isMakeTenActive;
                  return (
                    <div
                      key={idx}
                      className={`w-7 h-7 sm:w-9 sm:h-9 rounded-md border flex items-center justify-center transition-all duration-300 ${
                        isAmber
                          ? 'bg-cyber-amber/25 border-cyber-amber shadow-[0_0_8px_rgba(255,183,3,0.45)]'
                          : wasMoved
                          ? 'bg-cyber-amber/5 border-cyber-amber/30 border-dashed'
                          : 'bg-cyber-panelAlt/60 border-cyber-border/70'
                      }`}
                    >
                      {isAmber && (
                        <span
                          style={{ animationDelay: `${idx * 40}ms` }}
                          className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-cyber-amber animate-pop-in"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
              <span className="text-[10px] font-math text-cyber-muted">
                LEFTOVER: {frame2Amber}
              </span>
            </div>
          )}
        </div>

        {/* Labeled Legend + Demo Button */}
        <div className="text-[11px] font-math text-cyber-muted flex flex-wrap items-center justify-center gap-2.5 text-center">
          <span className="text-cyber-cyan">● CYAN: {frame1Cyan}</span>
          {(b > 0 || frame1Amber > 0) && (
            <span className="text-cyber-amber">● AMBER: {frame1Amber + frame2Amber}</span>
          )}
          {frameCount === 1 && <span>□ EMPTY: {emptyInFrame1}</span>}
          {frameCount === 2 && b > 0 && a < 10 && (
            <button
              type="button"
              onClick={() => {
                setShiftedToTen((v) => !v);
                onLogInteraction?.(
                  !shiftedToTen
                    ? `Moved ${Math.min(b, needToTen)} amber dots into Frame 1 to make 10`
                    : 'Reset ten-frame split'
                );
              }}
              className="flex items-center gap-1 px-2.5 py-1 rounded border border-cyber-amber/70 text-cyber-amber hover:bg-cyber-amber/15 transition font-bold"
            >
              {isMakeTenActive ? (
                <>
                  <RotateCcw className="w-3 h-3" /> RESET ({a} + {b})
                </>
              ) : (
                <>
                  <Play className="w-3 h-3" /> DEMO MAKE 10 (MOVE {Math.min(b, needToTen)})
                </>
              )}
            </button>
          )}
        </div>
      </div>
    );
  }

  if (model === 'number-bond') {
    const whole = data.whole ?? (data.a ?? 8) + (data.b ?? 5);
    const partA = data.partA ?? data.a ?? Math.floor(whole / 2);
    const partB = data.partB ?? data.b ?? whole - partA;
    const revealB = activeStrategy === 'SPLIT' || activeStrategy === 'MAKE_10';

    return (
      <div className="flex flex-col items-center justify-center w-full">
        <svg viewBox="0 0 280 175" className="w-full max-w-[280px] aspect-[280/175] h-auto">
          <text x="140" y="13" textAnchor="middle" fill="#00f5d4" className="font-math text-[10px] font-bold">
            WHOLE (TOTAL)
          </text>
          <line
            x1="140"
            y1="52"
            x2="75"
            y2="115"
            stroke="#00f5d4"
            strokeWidth="2.5"
            strokeDasharray="6 4"
            className="animate-dash-flow"
          />
          <line
            x1="140"
            y1="52"
            x2="205"
            y2="115"
            stroke="#ffb703"
            strokeWidth="2.5"
            strokeDasharray="6 4"
            className="animate-dash-flow"
          />
          {/* Whole */}
          <g className="animate-pop-in">
            <circle cx="140" cy="46" r="26" fill="#0f1624" stroke="#00f5d4" strokeWidth="3" />
            <text x="140" y="52" textAnchor="middle" fill="#00f5d4" className="font-math font-bold text-xl">
              {whole}
            </text>
          </g>
          {/* Part A */}
          <g className="animate-pop-in" style={{ animationDelay: '120ms' }}>
            <circle cx="70" cy="122" r="24" fill="#0f1624" stroke="#00f5d4" strokeWidth="2.5" />
            <text x="70" y="128" textAnchor="middle" fill="#e6f1ff" className="font-math font-bold text-lg">
              {partA}
            </text>
            <text x="70" y="162" textAnchor="middle" fill="#7f93b0" className="font-math text-[10px] font-bold">
              PART A
            </text>
          </g>
          {/* Part B */}
          <g className="animate-pop-in" style={{ animationDelay: '220ms' }}>
            <circle cx="210" cy="122" r="24" fill="#0f1624" stroke="#ffb703" strokeWidth="2.5" />
            <text x="210" y="128" textAnchor="middle" fill="#ffb703" className="font-math font-bold text-lg">
              {revealB ? partB : '?'}
            </text>
            <text x="210" y="162" textAnchor="middle" fill="#ffb703" className="font-math text-[10px] font-bold">
              PART B
            </text>
          </g>
        </svg>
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
    const hasSecond = h2 > 0 || t2 > 0 || o2 > 0;
    const showGrouped = groupedPlaceValue || activeStrategy === 'SPLIT';

    const renderBlockGroup = (
      hc: number,
      tc: number,
      oc: number,
      tone: 'cyan' | 'amber',
      label: string
    ) => {
      const borderCls = tone === 'cyan' ? 'border-cyber-cyan' : 'border-cyber-amber';
      const bgCls = tone === 'cyan' ? 'bg-cyber-cyan/20' : 'bg-cyber-amber/20';
      const rodBg = tone === 'cyan' ? 'bg-cyber-cyan/35' : 'bg-cyber-amber/35';
      const cubeBg = tone === 'cyan' ? 'bg-cyber-cyan' : 'bg-cyber-amber';
      const textCls = tone === 'cyan' ? 'text-cyber-cyan' : 'text-cyber-amber';

      return (
        <div className="flex flex-col items-center gap-1.5">
          <span className={`text-[10px] font-math font-bold ${textCls}`}>{label}</span>
          <div className="flex items-end gap-2.5">
            {hc > 0 && (
              <div className="flex flex-col items-center gap-1">
                <div className="flex gap-1">
                  {Array.from({ length: Math.min(hc, 6) }).map((_, i) => (
                    <div
                      key={i}
                      className={`w-8 h-8 sm:w-10 sm:h-10 rounded border-2 ${borderCls} ${bgCls} grid grid-cols-5 gap-px p-0.5 animate-pop-in`}
                    >
                      {Array.from({ length: 10 }).map((__, j) => (
                        <div key={j} className="bg-white/20 rounded-[1px]" />
                      ))}
                    </div>
                  ))}
                </div>
                <span className="text-[9px] font-math text-cyber-muted">{hc}×100</span>
              </div>
            )}
            {tc > 0 && (
              <div className="flex flex-col items-center gap-1">
                <div className="flex gap-1">
                  {Array.from({ length: Math.min(tc, 9) }).map((_, i) => (
                    <div
                      key={i}
                      className={`w-2.5 h-10 sm:w-3 sm:h-12 rounded-sm border ${borderCls} ${rodBg} animate-pop-in`}
                    />
                  ))}
                </div>
                <span className="text-[9px] font-math text-cyber-muted">{tc}×10</span>
              </div>
            )}
            {oc > 0 && (
              <div className="flex flex-col items-center gap-1">
                <div className="grid grid-cols-3 gap-1">
                  {Array.from({ length: Math.min(oc, 9) }).map((_, i) => (
                    <div
                      key={i}
                      className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-sm ${cubeBg} border border-white/30 animate-pop-in`}
                    />
                  ))}
                </div>
                <span className="text-[9px] font-math text-cyber-muted">{oc}×1</span>
              </div>
            )}
          </div>
        </div>
      );
    };

    return (
      <div className="flex flex-col items-center gap-2.5 w-full max-w-full">
        <div className="flex flex-wrap items-end justify-center gap-4 p-3 rounded-lg border border-cyber-border bg-[#090d16]/80 w-full">
          {showGrouped && hasSecond ? (
            <div className="flex flex-wrap items-end justify-center gap-5 animate-slide-glow">
              {h + h2 > 0 && (
                <div className="flex flex-col items-center gap-1">
                  <span className="text-[10px] font-math font-bold text-cyber-cyan">HUNDREDS (100-FLATS)</span>
                  <div className="flex gap-1">
                    {Array.from({ length: Math.min(h, 6) }).map((_, i) => (
                      <div key={`gh1-${i}`} className="w-8 h-8 rounded border-2 border-cyber-cyan bg-cyber-cyan/20" />
                    ))}
                    {Array.from({ length: Math.min(h2, 6) }).map((_, i) => (
                      <div key={`gh2-${i}`} className="w-8 h-8 rounded border-2 border-cyber-amber bg-cyber-amber/20" />
                    ))}
                  </div>
                  <span className="text-[10px] font-math text-cyber-cyan font-bold">Total: {(h + h2) * 100}</span>
                </div>
              )}
              {t + t2 > 0 && (
                <div className="flex flex-col items-center gap-1">
                  <span className="text-[10px] font-math font-bold text-cyber-cyan">TENS (10-RODS)</span>
                  <div className="flex gap-1">
                    {Array.from({ length: Math.min(t, 9) }).map((_, i) => (
                      <div key={`gt1-${i}`} className="w-2.5 h-10 rounded-sm border border-cyber-cyan bg-cyber-cyan/35" />
                    ))}
                    {Array.from({ length: Math.min(t2, 9) }).map((_, i) => (
                      <div key={`gt2-${i}`} className="w-2.5 h-10 rounded-sm border border-cyber-amber bg-cyber-amber/35" />
                    ))}
                  </div>
                  <span className="text-[10px] font-math text-cyber-cyan font-bold">Total: {(t + t2) * 10}</span>
                </div>
              )}
              <div className="flex flex-col items-center gap-1">
                <span className="text-[10px] font-math font-bold text-cyber-amber">ONES (1-CUBES)</span>
                <div className="grid grid-cols-5 gap-1">
                  {Array.from({ length: Math.min(o, 9) }).map((_, i) => (
                    <div key={`go1-${i}`} className="w-2.5 h-2.5 rounded-sm bg-cyber-cyan border border-white/30" />
                  ))}
                  {Array.from({ length: Math.min(o2, 9) }).map((_, i) => (
                    <div key={`go2-${i}`} className="w-2.5 h-2.5 rounded-sm bg-cyber-amber border border-white/30" />
                  ))}
                </div>
                <span className="text-[10px] font-math text-cyber-amber font-bold">Total: {o + o2}</span>
              </div>
            </div>
          ) : (
            <>
              {renderBlockGroup(h, t, o, 'cyan', `NUMBER 1 (${h * 100 + t * 10 + o})`)}
              {hasSecond && (
                <>
                  <span className="font-math text-lg text-cyber-amber font-bold self-center">+</span>
                  {renderBlockGroup(h2, t2, o2, 'amber', `NUMBER 2 (${h2 * 100 + t2 * 10 + o2})`)}
                </>
              )}
            </>
          )}
        </div>

        {hasSecond && (
          <button
            type="button"
            onClick={() => {
              setGroupedPlaceValue((g) => !g);
              onLogInteraction?.(
                !groupedPlaceValue
                  ? 'Grouped matching place-value blocks together'
                  : 'Separated addend blocks'
              );
            }}
            className="flex items-center gap-1 px-2.5 py-1 rounded border border-cyber-cyan/60 text-cyber-cyan hover:bg-cyber-cyan/15 font-math text-xs font-bold"
          >
            <Play className="w-3 h-3" />
            {showGrouped ? 'UNGROUP BLOCKS' : 'GROUP BY PLACE VALUE'}
          </button>
        )}
      </div>
    );
  }

  if (model === 'number-line') {
    const start = data.start ?? 0;
    const jumps = data.jumps ?? [1];
    const min = data.min ?? Math.min(start, start + jumps.reduce((acc, j) => acc + j, 0)) - 2;
    const max = data.max ?? Math.max(start, start + jumps.reduce((acc, j) => acc + j, 0)) + 2;
    const span = Math.max(1, max - min);
    const toX = (val: number) => 28 + ((val - min) / span) * 344;

    let cursor = start;
    const arcs = jumps.map((j, idx) => {
      const x1 = toX(cursor);
      const next = cursor + j;
      const x2 = toX(next);
      cursor = next;
      const mid = (x1 + x2) / 2;
      return { x1, x2, mid, jump: j, idx, landingVal: next };
    });

    const visibleCount = Math.min(arcs.length, demoStep);
    const activeX = visibleCount === 0 ? toX(start) : arcs[visibleCount - 1].x2;

    return (
      <div className="w-full flex flex-col items-center gap-1.5">
        <svg viewBox="0 0 400 122" className="w-full max-w-[440px] aspect-[400/122] h-auto">
          <line x1="20" y1="80" x2="380" y2="80" stroke="#3b5175" strokeWidth="2.5" />
          {/* Start marker */}
          <text x={toX(start)} y="18" textAnchor="middle" fill="#00f5d4" className="font-math text-[9px] font-bold">
            START
          </text>
          <circle cx={toX(start)} cy="80" r="5" fill="#00f5d4" />
          <text x={toX(start)} y="100" textAnchor="middle" fill="#00f5d4" className="font-math text-xs font-bold">
            {start}
          </text>

          {/* Animated Jump Arcs */}
          {arcs.slice(0, visibleCount).map((a) => (
            <g key={a.idx} className="animate-slide-glow">
              <path
                d={`M ${a.x1} 77 Q ${a.mid} 22 ${a.x2} 77`}
                fill="none"
                stroke={a.jump > 0 ? '#00f5d4' : '#ffb703'}
                strokeWidth="2.8"
                strokeDasharray="5 3"
              />
              <text
                x={a.mid}
                y="36"
                textAnchor="middle"
                fill={a.jump > 0 ? '#00f5d4' : '#ffb703'}
                className="font-math text-[10px] font-bold"
              >
                JUMP {a.jump > 0 ? `+${a.jump}` : a.jump}
              </text>
              <circle cx={a.x2} cy="80" r="4.5" fill="#ffb703" />
            </g>
          ))}

          {/* Moving Glowing Hopper Beacon */}
          <circle
            cx={activeX}
            cy="80"
            r="8"
            fill="rgba(0, 245, 212, 0.25)"
            stroke="#00f5d4"
            strokeWidth="2"
            className="transition-all duration-500"
          />

          <text x={toX(cursor)} y="100" textAnchor="middle" fill="#ffb703" className="font-math text-xs font-bold">
            ?
          </text>
          <text x={toX(cursor)} y="114" textAnchor="middle" fill="#ffb703" className="font-math text-[9px] font-bold">
            TARGET
          </text>
        </svg>
        <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] font-math text-cyber-muted">
          <span>OPEN NUMBER LINE // START: {start}</span>
          <button
            type="button"
            onClick={replayDemo}
            className="flex items-center gap-1 px-2 py-0.5 rounded border border-cyber-cyan/50 text-cyber-cyan hover:bg-cyber-cyan/15 font-bold"
          >
            <RotateCcw className="w-3 h-3" /> REPLAY JUMPS
          </button>
        </div>
      </div>
    );
  }

  if (model === 'array-grid') {
    const rows = data.rows ?? 3;
    const cols = data.cols ?? 4;
    const litRows = Math.min(rows, Math.max(1, demoStep));
    const tileSize =
      cols > 12
        ? 'w-3.5 h-3.5 sm:w-4 sm:h-4'
        : cols > 8
        ? 'w-5 h-5 sm:w-6 sm:h-6'
        : 'w-6 h-6 sm:w-8 sm:h-8';

    return (
      <div className="flex flex-col items-center gap-2 max-w-full overflow-x-auto">
        <div className="text-[10px] font-math font-bold text-cyber-cyan">
          COLUMNS (IN EACH ROW): {cols}
        </div>
        <div className="flex flex-col gap-1.5 p-2.5 sm:p-3 rounded-lg border border-cyber-cyan/40 bg-[#090d16]/90">
          {Array.from({ length: rows }).map((_, r) => {
            const isRowLit = r < litRows;
            const isSelected = tappedIndex === r;
            return (
              <div key={r} className="flex items-center gap-1.5">
                <span className="text-[9px] font-math text-cyber-muted w-7 shrink-0">R{r + 1}:</span>
                {Array.from({ length: cols }).map((__, c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      setTappedIndex(r);
                      onLogInteraction?.(`Highlighted Row ${r + 1} (${cols} tiles)`);
                    }}
                    className={`${tileSize} rounded border transition-all duration-300 shrink-0 ${
                      isSelected
                        ? 'bg-cyber-amber/40 border-cyber-amber scale-105'
                        : isRowLit
                        ? 'bg-cyber-cyan/25 border-cyber-cyan shadow-[0_0_8px_rgba(0,245,212,0.3)]'
                        : 'bg-cyber-panelAlt/40 border-cyber-border/50 opacity-40'
                    }`}
                  />
                ))}
                <span
                  className={`ml-1.5 text-[11px] font-math font-bold transition-opacity duration-300 shrink-0 ${
                    isRowLit ? 'text-cyber-amber opacity-100' : 'opacity-20 text-cyber-muted'
                  }`}
                >
                  ={((r + 1) * cols)}
                </span>
              </div>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] font-math text-cyber-muted">
          <span>
            ROWS: {rows} • COLS: {cols} • RIGHT = RUNNING TOTAL
          </span>
          <button
            type="button"
            onClick={replayDemo}
            className="flex items-center gap-1 px-2 py-0.5 rounded border border-cyber-amber/50 text-cyber-amber hover:bg-cyber-amber/15 font-bold"
          >
            <Play className="w-3 h-3" /> DEMO ROWS
          </button>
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
      const r = 50;
      return (
        <div className="flex flex-col items-center gap-2">
          <span className="text-[10px] font-math font-bold text-cyber-amber">
            1 WHOLE CIRCLE = {denom}/{denom} EQUAL SHARES
          </span>
          <svg viewBox="0 0 130 130" className="w-28 h-28 sm:w-32 sm:h-32 aspect-square">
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
                  className="transition-all duration-300 animate-pop-in"
                />
              );
            })}
          </svg>
          <span className="text-[11px] font-math text-cyber-cyan font-bold">
            LIT SHARES: {num}/{denom} • EACH SLICE: 1/{denom}
          </span>
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center gap-2 w-full max-w-sm">
        <span className="text-[10px] font-math font-bold text-cyber-amber">
          WHOLE BAR = {denom} EQUAL SHARES ({denom}/{denom})
        </span>
        <div className="w-full h-12 sm:h-14 rounded-lg border-2 border-cyber-cyan flex overflow-hidden bg-[#090d16]">
          {Array.from({ length: denom }).map((_, i) => (
            <div
              key={i}
              style={{ animationDelay: `${i * 80}ms` }}
              className={`flex-1 border-r last:border-r-0 border-cyber-cyan/60 flex items-center justify-center font-math text-xs transition-all duration-300 animate-pop-in ${
                i < num ? 'bg-cyber-cyan/30 text-cyber-cyan font-bold' : 'text-cyber-muted'
              }`}
            >
              1/{denom}
            </div>
          ))}
        </div>
        <span className="text-[11px] font-math text-cyber-muted">
          CYAN LIT: {num}/{denom} • UNLIT: {Math.max(0, denom - num)}/{denom}
        </span>
      </div>
    );
  }

  if (model === 'balance-scale') {
    const leftVal = data.comparisonItems?.leftVal ?? 5;
    const rightVal = data.comparisonItems?.rightVal ?? 5;
    const leftLabel = data.comparisonItems?.leftLabel ?? String(leftVal);
    const rightLabel = data.comparisonItems?.rightLabel ?? String(rightVal);
    // Negative rotation tips left pan DOWN (heavier); positive rotation tips right pan DOWN (heavier)
    const tilt = leftVal > rightVal ? -11 : leftVal < rightVal ? 11 : 0;
    const leftStatus = leftVal > rightVal ? '▼ HEAVIER' : leftVal < rightVal ? '▲ LIGHTER' : '= EQUAL';
    const rightStatus = rightVal > leftVal ? '▼ HEAVIER' : rightVal < leftVal ? '▲ LIGHTER' : '= EQUAL';

    return (
      <div className="flex flex-col items-center w-full">
        <svg viewBox="0 0 280 144" className="w-full max-w-[310px] aspect-[280/144] h-auto">
          <polygon points="140,108 122,128 158,128" fill="#1e2c45" stroke="#00f5d4" strokeWidth="1.5" />
          <text x="140" y="139" textAnchor="middle" fill="#7f93b0" className="font-math text-[8px] font-bold">
            FULCRUM
          </text>
          <g
            style={{
              transform: `rotate(${tilt}deg)`,
              transformOrigin: '140px 96px',
              transition: 'transform 650ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <line x1="42" y1="96" x2="238" y2="96" stroke="#00f5d4" strokeWidth="4" strokeLinecap="round" />
            <text x="63" y="30" textAnchor="middle" fill="#00f5d4" className="font-math text-[8px] font-bold">
              LEFT ({leftStatus})
            </text>
            <rect x="25" y="38" width="76" height="38" rx="6" fill="#0f1624" stroke="#00f5d4" strokeWidth="2" />
            <text x="63" y="62" textAnchor="middle" fill="#00f5d4" className="font-math font-bold text-sm">
              {leftLabel}
            </text>
            <text x="217" y="30" textAnchor="middle" fill="#ffb703" className="font-math text-[8px] font-bold">
              RIGHT ({rightStatus})
            </text>
            <rect x="179" y="38" width="76" height="38" rx="6" fill="#0f1624" stroke="#ffb703" strokeWidth="2" />
            <text x="217" y="62" textAnchor="middle" fill="#ffb703" className="font-math font-bold text-sm">
              {rightLabel}
            </text>
          </g>
        </svg>
        <div className="text-[11px] font-math text-cyber-muted">
          {tilt === 0
            ? 'SCALE BALANCED (=)'
            : leftVal > rightVal
            ? 'LEFT SIDE IS HEAVIER → TIPS DOWN'
            : 'RIGHT SIDE IS HEAVIER → TIPS DOWN'}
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
        <div className="flex flex-col items-center gap-1.5">
          <svg viewBox="0 0 140 140" className="w-32 h-32 sm:w-36 sm:h-36 aspect-square">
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
              className="transition-all duration-500"
            />
            <line
              x1="70"
              y1="70"
              x2={70 + 42 * Math.cos((minAngle * Math.PI) / 180)}
              y2={70 + 42 * Math.sin((minAngle * Math.PI) / 180)}
              stroke="#00f5d4"
              strokeWidth="2.5"
              strokeLinecap="round"
              className="transition-all duration-500"
            />
            <circle cx="70" cy="70" r="4" fill="#e6f1ff" />
          </svg>
          <span className="text-[11px] font-math text-cyber-muted text-center">
            <span className="text-cyber-amber">SHORT AMBER = HOUR</span> •{' '}
            <span className="text-cyber-cyan">LONG CYAN = MINUTES (×5)</span>
          </span>
        </div>
      );
    }

    if (data.subtype === 'money') {
      const coins = data.coins ?? ['quarter', 'dime', 'penny'];
      const coinMap = {
        dollar: { name: 'DOLLAR', label: '$1', cls: 'bg-emerald-500/20 border-emerald-400 text-emerald-300 w-12 h-8 rounded' },
        quarter: { name: 'QUARTER', label: '25¢', cls: 'bg-cyber-cyan/20 border-cyber-cyan text-cyber-cyan w-11 h-11 rounded-full' },
        dime: { name: 'DIME', label: '10¢', cls: 'bg-cyber-amber/20 border-cyber-amber text-cyber-amber w-9 h-9 rounded-full' },
        nickel: { name: 'NICKEL', label: '5¢', cls: 'bg-slate-400/20 border-slate-300 text-slate-200 w-10 h-10 rounded-full' },
        penny: { name: 'PENNY', label: '1¢', cls: 'bg-orange-500/20 border-orange-400 text-orange-300 w-8 h-8 rounded-full' },
      };
      return (
        <div className="flex flex-wrap items-center justify-center gap-3 p-3 rounded-lg border border-cyber-border bg-[#090d16]/80">
          {coins.map((c, idx) => (
            <div key={idx} className="flex flex-col items-center gap-1 animate-pop-in" style={{ animationDelay: `${idx * 65}ms` }}>
              <div className={`border-2 flex items-center justify-center font-math font-bold text-xs ${coinMap[c].cls}`}>
                {coinMap[c].label}
              </div>
              <span className="text-[9px] font-math text-cyber-muted">{coinMap[c].name}</span>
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
          <span className="text-[10px] font-math text-cyber-amber font-bold">EACH X = 1 MEASURED ITEM</span>
          <div className="flex items-end justify-between w-full px-3 h-20 border-b-2 border-cyber-cyan">
            {[2, 3, 4, 5, 6, 7, 8].map((tick) => (
              <div key={tick} className="flex flex-col items-center justify-end gap-0.5">
                {Array.from({ length: counts[tick] || 0 }).map((_, idx) => (
                  <span key={idx} className="font-math text-cyber-amber font-bold text-xs leading-none animate-pop-in">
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
          <span className="text-[10px] font-math text-cyber-muted">MEASUREMENT LENGTH (UNITS)</span>
        </div>
      );
    }

    const len1 = data.lengthValue ?? 6;
    const len2 = data.secondLengthValue;
    return (
      <div className="flex flex-col gap-2 w-full max-w-sm p-3 rounded-lg border border-cyber-border bg-[#090d16]/90">
        <span className="text-[10px] font-math text-cyber-muted">ALIGNED AT 0 • EACH BLOCK = 1 UNIT</span>
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-math text-cyber-cyan w-14 shrink-0">BAR A ({len1}):</span>
          <div className="flex gap-0.5 flex-wrap">
            {Array.from({ length: Math.min(len1, 12) }).map((_, i) => (
              <div
                key={i}
                style={{ animationDelay: `${i * 45}ms` }}
                className="w-4 h-4 sm:w-5 sm:h-5 bg-cyber-cyan/30 border border-cyber-cyan rounded-[2px] animate-pop-in"
              />
            ))}
          </div>
        </div>
        {len2 !== undefined && (
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-math text-cyber-amber w-14 shrink-0">BAR B ({len2}):</span>
            <div className="flex gap-0.5 flex-wrap">
              {Array.from({ length: Math.min(len2, 12) }).map((_, i) => (
                <div
                  key={i}
                  style={{ animationDelay: `${i * 45}ms` }}
                  className="w-4 h-4 sm:w-5 sm:h-5 bg-cyber-amber/30 border border-cyber-amber rounded-[2px] animate-pop-in"
                />
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (model === 'tape-diagram') {
    const tA = data.tapeA ?? { label: 'PART A', parts: 2, partValue: 'x' };
    const tB = data.tapeB ?? { label: 'PART B', parts: 3, partValue: 'x' };
    return (
      <div className="flex flex-col gap-3 w-full max-w-md p-3 rounded-lg border border-cyber-border bg-[#090d16]/85">
        <span className="text-[10px] font-math font-bold text-cyber-amber">
          TAPE DIAGRAM // EQUAL-SIZE PARTS
        </span>
        {[
          { t: tA, border: 'border-cyber-cyan', bg: 'bg-cyber-cyan/25', text: 'text-cyber-cyan' },
          { t: tB, border: 'border-cyber-amber', bg: 'bg-cyber-amber/25', text: 'text-cyber-amber' },
        ].map(({ t, border, bg, text }, rowIdx) => (
          <div key={rowIdx} className="space-y-1">
            <div className={`text-[10px] font-math font-bold ${text}`}>
              {t.label} ({t.parts} parts)
            </div>
            <div className="flex gap-1">
              {Array.from({ length: Math.min(t.parts, 8) }).map((_, i) => (
                <div
                  key={i}
                  style={{ animationDelay: `${i * 55}ms` }}
                  className={`flex-1 h-9 rounded border ${border} ${bg} flex items-center justify-center font-math text-xs font-bold ${text} animate-pop-in`}
                >
                  {t.partValue ?? '1'}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (model === 'coordinate-plane') {
    const pts = data.points ?? [{ x: 3, y: 4, label: 'P(3,4)' }];
    const size = 200;
    const center = size / 2;
    const step = 10; // -8 to +8
    const toSvgX = (x: number) => center + x * step;
    const toSvgY = (y: number) => center - y * step;

    return (
      <div className="flex flex-col items-center gap-1.5 w-full">
        <svg viewBox="0 0 200 200" className="w-44 h-44 sm:w-52 sm:h-52 aspect-square bg-[#090d16] rounded-lg border border-cyber-border">
          {/* Grid lines */}
          {Array.from({ length: 17 }).map((_, i) => {
            const v = (i - 8) * step + center;
            return (
              <g key={i}>
                <line x1={v} y1="10" x2={v} y2="190" stroke="#1e2c45" strokeWidth="0.6" />
                <line x1="10" y1={v} x2="190" y2={v} stroke="#1e2c45" strokeWidth="0.6" />
              </g>
            );
          })}
          {/* Axes */}
          <line x1="10" y1={center} x2="190" y2={center} stroke="#00f5d4" strokeWidth="1.5" />
          <line x1={center} y1="10" x2={center} y2="190" stroke="#00f5d4" strokeWidth="1.5" />
          <text x="184" y={center - 4} fill="#00f5d4" className="font-math text-[8px] font-bold">X</text>
          <text x={center + 4} y="18" fill="#00f5d4" className="font-math text-[8px] font-bold">Y</text>

          {/* Optional Right Triangle between first 2 points */}
          {data.showRightTriangle && pts.length >= 2 && (
            <g className="animate-slide-glow">
              <line
                x1={toSvgX(pts[0].x)}
                y1={toSvgY(pts[0].y)}
                x2={toSvgX(pts[1].x)}
                y2={toSvgY(pts[0].y)}
                stroke="#ffb703"
                strokeWidth="2"
                strokeDasharray="3 2"
              />
              <line
                x1={toSvgX(pts[1].x)}
                y1={toSvgY(pts[0].y)}
                x2={toSvgX(pts[1].x)}
                y2={toSvgY(pts[1].y)}
                stroke="#ffb703"
                strokeWidth="2"
                strokeDasharray="3 2"
              />
              <line
                x1={toSvgX(pts[0].x)}
                y1={toSvgY(pts[0].y)}
                x2={toSvgX(pts[1].x)}
                y2={toSvgY(pts[1].y)}
                stroke="#00f5d4"
                strokeWidth="2.2"
              />
            </g>
          )}

          {/* Plotted Points */}
          {pts.map((p, idx) => (
            <g key={idx} className="animate-pop-in">
              <circle cx={toSvgX(p.x)} cy={toSvgY(p.y)} r="4" fill="#ffb703" stroke="#090d16" strokeWidth="1" />
              {p.label && (
                <text
                  x={toSvgX(p.x) + 5}
                  y={toSvgY(p.y) - 5}
                  fill="#ffb703"
                  className="font-math text-[8px] font-bold"
                >
                  {p.label}
                </text>
              )}
            </g>
          ))}
        </svg>
        <span className="text-[10px] font-math text-cyber-muted">
          4-QUADRANT COORDINATE PLANE // ORIGIN (0, 0)
        </span>
      </div>
    );
  }

  if (model === 'algebra-tiles') {
    const terms = data.algebraTerms ?? [
      { coeff: 2, label: 'x' },
      { coeff: 3, label: '1' },
    ];
    return (
      <div className="flex flex-col items-center gap-2.5 w-full max-w-md p-3 rounded-lg border border-cyber-border bg-[#090d16]/85">
        <span className="text-[10px] font-math font-bold text-cyber-cyan">
          ALGEBRA TILES // CYAN = POSITIVE (+), CORAL = NEGATIVE (−)
        </span>
        <div className="flex flex-wrap items-center justify-center gap-3">
          {terms.map((term, idx) => {
            const isNeg = term.coeff < 0;
            const count = Math.min(Math.abs(term.coeff), 8);
            const isVar = term.label.toLowerCase().includes('x');
            return (
              <div key={idx} className="flex flex-col items-center gap-1">
                <div className="flex flex-wrap gap-1 justify-center">
                  {Array.from({ length: count }).map((_, j) => (
                    <div
                      key={j}
                      style={{ animationDelay: `${j * 45}ms` }}
                      className={`rounded border font-math text-[10px] font-bold flex items-center justify-center animate-pop-in ${
                        isVar ? 'w-11 h-5' : 'w-6 h-6'
                      } ${
                        isNeg
                          ? 'border-cyber-coral bg-cyber-coral/25 text-cyber-coral'
                          : 'border-cyber-cyan bg-cyber-cyan/25 text-cyber-cyan'
                      }`}
                    >
                      {isNeg ? `-${term.label}` : term.label}
                    </div>
                  ))}
                </div>
                <span className="text-[10px] font-math text-cyber-muted">
                  {term.coeff > 0 ? `+${term.coeff}` : term.coeff}
                  {isVar ? term.label : ' ones'}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // shape-composer
  const names = data.shapeNames ?? ['Triangle'];
  const shapeInfo: Record<string, string> = {
    Triangle: '3 Sides • 3 Corners',
    Square: '4 Equal Sides • 4 Right Angles',
    Rectangle: '4 Sides • 4 Right Angles',
    Hexagon: '6 Sides • 6 Corners',
    Circle: '0 Straight Sides • Curved',
    Cube: '3D Solid • 6 Square Faces',
    Sphere: '3D Solid • Curved',
    Cylinder: '3D Solid • 2 Circular Bases',
    Cone: '3D Solid • 1 Circular Base',
  };
  return (
    <div className="flex flex-wrap items-center justify-center gap-6 py-2">
      {names.map((name, i) => (
        <div key={i} className="flex flex-col items-center gap-1 animate-pop-in">
          <svg viewBox="0 0 80 80" className="w-16 h-16 sm:w-20 sm:h-20 aspect-square">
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
          <span className="text-[11px] font-math font-bold text-cyber-cyan">{name.toUpperCase()}</span>
          <span className="text-[10px] font-math text-cyber-muted">{shapeInfo[name] ?? 'Geometric Figure'}</span>
        </div>
      ))}
    </div>
  );
};
