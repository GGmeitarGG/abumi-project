"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import Link from "next/link";
import { useGameScore } from "@/hooks/useGameScore";
import { Leaderboard } from "@/components/games/Leaderboard";

type GameState = "idle" | "playing" | "done";

const DURATION = 10;

export default function ClickSpeedPage() {
  const { personalBest, leaderboard, loading: lbLoading, submitScore } = useGameScore("click-speed");
  const [state, setState] = useState<GameState>("idle");
  const [clicks, setClicks] = useState(0);
  const [timeLeft, setTimeLeft] = useState(DURATION);
  const [bestCPS, setBestCPS] = useState<number | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef(0);

  const endGame = useCallback(() => {
    setState("done");
    if (intervalRef.current) clearInterval(intervalRef.current);
  }, []);

  const startGame = useCallback(() => {
    setClicks(0);
    setTimeLeft(DURATION);
    setState("playing");
    startTimeRef.current = Date.now();

    intervalRef.current = setInterval(() => {
      const elapsed = (Date.now() - startTimeRef.current) / 1000;
      const remaining = Math.max(0, DURATION - elapsed);
      setTimeLeft(Math.ceil(remaining));
      if (remaining <= 0) {
        endGame();
      }
    }, 100);
  }, [endGame]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  useEffect(() => {
    if (state === "done") {
      const cps = +(clicks / DURATION).toFixed(1);
      if (bestCPS === null || cps > bestCPS) {
        setBestCPS(cps);
      }
    }
  }, [state, clicks, bestCPS]);

  useEffect(() => {
    if (state === "done" && clicks > 0) {
      const cpsValue = +(clicks / DURATION).toFixed(1);
      submitScore(cpsValue);
    }
  }, [state, clicks, submitScore]);

  const handleClick = () => {
    if (state === "playing") {
      setClicks((c) => c + 1);
    }
  };

  const cps = state === "done" ? +(clicks / DURATION).toFixed(1) : 0;

  const getMessage = (cps: number) => {
    if (cps >= 10) return "🔥 מהיר כמו ברק! אלוף!";
    if (cps >= 7) return "🚀 מדהים! אצבעות סופר!";
    if (cps >= 5) return "👏 יפה מאוד! כל הכבוד!";
    if (cps >= 3) return "👍 ניסיון טוב!";
    return "🌟 נסו שוב — אפשר להשתפר!";
  };

  const progressPercent = state === "playing" ? (timeLeft / DURATION) * 100 : 100;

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

      <h1 className="mb-2 text-2xl sm:text-3xl font-bold text-heading">👆 מהירות לחיצה</h1>
      <p className="mb-6 text-body">
        לחצו כמה שיותר פעמים ב-{DURATION} שניות!
      </p>

      {state === "idle" && (
        <button
          onClick={startGame}
          className="w-full rounded-2xl sm:rounded-3xl bg-primary-light p-10 sm:p-16 text-center transition-all hover:shadow-lg active:scale-[0.98]"
        >
          <span className="mb-4 block text-5xl">👆</span>
          <span className="text-xl font-bold text-heading">
            לחצו כדי להתחיל
          </span>
        </button>
      )}

      {state === "playing" && (
        <div className="space-y-4">
          <div className="overflow-hidden rounded-full bg-edge">
            <div
              className="h-3 rounded-full bg-primary transition-all duration-200"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-sm text-body">
            <span>
              ⏱️ זמן:{" "}
              <strong className="text-heading">{timeLeft}</strong> שניות
            </span>
            <span>
              👆 לחיצות:{" "}
              <strong className="text-heading">{clicks}</strong>
            </span>
          </div>

          <button
            onClick={handleClick}
            className="w-full rounded-2xl sm:rounded-3xl bg-mint-light p-12 sm:p-20 text-center transition-all active:scale-95 active:bg-mint"
          >
            <span className="mb-2 block text-6xl">👆</span>
            <span className="text-5xl font-bold text-heading">{clicks}</span>
            <span className="mt-2 block text-body">!לחצו</span>
          </button>
        </div>
      )}

      {state === "done" && (
        <div className="animate-pop space-y-6">
          <div className="rounded-2xl sm:rounded-3xl bg-peach-light p-5 sm:p-6 text-center">
            <span className="mb-2 block text-5xl">🎉</span>
            <p className="text-4xl font-bold text-heading">{clicks} לחיצות</p>
            <p className="mt-1 text-xl text-body" dir="ltr">
              {cps} CPS
            </p>
            <p className="mt-3 text-lg text-heading">{getMessage(cps)}</p>
          </div>

          <div className="flex justify-center gap-6 text-sm text-body">
            {bestCPS !== null && (
              <span>
                🏆 שיא:{" "}
                <strong className="text-heading" dir="ltr">{bestCPS} CPS</strong>
              </span>
            )}
          </div>

          <div className="flex justify-center gap-3">
            <button
              onClick={startGame}
              className="rounded-2xl bg-primary px-6 py-3 font-medium text-white transition-all hover:bg-primary-dark hover:shadow-md active:scale-95"
            >
              🔄 שחק שוב
            </button>
            <Link
              href="/brain-games"
              className="rounded-2xl border border-edge bg-surface px-6 py-3 font-medium text-body transition-colors hover:bg-surface-hover"
            >
              ← משחקים נוספים
            </Link>
          </div>
        </div>
      )}
        </div>
        <div className="w-full lg:w-72 lg:flex-shrink-0">
          <Leaderboard gameId="click-speed" personalBest={personalBest} leaderboard={leaderboard} loading={lbLoading} />
        </div>
      </div>
    </div>
  );
}
