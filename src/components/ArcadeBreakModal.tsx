import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  X,
  Gamepad2,
  Timer,
  Trophy,
  RotateCcw,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Zap,
} from 'lucide-react';

export type ArcadeGameId =
  | 'brick-breaker'
  | 'space-invaders'
  | 'snake'
  | 'runner'
  | 'dodge';

interface GameMeta {
  id: ArcadeGameId;
  title: string;
  subtitle: string;
  controls: string;
  color: string;
}

const GAMES: GameMeta[] = [
  {
    id: 'brick-breaker',
    title: 'Brick Breaker',
    subtitle: 'Arkanoid / Breakout',
    controls: '← → Move Paddle',
    color: 'text-cyber-cyan border-cyber-cyan/50',
  },
  {
    id: 'space-invaders',
    title: 'Space Invaders',
    subtitle: 'Galactic Blaster',
    controls: '← → Move · Space Fire',
    color: 'text-cyber-amber border-cyber-amber/50',
  },
  {
    id: 'snake',
    title: 'Neon Snake',
    subtitle: 'Arcade Nibbler',
    controls: '↑ ↓ ← → Steer',
    color: 'text-lime-400 border-lime-400/50',
  },
  {
    id: 'runner',
    title: 'Cyber Runner',
    subtitle: 'Mario-Style Jump',
    controls: '↑ or Space Jump',
    color: 'text-cyber-coral border-cyber-coral/50',
  },
  {
    id: 'dodge',
    title: 'Astro Dodge',
    subtitle: 'Meteor Weave',
    controls: '← → Dodge Meteors',
    color: 'text-purple-400 border-purple-400/50',
  },
];

interface ArcadeBreakModalProps {
  isOpen: boolean;
  lessonTitle: string;
  onClose: () => void;
}

const CANVAS_W = 420;
const CANVAS_H = 300;
const BREAK_SECONDS = 300; // 5 minutes

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export const ArcadeBreakModal: React.FC<ArcadeBreakModalProps> = ({
  isOpen,
  lessonTitle,
  onClose,
}) => {
  const [selectedGame, setSelectedGame] = useState<ArcadeGameId | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(BREAK_SECONDS);
  const [gameScore, setGameScore] = useState<number>(0);
  const [bestArcadeScore, setBestArcadeScore] = useState<number>(0);
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [runSeed, setRunSeed] = useState<number>(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const keysRef = useRef<Record<string, boolean>>({});
  const snakeDirRef = useRef<{ dx: number; dy: number }>({ dx: 1, dy: 0 });
  const jumpQueuedRef = useRef<boolean>(false);
  const fireQueuedRef = useRef<boolean>(false);

  // Reset 5-minute timer whenever modal opens
  useEffect(() => {
    if (isOpen) {
      setTimeLeft(BREAK_SECONDS);
      setSelectedGame(null);
      setGameScore(0);
      setGameOver(false);
    }
  }, [isOpen]);

  // 5-minute countdown
  useEffect(() => {
    if (!isOpen || timeLeft <= 0) return;
    const id = window.setInterval(() => {
      setTimeLeft((t) => Math.max(0, t - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [isOpen, timeLeft]);

  const timeExpired = timeLeft <= 0;

  // Update high score
  useEffect(() => {
    if (gameScore > bestArcadeScore) {
      setBestArcadeScore(gameScore);
    }
  }, [gameScore, bestArcadeScore]);

  const startGame = useCallback((id: ArcadeGameId) => {
    setSelectedGame(id);
    setGameScore(0);
    setGameOver(false);
    snakeDirRef.current = { dx: 1, dy: 0 };
    jumpQueuedRef.current = false;
    fireQueuedRef.current = false;
    keysRef.current = {};
    setRunSeed((s) => s + 1);
  }, []);

  // Keyboard listener
  useEffect(() => {
    if (!isOpen || !selectedGame) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(k)) {
        e.preventDefault();
      }
      keysRef.current[k] = true;

      if (k === ' ' || k === 'ArrowUp' || k === 'w' || k === 'W') {
        jumpQueuedRef.current = true;
      }
      if (k === ' ') {
        fireQueuedRef.current = true;
      }

      if (selectedGame === 'snake') {
        const cur = snakeDirRef.current;
        if ((k === 'ArrowUp' || k === 'w' || k === 'W') && cur.dy !== 1) {
          snakeDirRef.current = { dx: 0, dy: -1 };
        } else if ((k === 'ArrowDown' || k === 's' || k === 'S') && cur.dy !== -1) {
          snakeDirRef.current = { dx: 0, dy: 1 };
        } else if ((k === 'ArrowLeft' || k === 'a' || k === 'A') && cur.dx !== 1) {
          snakeDirRef.current = { dx: -1, dy: 0 };
        } else if ((k === 'ArrowRight' || k === 'd' || k === 'D') && cur.dx !== -1) {
          snakeDirRef.current = { dx: 1, dy: 0 };
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.key] = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [isOpen, selectedGame]);

  // Main Canvas Game Loop
  useEffect(() => {
    if (!isOpen || !selectedGame || timeExpired || gameOver) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let frame = 0;

    // 1. Brick Breaker State
    let paddleX = CANVAS_W / 2 - 36;
    const paddleW = 72;
    let ballX = CANVAS_W / 2;
    let ballY = CANVAS_H - 40;
    let ballVX = 2.6;
    let ballVY = -2.8;
    const bricks: Array<{ x: number; y: number; w: number; h: number; alive: boolean; color: string }> = [];
    const brickColors = ['#ff4d6d', '#ffb703', '#00f5d4', '#a855f7'];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 8; c++) {
        bricks.push({
          x: 18 + c * 48,
          y: 26 + r * 20,
          w: 44,
          h: 14,
          alive: true,
          color: brickColors[r % brickColors.length],
        });
      }
    }

    // 2. Space Invaders State
    let shipX = CANVAS_W / 2 - 14;
    const lasers: Array<{ x: number; y: number }> = [];
    const enemyLasers: Array<{ x: number; y: number }> = [];
    const aliens: Array<{ x: number; y: number; alive: boolean }> = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 8; c++) {
        aliens.push({ x: 40 + c * 42, y: 28 + r * 28, alive: true });
      }
    }
    let alienDir = 1;
    let lastFireFrame = -20;

    // 3. Snake State
    const cell = 15;
    const cols = Math.floor(CANVAS_W / cell);
    const rows = Math.floor(CANVAS_H / cell);
    const snake: Array<{ x: number; y: number }> = [
      { x: 10, y: 10 },
      { x: 9, y: 10 },
      { x: 8, y: 10 },
    ];
    let food = { x: 18, y: 10 };

    // 4. Cyber Runner State
    let runnerY = CANVAS_H - 52;
    let runnerVY = 0;
    const groundY = CANVAS_H - 30;
    const obstacles: Array<{ x: number; w: number; h: number }> = [];
    const coins: Array<{ x: number; y: number; taken: boolean }> = [];

    // 5. Astro Dodge State
    let dodgeX = CANVAS_W / 2 - 12;
    const meteors: Array<{ x: number; y: number; speed: number; size: number; isStar: boolean }> = [];

    const triggerGameOver = () => {
      setGameOver(true);
    };

    const tick = () => {
      frame += 1;
      const keys = keysRef.current;
      const left = keys.ArrowLeft || keys.a || keys.A;
      const right = keys.ArrowRight || keys.d || keys.D;

      // Clear background
      ctx.fillStyle = '#090d16';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Subtle retro grid
      ctx.strokeStyle = 'rgba(0, 245, 212, 0.06)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < CANVAS_W; gx += 30) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, CANVAS_H);
        ctx.stroke();
      }

      if (selectedGame === 'brick-breaker') {
        if (left) paddleX = Math.max(8, paddleX - 5);
        if (right) paddleX = Math.min(CANVAS_W - paddleW - 8, paddleX + 5);

        ballX += ballVX;
        ballY += ballVY;

        if (ballX <= 6 || ballX >= CANVAS_W - 6) ballVX *= -1;
        if (ballY <= 6) ballVY *= -1;

        // Paddle bounce
        if (
          ballY >= CANVAS_H - 26 &&
          ballY <= CANVAS_H - 14 &&
          ballX >= paddleX &&
          ballX <= paddleX + paddleW &&
          ballVY > 0
        ) {
          ballVY *= -1;
          const hitOffset = (ballX - (paddleX + paddleW / 2)) / (paddleW / 2);
          ballVX = hitOffset * 3.8;
        }

        // Bricks collision
        let remaining = 0;
        for (const b of bricks) {
          if (!b.alive) continue;
          remaining += 1;
          if (ballX >= b.x && ballX <= b.x + b.w && ballY >= b.y && ballY <= b.y + b.h) {
            b.alive = false;
            ballVY *= -1;
            setGameScore((s) => s + 25);
          }
          if (b.alive) {
            ctx.fillStyle = b.color;
            ctx.fillRect(b.x, b.y, b.w, b.h);
          }
        }
        if (remaining === 0) {
          for (const b of bricks) b.alive = true;
          setGameScore((s) => s + 100);
        }

        if (ballY > CANVAS_H + 10) {
          triggerGameOver();
          return;
        }

        // Draw paddle & ball
        ctx.fillStyle = '#00f5d4';
        ctx.fillRect(paddleX, CANVAS_H - 20, paddleW, 8);
        ctx.fillStyle = '#ffb703';
        ctx.beginPath();
        ctx.arc(ballX, ballY, 6, 0, Math.PI * 2);
        ctx.fill();
      } else if (selectedGame === 'space-invaders') {
        if (left) shipX = Math.max(10, shipX - 4.5);
        if (right) shipX = Math.min(CANVAS_W - 38, shipX + 4.5);

        if ((keys[' '] || fireQueuedRef.current) && frame - lastFireFrame > 14) {
          lasers.push({ x: shipX + 13, y: CANVAS_H - 34 });
          lastFireFrame = frame;
          fireQueuedRef.current = false;
        }

        // Move player lasers
        for (let i = lasers.length - 1; i >= 0; i--) {
          lasers[i].y -= 6;
          if (lasers[i].y < 0) lasers.splice(i, 1);
        }

        // Move aliens
        let hitEdge = false;
        for (const a of aliens) {
          if (!a.alive) continue;
          a.x += alienDir * 0.7;
          if (a.x < 12 || a.x > CANVAS_W - 32) hitEdge = true;
        }
        if (hitEdge) {
          alienDir *= -1;
          for (const a of aliens) a.y += 10;
        }

        // Random alien shot
        if (frame % 45 === 0) {
          const aliveAliens = aliens.filter((a) => a.alive);
          if (aliveAliens.length > 0) {
            const shooter = aliveAliens[Math.floor(Math.random() * aliveAliens.length)];
            enemyLasers.push({ x: shooter.x + 10, y: shooter.y + 14 });
          }
        }

        // Collisions
        for (let li = lasers.length - 1; li >= 0; li--) {
          const l = lasers[li];
          for (const a of aliens) {
            if (a.alive && l.x >= a.x && l.x <= a.x + 22 && l.y >= a.y && l.y <= a.y + 16) {
              a.alive = false;
              lasers.splice(li, 1);
              setGameScore((s) => s + 30);
              break;
            }
          }
        }

        // Respawn wave if cleared
        if (aliens.every((a) => !a.alive)) {
          aliens.forEach((a, idx) => {
            a.alive = true;
            a.x = 40 + (idx % 8) * 42;
            a.y = 28 + Math.floor(idx / 8) * 28;
          });
          setGameScore((s) => s + 150);
        }

        // Enemy lasers vs ship
        for (let i = enemyLasers.length - 1; i >= 0; i--) {
          enemyLasers[i].y += 3.5;
          const el = enemyLasers[i];
          if (
            el.x >= shipX &&
            el.x <= shipX + 28 &&
            el.y >= CANVAS_H - 28 &&
            el.y <= CANVAS_H - 12
          ) {
            triggerGameOver();
            return;
          }
          if (el.y > CANVAS_H) enemyLasers.splice(i, 1);
        }

        if (aliens.some((a) => a.alive && a.y >= CANVAS_H - 42)) {
          triggerGameOver();
          return;
        }

        // Draw aliens
        ctx.fillStyle = '#ff4d6d';
        for (const a of aliens) {
          if (!a.alive) continue;
          ctx.fillRect(a.x, a.y, 22, 14);
          ctx.fillStyle = '#090d16';
          ctx.fillRect(a.x + 4, a.y + 4, 4, 4);
          ctx.fillRect(a.x + 14, a.y + 4, 4, 4);
          ctx.fillStyle = '#ff4d6d';
        }

        // Draw lasers
        ctx.fillStyle = '#00f5d4';
        for (const l of lasers) ctx.fillRect(l.x, l.y, 3, 10);
        ctx.fillStyle = '#ffb703';
        for (const el of enemyLasers) ctx.fillRect(el.x, el.y, 3, 9);

        // Draw ship
        ctx.fillStyle = '#00f5d4';
        ctx.fillRect(shipX, CANVAS_H - 22, 28, 10);
        ctx.fillRect(shipX + 10, CANVAS_H - 28, 8, 6);
      } else if (selectedGame === 'snake') {
        if (frame % 7 === 0) {
          const head = {
            x: snake[0].x + snakeDirRef.current.dx,
            y: snake[0].y + snakeDirRef.current.dy,
          };
          if (
            head.x < 0 ||
            head.x >= cols ||
            head.y < 0 ||
            head.y >= rows ||
            snake.some((seg) => seg.x === head.x && seg.y === head.y)
          ) {
            triggerGameOver();
            return;
          }
          snake.unshift(head);
          if (head.x === food.x && head.y === food.y) {
            setGameScore((s) => s + 20);
            food = {
              x: Math.floor(Math.random() * cols),
              y: Math.floor(Math.random() * rows),
            };
          } else {
            snake.pop();
          }
        }

        // Draw food
        ctx.fillStyle = '#ffb703';
        ctx.fillRect(food.x * cell + 2, food.y * cell + 2, cell - 4, cell - 4);

        // Draw snake
        snake.forEach((seg, idx) => {
          ctx.fillStyle = idx === 0 ? '#00f5d4' : '#84cc16';
          ctx.fillRect(seg.x * cell + 1, seg.y * cell + 1, cell - 2, cell - 2);
        });
      } else if (selectedGame === 'runner') {
        if ((jumpQueuedRef.current || keys[' '] || keys.ArrowUp) && runnerY >= groundY - 22) {
          runnerVY = -9.5;
          jumpQueuedRef.current = false;
        }
        runnerVY += 0.48;
        runnerY += runnerVY;
        if (runnerY > groundY - 22) {
          runnerY = groundY - 22;
          runnerVY = 0;
        }

        if (frame % 75 === 0) {
          obstacles.push({ x: CANVAS_W + 10, w: 16, h: 22 + Math.floor(Math.random() * 14) });
        }
        if (frame % 55 === 0) {
          coins.push({ x: CANVAS_W + 10, y: groundY - 58 - Math.random() * 35, taken: false });
        }

        for (let i = obstacles.length - 1; i >= 0; i--) {
          obstacles[i].x -= 4.2;
          const o = obstacles[i];
          if (
            58 + 18 > o.x &&
            58 < o.x + o.w &&
            runnerY + 22 > groundY - o.h
          ) {
            triggerGameOver();
            return;
          }
          if (o.x < -30) {
            obstacles.splice(i, 1);
            setGameScore((s) => s + 10);
          }
        }

        for (let i = coins.length - 1; i >= 0; i--) {
          coins[i].x -= 4.2;
          const c = coins[i];
          if (!c.taken && Math.abs(67 - c.x) < 18 && Math.abs(runnerY + 11 - c.y) < 18) {
            c.taken = true;
            setGameScore((s) => s + 25);
          }
          if (c.x < -20) coins.splice(i, 1);
        }

        // Ground
        ctx.fillStyle = '#1e2c45';
        ctx.fillRect(0, groundY, CANVAS_W, 30);
        ctx.fillStyle = '#00f5d4';
        ctx.fillRect(0, groundY, CANVAS_W, 2);

        // Obstacles
        ctx.fillStyle = '#ff4d6d';
        for (const o of obstacles) {
          ctx.fillRect(o.x, groundY - o.h, o.w, o.h);
        }

        // Coins
        ctx.fillStyle = '#ffb703';
        for (const c of coins) {
          if (!c.taken) {
            ctx.beginPath();
            ctx.arc(c.x, c.y, 7, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Runner character
        ctx.fillStyle = '#00f5d4';
        ctx.fillRect(58, runnerY, 20, 22);
        ctx.fillStyle = '#ffb703';
        ctx.fillRect(62, runnerY + 4, 12, 5);
      } else if (selectedGame === 'dodge') {
        if (left) dodgeX = Math.max(8, dodgeX - 5);
        if (right) dodgeX = Math.min(CANVAS_W - 32, dodgeX + 5);

        if (frame % 18 === 0) {
          meteors.push({
            x: 10 + Math.random() * (CANVAS_W - 30),
            y: -20,
            speed: 2.5 + Math.random() * 2.5,
            size: 16,
            isStar: Math.random() < 0.25,
          });
        }

        for (let i = meteors.length - 1; i >= 0; i--) {
          const m = meteors[i];
          m.y += m.speed;
          const hit =
            dodgeX < m.x + m.size &&
            dodgeX + 24 > m.x &&
            CANVAS_H - 34 < m.y + m.size &&
            CANVAS_H - 12 > m.y;

          if (hit) {
            if (m.isStar) {
              setGameScore((s) => s + 35);
              meteors.splice(i, 1);
              continue;
            } else {
              triggerGameOver();
              return;
            }
          }
          if (m.y > CANVAS_H + 20) {
            if (!m.isStar) setGameScore((s) => s + 5);
            meteors.splice(i, 1);
          }
        }

        for (const m of meteors) {
          ctx.fillStyle = m.isStar ? '#ffb703' : '#ff4d6d';
          ctx.fillRect(m.x, m.y, m.size, m.size);
        }

        // Ship
        ctx.fillStyle = '#a855f7';
        ctx.fillRect(dodgeX, CANVAS_H - 30, 24, 14);
        ctx.fillStyle = '#00f5d4';
        ctx.fillRect(dodgeX + 8, CANVAS_H - 36, 8, 6);
      }

      animId = window.requestAnimationFrame(tick);
    };

    animId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(animId);
  }, [isOpen, selectedGame, timeExpired, gameOver, runSeed]);

  if (!isOpen) return null;

  const activeMeta = GAMES.find((g) => g.id === selectedGame);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3">
      <div className="w-full max-w-2xl rounded-2xl border border-cyber-amber/60 bg-[#0d1424] text-cyber-text shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-cyber-border bg-cyber-panel shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Gamepad2 className="w-5 h-5 text-cyber-amber shrink-0" />
            <div className="min-w-0">
              <div className="pixel-header text-[11px] text-cyber-amber truncate">
                5:00 ARCADE REWARD BREAK
              </div>
              <div className="text-[11px] font-math text-cyber-cyan truncate">
                Lesson Mastered: {lessonTitle}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div
              className={`px-2.5 py-1 rounded-lg border font-math text-sm font-bold flex items-center gap-1.5 ${
                timeLeft <= 30
                  ? 'border-cyber-coral text-cyber-coral bg-cyber-coral/15 animate-pulse'
                  : 'border-cyber-cyan text-cyber-cyan bg-cyber-cyan/10'
              }`}
            >
              <Timer className="w-4 h-4" />
              {formatClock(timeLeft)}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-2.5 py-1 rounded-lg border border-cyber-border bg-[#090d16] hover:border-cyber-cyan text-xs font-math font-bold text-white flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" />
              Back to Math
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-4 space-y-3 overflow-y-auto">
          {timeExpired ? (
            <div className="p-6 rounded-2xl border border-cyber-amber/60 bg-[#090d16] text-center space-y-3">
              <Trophy className="w-10 h-10 text-cyber-amber mx-auto" />
              <div className="pixel-header text-sm text-cyber-amber">TIME'S UP!</div>
              <p className="text-sm font-math text-cyber-text">
                Your 5-minute arcade break is complete! High score this break:{' '}
                <strong className="text-cyber-cyan">{bestArcadeScore}</strong>
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl bg-cyber-cyan text-[#090d16] font-math font-bold text-sm"
              >
                Continue Learning Math
              </button>
            </div>
          ) : !selectedGame ? (
            <div className="space-y-3">
              <div className="text-center space-y-1">
                <div className="text-sm font-math font-bold text-white">
                  Choose Any Classic NES / Arcade Game!
                </div>
                <div className="text-xs font-math text-cyber-muted">
                  Switch games anytime before your 5:00 timer runs out.
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {GAMES.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => startGame(g.id)}
                    className={`p-3.5 rounded-xl border bg-[#090d16] hover:bg-cyber-panelAlt/70 text-left transition flex items-center justify-between gap-2 ${g.color}`}
                  >
                    <div>
                      <div className="text-sm font-math font-bold text-white">{g.title}</div>
                      <div className="text-[11px] font-math text-cyber-muted">{g.subtitle}</div>
                      <div className="text-[10px] font-math mt-1 opacity-90">{g.controls}</div>
                    </div>
                    <Gamepad2 className="w-6 h-6 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              {/* Game HUD */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-math">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedGame(null)}
                    className="px-2.5 py-1 rounded-lg border border-cyber-border bg-[#090d16] text-cyber-muted hover:text-white"
                  >
                    ← All 5 Games
                  </button>
                  <span className="font-bold text-white">{activeMeta?.title}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span>
                    SCORE: <strong className="text-cyber-cyan">{gameScore}</strong>
                  </span>
                  <span>
                    BEST: <strong className="text-cyber-amber">{bestArcadeScore}</strong>
                  </span>
                </div>
              </div>

              {/* Canvas Stage */}
              <div className="relative flex justify-center rounded-xl border border-cyber-cyan/40 bg-[#090d16] overflow-hidden p-2">
                <canvas
                  ref={canvasRef}
                  width={CANVAS_W}
                  height={CANVAS_H}
                  className="w-full max-w-[420px] h-auto rounded border border-cyber-border"
                />

                {gameOver && (
                  <div className="absolute inset-0 bg-black/75 flex flex-col items-center justify-center gap-3 p-4">
                    <div className="pixel-header text-sm text-cyber-coral">GAME OVER</div>
                    <div className="text-sm font-math text-white">
                      Final Score: <strong className="text-cyber-cyan">{gameScore}</strong>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => startGame(selectedGame)}
                        className="px-4 py-2 rounded-xl bg-cyber-cyan text-[#090d16] font-math font-bold text-xs flex items-center gap-1.5"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Play Again
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedGame(null)}
                        className="px-4 py-2 rounded-xl border border-cyber-amber text-cyber-amber font-math font-bold text-xs"
                      >
                        Switch Game
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Touch & On-Screen Arcade Controls */}
              <div className="flex items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onPointerDown={() => {
                      keysRef.current.ArrowLeft = true;
                      if (selectedGame === 'snake' && snakeDirRef.current.dx !== 1) {
                        snakeDirRef.current = { dx: -1, dy: 0 };
                      }
                    }}
                    onPointerUp={() => (keysRef.current.ArrowLeft = false)}
                    onPointerLeave={() => (keysRef.current.ArrowLeft = false)}
                    className="p-2.5 rounded-xl border border-cyber-border bg-[#090d16] active:bg-cyber-cyan/25 text-white"
                    aria-label="Move Left"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  {selectedGame === 'snake' && (
                    <>
                      <button
                        type="button"
                        onPointerDown={() => {
                          if (snakeDirRef.current.dy !== 1) snakeDirRef.current = { dx: 0, dy: -1 };
                        }}
                        className="p-2.5 rounded-xl border border-cyber-border bg-[#090d16] active:bg-cyber-cyan/25 text-white"
                        aria-label="Move Up"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onPointerDown={() => {
                          if (snakeDirRef.current.dy !== -1) snakeDirRef.current = { dx: 0, dy: 1 };
                        }}
                        className="p-2.5 rounded-xl border border-cyber-border bg-[#090d16] active:bg-cyber-cyan/25 text-white"
                        aria-label="Move Down"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onPointerDown={() => {
                      keysRef.current.ArrowRight = true;
                      if (selectedGame === 'snake' && snakeDirRef.current.dx !== -1) {
                        snakeDirRef.current = { dx: 1, dy: 0 };
                      }
                    }}
                    onPointerUp={() => (keysRef.current.ArrowRight = false)}
                    onPointerLeave={() => (keysRef.current.ArrowRight = false)}
                    className="p-2.5 rounded-xl border border-cyber-border bg-[#090d16] active:bg-cyber-cyan/25 text-white"
                    aria-label="Move Right"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                {(selectedGame === 'space-invaders' || selectedGame === 'runner') && (
                  <button
                    type="button"
                    onPointerDown={() => {
                      fireQueuedRef.current = true;
                      jumpQueuedRef.current = true;
                    }}
                    className="px-4 py-2.5 rounded-xl border border-cyber-amber bg-cyber-amber/20 text-cyber-amber font-math font-bold text-xs flex items-center gap-1.5 active:bg-cyber-amber/40"
                  >
                    <Zap className="w-4 h-4" />
                    {selectedGame === 'space-invaders' ? 'FIRE' : 'JUMP'}
                  </button>
                )}

                <div className="hidden sm:block text-[11px] font-math text-cyber-muted">
                  Controls: {activeMeta?.controls}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
