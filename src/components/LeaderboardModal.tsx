import React from 'react';
import { LeaderboardEntry } from '../data/curriculum/types';
import { Trophy, X } from 'lucide-react';

interface LeaderboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  bestScore: number;
  entries: LeaderboardEntry[];
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  isOpen,
  onClose,
  bestScore,
  entries,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-xl border border-cyber-amber/60 bg-cyber-panel shadow-amberGlow overflow-hidden flex flex-col max-h-[85vh]">
        <div className="flex items-center justify-between px-4 py-3 border-b border-cyber-border bg-cyber-panelAlt">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-cyber-amber" />
            <h2 className="pixel-header text-xs text-cyber-amber">MATH RUSH 90s // CLASS LEADERBOARD</h2>
          </div>
          <button type="button" onClick={onClose} className="p-1 rounded text-cyber-muted hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-4 py-3 bg-[#090d16]/70 border-b border-cyber-border flex items-center justify-between">
          <span className="text-xs font-math text-cyber-muted">YOUR PERSONAL BEST</span>
          <span className="pixel-header text-sm text-cyber-cyan">{bestScore} PTS</span>
        </div>

        <div className="p-4 overflow-y-auto space-y-2">
          {entries.length === 0 ? (
            <div className="text-center py-8 text-cyber-muted font-math text-sm">
              Finish a 90s Math Rush round to post your score!
            </div>
          ) : (
            entries.map((entry, i) => (
              <div
                key={entry.id}
                className="flex items-center justify-between px-3 py-2 rounded-lg border border-cyber-border bg-[#090d16]/70"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`pixel-header text-xs w-6 ${
                      i === 0 ? 'text-cyber-amber' : i === 1 ? 'text-cyber-cyan' : 'text-cyber-muted'
                    }`}
                  >
                    #{i + 1}
                  </span>
                  <div>
                    <div className="text-sm font-bold text-cyber-text">{entry.name}</div>
                    <div className="text-[11px] font-math text-cyber-muted">
                      Grade {entry.grade} • Max Streak {entry.streak}x
                    </div>
                  </div>
                </div>
                <div className="font-math font-bold text-cyber-amber text-base">{entry.score}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
