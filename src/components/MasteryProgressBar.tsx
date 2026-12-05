import React from 'react';
import { CurriculumNode } from '../data/curriculum/types';
import { Award, Flame, ChevronRight } from 'lucide-react';

interface MasteryProgressBarProps {
  domainCode: string;
  nodes: CurriculumNode[];
  completedNodeIds: string[];
  totalCompletedCount: number;
  streak: number;
}

function getRankTitle(totalMastered: number): string {
  if (totalMastered >= 40) return 'MDE GRANDMASTER';
  if (totalMastered >= 25) return 'LOGIC TREE MASTER';
  if (totalMastered >= 15) return 'PLACE VALUE PRO';
  if (totalMastered >= 7) return 'NUMBER BOND NINJA';
  if (totalMastered >= 2) return 'TEN-FRAME SCOUT';
  return 'ARCADE ROOKIE';
}

export const MasteryProgressBar: React.FC<MasteryProgressBarProps> = ({
  domainCode,
  nodes,
  completedNodeIds,
  totalCompletedCount,
  streak,
}) => {
  const domainDone = nodes.filter((n) => completedNodeIds.includes(n.id)).length;
  const domainTotal = nodes.length;
  const pct = domainTotal > 0 ? Math.round((domainDone / domainTotal) * 100) : 0;
  const nextNode = nodes.find((n) => !completedNodeIds.includes(n.id));
  const rank = getRankTitle(totalCompletedCount);

  return (
    <div className="rounded-xl border border-cyber-border bg-cyber-panel/95 px-3 py-2.5 flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Award className="w-4 h-4 text-cyber-amber shrink-0" />
          <span className="pixel-header text-[9px] text-cyber-amber">{rank}</span>
          <span className="text-[11px] font-math text-cyber-muted">
            ({totalCompletedCount} total mastered)
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs font-math">
          <span className="flex items-center gap-1 text-cyber-amber font-bold">
            <Flame className="w-3.5 h-3.5" />
            {streak} STREAK
          </span>
          <span className="text-cyber-cyan font-bold">
            {domainCode}: {domainDone}/{domainTotal} ({pct}%)
          </span>
        </div>
      </div>

      {/* Glowing XP Progress Bar */}
      <div className="w-full h-2.5 rounded-full bg-[#090d16] border border-cyber-border overflow-hidden">
        <div
          style={{ width: `${pct}%` }}
          className="h-full bg-gradient-to-r from-cyber-cyan to-cyber-amber transition-all duration-500 shadow-cyanGlow"
        />
      </div>

      {/* Next Unlock */}
      <div className="flex items-center justify-between text-[11px] font-math text-cyber-muted">
        {nextNode ? (
          <span className="flex items-center gap-1 truncate">
            <ChevronRight className="w-3.5 h-3.5 text-cyber-cyan shrink-0" />
            NEXT UNLOCK: <strong className="text-cyber-text truncate">{nextNode.title}</strong>
          </span>
        ) : (
          <span className="text-emerald-400 font-bold">
            ★ {domainCode} DOMAIN 100% MASTERED!
          </span>
        )}
      </div>
    </div>
  );
};
