import React from 'react';
import { X, Trophy, CheckCircle2, Flame, Target, Award, ArrowRight, BarChart3 } from 'lucide-react';
import { ALL_GRADES, GradeId } from '../data/curriculum/curriculumRegistry';
import { StudentAccount, StudentProfile } from '../data/studentStore';
import { PixelAvatar } from './PixelAvatar';

interface ProgressTrackerModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeStudent: StudentAccount | null;
  guestName: string;
  guestProfile: StudentProfile;
  currentGrade: GradeId;
  completedNodeIds: string[];
  bestScore: number;
  bestStreak: number;
  problemsSolved: number;
  onJumpToLesson: (grade: GradeId, domainId: string, nodeId: string) => void;
}

export const ProgressTrackerModal: React.FC<ProgressTrackerModalProps> = ({
  isOpen,
  onClose,
  activeStudent,
  guestName,
  guestProfile,
  currentGrade,
  completedNodeIds,
  bestScore,
  bestStreak,
  problemsSolved,
  onJumpToLesson,
}) => {
  if (!isOpen) return null;

  const completedSet = new Set(completedNodeIds);
  const displayName = activeStudent?.name ?? guestName;
  const displayProfile = activeStudent?.profile ?? guestProfile;

  const totalK8Nodes = ALL_GRADES.reduce(
    (sum, g) => sum + g.domains.reduce((ds, d) => ds + d.nodes.length, 0),
    0
  );
  const completedK8Count = completedNodeIds.length;
  const k8Pct = totalK8Nodes > 0 ? Math.round((completedK8Count / totalK8Nodes) * 100) : 0;

  const selectedGradeData = ALL_GRADES.find((g) => g.grade === currentGrade) ?? ALL_GRADES[0];
  const gradeTotal = selectedGradeData.domains.reduce((s, d) => s + d.nodes.length, 0);
  const gradeDone = selectedGradeData.domains.reduce(
    (s, d) => s + d.nodes.filter((n) => completedSet.has(n.id)).length,
    0
  );
  const gradePct = gradeTotal > 0 ? Math.round((gradeDone / gradeTotal) * 100) : 0;

  const completedDomainsCount = ALL_GRADES.reduce(
    (cnt, g) =>
      cnt +
      g.domains.filter((d) => d.nodes.length > 0 && d.nodes.every((n) => completedSet.has(n.id))).length,
    0
  );

  const badges = [
    { id: 'first', title: 'First Step', desc: 'Complete 1 lesson', unlocked: completedK8Count >= 1 },
    { id: 'five', title: 'Rising Star', desc: 'Complete 5 lessons', unlocked: completedK8Count >= 5 },
    { id: 'domain', title: 'Domain Master', desc: 'Finish a full domain', unlocked: completedDomainsCount >= 1 },
    { id: 'streak', title: 'Hot Streak', desc: 'Reach a 5+ streak', unlocked: bestStreak >= 5 },
    { id: 'rush', title: 'Rush Hero', desc: 'Score 500+ in 90s Rush', unlocked: bestScore >= 500 },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3">
      <div className="w-full max-w-2xl rounded-2xl border border-cyber-cyan/50 bg-[#0d1424] text-cyber-text shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-cyber-border bg-cyber-panel shrink-0">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-cyber-cyan" />
            <h2 className="pixel-header text-xs text-cyber-cyan">STUDENT PROGRESS TRACKER</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Progress Tracker"
            className="p-1 rounded-lg text-cyber-muted hover:text-white hover:bg-cyber-panelAlt"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-4 overflow-y-auto">
          {/* Student Summary Header */}
          <div className="p-3.5 rounded-xl border border-cyber-border bg-[#090d16] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <PixelAvatar avatar={displayProfile.avatar} size={48} />
              <div className="min-w-0">
                <div className="text-sm font-math font-bold text-white truncate">{displayName}</div>
                <div className="text-[11px] font-math text-cyber-muted truncate">
                  {displayProfile.bio || 'No bio yet — customize your profile!'}
                </div>
                {displayProfile.hobbies.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1">
                    {displayProfile.hobbies.slice(0, 4).map((h) => (
                      <span
                        key={h}
                        className="px-1.5 py-0.5 rounded bg-cyber-panelAlt border border-cyber-border text-[10px] font-math text-cyber-cyan"
                      >
                        {h}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 shrink-0">
              <div className="px-2.5 py-1.5 rounded-lg border border-cyber-border bg-cyber-panel text-center">
                <div className="text-[10px] font-math text-cyber-muted">LESSONS</div>
                <div className="text-sm font-math font-bold text-cyber-cyan">{completedK8Count}</div>
              </div>
              <div className="px-2.5 py-1.5 rounded-lg border border-cyber-border bg-cyber-panel text-center">
                <div className="text-[10px] font-math text-cyber-muted">BEST RUSH</div>
                <div className="text-sm font-math font-bold text-cyber-amber">{bestScore}</div>
              </div>
              <div className="px-2.5 py-1.5 rounded-lg border border-cyber-border bg-cyber-panel text-center">
                <div className="text-[10px] font-math text-cyber-muted">SOLVED</div>
                <div className="text-sm font-math font-bold text-white">{problemsSolved}</div>
              </div>
            </div>
          </div>

          {/* Current Grade Domain Breakdown */}
          <div className="p-3.5 rounded-xl border border-cyber-cyan/40 bg-[#090d16] space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="text-xs font-math font-bold text-cyber-cyan uppercase flex items-center gap-1.5">
                <Target className="w-4 h-4" />
                {selectedGradeData.label} Domain Mastery ({gradeDone}/{gradeTotal} · {gradePct}%)
              </div>
              <span className="text-[11px] font-math text-cyber-muted">
                Overall K–8: {k8Pct}%
              </span>
            </div>

            <div className="space-y-2">
              {selectedGradeData.domains.map((dom) => {
                const done = dom.nodes.filter((n) => completedSet.has(n.id)).length;
                const total = dom.nodes.length;
                const pct = total > 0 ? Math.round((done / total) * 100) : 0;
                const nextNode = dom.nodes.find((n) => !completedSet.has(n.id)) ?? dom.nodes[0];
                return (
                  <div
                    key={dom.id}
                    className="p-2.5 rounded-xl border border-cyber-border bg-cyber-panel/70 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-xs font-math font-bold text-cyber-amber mr-1.5">
                          {dom.code}
                        </span>
                        <span className="text-xs font-math text-white">{dom.name}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[11px] font-math font-bold text-cyber-cyan">
                          {done}/{total}
                        </span>
                        {nextNode && (
                          <button
                            type="button"
                            onClick={() => {
                              onJumpToLesson(selectedGradeData.grade, dom.id, nextNode.id);
                              onClose();
                            }}
                            className="px-2 py-0.5 rounded bg-cyber-cyan/15 border border-cyber-cyan/50 text-[10px] font-math font-bold text-cyber-cyan hover:bg-cyber-cyan/25 flex items-center gap-1"
                          >
                            {done === total ? 'Review' : 'Continue'}
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#090d16] overflow-hidden border border-cyber-border/50">
                      <div
                        className="h-full bg-gradient-to-r from-cyber-cyan to-cyber-amber transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* K-8 All Grades Grid */}
          <div>
            <div className="text-xs font-math font-bold text-cyber-amber uppercase mb-2 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              All Grades (K–8) Overview
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {ALL_GRADES.map((g) => {
                const gTotal = g.domains.reduce((s, d) => s + d.nodes.length, 0);
                const gDone = g.domains.reduce(
                  (s, d) => s + d.nodes.filter((n) => completedSet.has(n.id)).length,
                  0
                );
                const gPct = gTotal > 0 ? Math.round((gDone / gTotal) * 100) : 0;
                const isSelected = g.grade === currentGrade;
                return (
                  <button
                    key={g.grade}
                    type="button"
                    onClick={() => {
                      const firstDom = g.domains[0];
                      const firstNode = firstDom?.nodes[0];
                      if (firstDom && firstNode) {
                        onJumpToLesson(g.grade, firstDom.id, firstNode.id);
                        onClose();
                      }
                    }}
                    className={`p-2 rounded-xl border text-left transition ${
                      isSelected
                        ? 'border-cyber-cyan bg-cyber-cyan/15'
                        : 'border-cyber-border bg-[#090d16] hover:border-cyber-amber/60'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-math font-bold">
                      <span className="text-white">{g.shortLabel}</span>
                      <span className="text-cyber-cyan">{gPct}%</span>
                    </div>
                    <div className="text-[10px] font-math text-cyber-muted mt-0.5">
                      {gDone}/{gTotal} done
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Achievement Badges */}
          <div>
            <div className="text-xs font-math font-bold text-cyber-cyan uppercase mb-2 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-cyber-amber" />
              Achievement Badges
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {badges.map((b) => (
                <div
                  key={b.id}
                  className={`p-2 rounded-xl border text-center ${
                    b.unlocked
                      ? 'border-cyber-amber/70 bg-cyber-amber/15 text-white'
                      : 'border-cyber-border bg-[#090d16] text-cyber-muted opacity-55'
                  }`}
                >
                  <div className="flex justify-center mb-1">
                    {b.id === 'streak' ? (
                      <Flame className={`w-4 h-4 ${b.unlocked ? 'text-cyber-amber' : 'text-cyber-muted'}`} />
                    ) : (
                      <Trophy className={`w-4 h-4 ${b.unlocked ? 'text-cyber-amber' : 'text-cyber-muted'}`} />
                    )}
                  </div>
                  <div className="text-[11px] font-math font-bold leading-tight">{b.title}</div>
                  <div className="text-[9px] font-math mt-0.5">{b.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
