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
  const [stepIndex, setStepIndex] = useState<number>(0); // 0: SEE IT, 1: BREAK IT APART, 2: SOLVE IT
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  const loadNewExample = useCallback(() => {
    setExample(node.generateProblem());
    setStepIndex(0);
    setIsPlaying(true);
    onLogInteraction?.(`Loaded fresh visual lesson example for ${node.shortLabel}`);
  }, [node, onLogInteraction]);

  useEffect(() => {
    loadNewExample();
  }, [node.id]);

  // Auto-advance lesson steps every 2.8 seconds when playing
  useEffect(() => {
    if (!isPlaying) return;
    if (stepIndex >= 2) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIndex((s) => Math.min(2, s + 1));
    }, 2800);
    return () => window.clearTimeout(timer);
  }, [isPlaying, stepIndex]);

  // Pick the most illustrative strategy for Step 2 (BREAK IT APART)
  const lessonStrategy: StrategyActionId =
    example.visualModel === 'ten-frame' ? 'MAKE_10' : 'SPLIT';

  const activeStrategyForCanvas: StrategyActionId | null =
    stepIndex >= 1 ? lessonStrategy : null;

  const steps = [
    {
      badge: 'STEP 1 // SEE THE MODEL',
      title: 'Visualize the Quantities',
      text: example.prompt,
      highlightExpr: example.expression,
      accent: 'text-cyber-cyan border-cyber-cyan/50 bg-cyber-cyan/10',
    },
    {
      badge: 'STEP 2 // BREAK IT APART',
      title: example.strategies[lessonStrategy].label,
      text: example.strategies[lessonStrategy].explanation,
      highlightExpr: example.strategies[lessonStrategy].transformedExpression,
      accent: 'text-cyber-amber border-cyber-amber/50 bg-cyber-amber/10',
    },
    {
      badge: 'STEP 3 // LOCK IN THE ANSWER',
      title: `Answer = ${example.answer}`,
      text: `${example.hint} (${node.tutorTip})`,
      highlightExpr: `${example.expression.replace('?', example.answer)}`,
      accent: 'text-emerald-300 border-emerald-400/50 bg-emerald-500/10',
    },
  ];

  const currentStep = steps[stepIndex];

  const speakStep = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(
      `${currentStep.title}. ${currentStep.text}`
    );
    utter.rate = 0.92;
    window.speechSynthesis.speak(utter);
  };

  return (
    <div className="flex flex-col justify-between gap-4 h-full">
      {/* Lesson Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded bg-cyber-amber/20 border border-cyber-amber/50 text-cyber-amber pixel-header text-[9px] flex items-center gap-1">
            <BookOpen className="w-3 h-3" />
            DYNAMIC LESSON
          </span>
          <span className="px-2 py-0.5 rounded bg-cyber-cyan/15 border border-cyber-cyan/40 text-cyber-cyan font-math text-xs font-bold">
            {node.standardCode}
          </span>
          <span className="text-xs font-math text-cyber-muted hidden sm:inline">
            {domainName} • {node.title}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={speakStep}
            title="Read Lesson Step Aloud"
            className="px-2 py-1 rounded border border-cyber-border text-cyber-muted hover:text-cyber-cyan text-xs font-math flex items-center gap-1"
          >
            <Volume2 className="w-3.5 h-3.5" />
            READ
          </button>
          <button
            type="button"
            onClick={loadNewExample}
            className="px-2 py-1 rounded border border-cyber-border text-cyber-muted hover:text-cyber-amber text-xs font-math flex items-center gap-1"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            NEW EXAMPLE
          </button>
        </div>
      </div>

      {/* Step Progress Pills */}
      <div className="grid grid-cols-3 gap-2">
        {steps.map((s, idx) => (
          <button
            key={s.badge}
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIndex(idx);
            }}
            className={`px-2.5 py-1.5 rounded-lg border text-left transition ${
              idx === stepIndex
                ? 'border-cyber-cyan bg-cyber-cyan/15 shadow-cyanGlow'
                : idx < stepIndex
                ? 'border-cyber-cyan/40 bg-cyber-panelAlt/70 text-cyber-text'
                : 'border-cyber-border bg-[#090d16]/60 text-cyber-muted'
            }`}
          >
            <div className="pixel-header text-[8px] text-cyber-amber truncate">
              {idx + 1}. {idx === 0 ? 'SEE IT' : idx === 1 ? 'SPLIT IT' : 'SOLVE IT'}
            </div>
            <div className="text-[11px] font-math truncate mt-0.5">{s.title}</div>
          </button>
        ))}
      </div>

      {/* Animated Concept Explanation + Expression */}
      <div className={`rounded-xl border p-3 sm:p-4 text-center space-y-1.5 transition-all ${currentStep.accent}`}>
        <div className="pixel-header text-[9px] flex items-center justify-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          {currentStep.badge}
        </div>
        <div className="math-display text-2xl sm:text-4xl font-extrabold tracking-wide">
          {currentStep.highlightExpr}
        </div>
        <p className="text-xs sm:text-sm font-sans text-cyber-text/95 max-w-2xl mx-auto">
          {currentStep.text}
        </p>
      </div>

      {/* Live Animated Manipulative Canvas */}
      <div className="rounded-xl border border-cyber-border/80 bg-[#090d16]/75 p-3 sm:p-4 flex flex-col items-center justify-center min-h-[160px]">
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
                <Play className="w-3.5 h-3.5" /> AUTO-PLAY
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIndex((s) => Math.min(2, s + 1));
            }}
            disabled={stepIndex === 2}
            className="px-2.5 py-1.5 rounded-lg border border-cyber-border bg-[#090d16] text-cyber-text disabled:opacity-40 text-xs font-math flex items-center gap-1"
          >
            NEXT
            <SkipForward className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={onStartPractice}
          className="px-4 py-2 rounded-lg bg-cyber-cyan text-[#090d16] font-math text-xs sm:text-sm font-extrabold flex items-center gap-1.5 shadow-cyanGlow hover:brightness-110 transition ml-auto"
        >
          START PRACTICE PROBLEMS
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
