"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import { useGameScore } from "@/hooks/useGameScore";
import { Leaderboard } from "@/components/games/Leaderboard";

const GAME_DURATION = 30;

function generateProblem(score: number): { question: string; answer: number } {
  const rand = (min: number, max: number) =>
    Math.floor(Math.random() * (max - min + 1)) + min;

  if (score < 5) {
    const a = rand(1, 9);
    const b = rand(1, 9);
    return { question: `${a} + ${b}`, answer: a + b };
  }

  if (score < 10) {
    if (Math.random() < 0.5) {
      const a = rand(1, 20);
      const b = rand(1, 20);
      return { question: `${a} + ${b}`, answer: a + b };
    }
    const b = rand(1, 10);
    const a = b + rand(1, 15);
    return { question: `${a} - ${b}`, answer: a - b };
  }

  if (score < 15) {
    const roll = Math.random();
    if (roll < 0.35) {
      const a = rand(10, 50);
      const b = rand(1, 30);
      return { question: `${a} + ${b}`, answer: a + b };
    }
    if (roll < 0.65) {
      const b = rand(1, 20);
      const a = b + rand(10, 30);
      return { question: `${a} - ${b}`, answer: a - b };
    }
    const a = rand(2, 9);
    const b = rand(2, 9);
    return { question: `${a} × ${b}`, answer: a * b };
  }

  const roll = Math.random();
  if (roll < 0.25) {
    const a = rand(20, 80);
    const b = rand(10, 50);
    return { question: `${a} + ${b}`, answer: a + b };
  }
  if (roll < 0.45) {
    const b = rand(5, 30);
    const a = b + rand(10, 50);
    return { question: `${a} - ${b}`, answer: a - b };
  }
  const a = rand(2, 12);
  const b = rand(2, 12);
  return { question: `${a} × ${b}`, answer: a * b };
}

export default function QuickMathPage() {
  const { personalBest, leaderboard, loading: lbLoading, submitScore } = useGameScore("quick-math");
  const [state, setState] = useState<"idle" | "playing" | "done">("idle");
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [problem, setProblem] = useState({ question: "", answer: 0 });
  const [answer, setAnswer] = useState("");
  const [flash, setFlash] = useState<"correct" | "wrong" | null>(null);
  const [total, setTotal] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const scoreRef = useRef(0);

  const startGame = useCallback(() => {
    scoreRef.current = 0;
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setTimeLeft(GAME_DURATION);
    setAnswer("");
    setFlash(null);
    setTotal(0);
    setProblem(generateProblem(0));
    setState("playing");
  }, []);

  useEffect(() => {
    if (state !== "playing") return;
    const startTime = Date.now();
    const id = setInterval(() => {
      const elapsed = (Date.now() - startTime) / 1000;
      const remaining = Math.max(0, GAME_DURATION - elapsed);
      setTimeLeft(remaining);
      if (remaining <= 0) {
        setState("done");
      }
    }, 100);
    return () => clearInterval(id);
  }, [state]);

  useEffect(() => {
    if (state === "playing") {
      inputRef.current?.focus();
    }
  }, [state, problem]);

  useEffect(() => {
    if (state === "done" && score > 0) submitScore(score);
  }, [state, score, submitScore]);

  const submitAnswer = useCallback(() => {
    if (state !== "playing" || !answer.trim()) return;

    const num = parseInt(answer, 10);
    const isCorrect = num === problem.answer;

    setTotal((t) => t + 1);

    if (isCorrect) {
      scoreRef.current += 1;
      setScore(scoreRef.current);
      setStreak((s) => {
        const next = s + 1;
        setBestStreak((b) => Math.max(b, next));
        return next;
      });
      setFlash("correct");
    } else {
      setStreak(0);
      setFlash("wrong");
    }

    setTimeout(() => setFlash(null), 300);
    setAnswer("");
    setProblem(generateProblem(scoreRef.current));
  }, [state, answer, problem]);

  const getMessage = (s: number) => {
    if (s >= 20) return "🔥 גאון מתמטיקה! מדהים!";
    if (s >= 15) return "🌟 מצוין! ראש חד!";
    if (s >= 10) return "🎉 כל הכבוד! ממש טוב!";
    if (s >= 5) return "👏 יפה! המשיכו להתאמן!";
    return "👍 ניסיון טוב! נסו שוב!";
  };

  const progressPercent = (timeLeft / GAME_DURATION) * 100;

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

      <h1 className="mb-2 text-2xl sm:text-3xl font-bold text-heading">🔢 חישוב מהיר</h1>
      <p className="mb-6 text-body">
        פתרו כמה שיותר תרגילים ב-{GAME_DURATION} שניות!
      </p>

      {state === "idle" && (
        <button
          onClick={startGame}
          className="w-full rounded-2xl sm:rounded-3xl bg-primary-light p-10 sm:p-16 text-center transition-all hover:shadow-lg active:scale-[0.98]"
        >
          <span className="mb-4 block text-5xl">🔢</span>
          <span className="text-xl font-bold text-heading">
            לחצו כדי להתחיל
          </span>
        </button>
      )}

      {state === "playing" && (
        <div className="space-y-6">
          <div className="overflow-hidden rounded-full bg-edge">
            <div
              className={`h-3 rounded-full transition-all duration-200 ${timeLeft < 10 ? "bg-red-400" : "bg-primary"}`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-sm text-body">
            <span>
              ⏱️ זמן:{" "}
              <strong className="text-heading">{Math.ceil(timeLeft)}</strong>
            </span>
            <span>
              🎯 ניקוד: <strong className="text-heading">{score}</strong>
            </span>
            <span>
              🔥 רצף: <strong className="text-heading">{streak}</strong>
            </span>
          </div>

          <div
            className={`rounded-2xl sm:rounded-3xl p-6 sm:p-10 text-center transition-colors duration-200 ${
              flash === "correct"
                ? "bg-green-100 dark:bg-green-900/40"
                : flash === "wrong"
                  ? "bg-red-100 dark:bg-red-900/40"
                  : "bg-lavender"
            }`}
          >
            <p className="text-3xl sm:text-5xl font-bold text-heading" dir="ltr">
              {problem.question} = ?
            </p>
          </div>

          <div className="flex gap-3">
            <input
              ref={inputRef}
              type="number"
              inputMode="numeric"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submitAnswer()}
              placeholder="?"
              className={`flex-1 rounded-2xl border-2 p-4 text-center text-2xl font-bold text-heading outline-none transition-colors ${
                flash === "correct"
                  ? "border-green-400 bg-green-50 dark:bg-green-900/30"
                  : flash === "wrong"
                    ? "border-red-400 bg-red-50 dark:bg-red-900/30"
                    : "border-edge bg-surface focus:border-primary"
              }`}
              autoComplete="off"
            />
            <button
              onClick={submitAnswer}
              className="rounded-2xl bg-primary px-6 py-4 text-lg font-medium text-white transition-all hover:bg-primary-dark active:scale-95"
            >
              ✓
            </button>
          </div>
        </div>
      )}

      {state === "done" && (
        <div className="animate-pop space-y-6">
          <div className="rounded-2xl sm:rounded-3xl bg-peach-light p-5 sm:p-6 text-center">
            <span className="mb-2 block text-5xl">🎉</span>
            <p className="text-4xl font-bold text-heading">{score} נקודות</p>
            {total > 0 && (
              <p className="mt-2 text-body">
                {score}/{total} תשובות נכונות
              </p>
            )}
            {bestStreak > 1 && (
              <p className="mt-1 text-sm text-body">
                🔥 רצף הכי ארוך: {bestStreak}
              </p>
            )}
            <p className="mt-3 text-lg text-heading">{getMessage(score)}</p>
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
          <Leaderboard gameId="quick-math" personalBest={personalBest} leaderboard={leaderboard} loading={lbLoading} />
        </div>
      </div>
    </div>
  );
}
