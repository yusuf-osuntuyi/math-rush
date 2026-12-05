import React, { useState, useEffect, useCallback } from 'react';
import { CurriculumNode, GeneratedProblem, StrategyActionId } from '../data/curriculum/types';
import { ManipulativeCanvas } from './ManipulativeCanvas';
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  RefreshCw,
  Volume2,
  ArrowRight,
  Sparkles,
  BookOpen,
  AlertTriangle,
  Lightbulb,
  Layers,
} from 'lucide-react';

interface VisualLessonPanelProps {
  node: CurriculumNode;
  domainName: string;
  onStartPractice: () => void;
  onLogInteraction?: (msg: string) => void;
}

export const VisualLessonPanel: React.FC<VisualLessonPanelProps> = ({
  node,
  domainName,
  onStartPractice,
  onLogInteraction,
}) => {
  const [example, setExample] = useState<GeneratedProblem>(() => node.generateProblem());
  const [stepIndex, setStepIndex] = useState<number>(0); // 0: Big Idea & See It, 1: 3 Ways to Break It, 2: Common Trap, 3: Solved Summary
  const [selectedStrategy, setSelectedStrategy] = useState<'SPLIT' | 'MAKE_10' | 'FRIENDLY_CHUNKS'>('MAKE_10');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const loadNewExample = useCallback(() => {
    setExample(node.generateProblem());
    setStepIndex(0);
    setSelectedStrategy('MAKE_10');
    onLogInteraction?.(`Loaded fresh deep-dive lesson example for ${node.shortLabel}`);
  }, [node, onLogInteraction]);

  useEffect(() => {
    loadNewExample();
  }, [node.id]);

  // Optional auto-play ticker
  useEffect(() => {
    if (!isPlaying) return;
    if (stepIndex >= 3) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIndex((s) => Math.min(3, s + 1));
    }, 3600);
    return () => window.clearTimeout(timer);
  }, [isPlaying, stepIndex]);

  const activeStrategyForCanvas: StrategyActionId | null =
    stepIndex >= 1 ? selectedStrategy : null;

  const detour = node.detours[0];

  const speakLesson = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const strat = example.strategies[selectedStrategy];
    const text =
      stepIndex === 0
        ? `${node.title}. ${node.description}. Worked example: ${example.prompt}`
        : stepIndex === 1
        ? `Break it apart using ${strat.label}: ${strat.explanation}`
        : stepIndex === 2
        ? `Watch out for this common mistake: ${detour ? detour.misconceptionLabel : node.tutorTip}`
        : `Final answer is ${example.answer}. ${example.hint}`;
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.92;
    window.speechSynthesis.speak(utter);
  };

  return (
    <div className="flex flex-col justify-between gap-3.5 h-full">
      {/* Bold, Unmistakable Lesson Banner */}
      <div className="rounded-xl border-2 border-cyber-amber/70 bg-gradient-to-r from-cyber-amber/15 via-cyber-panelAlt to-cyber-cyan/10 p-3 flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-cyber-amber text-[#090d16] pixel-header text-[9px] flex items-center gap-1">
              <BookOpen className="w-3 h-3" />
              INTERACTIVE VISUAL LESSON
            </span>
            <span className="px-2 py-0.5 rounded bg-cyber-cyan/15 border border-cyber-cyan/40 text-cyber-cyan font-math text-xs font-bold">
              {node.standardCode}
            </span>
            <span className="text-xs font-math text-cyber-muted">{domainName}</span>
          </div>
          <h2 className="text-base sm:text-lg font-bold text-white">{node.title}</h2>
          <p className="text-xs text-cyber-text/85">{node.description}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={speakLesson}
            className="px-2.5 py-1.5 rounded-lg border border-cyber-cyan/50 bg-[#090d16] text-cyber-cyan hover:bg-cyber-cyan/15 text-xs font-math flex items-center gap-1"
          >
            <Volume2 className="w-3.5 h-3.5" />
            READ ALOUD
          </button>
          <button
            type="button"
            onClick={loadNewExample}
            className="px-2.5 py-1.5 rounded-lg border border-cyber-amber/50 bg-[#090d16] text-cyber-amber hover:bg-cyber-amber/15 text-xs font-math flex items-center gap-1"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            NEW NUMBERS
          </button>
        </div>
      </div>

      {/* 4-Phase Deep-Dive Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          { idx: 0, label: '1. SEE MODEL', sub: 'Visual Setup' },
          { idx: 1, label: '2. 3 STRATEGIES', sub: 'Break It Apart' },
          { idx: 2, label: '3. AVOID TRAP', sub: 'Common Mistake' },
          { idx: 3, label: '4. SOLVE & WHY', sub: `Answer: ${example.answer}` },
        ].map((tab) => (
          <button
            key={tab.idx}
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIndex(tab.idx);
            }}
            className={`px-2.5 py-2 rounded-lg border text-left transition ${
              stepIndex === tab.idx
                ? 'border-cyber-cyan bg-cyber-cyan/15 shadow-cyanGlow'
                : stepIndex > tab.idx
                ? 'border-cyber-cyan/40 bg-cyber-panelAlt/70 text-cyber-text'
                : 'border-cyber-border bg-[#090d16]/70 text-cyber-muted hover:border-cyber-amber/50'
            }`}
          >
            <div className="pixel-header text-[8px] text-cyber-amber truncate">{tab.label}</div>
            <div className="text-[11px] font-math truncate mt-0.5">{tab.sub}</div>
          </button>
        ))}
      </div>

      {/* Phase Content */}
      <div className="grid grid-cols-1 gap-3">
        {stepIndex === 0 && (
          <div className="rounded-xl border border-cyber-cyan/50 bg-cyber-cyan/5 p-3.5 text-center space-y-1.5 animate-slide-glow">
            <div className="pixel-header text-[9px] text-cyber-cyan">PHASE 1 // SEE THE NUMBERS VISUALLY</div>
            <p className="text-xs sm:text-sm text-cyber-text">{example.prompt}</p>
            <div className="math-display text-2xl sm:text-4xl font-extrabold text-cyber-cyan">
              {example.expression}
            </div>
            <div className="text-xs font-math text-cyber-amber flex items-center justify-center gap-1.5 pt-1">
              <Lightbulb className="w-3.5 h-3.5" />
              <span>MASTERY SECRET: {node.tutorTip}</span>
            </div>
          </div>
        )}

        {stepIndex === 1 && (
          <div className="rounded-xl border border-cyber-amber/50 bg-cyber-amber/5 p-3 space-y-2.5 animate-slide-glow">
            <div className="flex items-center justify-between">
              <span className="pixel-header text-[9px] text-cyber-amber flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                PHASE 2 // COMPARE ALL 3 DECOMPOSITION STRATEGIES (TAP ONE!)
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(['SPLIT', 'MAKE_10', 'FRIENDLY_CHUNKS'] as const).map((key) => {
                const s = example.strategies[key];
                const active = selectedStrategy === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setSelectedStrategy(key);
                      onLogInteraction?.(`Lesson strategy: ${s.label} → ${s.transformedExpression}`);
                    }}
                    className={`p-2.5 rounded-lg border text-left transition ${
                      active
                        ? 'border-cyber-amber bg-cyber-amber/20 shadow-amberGlow'
                        : 'border-cyber-border bg-[#090d16]/80 hover:border-cyber-cyan/60'
                    }`}
                  >
                    <div className="text-[10px] font-math font-bold text-cyber-amber uppercase">
                      {key === 'MAKE_10' ? 'MAKE 10 / BENCHMARK' : key.replace('_', ' ')}
                    </div>
                    <div className="text-xs font-bold text-white mt-0.5">{s.label}</div>
                    <div className="font-math text-sm font-bold text-cyber-cyan mt-1">
                      {s.transformedExpression}
                    </div>
                    <div className="text-[11px] text-cyber-muted mt-1 leading-snug">{s.explanation}</div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {stepIndex === 2 && (
          <div className="rounded-xl border-2 border-dashed border-cyber-coral/70 bg-cyber-coral/10 p-3.5 space-y-2 animate-slide-glow">
            <div className="pixel-header text-[9px] text-cyber-coral flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" />
              PHASE 3 // WATCH OUT FOR THIS COMMON TRAP!
            </div>
            {detour ? (
              <div className="space-y-1">
                <div className="text-sm font-bold text-white">{detour.title}</div>
                <p className="text-xs font-math text-cyber-coral">
                  Common Mistake: {detour.misconceptionLabel}
                </p>
                <p className="text-xs text-cyber-text/90">
                  How to beat it: {detour.description}
                </p>
              </div>
            ) : (
              <div className="space-y-1">
                <div className="text-sm font-bold text-white">Avoid Rote Guessing!</div>
                <p className="text-xs text-cyber-text/90">
                  Always check your answer against the visual model below. {node.tutorTip}
                </p>
              </div>
            )}
          </div>
        )}

        {stepIndex === 3 && (
          <div className="rounded-xl border border-emerald-400/60 bg-emerald-500/10 p-3.5 text-center space-y-1.5 animate-slide-glow">
            <div className="pixel-header text-[9px] text-emerald-300 flex items-center justify-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              PHASE 4 // PUTTING IT TOGETHER
            </div>
            <div className="math-display text-2xl sm:text-4xl font-extrabold text-emerald-300">
              {example.expression.includes('?')
                ? example.expression.replace('?', example.answer)
                : `${example.expression} → ${example.answer}`}
            </div>
            <p className="text-xs sm:text-sm font-math text-white">{example.hint}</p>
            <p className="text-[11px] text-cyber-muted">
              Ready? Click START PRACTICE PROBLEMS below to try fresh numbers yourself!
            </p>
          </div>
        )}
      </div>

      {/* Live Animated Manipulative Canvas */}
      <div className="rounded-xl border border-cyber-border/80 bg-[#090d16]/80 p-3 sm:p-4 flex flex-col items-center justify-center min-h-[160px]">
        <ManipulativeCanvas
          model={example.visualModel}
          data={example.visualData}
          activeStrategy={activeStrategyForCanvas}
          onLogInteraction={onLogInteraction}
        />
      </div>

      {/* Playback & Start Practice Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIndex((s) => Math.max(0, s - 1));
            }}
            disabled={stepIndex === 0}
            className="px-2.5 py-1.5 rounded-lg border border-cyber-border bg-[#090d16] text-cyber-text disabled:opacity-40 text-xs font-math flex items-center gap-1"
          >
            <SkipBack className="w-3.5 h-3.5" />
            PREV
          </button>

          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="px-3 py-1.5 rounded-lg border border-cyber-amber/70 bg-cyber-amber/15 text-cyber-amber text-xs font-math font-bold flex items-center gap-1"
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5" /> PAUSE
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" /> AUTO-PLAY LESSON
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIndex((s) => Math.min(3, s + 1));
            }}
            disabled={stepIndex === 3}
            className="px-2.5 py-1.5 rounded-lg border border-cyber-border bg-[#090d16] text-cyber-text disabled:opacity-40 text-xs font-math flex items-center gap-1"
          >
            NEXT
            <SkipForward className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={onStartPractice}
          className="px-5 py-2.5 rounded-lg bg-cyber-cyan text-[#090d16] font-math text-xs sm:text-sm font-extrabold flex items-center gap-1.5 shadow-cyanGlow hover:brightness-110 transition ml-auto"
        >
          START PRACTICE PROBLEMS
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
