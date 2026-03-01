"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import { useGameScore } from "@/hooks/useGameScore";
import { Leaderboard } from "@/components/games/Leaderboard";

type Phase = "idle" | "showing" | "input" | "success" | "fail" | "gameover";

function generateSequence(length: number): number[] {
  return Array.from({ length }, () => Math.floor(Math.random() * 9) + 1);
}

export default function SequenceMemoryPage() {
  const { personalBest, leaderboard, loading: lbLoading, submitScore } = useGameScore("sequence-memory");
  const [phase, setPhase] = useState<Phase>("idle");
  const [sequence, setSequence] = useState<number[]>([]);
  const [showIndex, setShowIndex] = useState(0);
  const [userInput, setUserInput] = useState<string[]>([]);
  const [lives, setLives] = useState(3);
  const [level, setLevel] = useState(3);
  const [bestLevel, setBestLevel] = useState(0);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const startRound = useCallback((len: number) => {
    const seq = generateSequence(len);
    setSequence(seq);
    setUserInput(new Array(len).fill(""));
    setShowIndex(0);
    setPhase("showing");
  }, []);

  const startGame = useCallback(() => {
    setLives(3);
    setLevel(3);
    setBestLevel(0);
    startRound(3);
  }, [startRound]);

  useEffect(() => {
    if (phase !== "showing") return;
    if (showIndex >= sequence.length) {
      const timer = setTimeout(() => setPhase("input"), 400);
      return () => clearTimeout(timer);
    }
    const timer = setTimeout(() => setShowIndex((i) => i + 1), 700);
    return () => clearTimeout(timer);
  }, [phase, showIndex, sequence.length]);

  useEffect(() => {
    if (phase === "input") {
      const t = setTimeout(() => inputRefs.current[0]?.focus(), 60);
      return () => clearTimeout(t);
    }
  }, [phase]);

  useEffect(() => {
    if (phase === "success") {
      const nextLen = level + 1;
      const timer = setTimeout(() => {
        setLevel(nextLen);
        startRound(nextLen);
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [phase, level, startRound]);

  useEffect(() => {
    if (phase === "fail") {
      const timer = setTimeout(() => startRound(level), 2500);
      return () => clearTimeout(timer);
    }
  }, [phase, level, startRound]);

  useEffect(() => {
    if (phase === "gameover" && level > 0) submitScore(level);
  }, [phase, level, submitScore]);

  const submitAnswer = useCallback(
    (input: string[]) => {
      const correct = input.every(
        (v, i) => parseInt(v, 10) === sequence[i],
      );
      if (correct) {
        setBestLevel((b) => Math.max(b, level));
        setPhase("success");
      } else {
        const newLives = lives - 1;
        setLives(newLives);
        if (newLives <= 0) {
          setBestLevel((b) => Math.max(b, level - 1));
          setPhase("gameover");
        } else {
          setPhase("fail");
        }
      }
    },
    [sequence, lives, level],
  );

  const handleInput = useCallback(
    (index: number, value: string) => {
      if (!/^[1-9]?$/.test(value)) return;

      const next = [...userInput];
      next[index] = value;
      setUserInput(next);

      if (value) {
        if (index < sequence.length - 1) {
          inputRefs.current[index + 1]?.focus();
        } else if (next.every((v) => v !== "")) {
          submitAnswer(next);
        }
      }
    },
    [userInput, sequence.length, submitAnswer],
  );

  const handleKeyDown = useCallback(
    (index: number, e: React.KeyboardEvent) => {
      if (e.key === "Backspace" && !userInput[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    },
    [userInput],
  );

  const getMessage = (lvl: number) => {
    if (lvl >= 9) return "🧠 גאון! זיכרון פנומנלי!";
    if (lvl >= 7) return "🌟 מדהים! זיכרון מצוין!";
    if (lvl >= 5) return "🎉 כל הכבוד! ממש טוב!";
    return "👏 ניסיון יפה! נסו שוב!";
  };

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

      <h1 className="mb-2 text-2xl sm:text-3xl font-bold text-heading">🧠 זכרון רצפים</h1>
      <p className="mb-6 text-body">זכרו את סדר המספרים וחזרו עליו!</p>

      {phase !== "idle" && phase !== "gameover" && (
        <div className="mb-6 flex items-center justify-between text-sm text-body">
          <span>
            📊 רצף של:{" "}
            <strong className="text-heading">{level}</strong> ספרות
          </span>
          <span className="flex gap-1">
            {Array.from({ length: 3 }, (_, i) => (
              <span key={i} className="text-lg">
                {i < lives ? "❤️" : "🖤"}
              </span>
            ))}
          </span>
          {bestLevel > 0 && (
            <span>
              🏆 שיא: <strong className="text-heading">{bestLevel}</strong>
            </span>
          )}
        </div>
      )}

      {phase === "idle" && (
        <button
          onClick={startGame}
          className="w-full rounded-2xl sm:rounded-3xl bg-primary-light p-10 sm:p-16 text-center transition-all hover:shadow-lg active:scale-[0.98]"
        >
          <span className="mb-4 block text-5xl">🧠</span>
          <span className="text-xl font-bold text-heading">
            לחצו כדי להתחיל
          </span>
        </button>
      )}

      {phase === "showing" && (
        <div className="flex flex-col items-center">
          <div className="flex h-32 sm:h-40 w-full items-center justify-center rounded-2xl sm:rounded-3xl bg-lavender">
            {showIndex < sequence.length ? (
              <span
                key={showIndex}
                className="animate-pop text-5xl sm:text-7xl font-bold text-heading"
              >
                {sequence[showIndex]}
              </span>
            ) : (
              <span className="text-xl text-body">...התכוננו</span>
            )}
          </div>
          <div className="mt-4 flex gap-2">
            {sequence.map((_, i) => (
              <div
                key={i}
                className={`h-2 w-8 rounded-full transition-colors ${
                  i <= showIndex ? "bg-primary" : "bg-edge"
                }`}
              />
            ))}
          </div>
        </div>
      )}

      {phase === "input" && (
        <div className="space-y-6">
          <p className="text-center text-lg text-body">
            הקלידו את הרצף שזכרתם:
          </p>
          <div className="flex flex-wrap justify-center gap-3" dir="ltr">
            {sequence.map((_, i) => (
              <input
                key={i}
                ref={(el) => {
                  inputRefs.current[i] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={userInput[i]}
                onChange={(e) => handleInput(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                className="h-14 w-14 rounded-xl border-2 border-edge bg-surface text-center text-2xl font-bold text-heading outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            ))}
          </div>
          <div className="flex justify-center">
            <button
              onClick={() => {
                if (userInput.every((v) => v !== "")) submitAnswer(userInput);
              }}
              disabled={userInput.some((v) => v === "")}
              className="rounded-2xl bg-primary px-8 py-3 font-medium text-white transition-all hover:bg-primary-dark disabled:opacity-50"
            >
              בדוק ✓
            </button>
          </div>
        </div>
      )}

      {phase === "success" && (
        <div className="animate-pop rounded-3xl bg-mint-light p-8 text-center">
          <span className="mb-2 block text-5xl">✅</span>
          <p className="text-xl font-bold text-heading">נכון! כל הכבוד!</p>
          <p className="mt-2 text-sm text-body">
            מתקדמים לרצף של {level + 1} ספרות...
          </p>
        </div>
      )}

      {phase === "fail" && (
        <div className="animate-pop rounded-3xl bg-rose-light p-8 text-center">
          <span className="mb-2 block text-5xl">❌</span>
          <p className="text-xl font-bold text-heading">לא מדויק...</p>
          <p className="mt-2 text-sm text-body">הרצף הנכון:</p>
          <div className="mt-3 flex justify-center gap-2" dir="ltr">
            {sequence.map((n, i) => (
              <span
                key={i}
                className={`flex h-12 w-12 items-center justify-center rounded-xl text-xl font-bold ${
                  userInput[i] === String(n)
                    ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300"
                    : "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300"
                }`}
              >
                {n}
              </span>
            ))}
          </div>
          <p className="mt-3 text-sm text-body">
            נותרו {lives} ❤️
          </p>
        </div>
      )}

      {phase === "gameover" && (
        <div className="animate-pop space-y-6">
          <div className="rounded-3xl bg-peach-light p-10 text-center">
            <span className="mb-2 block text-5xl">🎮</span>
            <p className="text-2xl font-bold text-heading">המשחק נגמר!</p>
            <p className="mt-2 text-lg text-body">
              הגעתם לרצף של {level} ספרות
            </p>
            {bestLevel > 0 && (
              <p className="mt-1 text-sm text-body">
                🏆 שיא: {bestLevel} ספרות
              </p>
            )}
            <p className="mt-3 text-lg text-heading">{getMessage(level)}</p>
          </div>

          <div className="flex justify-center gap-3">
            <button
              onClick={startGame}
              className="rounded-2xl bg-primary px-6 py-3 font-medium text-white transition-all hover:bg-primary-dark hover:shadow-md"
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
          <Leaderboard gameId="sequence-memory" personalBest={personalBest} leaderboard={leaderboard} loading={lbLoading} />
        </div>
      </div>
    </div>
  );
}
