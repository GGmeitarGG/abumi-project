"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import { useGameScore } from "@/hooks/useGameScore";
import { Leaderboard } from "@/components/games/Leaderboard";

const DIFFICULTIES = [
  { label: "קל", size: 10 },
  { label: "בינוני", size: 15 },
  { label: "קשה", size: 20 },
] as const;

function generateMaze(size: number): number[][] {
  const h = size * 2 + 1;
  const w = size * 2 + 1;
  const grid: number[][] = Array.from({ length: h }, () =>
    new Array<number>(w).fill(1),
  );

  const visited = new Set<string>();
  const stack: [number, number][] = [[1, 1]];
  visited.add("1,1");
  grid[1][1] = 0;

  const directions: [number, number][] = [
    [-2, 0],
    [2, 0],
    [0, -2],
    [0, 2],
  ];

  while (stack.length > 0) {
    const [r, c] = stack[stack.length - 1];
    const unvisited: [number, number][] = [];

    for (const [dr, dc] of directions) {
      const nr = r + dr;
      const nc = c + dc;
      if (
        nr > 0 &&
        nr < h &&
        nc > 0 &&
        nc < w &&
        !visited.has(`${nr},${nc}`)
      ) {
        unvisited.push([nr, nc]);
      }
    }

    if (unvisited.length > 0) {
      const [nr, nc] =
        unvisited[Math.floor(Math.random() * unvisited.length)];
      grid[(r + nr) / 2][(c + nc) / 2] = 0;
      grid[nr][nc] = 0;
      visited.add(`${nr},${nc}`);
      stack.push([nr, nc]);
    } else {
      stack.pop();
    }
  }

  return grid;
}

export default function MazePage() {
  const { personalBest, leaderboard, loading: lbLoading, submitScore } = useGameScore("maze");
  const [diffIndex, setDiffIndex] = useState(1);
  const [maze, setMaze] = useState<number[][]>([]);
  const [player, setPlayer] = useState({ r: 1, c: 1 });
  const [goal, setGoal] = useState({ r: 0, c: 0 });
  const [won, setWon] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startGame = useCallback((di: number) => {
    const size = DIFFICULTIES[di].size;
    const grid = generateMaze(size);
    const h = size * 2 + 1;
    const w = size * 2 + 1;
    setDiffIndex(di);
    setMaze(grid);
    setPlayer({ r: 1, c: 1 });
    setGoal({ r: h - 2, c: w - 2 });
    setWon(false);
    setSeconds(0);
    setRunning(true);
  }, []);

  useEffect(() => {
    startGame(1);
  }, [startGame]);

  useEffect(() => {
    if (!running) return;
    timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [running]);

  useEffect(() => {
    if (!won && player.r === goal.r && player.c === goal.c && maze.length > 0) {
      setWon(true);
      setRunning(false);
    }
  }, [player, goal, won, maze]);

  useEffect(() => {
    if (won && seconds > 0) submitScore(seconds);
  }, [won, seconds, submitScore]);

  const move = useCallback(
    (dr: number, dc: number) => {
      if (won || maze.length === 0) return;
      setPlayer((p) => {
        const nr = p.r + dr;
        const nc = p.c + dc;
        if (
          nr >= 0 &&
          nr < maze.length &&
          nc >= 0 &&
          nc < maze[0].length &&
          maze[nr][nc] === 0
        ) {
          return { r: nr, c: nc };
        }
        return p;
      });
    },
    [maze, won],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const map: Record<string, [number, number]> = {
        ArrowUp: [-1, 0],
        ArrowDown: [1, 0],
        ArrowLeft: [0, -1],
        ArrowRight: [0, 1],
      };
      const dir = map[e.key];
      if (dir) {
        e.preventDefault();
        move(dir[0], dir[1]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [move]);

  const formatTime = (s: number) =>
    `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;

  const getMessage = (s: number) => {
    if (s < 30) return "🌟 מדהים! מהיר כמו ברק!";
    if (s < 60) return "🎉 כל הכבוד! ממש מהיר!";
    if (s < 120) return "👏 יפה מאוד! סיום מצוין!";
    return "👍 כל הכבוד! סיימת את המבוך!";
  };

  if (maze.length === 0) return null;

  const gridCols = DIFFICULTIES[diffIndex].size * 2 + 1;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:py-8">
      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="flex-1">
      <Link
        href="/brain-games"
        className="mb-6 inline-block rounded-xl px-3 py-1.5 text-sm text-body transition-colors hover:bg-surface-hover"
      >
        → חזרה למשחקי חשיבה
      </Link>

      <h1 className="mb-2 text-2xl sm:text-3xl font-bold text-heading">🏰 מבוך</h1>
      <p className="mb-6 text-body">מצאו את הדרך מ-🟢 אל 🏁</p>

      <div className="mb-6 flex flex-wrap gap-2">
        {DIFFICULTIES.map((d, i) => (
          <button
            key={d.label}
            onClick={() => startGame(i)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-all active:scale-95 ${
              diffIndex === i
                ? "bg-primary text-white shadow-md"
                : "border border-edge bg-surface text-body hover:bg-surface-hover"
            }`}
          >
            {d.label} ({d.size}×{d.size})
          </button>
        ))}
      </div>

      <div className="mb-4 flex items-center justify-between text-sm text-body">
        <span>
          ⏱️ זמן:{" "}
          <strong className="text-heading">{formatTime(seconds)}</strong>
        </span>
        <button
          onClick={() => startGame(diffIndex)}
          className="rounded-2xl bg-primary px-4 py-2 text-sm font-medium text-white transition-all hover:bg-primary-dark active:scale-95"
        >
          🔄 מבוך חדש
        </button>
      </div>

      <div className="overflow-auto rounded-2xl sm:rounded-3xl bg-secondary-light p-2 sm:p-4">
        <div
          className="mx-auto"
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${gridCols}, 1fr)`,
            maxWidth: "min(520px, 100%)",
          }}
        >
          {maze.flatMap((row, r) =>
            row.map((cell, c) => {
              const isPlayer = r === player.r && c === player.c;
              const isGoal = r === goal.r && c === goal.c;
              let bg = cell === 1 ? "bg-gray-700 dark:bg-gray-900" : "bg-white dark:bg-gray-200";
              if (isPlayer) bg = "bg-green-400";
              else if (isGoal) bg = "bg-amber-300";
              return <div key={`${r}-${c}`} className={`aspect-square ${bg}`} />;
            }),
          )}
        </div>
      </div>

      <div className="mt-4 flex justify-center gap-4 text-xs text-body">
        <span className="flex items-center gap-1">
          <span className="inline-block h-3 w-3 rounded bg-green-400" /> שחקן
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-3 w-3 rounded bg-amber-300" /> סיום
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-3 w-3 rounded bg-gray-700" /> קיר
        </span>
      </div>

      <div className="mt-6 flex justify-center">
        <div className="grid grid-cols-3 gap-2">
          <div />
          <button
            onClick={() => move(-1, 0)}
            className="flex items-center justify-center rounded-2xl bg-primary-light p-3 text-xl transition-all active:scale-90"
          >
            ⬆️
          </button>
          <div />
          <button
            onClick={() => move(0, -1)}
            className="flex items-center justify-center rounded-2xl bg-primary-light p-3 text-xl transition-all active:scale-90"
          >
            ⬅️
          </button>
          <button
            onClick={() => move(1, 0)}
            className="flex items-center justify-center rounded-2xl bg-primary-light p-3 text-xl transition-all active:scale-90"
          >
            ⬇️
          </button>
          <button
            onClick={() => move(0, 1)}
            className="flex items-center justify-center rounded-2xl bg-primary-light p-3 text-xl transition-all active:scale-90"
          >
            ➡️
          </button>
        </div>
      </div>

      {won && (
        <div className="mt-8 animate-pop rounded-2xl sm:rounded-3xl bg-mint-light p-5 sm:p-6 text-center">
          <p className="mb-2 text-3xl">🎉</p>
          <p className="text-xl font-bold text-heading">{getMessage(seconds)}</p>
          <p className="mt-1 text-sm text-body">
            סיימתם את המבוך ב-{formatTime(seconds)}
          </p>
          <button
            onClick={() => startGame(diffIndex)}
            className="mt-4 rounded-2xl bg-primary px-6 py-3 font-medium text-white transition-all hover:bg-primary-dark hover:shadow-md active:scale-95"
          >
            🔄 שחק שוב
          </button>
        </div>
      )}
        </div>
        <div className="w-full lg:w-72 lg:flex-shrink-0">
          <Leaderboard gameId="maze" personalBest={personalBest} leaderboard={leaderboard} loading={lbLoading} />
        </div>
      </div>
    </div>
  );
}
