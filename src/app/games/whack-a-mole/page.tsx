"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { useGameScore } from "@/hooks/useGameScore";
import { Leaderboard } from "@/components/games/Leaderboard";

const GAME_DURATION = 30;
const GRID_SIZE = 9;

export default function WhackAMolePage() {
  const { personalBest, leaderboard, loading: lbLoading, submitScore } = useGameScore("whack-a-mole");
  const [moles, setMoles] = useState<boolean[]>(Array(GRID_SIZE).fill(false));
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [playing, setPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [bestScore, setBestScore] = useState(0);
  const [hitIndex, setHitIndex] = useState<number | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const moleIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const cleanup = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (moleIntervalRef.current) clearInterval(moleIntervalRef.current);
  }, []);

  const startGame = useCallback(() => {
    cleanup();
    setScore(0);
    setTimeLeft(GAME_DURATION);
    setMoles(Array(GRID_SIZE).fill(false));
    setPlaying(true);
    setGameOver(false);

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

    moleIntervalRef.current = setInterval(() => {
      setMoles(() => {
        const next = Array(GRID_SIZE).fill(false);
        const count = 1 + Math.floor(Math.random() * 2);
        for (let i = 0; i < count; i++) {
          next[Math.floor(Math.random() * GRID_SIZE)] = true;
        }
        return next;
      });
    }, 800);
  }, [cleanup]);

  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  useEffect(() => {
    if (gameOver) {
      setBestScore((b) => Math.max(b, score));
    }
  }, [gameOver, score]);

  useEffect(() => {
    if (gameOver && score > 0) {
      submitScore(score);
    }
  }, [gameOver, score, submitScore]);

  const whack = (index: number) => {
    if (!playing || !moles[index]) return;
    setScore((s) => s + 1);
    setHitIndex(index);
    setTimeout(() => setHitIndex(null), 200);
    setMoles((prev) => prev.map((m, i) => (i === index ? false : m)));
  };

  const progress = (timeLeft / GAME_DURATION) * 100;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:py-8">
      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="flex-1">
          <Link href="/games" className="mb-4 sm:mb-6 inline-block rounded-xl px-3 py-1.5 text-sm text-body transition-colors hover:bg-surface-hover">
            → חזרה למשחקים
          </Link>

          <h1 className="mb-2 text-2xl sm:text-3xl font-bold text-heading">🔨 הכה בחפרפרת</h1>
          <p className="mb-6 text-body">לחצו על החפרפרות שצצות כמה שיותר מהר!</p>

          {!playing && !gameOver && (
            <div className="text-center">
              <button onClick={startGame} className="rounded-2xl bg-primary px-8 py-4 text-lg font-medium text-white transition-all hover:bg-primary-dark hover:shadow-md active:scale-95">
                🎮 התחל לשחק
              </button>
              <p className="mt-3 text-sm text-muted">{GAME_DURATION} שניות — הכו כמה שיותר!</p>
            </div>
          )}

          {playing && (
            <>
              <div className="mb-4 flex items-center justify-between text-sm text-body">
                <span>🔨 ניקוד: <strong className="text-heading text-lg">{score}</strong></span>
                <span>⏱️ זמן: <strong className="text-heading text-lg">{timeLeft}</strong></span>
              </div>
              <div className="mb-6 overflow-hidden rounded-full bg-edge">
                <div className="h-3 rounded-full bg-primary transition-all duration-1000" style={{ width: `${progress}%` }} />
              </div>
            </>
          )}

          {(playing || gameOver) && (
            <div className="grid grid-cols-3 gap-3">
              {moles.map((active, i) => (
                <button
                  key={i}
                  onClick={() => whack(i)}
                  className={`flex aspect-square items-center justify-center rounded-2xl text-3xl sm:text-4xl transition-all duration-150
                    ${active ? "scale-105 bg-mint-light shadow-md cursor-pointer" : "bg-surface-hover"}
                    ${hitIndex === i ? "scale-90 bg-peach-light" : ""}
                    ${!playing ? "pointer-events-none" : ""}
                  `}
                >
                  {active ? "🐿️" : "🕳️"}
                </button>
              ))}
            </div>
          )}

          {gameOver && (
            <div className="mt-6 animate-pop rounded-2xl sm:rounded-3xl bg-peach-light p-5 sm:p-6 text-center">
              <p className="mb-1 text-3xl">🎉</p>
              <p className="text-2xl font-bold text-heading">{score} פגיעות!</p>
              <p className="mt-1 text-body">
                {score >= 25 ? "מדהים! אלוף ההכאות! 🏆" : score >= 15 ? "יפה מאוד! 👏" : "ניסיון טוב! נסו שוב 💪"}
              </p>
              {bestScore > 0 && <p className="mt-1 text-sm text-muted">🏆 שיא: {bestScore}</p>}
              <button onClick={startGame} className="mt-4 rounded-2xl bg-primary px-6 py-3 font-medium text-white transition-all hover:bg-primary-dark active:scale-95">
                🔄 שחק שוב
              </button>
            </div>
          )}
        </div>
        <div className="w-full lg:w-72 lg:flex-shrink-0">
          <Leaderboard gameId="whack-a-mole" personalBest={personalBest} leaderboard={leaderboard} loading={lbLoading} />
        </div>
      </div>
    </div>
  );
}
