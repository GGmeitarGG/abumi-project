"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import Link from "next/link";
import { useGameScore } from "@/hooks/useGameScore";
import { Leaderboard } from "@/components/games/Leaderboard";

type GameState = "waiting" | "ready" | "go" | "result" | "too-early";

export default function ReactionGamePage() {
  const { personalBest, leaderboard, loading: lbLoading, submitScore } = useGameScore("reaction");
  const [state, setState] = useState<GameState>("waiting");
  const [reactionTime, setReactionTime] = useState(0);
  const [bestTime, setBestTime] = useState<number | null>(null);
  const [results, setResults] = useState<number[]>([]);
  const goTimeRef = useRef(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startRound = useCallback(() => {
    setState("ready");
    const delay = 1500 + Math.random() * 3500;
    timeoutRef.current = setTimeout(() => {
      goTimeRef.current = performance.now();
      setState("go");
    }, delay);
  }, []);

  const handleClick = () => {
    if (state === "waiting") {
      startRound();
    } else if (state === "ready") {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      setState("too-early");
    } else if (state === "go") {
      const time = Math.round(performance.now() - goTimeRef.current);
      setReactionTime(time);
      setResults((prev) => [...prev, time]);
      if (bestTime === null || time < bestTime) {
        setBestTime(time);
      }
      setState("result");
    } else if (state === "result" || state === "too-early") {
      startRound();
    }
  };

  useEffect(() => {
    if (state === "result" && reactionTime > 0) {
      submitScore(reactionTime);
    }
  }, [state, reactionTime, submitScore]);

  const getMessage = (ms: number) => {
    if (ms < 200) return "⚡ בזק! מהיר כמו ברק!";
    if (ms < 300) return "🚀 מדהים! תגובה מעולה!";
    if (ms < 400) return "👏 יפה מאוד! ממש טוב!";
    return "👍 ניסיון טוב! נסו שוב!";
  };

  const bgColor: Record<GameState, string> = {
    waiting: "bg-primary-light",
    ready: "bg-rose-light",
    go: "bg-mint-light",
    result: "bg-primary-light",
    "too-early": "bg-peach-light",
  };

  const average =
    results.length > 0
      ? Math.round(results.reduce((a, b) => a + b, 0) / results.length)
      : 0;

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

          <h1 className="mb-2 text-2xl sm:text-3xl font-bold text-heading">⚡ מהירות תגובה</h1>
          <p className="mb-6 text-body">
            חכו לצבע הירוק — ואז לחצו כמה שיותר מהר!
          </p>

          <button
            onClick={handleClick}
            className={`w-full rounded-2xl sm:rounded-3xl p-10 sm:p-16 text-center transition-all duration-300 active:scale-[0.98] ${bgColor[state]}`}
          >
            {state === "waiting" && (
              <>
                <span className="mb-4 block text-5xl">⚡</span>
                <span className="text-xl font-bold text-heading">
                  לחצו כדי להתחיל
                </span>
              </>
            )}
            {state === "ready" && (
              <>
                <span className="mb-4 block text-5xl animate-pulse-soft">🔴</span>
                <span className="text-xl font-bold text-heading">
                  חכו לירוק...
                </span>
              </>
            )}
            {state === "go" && (
              <>
                <span className="mb-4 block text-5xl">🟢</span>
                <span className="text-xl font-bold text-heading">
                  עכשיו! לחצו!
                </span>
              </>
            )}
            {state === "too-early" && (
              <>
                <span className="mb-4 block text-5xl">😅</span>
                <span className="text-xl font-bold text-heading">
                  מוקדם מדי! לחצו לנסות שוב
                </span>
              </>
            )}
            {state === "result" && (
              <>
                <span className="mb-2 block text-5xl">⏱️</span>
                <span className="block text-4xl font-bold text-heading" dir="ltr">
                  {reactionTime}ms
                </span>
                <span className="mt-2 block text-lg text-body">
                  {getMessage(reactionTime)}
                </span>
                <span className="mt-4 block text-sm text-muted">
                  לחצו לנסות שוב
                </span>
              </>
            )}
          </button>

          {results.length > 0 && (
            <div className="mt-6 flex flex-wrap justify-center gap-3 sm:gap-6 text-sm text-body">
              <span>
                🏆 שיא:{" "}
                <strong className="text-heading" dir="ltr">{bestTime}ms</strong>
              </span>
              <span>
                📊 ממוצע:{" "}
                <strong className="text-heading" dir="ltr">{average}ms</strong>
              </span>
              <span>
                🎯 ניסיונות: <strong className="text-heading">{results.length}</strong>
              </span>
            </div>
          )}
        </div>
        <div className="w-full lg:w-72 lg:flex-shrink-0">
          <Leaderboard gameId="reaction" personalBest={personalBest} leaderboard={leaderboard} loading={lbLoading} />
        </div>
      </div>
    </div>
  );
}
