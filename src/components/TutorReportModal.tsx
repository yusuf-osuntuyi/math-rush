import React from 'react';
import { MisconceptionLogEntry } from '../data/curriculum/types';
import { AlertTriangle, X, Trash2, ArrowUpRight } from 'lucide-react';

interface TutorReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  entries: MisconceptionLogEntry[];
  onClear: () => void;
  onJumpToMisconception: (entry: MisconceptionLogEntry) => void;
}

export const TutorReportModal: React.FC<TutorReportModalProps> = ({
  isOpen,
  onClose,
  entries,
  onClear,
  onJumpToMisconception,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-2xl rounded-xl border border-cyber-coral/60 bg-cyber-panel shadow-coralGlow overflow-hidden flex flex-col max-h-[85vh]">
        <div className="flex items-center justify-between px-4 py-3 border-b border-cyber-border bg-cyber-panelAlt">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-cyber-coral" />
            <h2 className="pixel-header text-xs text-cyber-coral">MISCONCEPTION REPORT // AT-HOME LOG</h2>
          </div>
          <div className="flex items-center gap-2">
            {entries.length > 0 && (
              <button
                type="button"
                onClick={onClear}
                className="flex items-center gap-1 px-2.5 py-1 rounded text-xs font-math border border-cyber-border text-cyber-muted hover:text-cyber-coral hover:border-cyber-coral/50 transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
                CLEAR
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded text-cyber-muted hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-4 overflow-y-auto space-y-2.5">
          {entries.length === 0 ? (
            <div className="text-center py-10 text-cyber-muted font-math text-sm">
              No misconceptions triggered yet. Detour branches triggered by the student at home will appear here.
            </div>
          ) : (
            entries.map((entry) => (
              <div
                key={entry.id}
                className="rounded-lg border border-cyber-coral/40 bg-[#090d16]/80 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-1.5 py-0.5 rounded bg-cyber-coral/20 text-cyber-coral font-math text-[11px] font-bold">
                      {entry.grade === 'K' ? 'Grade K' : `Grade ${entry.grade}`} • {entry.domainId}
                    </span>
                    <span className="text-xs font-bold text-cyber-text">{entry.nodeTitle}</span>
                  </div>
                  <p className="text-xs text-cyber-coral font-math">{entry.misconceptionLabel}</p>
                  <div className="text-xs font-math text-cyber-muted">
                    Problem: <span className="text-cyber-text">{entry.problemExpression}</span> | Student:{' '}
                    <span className="text-cyber-coral">{entry.studentAnswer}</span> | Expected:{' '}
                    <span className="text-cyber-cyan">{entry.expectedAnswer}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onJumpToMisconception(entry);
                    onClose();
                  }}
                  className="shrink-0 flex items-center gap-1 px-3 py-1.5 rounded border border-cyber-cyan text-cyber-cyan hover:bg-cyber-cyan/15 font-math text-xs font-bold transition"
                >
                  JUMP TO NODE
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
