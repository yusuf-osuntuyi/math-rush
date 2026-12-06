import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  ALL_GRADES,
  getGradeCurriculum,
  GradeId,
  GeneratedProblem,
  DetourNode,
  StrategyActionId,
  MisconceptionLogEntry,
  LeaderboardEntry,
  VisualModelType,
} from './data/curriculum/curriculumRegistry';
import { ManipulativeCanvas } from './components/ManipulativeCanvas';
import { LogicTreeMap } from './components/LogicTreeMap';
import { TutorReportModal } from './components/TutorReportModal';
import { LeaderboardModal } from './components/LeaderboardModal';
import { PixelAvatar, CharacterChoice } from './components/PixelAvatar';
import { VisualLessonPanel } from './components/VisualLessonPanel';
import { TutorScratchpad } from './components/TutorScratchpad';
import { MasteryProgressBar } from './components/MasteryProgressBar';
import { SignInModal } from './components/SignInModal';
import { StudentProfileModal } from './components/StudentProfileModal';
import { ProgressTrackerModal } from './components/ProgressTrackerModal';
import { ArcadeBreakModal } from './components/ArcadeBreakModal';
import {
  AuthProvider,
  StudentAccount,
  StudentProfile,
  createStudentAccount,
  defaultProfile,
  loadActiveStudentId,
  loadStudentAccounts,
  saveActiveStudentId,
  saveStudentAccounts,
} from './data/studentStore';
import { playStrategyBeep, playCorrectChime, playDetourAlert, startArcadeMusic, stopArcadeMusic, unlockAudioContext } from './utils/soundFx';
import {
  Zap,
  GitBranch,
  Timer,
  GraduationCap,
  Trophy,
  AlertTriangle,
  Eye,
  Lightbulb,
  Layers,
  Sparkles,
  Grid,
  CheckCircle2,
  RefreshCw,
  Volume2,
  VolumeX,
  Accessibility,
  BookOpen,
  Dumbbell,
  SlidersHorizontal,
  X,
  PenTool,
  Music,
  BarChart3,
  LogIn,
  User,
} from 'lucide-react';

type GameMode = 'LOGIC_TREE' | 'MATH_RUSH';

const STORAGE_KEYS = {
  BEST_SCORE: 'math_rush_best_score_v1',
  LEADERBOARD: 'math_rush_leaderboard_v1',
  MISCONCEPTIONS: 'math_rush_misconceptions_v1',
  COMPLETED: 'math_rush_completed_nodes_v1',
  CHARACTER: 'math_rush_character_v1',
  ACCESS_PROFILE: 'math_rush_access_profile_v1',
  GUEST_PROFILE: 'math_rush_guest_profile_v1',
  PROBLEMS_SOLVED: 'math_rush_problems_solved_v1',
};

interface AccessProfile {
  dyscalculia: boolean;
  dysgraphia: boolean;
  dyspraxia: boolean;
}

const DEFAULT_LEADERBOARD: LeaderboardEntry[] = [
  { id: 'seed-1', name: 'BasicMathGuy', score: 1450, grade: '2', streak: 9, date: '2026-12-01' },
  { id: 'seed-2', name: 'TenFrameAce', score: 1120, grade: '1', streak: 7, date: '2026-12-02' },
  { id: 'seed-3', name: 'NumberBondKid', score: 850, grade: 'K', streak: 6, date: '2026-12-03' },
];

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

function getMultiplier(streak: number): number {
  if (streak >= 8) return 5;
  if (streak >= 5) return 3;
  if (streak >= 2) return 2;
  return 1;
}

export function App() {
  // Student Accounts, Profile & Progress Tracker state (only signed-in accounts persist in localStorage)
  const [accounts, setAccounts] = useState<StudentAccount[]>(() => loadStudentAccounts());
  const [activeStudentId, setActiveStudentId] = useState<string | null>(() => loadActiveStudentId());
  const activeStudent = useMemo(
    () => accounts.find((a) => a.id === activeStudentId) ?? null,
    [accounts, activeStudentId]
  );

  const [mode, setMode] = useState<GameMode>('LOGIC_TREE');
  const [grade, setGrade] = useState<GradeId>(() => {
    const savedId = loadActiveStudentId();
    const savedAcc = savedId ? loadStudentAccounts().find((a) => a.id === savedId) : null;
    return savedAcc?.progress.lastGrade ?? '1';
  });
  const gradeData = useMemo(() => getGradeCurriculum(grade), [grade]);

  const [domainId, setDomainId] = useState<string>(gradeData.domains[0]?.id ?? '');
  const domainData = useMemo(
    () => gradeData.domains.find((d) => d.id === domainId) ?? gradeData.domains[0],
    [gradeData, domainId]
  );

  const [currentNodeId, setCurrentNodeId] = useState<string>(domainData?.nodes[0]?.id ?? '');
  const currentNode = useMemo(
    () => domainData?.nodes.find((n) => n.id === currentNodeId) ?? domainData?.nodes[0],
    [domainData, currentNodeId]
  );

  // Active detour (when student enters a diagnostic detour branch)
  const [activeDetour, setActiveDetour] = useState<DetourNode | null>(null);
  const [triggeredDetours, setTriggeredDetours] = useState<Record<string, DetourNode>>({});

  // Completed nodes: loaded from signed-in student's own profile, or empty for guests (resets on leave)
  const [completedNodeIds, setCompletedNodeIds] = useState<string[]>(() => {
    const savedId = loadActiveStudentId();
    const savedAcc = savedId ? loadStudentAccounts().find((a) => a.id === savedId) : null;
    return savedAcc ? savedAcc.progress.completedNodeIds : [];
  });

  // Problem & Interaction state
  const [stageView, setStageView] = useState<'LESSON' | 'PRACTICE'>('LESSON');
  const [problem, setProblem] = useState<GeneratedProblem | null>(null);
  const [userInput, setUserInput] = useState<string>('');
  const [activeStrategy, setActiveStrategy] = useState<StrategyActionId | null>(null);
  const [visualIndex, setVisualIndex] = useState<number>(0);
  const [feedback, setFeedback] = useState<{ tone: 'cyan' | 'coral'; text: string } | null>(null);

  // Score, Streak & Math Rush 90s state
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [bestStreak, setBestStreak] = useState<number>(() => {
    const savedId = loadActiveStudentId();
    const savedAcc = savedId ? loadStudentAccounts().find((a) => a.id === savedId) : null;
    return savedAcc ? savedAcc.progress.bestStreak : 0;
  });
  const [timeLeft, setTimeLeft] = useState<number>(90);
  const [rushActive, setRushActive] = useState<boolean>(false);
  const [rushFinished, setRushFinished] = useState<boolean>(false);
  const [playerName, setPlayerName] = useState<string>(() => {
    const savedId = loadActiveStudentId();
    const savedAcc = savedId ? loadStudentAccounts().find((a) => a.id === savedId) : null;
    return savedAcc ? savedAcc.name : 'Guest';
  });

  const [bestScore, setBestScore] = useState<number>(() => {
    const savedId = loadActiveStudentId();
    const savedAcc = savedId ? loadStudentAccounts().find((a) => a.id === savedId) : null;
    return savedAcc ? savedAcc.progress.bestScore : 0;
  });

  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.LEADERBOARD);
      return saved ? JSON.parse(saved) : DEFAULT_LEADERBOARD;
    } catch {
      return DEFAULT_LEADERBOARD;
    }
  });

  const [misconceptions, setMisconceptions] = useState<MisconceptionLogEntry[]>(() => {
    const savedId = loadActiveStudentId();
    const savedAcc = savedId ? loadStudentAccounts().find((a) => a.id === savedId) : null;
    return savedAcc ? savedAcc.progress.misconceptions : [];
  });

  // Tutor tools
  const [tutorMode, setTutorMode] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [reportOpen, setReportOpen] = useState<boolean>(false);
  const [leaderboardOpen, setLeaderboardOpen] = useState<boolean>(false);
  const [signInOpen, setSignInOpen] = useState<boolean>(() => !loadActiveStudentId());
  const [profileOpen, setProfileOpen] = useState<boolean>(false);
  const [progressOpen, setProgressOpen] = useState<boolean>(false);
  const [arcadeBreakOpen, setArcadeBreakOpen] = useState<boolean>(false);
  const [arcadeBreakTitle, setArcadeBreakTitle] = useState<string>('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [musicEnabled, setMusicEnabled] = useState<boolean>(true);
  const [tutorDraw, setTutorDraw] = useState<boolean>(false);

  // Character Choice (Young Boy or Young Girl) & Neurodivergent Support
  const [character, setCharacter] = useState<CharacterChoice>(() => {
    const savedId = loadActiveStudentId();
    const savedAcc = savedId ? loadStudentAccounts().find((a) => a.id === savedId) : null;
    if (savedAcc) return savedAcc.profile.avatar.base === 'girl' ? 'girl' : 'boy';
    return 'boy';
  });
  const [guestProfile, setGuestProfile] = useState<StudentProfile>(() => defaultProfile('boy'));
  const [problemsSolved, setProblemsSolved] = useState<number>(() => {
    const savedId = loadActiveStudentId();
    const savedAcc = savedId ? loadStudentAccounts().find((a) => a.id === savedId) : null;
    return savedAcc ? savedAcc.progress.problemsSolved : 0;
  });
  const currentAvatar = activeStudent?.profile.avatar ?? guestProfile.avatar;
  const [accessProfile, setAccessProfile] = useState<AccessProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ACCESS_PROFILE);
      return saved ? JSON.parse(saved) : { dyscalculia: false, dysgraphia: false, dyspraxia: false };
    } catch {
      return { dyscalculia: false, dysgraphia: false, dyspraxia: false };
    }
  });
  const [lastPoints, setLastPoints] = useState<number | null>(null);

  const appendLog = useCallback((_tag: string, _message: string, _tone: 'cyan' | 'amber' | 'coral' | 'muted' = 'cyan') => {
    // Live step log panel removed; hook kept as no-op for child callbacks
  }, []);

  // Persist leaderboard, accessibility, and signed-in student accounts only (guest progress resets on leave)
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LEADERBOARD, JSON.stringify(leaderboard));
  }, [leaderboard]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ACCESS_PROFILE, JSON.stringify(accessProfile));
  }, [accessProfile]);

  useEffect(() => {
    saveStudentAccounts(accounts);
  }, [accounts]);

  useEffect(() => {
    saveActiveStudentId(activeStudentId);
  }, [activeStudentId]);

  // Sync active student's progress automatically whenever progress state changes
  useEffect(() => {
    if (!activeStudentId) return;
    setAccounts((prev) =>
      prev.map((acc) =>
        acc.id === activeStudentId
          ? {
              ...acc,
              lastActiveAt: new Date().toISOString(),
              progress: {
                completedNodeIds,
                bestScore,
                bestStreak,
                problemsSolved,
                misconceptions,
                lastGrade: grade,
              },
            }
          : acc
      )
    );
  }, [activeStudentId, completedNodeIds, bestScore, bestStreak, problemsSolved, misconceptions, grade]);

  useEffect(() => {
    if (musicEnabled) {
      startArcadeMusic();
    } else {
      stopArcadeMusic();
    }
    return () => stopArcadeMusic();
  }, [musicEnabled]);

  // Unlock browser AudioContext automatically on the user's very first tap, click, or key press
  useEffect(() => {
    const unlock = () => {
      unlockAudioContext();
      if (musicEnabled) startArcadeMusic();
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [musicEnabled]);

  const speakProblem = useCallback(() => {
    if (!problem || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(`${problem.prompt}. ${problem.nextStepPrompt}`);
    utter.rate = 0.92;
    window.speechSynthesis.speak(utter);
    appendLog('AUDIO', 'Read problem aloud for auditory support', 'muted');
  }, [problem, appendLog]);

  // Load fresh problem whenever node or detour changes
  const loadFreshProblem = useCallback(
    (node = currentNode, detour = activeDetour) => {
      if (detour) {
        const p = detour.generateProblem();
        setProblem(p);
      } else if (node) {
        const p = node.generateProblem();
        setProblem(p);
      } else {
        setProblem(null);
      }
      setUserInput('');
      setActiveStrategy(null);
      setVisualIndex(0);
      setFeedback(null);
    },
    [currentNode, activeDetour]
  );

  // Sync domain when grade changes
  const handleGradeChange = (newGrade: GradeId) => {
    setGrade(newGrade);
    const nextGradeData = getGradeCurriculum(newGrade);
    const firstDomain = nextGradeData.domains[0];
    setDomainId(firstDomain?.id ?? '');
    const firstNode = firstDomain?.nodes[0];
    setCurrentNodeId(firstNode?.id ?? '');
    setActiveDetour(null);
    if (mode === 'LOGIC_TREE') setStageView('LESSON');
    appendLog('SYSTEM', `Switched to ${nextGradeData.label} (${firstDomain?.code ?? 'N/A'})`, 'muted');
  };

  const handleDomainChange = (newDomainId: string) => {
    setDomainId(newDomainId);
    const nextDomain = gradeData.domains.find((d) => d.id === newDomainId);
    const firstNode = nextDomain?.nodes[0];
    setCurrentNodeId(firstNode?.id ?? '');
    setActiveDetour(null);
    if (mode === 'LOGIC_TREE') setStageView('LESSON');
    appendLog('DOMAIN', `Selected ${nextDomain?.code ?? newDomainId}`, 'muted');
  };

  useEffect(() => {
    loadFreshProblem(currentNode, activeDetour);
  }, [currentNodeId, activeDetour, domainId, grade]);

  // Math Rush 90s countdown timer
  useEffect(() => {
    if (mode !== 'MATH_RUSH' || !rushActive) return;
    if (timeLeft <= 0) {
      setRushActive(false);
      setRushFinished(true);
      appendLog('RUSH END', `Time up! Final Score: ${score} pts`, 'amber');
      if (score > bestScore) {
        setBestScore(score);
      }
      if (score > 0) {
        const newEntry: LeaderboardEntry = {
          id: `${Date.now()}`,
          name: playerName.trim() || 'Player 1',
          score,
          grade,
          streak: bestStreak,
          date: new Date().toISOString().slice(0, 10),
        };
        setLeaderboard((prev) => [...prev, newEntry].sort((a, b) => b.score - a.score).slice(0, 10));
      }
      return;
    }
    const timer = window.setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => window.clearInterval(timer);
  }, [mode, rushActive, timeLeft, score, bestScore, bestStreak, grade, playerName, appendLog]);

  const startMathRush = () => {
    setMode('MATH_RUSH');
    setStageView('PRACTICE');
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setTimeLeft(90);
    setRushActive(true);
    setRushFinished(false);
    setActiveDetour(null);
    loadFreshProblem(currentNode, null);
    appendLog('RUSH 90s', 'Countdown started! 1:30 on the clock.', 'amber');
  };

  const activeVisualModel: VisualModelType = useMemo(() => {
    if (!problem) return 'ten-frame';
    const list = problem.alternateVisuals.length > 0 ? problem.alternateVisuals : [problem.visualModel];
    return list[visualIndex % list.length] ?? problem.visualModel;
  }, [problem, visualIndex]);

  // Strategy Card Handlers [1] - [5]
  const handleStrategyAction = useCallback(
    (action: StrategyActionId, submittedOverride?: string) => {
      if (!problem) return;

      if (action === 'SPLIT' || action === 'MAKE_10' || action === 'FRIENDLY_CHUNKS') {
        playStrategyBeep(soundEnabled);
        setActiveStrategy(action);
        const strat = problem.strategies[action];
        appendLog(action, `${strat.label}: ${strat.transformedExpression} — ${strat.explanation}`, 'cyan');
        return;
      }

      if (action === 'VISUAL_MODEL') {
        playStrategyBeep(soundEnabled);
        const nextIdx = visualIndex + 1;
        setVisualIndex(nextIdx);
        const list = problem.alternateVisuals.length > 0 ? problem.alternateVisuals : [problem.visualModel];
        const nextModel = list[nextIdx % list.length];
        appendLog('VISUAL', `Switched manipulative view to ${nextModel.toUpperCase()}`, 'amber');
        return;
      }

      if (action === 'LOCK_IN') {
        const answerToCheck = (submittedOverride ?? userInput).trim();
        if (!answerToCheck) {
          setFeedback({ tone: 'coral', text: 'Enter or select an answer before locking in!' });
          return;
        }

        const normalizedUser = answerToCheck.toLowerCase();
        const normalizedExpected = problem.answer.toLowerCase();
        const isCorrect =
          normalizedUser === normalizedExpected ||
          (problem.acceptableAnswers ?? []).some((a) => a.toLowerCase() === normalizedUser);

        if (isCorrect) {
          const nextStreak = streak + 1;
          const mult = mode === 'MATH_RUSH' ? getMultiplier(nextStreak) : 1;
          playCorrectChime(soundEnabled, mult);
          const points = 100 * mult;
          setScore((s) => s + points);
          setStreak(nextStreak);
          setBestStreak((b) => Math.max(b, nextStreak));
          setProblemsSolved((p) => p + 1);
          setLastPoints(points);
          setTimeout(() => setLastPoints(null), 900);
          setFeedback({
            tone: 'cyan',
            text: `LOCKED IN! +${points} PTS${mult > 1 ? ` (${mult}x COMBO!)` : ''}`,
          });
          appendLog('LOCK IN ✓', `${problem.expression} → ${answerToCheck} (+${points} pts)`, 'cyan');

          if (activeDetour && currentNode) {
            // Cleared detour!
            setTriggeredDetours((prev) => {
              const copy = { ...prev };
              delete copy[currentNode.id];
              return copy;
            });
            setActiveDetour(null);
            appendLog('DETOUR CLEARED', `Back on main trunk: ${currentNode.shortLabel}`, 'cyan');
            setTimeout(() => loadFreshProblem(currentNode, null), 650);
            return;
          }

          if (currentNode && !completedNodeIds.includes(currentNode.id)) {
            setCompletedNodeIds((prev) => [...prev, currentNode.id]);
            if (mode === 'LOGIC_TREE') {
              setArcadeBreakTitle(currentNode.title);
              setTimeout(() => setArcadeBreakOpen(true), 650);
            }
          }

          // Advance in Math Rush or stay/advance cleanly
          setTimeout(() => {
            if (mode === 'MATH_RUSH' && domainData && domainData.nodes.length > 0) {
              const randomNode = domainData.nodes[Math.floor(Math.random() * domainData.nodes.length)];
              setCurrentNodeId(randomNode.id);
              loadFreshProblem(randomNode, null);
            } else {
              loadFreshProblem(currentNode, null);
            }
          }, 650);
        } else {
          // Wrong answer -> trigger diagnostic detour in Logic Tree Mode!
          playDetourAlert(soundEnabled);
          setStreak(0);
          setFeedback({
            tone: 'coral',
            text: `Not quite (${answerToCheck}). Check the Logic Tree for a diagnostic detour!`,
          });
          appendLog('MISCONCEPTION', `Answered "${answerToCheck}" for ${problem.expression}`, 'coral');

          if (currentNode && !activeDetour) {
            const diagnosedId = problem.diagnoseMisconception?.(answerToCheck);
            const matchedDetour =
              currentNode.detours.find((d) => d.misconceptionId === diagnosedId) ?? currentNode.detours[0];

            if (matchedDetour) {
              setTriggeredDetours((prev) => ({ ...prev, [currentNode.id]: matchedDetour }));
              const logEntry: MisconceptionLogEntry = {
                id: `${Date.now()}`,
                timestamp: Date.now(),
                grade,
                domainId: domainData?.code ?? domainId,
                nodeId: currentNode.id,
                nodeTitle: currentNode.title,
                detourId: matchedDetour.id,
                misconceptionLabel: matchedDetour.misconceptionLabel,
                problemExpression: problem.expression,
                studentAnswer: answerToCheck,
                expectedAnswer: problem.answer,
              };
              setMisconceptions((prev) => [logEntry, ...prev].slice(0, 50));

              if (mode === 'LOGIC_TREE') {
                setActiveDetour(matchedDetour);
                appendLog('DETOUR BRANCH', `Branched to: ${matchedDetour.title}`, 'coral');
              }
            }
          }
        }
      }
    },
    [
      problem,
      visualIndex,
      userInput,
      streak,
      mode,
      activeDetour,
      currentNode,
      completedNodeIds,
      domainData,
      grade,
      domainId,
      soundEnabled,
      appendLog,
      loadFreshProblem,
    ]
  );

  // Keyboard shortcuts 1-5 + Enter
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping = target?.tagName === 'INPUT' && (target as HTMLInputElement).type === 'text';
      if (isTyping) {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleStrategyAction('LOCK_IN');
        }
        return;
      }
      if (e.key === '1') handleStrategyAction('SPLIT');
      else if (e.key === '2') handleStrategyAction('MAKE_10');
      else if (e.key === '3') handleStrategyAction('FRIENDLY_CHUNKS');
      else if (e.key === '4') handleStrategyAction('VISUAL_MODEL');
      else if (e.key === '5' || e.key === 'Enter') {
        e.preventDefault();
        handleStrategyAction('LOCK_IN');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleStrategyAction]);

  const applyStudentState = useCallback((student: StudentAccount) => {
    setPlayerName(student.name);
    setCompletedNodeIds(student.progress.completedNodeIds);
    setBestScore(student.progress.bestScore);
    setBestStreak(student.progress.bestStreak);
    setProblemsSolved(student.progress.problemsSolved);
    setMisconceptions(student.progress.misconceptions);
    setCharacter(student.profile.avatar.base === 'girl' ? 'girl' : 'boy');
    const targetGrade = student.progress.lastGrade || '1';
    setGrade(targetGrade);
    const gData = getGradeCurriculum(targetGrade);
    const firstDom = gData.domains[0];
    if (firstDom) {
      setDomainId(firstDom.id);
      setCurrentNodeId(firstDom.nodes[0]?.id ?? '');
    }
    setActiveDetour(null);
  }, []);

  const handleSignIn = useCallback(
    (params: { name: string; email: string; provider: AuthProvider; password?: string }) => {
      const normalizedEmail = params.email.trim().toLowerCase();
      const existing = accounts.find((a) => a.email === normalizedEmail);
      if (existing) {
        if (params.provider === 'email' && existing.password && params.password !== existing.password) {
          return { ok: false, error: 'Incorrect password for this student account.' };
        }
        setActiveStudentId(existing.id);
        applyStudentState(existing);
        return { ok: true };
      }

      const created = createStudentAccount({
        name: params.name,
        email: normalizedEmail,
        provider: params.provider,
        password: params.password,
        initialAvatarBase: character,
        initialProgress: {
          completedNodeIds: [],
          bestScore: 0,
          bestStreak: 0,
          problemsSolved: 0,
          misconceptions: [],
          lastGrade: grade,
        },
      });
      setAccounts((prev) => [...prev, created]);
      setActiveStudentId(created.id);
      applyStudentState(created);
      return { ok: true };
    },
    [accounts, applyStudentState, character, grade]
  );

  const handleSwitchAccount = useCallback(
    (studentId: string) => {
      const found = accounts.find((a) => a.id === studentId);
      if (!found) return;
      setActiveStudentId(found.id);
      applyStudentState(found);
    },
    [accounts, applyStudentState]
  );

  const handleSignOut = useCallback(() => {
    setActiveStudentId(null);
    setPlayerName('Guest');
    setCompletedNodeIds([]);
    setBestScore(0);
    setBestStreak(0);
    setProblemsSolved(0);
    setMisconceptions([]);
    setScore(0);
    setStreak(0);
    setActiveDetour(null);
    setTriggeredDetours({});
    setGuestProfile(defaultProfile('boy'));
    setCharacter('boy');
    if (domainData?.nodes[0]) {
      setCurrentNodeId(domainData.nodes[0].id);
    }
  }, [domainData]);

  const handleRemoveAccount = useCallback(
    (studentId: string) => {
      setAccounts((prev) => prev.filter((a) => a.id !== studentId));
      if (studentId === activeStudentId) {
        handleSignOut();
      }
    },
    [activeStudentId, handleSignOut]
  );

  const handleSaveProfile = useCallback(
    (newName: string, newProfile: StudentProfile) => {
      setPlayerName(newName);
      setCharacter(newProfile.avatar.base === 'girl' ? 'girl' : 'boy');
      if (activeStudentId) {
        setAccounts((prev) =>
          prev.map((acc) =>
            acc.id === activeStudentId
              ? { ...acc, name: newName, profile: newProfile }
              : acc
          )
        );
      } else {
        setGuestProfile(newProfile);
      }
    },
    [activeStudentId]
  );

  const handleJumpToLesson = useCallback((targetGrade: GradeId, targetDomainId: string, targetNodeId: string) => {
    setGrade(targetGrade);
    setDomainId(targetDomainId);
    setCurrentNodeId(targetNodeId);
    setActiveDetour(null);
    setMode('LOGIC_TREE');
    setStageView('PRACTICE');
  }, []);

  const multiplier = getMultiplier(streak);

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#090d16] cyber-grid text-cyber-text flex flex-col">
      {/* 1A. DEDICATED COMPACT MOBILE HUD (< 768px) */}
      <header className="md:hidden border-b border-cyber-border bg-cyber-panel/95 backdrop-blur px-2.5 py-1.5 sticky top-0 z-30">
        <div className="flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-1.5 min-w-0">
            <Zap className="w-4 h-4 text-cyber-cyan shrink-0" />
            <span className="pixel-header text-[10px] text-cyber-cyan truncate">MATH RUSH</span>
            <span className="px-1.5 py-0.5 rounded bg-cyber-panelAlt border border-cyber-border font-math text-[10px] text-cyber-amber shrink-0">
              {grade === 'K' ? 'K' : `G${grade}`}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {mode === 'MATH_RUSH' && (
              <span
                className={`px-1.5 py-0.5 rounded border font-math text-[11px] font-bold ${
                  timeLeft <= 15
                    ? 'border-cyber-coral text-cyber-coral bg-cyber-coral/15 animate-pulse'
                    : 'border-cyber-amber text-cyber-amber'
                }`}
              >
                {formatTimer(timeLeft)}
              </span>
            )}
            <span className="px-1.5 py-0.5 rounded bg-[#090d16] border border-cyber-border font-math text-[11px] text-cyber-cyan font-bold">
              {score}
            </span>
            <button
              type="button"
              onClick={() => setSignInOpen(true)}
              aria-label="Open Student Sign-In"
              className={`px-2 py-1 rounded border text-[10px] font-math font-bold flex items-center gap-1 ${
                activeStudent
                  ? 'border-cyber-cyan/60 bg-cyber-cyan/15 text-cyber-cyan'
                  : 'border-cyber-amber bg-cyber-amber/20 text-cyber-amber'
              }`}
            >
              {activeStudent ? <User className="w-3 h-3" /> : <LogIn className="w-3 h-3" />}
              {activeStudent ? activeStudent.name.split(' ')[0] : 'SIGN IN'}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle Mobile Controls"
              className={`px-2 py-1 rounded border text-[10px] font-math font-bold flex items-center gap-1 ${
                mobileMenuOpen
                  ? 'border-cyber-cyan bg-cyber-cyan/20 text-cyber-cyan'
                  : 'border-cyber-border bg-[#090d16] text-cyber-text'
              }`}
            >
              {mobileMenuOpen ? <X className="w-3.5 h-3.5" /> : <SlidersHorizontal className="w-3.5 h-3.5" />}
              MENU
            </button>
          </div>
        </div>

        {/* Slim 1-Row Mode Pills on Mobile */}
        <div className="grid grid-cols-3 gap-1 mt-1.5">
          <button
            type="button"
            onClick={() => {
              setMode('LOGIC_TREE');
              setStageView('LESSON');
              setRushActive(false);
            }}
            className={`py-1 rounded text-[10px] font-math font-bold flex items-center justify-center gap-1 ${
              mode === 'LOGIC_TREE' && stageView === 'LESSON'
                ? 'bg-cyber-amber text-[#090d16]'
                : 'bg-[#090d16] text-cyber-muted border border-cyber-border/70'
            }`}
          >
            <BookOpen className="w-3 h-3" />
            LESSON
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('LOGIC_TREE');
              setStageView('PRACTICE');
              setRushActive(false);
            }}
            className={`py-1 rounded text-[10px] font-math font-bold flex items-center justify-center gap-1 ${
              mode === 'LOGIC_TREE' && stageView === 'PRACTICE'
                ? 'bg-cyber-cyan text-[#090d16]'
                : 'bg-[#090d16] text-cyber-muted border border-cyber-border/70'
            }`}
          >
            <GitBranch className="w-3 h-3" />
            PRACTICE
          </button>
          <button
            type="button"
            onClick={startMathRush}
            className={`py-1 rounded text-[10px] font-math font-bold flex items-center justify-center gap-1 ${
              mode === 'MATH_RUSH'
                ? 'bg-cyber-amber text-[#090d16]'
                : 'bg-[#090d16] text-cyber-muted border border-cyber-border/70'
            }`}
          >
            <Timer className="w-3 h-3" />
            90s RUSH
          </button>
        </div>

        {/* Collapsible Mobile Drawer for Grade, Domain, Hero, Support & Tutor */}
        {mobileMenuOpen && (
          <div className="mt-2 pt-2 border-t border-cyber-border space-y-2 text-xs font-math">
            <div className="grid grid-cols-2 gap-1.5">
              <select
                aria-label="Mobile Select Grade"
                value={grade}
                onChange={(e) => handleGradeChange(e.target.value as GradeId)}
                className="bg-[#090d16] border border-cyber-border rounded px-2 py-1.5 text-xs text-cyber-text"
              >
                {ALL_GRADES.map((g) => (
                  <option key={g.grade} value={g.grade}>
                    {g.label} {g.isActive ? '●' : '○'}
                  </option>
                ))}
              </select>
              <select
                aria-label="Mobile Select Domain"
                value={domainData?.id ?? ''}
                onChange={(e) => handleDomainChange(e.target.value)}
                className="bg-[#090d16] border border-cyber-border rounded px-2 py-1.5 text-xs text-cyber-cyan"
              >
                {gradeData.domains.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.code} — {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(true);
                  setMobileMenuOpen(false);
                }}
                className="px-2 py-1 rounded border border-cyber-cyan/50 bg-[#090d16] text-cyber-cyan flex items-center gap-1"
              >
                <PixelAvatar avatar={currentAvatar} size={16} />
                {activeStudent ? activeStudent.name : 'Profile'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setProgressOpen(true);
                  setMobileMenuOpen(false);
                }}
                className="px-2 py-1 rounded border border-cyber-cyan/50 bg-[#090d16] text-cyber-cyan flex items-center gap-1"
              >
                <BarChart3 className="w-3.5 h-3.5" />
                PROGRESS
              </button>
              <button
                type="button"
                onClick={() => {
                  setSignInOpen(true);
                  setMobileMenuOpen(false);
                }}
                className="px-2 py-1 rounded border border-cyber-amber/60 bg-[#090d16] text-cyber-amber flex items-center gap-1"
              >
                <LogIn className="w-3.5 h-3.5" />
                {activeStudent ? 'ACCOUNT' : 'SIGN IN'}
              </button>
              <button
                type="button"
                onClick={() => setTutorMode((v) => !v)}
                className={`px-2 py-1 rounded border flex items-center gap-1 ${
                  tutorMode
                    ? 'border-cyber-amber bg-cyber-amber/20 text-cyber-amber'
                    : 'border-cyber-border bg-[#090d16] text-cyber-muted'
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5" />
                TUTOR {tutorMode ? 'ON' : 'OFF'}
              </button>
              {tutorMode && (
                <button
                  type="button"
                  onClick={() => {
                    setReportOpen(true);
                    setMobileMenuOpen(false);
                  }}
                  className="px-2 py-1 rounded border border-cyber-coral bg-cyber-coral/15 text-cyber-coral"
                >
                  REPORT ({misconceptions.length})
                </button>
              )}
              <button
                type="button"
                onClick={() => setMusicEnabled((m) => !m)}
                className={`px-2 py-1 rounded border flex items-center gap-1 ${
                  musicEnabled
                    ? 'border-cyber-amber bg-cyber-amber/20 text-cyber-amber'
                    : 'border-cyber-border bg-[#090d16] text-cyber-muted'
                }`}
              >
                <Music className="w-3.5 h-3.5" />
                BGM {musicEnabled ? 'ON' : 'OFF'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setLeaderboardOpen(true);
                  setMobileMenuOpen(false);
                }}
                className="px-2 py-1 rounded border border-cyber-border bg-[#090d16] text-cyber-amber flex items-center gap-1"
              >
                <Trophy className="w-3.5 h-3.5" />
                SCORES
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(['dyscalculia', 'dysgraphia', 'dyspraxia'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setAccessProfile((p) => ({ ...p, [k]: !p[k] }))}
                  className={`px-2 py-1 rounded border text-[10px] uppercase ${
                    accessProfile[k]
                      ? 'border-cyber-cyan bg-cyber-cyan/20 text-cyber-cyan font-bold'
                      : 'border-cyber-border bg-[#090d16] text-cyber-muted'
                  }`}
                >
                  {k} {accessProfile[k] ? 'ON' : 'OFF'}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* 1B. DESKTOP & TABLET TOP HUD BAR (>= 768px) */}
      <header className="hidden md:flex border-b border-cyber-border bg-cyber-panel/95 backdrop-blur px-3 py-2 flex-wrap items-center justify-between gap-2 sticky top-0 z-30">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-cyber-cyan/15 border border-cyber-cyan flex items-center justify-center shadow-cyanGlow">
            <Zap className="w-4 h-4 text-cyber-cyan" />
          </div>
          <div>
            <div className="pixel-header text-[11px] sm:text-xs text-cyber-cyan leading-tight">MATH RUSH</div>
            <div className="text-[10px] font-math text-cyber-amber tracking-wider">THE BASIC MATH GUY</div>
          </div>
        </div>

        {/* Mode Switcher & Selectors */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg border border-cyber-border bg-[#090d16] p-0.5">
            <button
              type="button"
              onClick={() => {
                setMode('LOGIC_TREE');
                setStageView('LESSON');
                setRushActive(false);
              }}
              className={`px-2.5 py-1 rounded-md text-xs font-math font-bold flex items-center gap-1 transition ${
                mode === 'LOGIC_TREE' && stageView === 'LESSON'
                  ? 'bg-cyber-amber text-[#090d16] shadow-amberGlow'
                  : 'text-cyber-muted hover:text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              LESSON
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('LOGIC_TREE');
                setStageView('PRACTICE');
                setRushActive(false);
              }}
              className={`px-2.5 py-1 rounded-md text-xs font-math font-bold flex items-center gap-1 transition ${
                mode === 'LOGIC_TREE' && stageView === 'PRACTICE'
                  ? 'bg-cyber-cyan text-[#090d16]'
                  : 'text-cyber-muted hover:text-white'
              }`}
            >
              <GitBranch className="w-3.5 h-3.5" />
              LOGIC TREE
            </button>
            <button
              type="button"
              onClick={startMathRush}
              className={`px-2.5 py-1 rounded-md text-xs font-math font-bold flex items-center gap-1 transition ${
                mode === 'MATH_RUSH'
                  ? 'bg-cyber-amber text-[#090d16]'
                  : 'text-cyber-muted hover:text-white'
              }`}
            >
              <Timer className="w-3.5 h-3.5" />
              MATH RUSH 90s
            </button>
          </div>

          {/* Grade Dropdown K-8 */}
          <select
            aria-label="Select Grade"
            value={grade}
            onChange={(e) => handleGradeChange(e.target.value as GradeId)}
            className="bg-[#090d16] border border-cyber-border rounded-lg px-2.5 py-1.5 text-xs font-math text-cyber-text focus:border-cyber-cyan outline-none"
          >
            {ALL_GRADES.map((g) => (
              <option key={g.grade} value={g.grade}>
                {g.label} {g.isActive ? '● ACTIVE' : '○ READY'}
              </option>
            ))}
          </select>

          {/* Domain Selector */}
          <select
            aria-label="Select Domain"
            value={domainData?.id ?? ''}
            onChange={(e) => handleDomainChange(e.target.value)}
            className="bg-[#090d16] border border-cyber-border rounded-lg px-2.5 py-1.5 text-xs font-math text-cyber-cyan focus:border-cyber-cyan outline-none max-w-[200px]"
          >
            {gradeData.domains.map((d) => (
              <option key={d.id} value={d.id}>
                {d.code} — {d.name}
              </option>
            ))}
          </select>
        </div>

        {/* Score / Timer / Tutor Mode */}
        <div className="flex items-center gap-2 ml-auto sm:ml-0">
          {mode === 'MATH_RUSH' && (
            <div
              className={`px-2.5 py-1 rounded-lg border font-math text-sm font-bold flex items-center gap-1.5 ${
                timeLeft <= 15
                  ? 'border-cyber-coral text-cyber-coral bg-cyber-coral/15 animate-pulse'
                  : 'border-cyber-amber text-cyber-amber bg-cyber-amber/10'
              }`}
            >
              <Timer className="w-4 h-4" />
              {formatTimer(timeLeft)}
            </div>
          )}

          <div className="px-2.5 py-1 rounded-lg border border-cyber-border bg-[#090d16] flex items-center gap-3 font-math text-xs">
            <span>
              SCORE <strong className="text-cyber-cyan">{score}</strong>
            </span>
            <span>
              STREAK <strong className="text-cyber-amber">{streak}</strong>
              {mode === 'MATH_RUSH' && multiplier > 1 && (
                <span className="ml-1 px-1 rounded bg-cyber-amber text-[#090d16] font-bold">{multiplier}x</span>
              )}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setProfileOpen(true)}
            title="Student Profile & Dynamic Avatar Studio"
            className="px-2 py-1 rounded-lg border border-cyber-cyan/50 bg-[#090d16] hover:border-cyber-cyan flex items-center gap-1.5 transition"
          >
            <PixelAvatar avatar={currentAvatar} size={22} />
            <span className="text-[11px] font-math font-bold text-cyber-cyan max-w-[90px] truncate">
              {activeStudent ? activeStudent.name : playerName}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setProgressOpen(true)}
            title="Student Progress Tracker"
            className="px-2 py-1 rounded-lg border border-cyber-cyan/50 bg-[#090d16] hover:border-cyber-cyan text-[11px] font-math font-bold text-cyber-cyan flex items-center gap-1 transition"
          >
            <BarChart3 className="w-3.5 h-3.5" />
            PROGRESS
          </button>

          <button
            type="button"
            onClick={() => setSignInOpen(true)}
            title="Student Sign-In Portal (Google or Email)"
            className={`px-2 py-1 rounded-lg border text-[11px] font-math font-bold flex items-center gap-1 transition ${
              activeStudent
                ? 'border-cyber-cyan/50 bg-cyber-cyan/10 text-cyber-cyan'
                : 'border-cyber-amber/70 bg-cyber-amber/15 text-cyber-amber hover:bg-cyber-amber/25'
            }`}
          >
            {activeStudent ? <User className="w-3.5 h-3.5" /> : <LogIn className="w-3.5 h-3.5" />}
            {activeStudent ? 'ACCOUNT' : 'SIGN IN'}
          </button>

          <button
            type="button"
            onClick={() => setMusicEnabled((m) => !m)}
            title="Toggle 16-bit Arcade Background Music"
            className={`px-2 py-1 rounded-lg border bg-[#090d16] text-[11px] font-math font-bold flex items-center gap-1 transition ${
              musicEnabled
                ? 'border-cyber-amber text-cyber-amber bg-cyber-amber/15'
                : 'border-cyber-border text-cyber-muted hover:text-white'
            }`}
          >
            <Music className="w-3.5 h-3.5" />
            BGM {musicEnabled ? 'ON' : 'OFF'}
          </button>

          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            title="Toggle 16-bit Arcade Sound FX"
            className={`p-1.5 rounded-lg border bg-[#090d16] transition ${
              soundEnabled ? 'border-cyber-cyan/50 text-cyber-cyan' : 'border-cyber-border text-cyber-muted'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setLeaderboardOpen(true)}
            title="Class Leaderboard"
            className="p-1.5 rounded-lg border border-cyber-border bg-[#090d16] text-cyber-amber hover:border-cyber-amber transition"
          >
            <Trophy className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setTutorMode((v) => !v)}
            className={`px-2.5 py-1.5 rounded-lg border text-xs font-math font-bold flex items-center gap-1.5 transition ${
              tutorMode
                ? 'bg-cyber-amber/20 border-cyber-amber text-cyber-amber shadow-amberGlow'
                : 'bg-[#090d16] border-cyber-border text-cyber-muted hover:text-white'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            TUTOR MODE
          </button>

          {tutorMode && (
            <>
              <button
                type="button"
                onClick={() => setTutorDraw((d) => !d)}
                className={`px-2.5 py-1.5 rounded-lg border text-xs font-math font-bold flex items-center gap-1 ${
                  tutorDraw
                    ? 'border-cyber-amber bg-cyber-amber/20 text-cyber-amber'
                    : 'border-cyber-border bg-[#090d16] text-cyber-muted hover:text-white'
                }`}
              >
                <PenTool className="w-3.5 h-3.5" />
                DRAW
              </button>
              <button
                type="button"
                onClick={() => setReportOpen(true)}
                className="px-2.5 py-1.5 rounded-lg border border-cyber-coral/70 bg-cyber-coral/15 text-cyber-coral text-xs font-math font-bold flex items-center gap-1"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                REPORT ({misconceptions.length})
              </button>
            </>
          )}
        </div>
      </header>

      {/* NEURODIVERGENT ACCESSIBILITY & CHARACTER BAR (Desktop & Tablet) */}
      <div className="hidden md:block border-b border-cyber-border/70 bg-[#0b101b] px-3 py-1.5">
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1 text-[10px] font-math text-cyber-muted uppercase">
              <Accessibility className="w-3.5 h-3.5 text-cyber-cyan" />
              Support Modes:
            </span>
            <button
              type="button"
              onClick={() =>
                setAccessProfile((p) => ({ ...p, dyscalculia: !p.dyscalculia }))
              }
              className={`px-2 py-0.5 rounded border text-[11px] font-math transition ${
                accessProfile.dyscalculia
                  ? 'bg-cyber-cyan/20 border-cyber-cyan text-cyber-cyan font-bold'
                  : 'border-cyber-border text-cyber-muted hover:text-white'
              }`}
            >
              DYSCALCULIA {accessProfile.dyscalculia ? 'ON' : 'OFF'}
            </button>
            <button
              type="button"
              onClick={() =>
                setAccessProfile((p) => ({ ...p, dysgraphia: !p.dysgraphia }))
              }
              className={`px-2 py-0.5 rounded border text-[11px] font-math transition ${
                accessProfile.dysgraphia
                  ? 'bg-cyber-amber/20 border-cyber-amber text-cyber-amber font-bold'
                  : 'border-cyber-border text-cyber-muted hover:text-white'
              }`}
            >
              DYSGRAPHIA {accessProfile.dysgraphia ? 'ON' : 'OFF'}
            </button>
            <button
              type="button"
              onClick={() =>
                setAccessProfile((p) => ({ ...p, dyspraxia: !p.dyspraxia }))
              }
              className={`px-2 py-0.5 rounded border text-[11px] font-math transition ${
                accessProfile.dyspraxia
                  ? 'bg-cyber-cyan/20 border-cyber-cyan text-cyber-cyan font-bold'
                  : 'border-cyber-border text-cyber-muted hover:text-white'
              }`}
            >
              DYSPRAXIA {accessProfile.dyspraxia ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="flex items-center gap-2 text-[11px] font-math text-cyber-muted">
            <span>HERO:</span>
            <button
              type="button"
              onClick={() => setCharacter('boy')}
              className={`px-2 py-0.5 rounded border flex items-center gap-1 ${
                character === 'boy'
                  ? 'border-cyber-cyan bg-cyber-cyan/15 text-cyber-cyan font-bold'
                  : 'border-cyber-border text-cyber-muted'
              }`}
            >
              <PixelAvatar character="boy" size={16} />
              Young Boy
            </button>
            <button
              type="button"
              onClick={() => setCharacter('girl')}
              className={`px-2 py-0.5 rounded border flex items-center gap-1 ${
                character === 'girl'
                  ? 'border-cyber-amber bg-cyber-amber/15 text-cyber-amber font-bold'
                  : 'border-cyber-border text-cyber-muted'
              }`}
            >
              <PixelAvatar character="girl" size={16} />
              Young Girl
            </button>
          </div>
        </div>
      </div>

      {/* MAIN FOUR-PANEL ARCADE WORKSPACE (Responsive Mobile / Tablet / Desktop) */}
      <main className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-2.5 sm:gap-3 p-2 sm:p-3 max-w-[1600px] w-full mx-auto">
        {/* LEFT COLUMN: 2. Main Interactive Decomposition Stage + 5. Live Step Log */}
        <section className="md:col-span-7 lg:col-span-8 flex flex-col gap-2.5 sm:gap-3 min-w-0">
          {/* Interactive Decomposition Stage */}
          <div className="flex-1 rounded-xl border border-cyber-border bg-cyber-panel/90 p-3 sm:p-4 lg:p-5 flex flex-col justify-between gap-3 sm:gap-4 relative overflow-hidden">
            <TutorScratchpad active={tutorMode && tutorDraw} />
            {!gradeData.isActive || !problem ? (
              <div className="my-auto text-center py-12 space-y-3">
                <p className="pixel-header text-sm text-cyber-amber">{gradeData.label.toUpperCase()} // READY FOR PLUG-IN</p>
                <p className="font-math text-sm text-cyber-muted max-w-md mx-auto">
                  {gradeData.statusNote}. Select Grades K through 5 in the top dropdown to play full MDE-aligned modules now!
                </p>
              </div>
            ) : stageView === 'LESSON' && currentNode && !activeDetour && mode === 'LOGIC_TREE' ? (
              <VisualLessonPanel
                node={currentNode}
                domainName={domainData?.name ?? ''}
                onStartPractice={() => {
                  setStageView('PRACTICE');
                  appendLog('PRACTICE', `Started practice on ${currentNode.shortLabel}`, 'cyan');
                }}
                onLogInteraction={(msg) => appendLog('LESSON', msg, 'amber')}
              />
            ) : (
              <>
                {/* Problem Header */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {mode === 'LOGIC_TREE' && !activeDetour && (
                      <div className="flex rounded-md border border-cyber-border bg-[#090d16] p-0.5 mr-1">
                        <button
                          type="button"
                          onClick={() => setStageView('LESSON')}
                          className="px-2 py-0.5 rounded text-[10px] font-math text-cyber-muted hover:text-cyber-amber flex items-center gap-1"
                        >
                          <BookOpen className="w-3 h-3" />
                          LESSON
                        </button>
                        <button
                          type="button"
                          className="px-2 py-0.5 rounded text-[10px] font-math bg-cyber-cyan/20 text-cyber-cyan font-bold flex items-center gap-1"
                        >
                          <Dumbbell className="w-3 h-3" />
                          PRACTICE
                        </button>
                      </div>
                    )}
                    <span className="px-2 py-0.5 rounded bg-cyber-cyan/15 border border-cyber-cyan/40 text-cyber-cyan font-math text-xs font-bold">
                      {problem.standardCode}
                    </span>
                    <span className="text-xs font-math text-cyber-muted">
                      {activeDetour ? (
                        <span className="text-cyber-coral font-bold">DETOUR: {activeDetour.title}</span>
                      ) : (
                        currentNode?.title
                      )}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={speakProblem}
                      title="Read Problem Aloud (Dyscalculia & Literacy Support)"
                      className={`px-2 py-1 rounded border text-xs font-math flex items-center gap-1 transition ${
                        accessProfile.dyscalculia
                          ? 'border-cyber-cyan text-cyber-cyan bg-cyber-cyan/10'
                          : 'border-cyber-border text-cyber-muted hover:text-cyber-cyan'
                      }`}
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      READ
                    </button>
                    {tutorMode && (
                      <button
                        type="button"
                        onClick={() => setShowHint((h) => !h)}
                        className="px-2 py-1 rounded border border-cyber-amber/50 text-cyber-amber text-xs font-math flex items-center gap-1 hover:bg-cyber-amber/10"
                      >
                        <Lightbulb className="w-3.5 h-3.5" />
                        {showHint ? 'HIDE HINT' : 'TUTOR HINT'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => loadFreshProblem(currentNode, activeDetour)}
                      title="Generate Fresh Numbers"
                      className="px-2 py-1 rounded border border-cyber-border text-cyber-muted hover:text-cyber-cyan hover:border-cyber-cyan/50 text-xs font-math flex items-center gap-1"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      FRESH #
                    </button>
                  </div>
                </div>

                {/* Problem Prompt & Big Math Typography */}
                <div className="text-center space-y-2">
                  <p
                    className={`text-sm sm:text-base text-cyber-text/90 max-w-2xl mx-auto ${
                      accessProfile.dysgraphia || accessProfile.dyscalculia
                        ? 'tracking-wider leading-relaxed font-medium'
                        : ''
                    }`}
                  >
                    {problem.prompt}
                  </p>
                  <div
                    className={`math-display text-2xl sm:text-4xl lg:text-5xl font-extrabold text-cyber-cyan drop-shadow-[0_0_12px_rgba(0,245,212,0.25)] ${
                      accessProfile.dysgraphia || accessProfile.dyscalculia
                        ? 'tracking-[0.14em]'
                        : 'tracking-tight'
                    }`}
                  >
                    {activeStrategy && activeStrategy !== 'VISUAL_MODEL' && activeStrategy !== 'LOCK_IN'
                      ? problem.strategies[activeStrategy].transformedExpression
                      : problem.expression}
                  </div>
                  {activeStrategy && activeStrategy !== 'VISUAL_MODEL' && activeStrategy !== 'LOCK_IN' && (
                    <div className="text-xs font-math text-cyber-amber">
                      {problem.strategies[activeStrategy].label}: {problem.strategies[activeStrategy].explanation}
                    </div>
                  )}
                </div>

                {/* Interactive Visual Manipulative Canvas */}
                <div className="rounded-xl border border-cyber-border/80 bg-[#090d16]/70 p-3 sm:p-4 flex flex-col items-center justify-center min-h-[160px]">
                  <ManipulativeCanvas
                    model={activeVisualModel}
                    data={problem.visualData}
                    activeStrategy={activeStrategy}
                    onLogInteraction={(msg) => appendLog('MODEL', msg, 'muted')}
                  />
                </div>

                {/* NEXT STEP Prompt & Tutor Hint */}
                <div className="space-y-2">
                  <div className="px-3 py-2 rounded-lg border border-cyber-cyan/30 bg-cyber-cyan/5 flex items-center gap-2 text-xs font-math">
                    <span className="pixel-header text-[9px] text-cyber-cyan shrink-0">NEXT STEP:</span>
                    <span className="text-cyber-text">{problem.nextStepPrompt}</span>
                  </div>
                  {showHint && (
                    <div className="px-3 py-2 rounded-lg border border-cyber-amber/40 bg-cyber-amber/10 text-xs font-math text-cyber-amber">
                      HINT: {problem.hint} {currentNode ? `(${currentNode.tutorTip})` : ''}
                    </div>
                  )}
                </div>

                {/* Answer Controls (Choice Buttons + Numeric Input + Dysgraphia/Dyspraxia Tap Pad) */}
                <div className="flex flex-col items-center gap-3">
                  {problem.choices && (
                    <div
                      className={`flex flex-wrap items-center justify-center w-full ${
                        accessProfile.dyspraxia ? 'gap-3.5' : 'gap-2.5'
                      }`}
                    >
                      {problem.choices.map((choice) => {
                        const selected = userInput === choice;
                        return (
                          <button
                            key={choice}
                            type="button"
                            onClick={() => {
                              setUserInput(choice);
                              handleStrategyAction('LOCK_IN', choice);
                            }}
                            className={`rounded-lg border font-math text-lg font-bold transition-all ${
                              accessProfile.dyspraxia
                                ? 'min-w-[110px] min-h-[56px] px-5 py-3 text-xl'
                                : 'min-w-[84px] px-4 py-2.5'
                            } ${
                              selected
                                ? 'bg-cyber-cyan text-[#090d16] border-cyber-cyan shadow-cyanGlow'
                                : 'bg-cyber-panelAlt border-cyber-border text-cyber-text hover:border-cyber-cyan hover:text-cyber-cyan'
                            }`}
                          >
                            {choice}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {problem.inputMode === 'number' && (
                    <div className="flex flex-col items-center gap-2 w-full max-w-xs">
                      <input
                        type="text"
                        inputMode="numeric"
                        value={userInput}
                        onChange={(e) => setUserInput(e.target.value)}
                        placeholder="Type or tap answer..."
                        className="w-full bg-[#090d16] border-2 border-cyber-border focus:border-cyber-cyan rounded-lg px-3 py-2 font-math text-xl text-center text-cyber-cyan outline-none tracking-widest"
                      />
                      {(accessProfile.dysgraphia || accessProfile.dyspraxia) && (
                        <div className="grid grid-cols-6 gap-1.5 w-full">
                          {['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', 'CLR'].map((k) => (
                            <button
                              key={k}
                              type="button"
                              onClick={() => {
                                if (k === 'CLR') setUserInput('');
                                else if (k === '⌫') setUserInput((v) => v.slice(0, -1));
                                else setUserInput((v) => v + k);
                              }}
                              className={`rounded border border-cyber-border bg-cyber-panelAlt hover:border-cyber-cyan font-math font-bold text-cyber-text ${
                                accessProfile.dyspraxia ? 'min-h-[46px] text-base' : 'py-2 text-sm'
                              }`}
                            >
                              {k}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {feedback && (
                    <div
                      className={`text-xs font-math font-bold px-3 py-1.5 rounded-lg border ${
                        feedback.tone === 'cyan'
                          ? 'border-cyber-cyan/60 bg-cyber-cyan/15 text-cyber-cyan'
                          : 'border-cyber-coral/60 bg-cyber-coral/15 text-cyber-coral'
                      }`}
                    >
                      {feedback.text}
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Math Rush 90s Overlay when finished */}
            {mode === 'MATH_RUSH' && rushFinished && (
              <div className="absolute inset-0 bg-[#090d16]/92 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center gap-4 z-20">
                <Trophy className="w-10 h-10 text-cyber-amber" />
                <h3 className="pixel-header text-base text-cyber-amber">TIME&apos;S UP! // 90s COMPLETE</h3>
                <div className="font-math text-3xl font-bold text-cyber-cyan">{score} PTS</div>
                <p className="text-xs font-math text-cyber-muted">
                  Best Streak: {bestStreak}x • Personal Best: {bestScore} PTS
                </p>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    placeholder="Your Name"
                    className="bg-cyber-panel border border-cyber-border rounded-lg px-3 py-1.5 text-xs font-math text-white"
                  />
                  <button
                    type="button"
                    onClick={startMathRush}
                    className="px-4 py-2 rounded-lg bg-cyber-amber text-[#090d16] font-math text-xs font-bold"
                  >
                    PLAY AGAIN
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* 5. BOTTOM-LEFT MASTERY PROGRESS & RANK BAR */}
          <MasteryProgressBar
            domainCode={domainData?.code ?? ''}
            nodes={domainData?.nodes ?? []}
            completedNodeIds={completedNodeIds}
            totalCompletedCount={completedNodeIds.length}
            streak={streak}
          />
        </section>

        {/* 3. RIGHT PANEL (LOGIC TREE MAP) */}
        <aside className="md:col-span-5 lg:col-span-4 rounded-xl border border-cyber-border bg-cyber-panel/90 overflow-hidden flex flex-col min-h-[260px] max-h-[340px] md:max-h-[calc(100vh-175px)]">
          <LogicTreeMap
            domainCode={domainData?.code ?? ''}
            nodes={domainData?.nodes ?? []}
            currentNodeId={currentNode?.id ?? ''}
            activeDetour={activeDetour}
            completedNodeIds={completedNodeIds}
            triggeredDetours={triggeredDetours}
            tutorMode={tutorMode}
            character={character}
            lastPoints={lastPoints}
            onSelectNode={(nodeId) => {
              setCurrentNodeId(nodeId);
              setActiveDetour(null);
              if (mode === 'LOGIC_TREE') setStageView('LESSON');
              appendLog('JUMP', `Moved HEAD to node ${nodeId}`, 'amber');
            }}
            onSelectDetour={(nodeId, detour) => {
              setCurrentNodeId(nodeId);
              setActiveDetour(detour);
              setStageView('PRACTICE');
              appendLog('DETOUR', `Entered diagnostic detour: ${detour.title}`, 'coral');
            }}
          />
        </aside>
      </main>

      {/* 4. BOTTOM ACTION DOCK (5 STRATEGY CARDS, KEYS 1-5) — Single slim row on mobile */}
      <footer className="border-t border-cyber-border bg-cyber-panel/95 px-1.5 sm:px-3 py-1.5 sm:py-2 sticky bottom-0 z-30">
        <div className="max-w-[1600px] mx-auto grid grid-cols-5 gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => handleStrategyAction('SPLIT')}
            className={`px-1.5 sm:px-3 py-1.5 sm:py-2 rounded-lg border text-center sm:text-left transition flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-0.5 sm:gap-2 ${
              activeStrategy === 'SPLIT'
                ? 'bg-cyber-cyan/20 border-cyber-cyan shadow-cyanGlow'
                : 'bg-[#090d16] border-cyber-border hover:border-cyber-cyan/60'
            }`}
          >
            <span className="hidden sm:inline px-1.5 py-0.5 rounded bg-cyber-panelAlt border border-cyber-border font-math text-xs font-bold text-cyber-cyan">
              1
            </span>
            <Layers className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-cyber-cyan shrink-0" />
            <div className="min-w-0">
              <div className="pixel-header text-[7px] sm:text-[9px] text-cyber-cyan truncate">SPLIT</div>
              <div className="hidden sm:block text-[10px] font-math text-cyber-muted truncate">Place Value / Frame</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleStrategyAction('MAKE_10')}
            className={`px-1.5 sm:px-3 py-1.5 sm:py-2 rounded-lg border text-center sm:text-left transition flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-0.5 sm:gap-2 ${
              activeStrategy === 'MAKE_10'
                ? 'bg-cyber-amber/20 border-cyber-amber shadow-amberGlow'
                : 'bg-[#090d16] border-cyber-border hover:border-cyber-amber/60'
            }`}
          >
            <span className="hidden sm:inline px-1.5 py-0.5 rounded bg-cyber-panelAlt border border-cyber-border font-math text-xs font-bold text-cyber-amber">
              2
            </span>
            <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-cyber-amber shrink-0" />
            <div className="min-w-0">
              <div className="pixel-header text-[7px] sm:text-[9px] text-cyber-amber truncate">MAKE 10</div>
              <div className="hidden sm:block text-[10px] font-math text-cyber-muted truncate">Shift / Benchmark</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleStrategyAction('FRIENDLY_CHUNKS')}
            className={`px-1.5 sm:px-3 py-1.5 sm:py-2 rounded-lg border text-center sm:text-left transition flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-0.5 sm:gap-2 ${
              activeStrategy === 'FRIENDLY_CHUNKS'
                ? 'bg-cyber-cyan/20 border-cyber-cyan shadow-cyanGlow'
                : 'bg-[#090d16] border-cyber-border hover:border-cyber-cyan/60'
            }`}
          >
            <span className="hidden sm:inline px-1.5 py-0.5 rounded bg-cyber-panelAlt border border-cyber-border font-math text-xs font-bold text-cyber-cyan">
              3
            </span>
            <Grid className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-cyber-cyan shrink-0" />
            <div className="min-w-0">
              <div className="pixel-header text-[7px] sm:text-[9px] text-cyber-cyan truncate">CHUNKS</div>
              <div className="hidden sm:block text-[10px] font-math text-cyber-muted truncate">2s, 5s, 10s Parts</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleStrategyAction('VISUAL_MODEL')}
            className="px-1.5 sm:px-3 py-1.5 sm:py-2 rounded-lg border bg-[#090d16] border-cyber-border hover:border-cyber-amber/60 text-center sm:text-left transition flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-0.5 sm:gap-2"
          >
            <span className="hidden sm:inline px-1.5 py-0.5 rounded bg-cyber-panelAlt border border-cyber-border font-math text-xs font-bold text-cyber-amber">
              4
            </span>
            <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-cyber-amber shrink-0" />
            <div className="min-w-0">
              <div className="pixel-header text-[7px] sm:text-[9px] text-cyber-amber truncate">VISUAL</div>
              <div className="hidden sm:block text-[10px] font-math text-cyber-muted truncate">Toggle Model</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleStrategyAction('LOCK_IN')}
            className="px-1.5 sm:px-3 py-1.5 sm:py-2 rounded-lg border border-cyber-cyan bg-cyber-cyan/20 hover:bg-cyber-cyan/30 shadow-cyanGlow text-center sm:text-left transition flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-0.5 sm:gap-2"
          >
            <span className="hidden sm:inline px-1.5 py-0.5 rounded bg-cyber-cyan text-[#090d16] font-math text-xs font-bold">
              5
            </span>
            <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-cyber-cyan shrink-0" />
            <div className="min-w-0">
              <div className="pixel-header text-[7px] sm:text-[9px] text-cyber-cyan truncate">LOCK IN</div>
              <div className="hidden sm:block text-[10px] font-math text-cyber-text/80 truncate">Submit Answer</div>
            </div>
          </button>
        </div>
      </footer>

      {/* Modals */}
      <TutorReportModal
        isOpen={reportOpen}
        onClose={() => setReportOpen(false)}
        entries={misconceptions}
        onClear={() => setMisconceptions([])}
        onJumpToMisconception={(entry) => {
          setGrade(entry.grade);
          const g = getGradeCurriculum(entry.grade);
          const dom = g.domains.find((d) => d.code === entry.domainId || d.id === entry.domainId) ?? g.domains[0];
          if (dom) {
            setDomainId(dom.id);
            setCurrentNodeId(entry.nodeId);
            setActiveDetour(null);
            appendLog('TUTOR JUMP', `Jumped to ${entry.nodeTitle}`, 'amber');
          }
        }}
      />

      <LeaderboardModal
        isOpen={leaderboardOpen}
        onClose={() => setLeaderboardOpen(false)}
        bestScore={bestScore}
        entries={leaderboard}
      />

      <SignInModal
        isOpen={signInOpen}
        onClose={() => setSignInOpen(false)}
        accounts={accounts}
        activeStudent={activeStudent}
        onSignIn={handleSignIn}
        onSwitchAccount={handleSwitchAccount}
        onSignOut={handleSignOut}
        onRemoveAccount={handleRemoveAccount}
      />

      <StudentProfileModal
        isOpen={profileOpen}
        onClose={() => setProfileOpen(false)}
        accounts={accounts}
        activeStudent={activeStudent}
        guestName={playerName}
        guestProfile={guestProfile}
        onSaveProfile={handleSaveProfile}
        onOpenSignIn={() => setSignInOpen(true)}
        onRemoveAccount={handleRemoveAccount}
      />

      <ProgressTrackerModal
        isOpen={progressOpen}
        onClose={() => setProgressOpen(false)}
        activeStudent={activeStudent}
        guestName={playerName}
        guestProfile={guestProfile}
        currentGrade={grade}
        completedNodeIds={completedNodeIds}
        bestScore={bestScore}
        bestStreak={bestStreak}
        problemsSolved={problemsSolved}
        onJumpToLesson={handleJumpToLesson}
      />

      <ArcadeBreakModal
        isOpen={arcadeBreakOpen}
        lessonTitle={arcadeBreakTitle}
        onClose={() => setArcadeBreakOpen(false)}
      />
    </div>
  );
}

export default App;
