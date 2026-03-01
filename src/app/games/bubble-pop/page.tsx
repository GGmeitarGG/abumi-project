"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { useGameScore } from "@/hooks/useGameScore";
import { Leaderboard } from "@/components/games/Leaderboard";

interface Bubble {
  id: number;
  x: number;
  y: number;
  size: number;
  color: string;
  speed: number;
  popping: boolean;
}

const COLORS = [
  "bg-primary-light", "bg-mint-light", "bg-peach-light",
  "bg-rose-light", "bg-lavender", "bg-secondary-light",
];

const GAME_DURATION = 30;

export default function BubblePopPage() {
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [playing, setPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [bestScore, setBestScore] = useState(0);
  const { personalBest, leaderboard, loading: lbLoading, submitScore } = useGameScore("bubble-pop");
  const nextId = useRef(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const spawnRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const frameRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const cleanup = useCallback(() => {
    [intervalRef, spawnRef, frameRef].forEach((ref) => {
      if (ref.current) clearInterval(ref.current);
    });
  }, []);

  const startGame = useCallback(() => {
    cleanup();
    setBubbles([]);
    setScore(0);
    setTimeLeft(GAME_DURATION);
    setPlaying(true);
    setGameOver(false);
    nextId.current = 0;

    intervalRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          cleanup();
          setPlaying(false);
          setGameOver(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    spawnRef.current = setInterval(() => {
      setBubbles((prev) => {
        if (prev.length >= 12) return prev;
        const id = nextId.current++;
        return [...prev, {
          id,
          x: 10 + Math.random() * 80,
          y: 100 + Math.random() * 10,
          size: 40 + Math.random() * 30,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          speed: 0.5 + Math.random() * 1.5,
          popping: false,
        }];
      });
    }, 500);

    frameRef.current = setInterval(() => {
      setBubbles((prev) =>
        prev
          .map((b) => ({ ...b, y: b.y - b.speed }))
          .filter((b) => b.y > -15 && !b.popping)
      );
    }, 50);
  }, [cleanup]);

  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  useEffect(() => {
    if (gameOver) setBestScore((b) => Math.max(b, score));
  }, [gameOver, score]);

  useEffect(() => {
    if (gameOver && score > 0) {
      submitScore(score);
    }
  }, [gameOver, score, submitScore]);

  const popBubble = (id: number) => {
    if (!playing) return;
    setScore((s) => s + 1);
    setBubbles((prev) => prev.filter((b) => b.id !== id));
  };

  const progress = (timeLeft / GAME_DURATION) * 100;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:py-8">
      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="flex-1">
      <Link href="/games" className="mb-4 sm:mb-6 inline-block rounded-xl px-3 py-1.5 text-sm text-body transition-colors hover:bg-surface-hover">
        → חזרה למשחקים
      </Link>

      <h1 className="mb-2 text-2xl sm:text-3xl font-bold text-heading">🫧 פיצוץ בועות</h1>
      <p className="mb-6 text-body">פוצצו כמה שיותר בועות לפני שהן נעלמות!</p>

      {!playing && !gameOver && (
        <div className="text-center">
          <button onClick={startGame} className="rounded-2xl bg-primary px-8 py-4 text-lg font-medium text-white transition-all hover:bg-primary-dark hover:shadow-md active:scale-95">
            🎮 התחל לשחק
          </button>
          <p className="mt-3 text-sm text-muted">{GAME_DURATION} שניות — פוצצו הכל!</p>
        </div>
      )}

      {playing && (
        <>
          <div className="mb-4 flex items-center justify-between text-sm text-body">
            <span>🫧 ניקוד: <strong className="text-heading text-lg">{score}</strong></span>
            <span>⏱️ זמן: <strong className="text-heading text-lg">{timeLeft}</strong></span>
          </div>
          <div className="mb-4 overflow-hidden rounded-full bg-edge">
            <div className="h-2 rounded-full bg-primary transition-all duration-1000" style={{ width: `${progress}%` }} />
          </div>
        </>
      )}

      {(playing || gameOver) && (
        <div className="relative h-72 sm:h-96 overflow-hidden rounded-3xl border-2 border-edge bg-gradient-to-b from-primary-light/30 to-surface">
          {bubbles.map((bubble) => (
            <button
              key={bubble.id}
              onClick={() => popBubble(bubble.id)}
              className={`absolute rounded-full ${bubble.color} shadow-md transition-transform duration-100 hover:scale-110 active:scale-0`}
              style={{
                left: `${bubble.x}%`,
                top: `${bubble.y}%`,
                width: bubble.size,
                height: bubble.size,
                transform: "translate(-50%, -50%)",
              }}
            >
              <span className="flex h-full w-full items-center justify-center text-lg opacity-60">●</span>
            </button>
          ))}
          {!playing && !gameOver && (
            <div className="absolute inset-0 flex items-center justify-center">
              <p className="text-xl text-muted">בועות יופיעו כאן</p>
            </div>
          )}
        </div>
      )}

      {gameOver && (
        <div className="mt-6 animate-pop rounded-2xl sm:rounded-3xl bg-lavender p-5 sm:p-6 text-center">
          <p className="mb-1 text-3xl">🎉</p>
          <p className="text-2xl font-bold text-heading">{score} בועות!</p>
          <p className="mt-1 text-body">
            {score >= 30 ? "מדהים! אלוף הפיצוצים! 💥" : score >= 20 ? "יפה מאוד! 🌟" : "ניסיון טוב! 💪"}
          </p>
          {bestScore > 0 && <p className="mt-1 text-sm text-muted">🏆 שיא: {bestScore}</p>}
          <button onClick={startGame} className="mt-4 rounded-2xl bg-primary px-6 py-3 font-medium text-white transition-all hover:bg-primary-dark active:scale-95">
            🔄 שחק שוב
          </button>
        </div>
      )}
        </div>
        <div className="w-full lg:w-72 lg:flex-shrink-0">
          <Leaderboard gameId="bubble-pop" personalBest={personalBest} leaderboard={leaderboard} loading={lbLoading} />
        </div>
      </div>
    </div>
  );
}
