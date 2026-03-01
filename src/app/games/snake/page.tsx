"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { useGameScore } from "@/hooks/useGameScore";
import { Leaderboard } from "@/components/games/Leaderboard";

const GRID = 20;
const BASE_CELL = 20;

type Pos = { x: number; y: number };
type Dir = "UP" | "DOWN" | "LEFT" | "RIGHT";

function randomFood(snake: Pos[]): Pos {
  let pos: Pos;
  do {
    pos = { x: Math.floor(Math.random() * GRID), y: Math.floor(Math.random() * GRID) };
  } while (snake.some((s) => s.x === pos.x && s.y === pos.y));
  return pos;
}

function useCanvasSize() {
  const [cellSize, setCellSize] = useState(BASE_CELL);

  useEffect(() => {
    const calc = () => {
      const maxWidth = Math.min(window.innerWidth - 32, 500);
      setCellSize(Math.floor(maxWidth / GRID));
    };
    calc();
    window.addEventListener("resize", calc);
    return () => window.removeEventListener("resize", calc);
  }, []);

  return cellSize;
}

export default function SnakePage() {
  const { personalBest, leaderboard, loading: lbLoading, submitScore } = useGameScore("snake");
  const [snake, setSnake] = useState<Pos[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Pos>({ x: 5, y: 5 });
  const [dir, setDir] = useState<Dir>("RIGHT");
  const [gameOver, setGameOver] = useState(false);
  const [started, setStarted] = useState(false);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const dirRef = useRef<Dir>("RIGHT");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const speedRef = useRef(150);
  const CELL = useCanvasSize();

  const reset = useCallback(() => {
    const initial = [{ x: 10, y: 10 }];
    setSnake(initial);
    setFood(randomFood(initial));
    setDir("RIGHT");
    dirRef.current = "RIGHT";
    setGameOver(false);
    setScore(0);
    speedRef.current = 150;
    setStarted(true);
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const map: Record<string, Dir> = {
        ArrowUp: "UP", ArrowDown: "DOWN", ArrowLeft: "LEFT", ArrowRight: "RIGHT",
        w: "UP", s: "DOWN", a: "LEFT", d: "RIGHT",
      };
      const newDir = map[e.key];
      if (!newDir) return;
      e.preventDefault();

      const opposite: Record<Dir, Dir> = { UP: "DOWN", DOWN: "UP", LEFT: "RIGHT", RIGHT: "LEFT" };
      if (newDir !== opposite[dirRef.current]) {
        dirRef.current = newDir;
        setDir(newDir);
      }

      if (!started || gameOver) {
        reset();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [started, gameOver, reset]);

  useEffect(() => {
    if (gameOver && score > 0) {
      submitScore(score);
    }
  }, [gameOver, score, submitScore]);

  useEffect(() => {
    if (!started || gameOver) return;

    const interval = setInterval(() => {
      setSnake((prev) => {
        const head = { ...prev[0] };
        const d = dirRef.current;
        if (d === "UP") head.y--;
        else if (d === "DOWN") head.y++;
        else if (d === "LEFT") head.x--;
        else head.x++;

        if (head.x < 0 || head.x >= GRID || head.y < 0 || head.y >= GRID) {
          setGameOver(true);
          setScore((s) => { setBestScore((b) => Math.max(b, s)); return s; });
          return prev;
        }
        if (prev.some((s) => s.x === head.x && s.y === head.y)) {
          setGameOver(true);
          setScore((s) => { setBestScore((b) => Math.max(b, s)); return s; });
          return prev;
        }

        const next = [head, ...prev];
        if (head.x === food.x && head.y === food.y) {
          setScore((s) => s + 10);
          setFood(randomFood(next));
          speedRef.current = Math.max(60, speedRef.current - 3);
        } else {
          next.pop();
        }
        return next;
      });
    }, speedRef.current);

    return () => clearInterval(interval);
  }, [started, gameOver, food]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const size = GRID * CELL;
    ctx.clearRect(0, 0, size, size);

    ctx.fillStyle = "#f0f8f0";
    ctx.fillRect(0, 0, size, size);

    for (let x = 0; x < GRID; x++) {
      for (let y = 0; y < GRID; y++) {
        if ((x + y) % 2 === 0) {
          ctx.fillStyle = "#e8f5e8";
          ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
        }
      }
    }

    snake.forEach((s, i) => {
      const hue = 140 + i * 2;
      ctx.fillStyle = i === 0 ? "#2d8a4e" : `hsl(${hue}, 50%, ${45 + i}%)`;
      ctx.beginPath();
      ctx.roundRect(s.x * CELL + 1, s.y * CELL + 1, CELL - 2, CELL - 2, 4);
      ctx.fill();
    });

    ctx.font = `${CELL - 4}px serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("🍎", food.x * CELL + CELL / 2, food.y * CELL + CELL / 2);
  }, [snake, food, CELL]);

  const handleTouch = (direction: Dir) => {
    const opposite: Record<Dir, Dir> = { UP: "DOWN", DOWN: "UP", LEFT: "RIGHT", RIGHT: "LEFT" };
    if (direction !== opposite[dirRef.current]) {
      dirRef.current = direction;
      setDir(direction);
    }
    if (!started || gameOver) reset();
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:py-8">
      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="flex-1">
          <Link href="/games" className="mb-4 inline-block rounded-xl px-3 py-1.5 text-sm text-body transition-colors hover:bg-surface-hover sm:mb-6">
            → חזרה למשחקים
          </Link>

          <h1 className="mb-2 text-2xl font-bold text-heading sm:text-3xl">🐍 נחש</h1>
          <p className="mb-4 text-sm text-body sm:text-base">אכלו פירות וגדלו — אל תפגעו בקירות או בעצמכם!</p>

          <div className="mb-4 flex justify-center gap-6 text-sm text-body">
            <span>🍎 ניקוד: <strong className="text-heading">{score}</strong></span>
            <span>🏆 שיא: <strong className="text-heading">{bestScore}</strong></span>
          </div>

          <div className="flex justify-center">
            <canvas
              ref={canvasRef}
              width={GRID * CELL}
              height={GRID * CELL}
              className="rounded-2xl border-2 border-edge shadow-md"
              style={{ maxWidth: "100%", height: "auto" }}
            />
          </div>

          {!started && (
            <div className="mt-6 text-center">
              <button onClick={reset} className="rounded-2xl bg-primary px-8 py-4 text-lg font-medium text-white transition-all hover:bg-primary-dark hover:shadow-md active:scale-95">
                🎮 התחל לשחק
              </button>
              <p className="mt-3 text-xs text-muted sm:text-sm">מקשי חצים / WASD או כפתורי הכיוונים</p>
            </div>
          )}

          {gameOver && (
            <div className="mt-6 animate-pop rounded-2xl bg-rose-light p-5 text-center sm:rounded-3xl sm:p-6">
              <p className="mb-1 text-3xl">💥</p>
              <p className="text-xl font-bold text-heading">המשחק נגמר!</p>
              <p className="text-body">ניקוד: <strong>{score}</strong></p>
              <button onClick={reset} className="mt-4 rounded-2xl bg-primary px-6 py-3 font-medium text-white transition-all hover:bg-primary-dark active:scale-95">
                🔄 שחק שוב
              </button>
            </div>
          )}

          {started && (
            <div className="mt-4 flex flex-col items-center gap-1.5 md:hidden">
              <button onClick={() => handleTouch("UP")} className="rounded-2xl bg-surface-hover px-10 py-3 text-2xl active:bg-primary-light active:scale-95">⬆️</button>
              <div className="flex gap-1.5">
                <button onClick={() => handleTouch("RIGHT")} className="rounded-2xl bg-surface-hover px-10 py-3 text-2xl active:bg-primary-light active:scale-95">➡️</button>
                <button onClick={() => handleTouch("LEFT")} className="rounded-2xl bg-surface-hover px-10 py-3 text-2xl active:bg-primary-light active:scale-95">⬅️</button>
              </div>
              <button onClick={() => handleTouch("DOWN")} className="rounded-2xl bg-surface-hover px-10 py-3 text-2xl active:bg-primary-light active:scale-95">⬇️</button>
            </div>
          )}
        </div>
        <div className="w-full lg:w-72 lg:flex-shrink-0">
          <Leaderboard gameId="snake" personalBest={personalBest} leaderboard={leaderboard} loading={lbLoading} />
        </div>
      </div>
    </div>
  );
}
