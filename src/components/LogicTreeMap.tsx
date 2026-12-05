import React from 'react';
import { CurriculumNode, DetourNode } from '../data/curriculum/types';
import { Check, Lock, AlertTriangle, GitBranch } from 'lucide-react';
import { PixelAvatar, CharacterChoice } from './PixelAvatar';

interface LogicTreeMapProps {
  domainCode: string;
  nodes: CurriculumNode[];
  currentNodeId: string;
  activeDetour: DetourNode | null;
  completedNodeIds: string[];
  triggeredDetours: Record<string, DetourNode>; // keyed by main nodeId
  tutorMode: boolean;
  character: CharacterChoice;
  lastPoints?: number | null;
  onSelectNode: (nodeId: string) => void;
  onSelectDetour: (nodeId: string, detour: DetourNode) => void;
}

export const LogicTreeMap: React.FC<LogicTreeMapProps> = ({
  domainCode,
  nodes,
  currentNodeId,
  activeDetour,
  completedNodeIds,
  triggeredDetours,
  tutorMode,
  character,
  lastPoints,
  onSelectNode,
  onSelectDetour,
}) => {
  if (nodes.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center p-6 text-cyber-muted">
        <GitBranch className="w-8 h-8 mb-2 text-cyber-amber/70" />
        <p className="pixel-header text-[10px] text-cyber-amber mb-2">DATA PLUG-IN SLOT</p>
        <p className="text-xs font-math">
          {domainCode} is structured and ready for curriculum nodes.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-3 py-2 border-b border-cyber-border bg-cyber-panelAlt/60">
        <div className="flex items-center gap-2">
          <GitBranch className="w-4 h-4 text-cyber-cyan" />
          <span className="pixel-header text-[10px] text-cyber-cyan">LOGIC TREE // {domainCode}</span>
        </div>
        <span className="text-[11px] font-math text-cyber-muted">
          {completedNodeIds.filter((id) => nodes.some((n) => n.id === id)).length}/{nodes.length} MASTERED
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2 relative">
        {nodes.map((node, index) => {
          const isCompleted = completedNodeIds.includes(node.id);
          const isCurrent = node.id === currentNodeId && !activeDetour;
          const prevCompleted = index === 0 || completedNodeIds.includes(nodes[index - 1].id);
          const isUnlocked = tutorMode || isCompleted || isCurrent || prevCompleted;
          const detour = triggeredDetours[node.id];
          const isDetourActive = activeDetour?.id === detour?.id && node.id === currentNodeId;

          return (
            <div key={node.id} className="relative flex flex-col">
              {/* Vertical trunk connector */}
              {index > 0 && (
                <div
                  className={`ml-5 w-0.5 h-3 ${
                    isCompleted || isCurrent ? 'bg-cyber-cyan/70' : 'bg-cyber-border'
                  }`}
                />
              )}

              <div className="flex items-stretch gap-2">
                {/* Main-trunk node card */}
                <button
                  type="button"
                  disabled={!isUnlocked}
                  onClick={() => onSelectNode(node.id)}
                  className={`flex-1 text-left rounded-lg border p-2.5 transition-all flex items-center justify-between gap-2 ${
                    isCurrent
                      ? 'bg-cyber-cyan/15 border-cyber-cyan shadow-cyanGlow'
                      : isCompleted
                      ? 'bg-cyber-panelAlt/80 border-cyber-cyan/45 hover:border-cyber-cyan'
                      : isUnlocked
                      ? 'bg-cyber-panelAlt/60 border-cyber-border hover:border-cyber-amber/70'
                      : 'bg-[#090d16]/50 border-cyber-border/50 opacity-55 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-7 h-7 rounded-md border flex items-center justify-center shrink-0 font-math text-xs font-bold ${
                        isCurrent
                          ? 'bg-cyber-cyan text-[#090d16] border-cyber-cyan'
                          : isCompleted
                          ? 'bg-cyber-cyan/20 text-cyber-cyan border-cyber-cyan/60'
                          : isUnlocked
                          ? 'bg-cyber-panel text-cyber-amber border-cyber-amber/50'
                          : 'bg-cyber-panel text-cyber-muted border-cyber-border'
                      }`}
                    >
                      {isCompleted && !isCurrent ? (
                        <Check className="w-4 h-4" />
                      ) : !isUnlocked ? (
                        <Lock className="w-3.5 h-3.5" />
                      ) : (
                        index + 1
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-cyber-text truncate">{node.shortLabel}</span>
                      </div>
                      <div className="text-[10px] font-math text-cyber-muted truncate">
                        {node.standardCode}
                      </div>
                    </div>
                  </div>
                  {isCurrent && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      {lastPoints ? (
                        <span className="pixel-header text-[9px] text-emerald-400 animate-bounce">
                          +{lastPoints}
                        </span>
                      ) : null}
                      <div className="flex flex-col items-center">
                        <span className="pixel-header text-[7px] text-cyber-amber leading-none mb-0.5">
                          HEAD
                        </span>
                        <PixelAvatar character={character} size={32} />
                      </div>
                    </div>
                  )}
                </button>
              </div>

              {/* Dashed Detour Branch when misconception is triggered */}
              {detour && (
                <div className="ml-6 mt-1.5 pl-3 border-l-2 border-dashed border-cyber-coral flex items-center gap-2">
                  <div className="w-3 border-t-2 border-dashed border-cyber-coral shrink-0" />
                  <button
                    type="button"
                    onClick={() => onSelectDetour(node.id, detour)}
                    className={`flex-1 text-left rounded-lg border-2 border-dashed p-2 transition-all flex items-center gap-2 ${
                      isDetourActive
                        ? 'bg-cyber-coral/20 border-cyber-coral shadow-coralGlow'
                        : 'bg-cyber-coral/10 border-cyber-coral/70 hover:bg-cyber-coral/15'
                    }`}
                  >
                    <AlertTriangle className="w-4 h-4 text-cyber-coral shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold text-cyber-coral truncate">
                        {detour.title}
                      </div>
                      <div className="text-[10px] font-math text-cyber-text/80 truncate">
                        {detour.misconceptionLabel}
                      </div>
                    </div>
                    {isDetourActive && (
                      <div className="ml-auto flex flex-col items-center shrink-0">
                        <span className="pixel-header text-[7px] text-cyber-coral leading-none mb-0.5">HEAD</span>
                        <PixelAvatar character={character} size={28} />
                      </div>
                    )}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
