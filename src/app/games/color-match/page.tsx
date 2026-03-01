"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { useGameScore } from "@/hooks/useGameScore";
import { Leaderboard } from "@/components/games/Leaderboard";

const COLORS = [
  { name: "אדום", nameHe: "אדום", hex: "#ef4444" },
  { name: "כחול", nameHe: "כחול", hex: "#3b82f6" },
  { name: "ירוק", nameHe: "ירוק", hex: "#22c55e" },
  { name: "צהוב", nameHe: "צהוב", hex: "#eab308" },
  { name: "סגול", nameHe: "סגול", hex: "#a855f7" },
  { name: "כתום", nameHe: "כתום", hex: "#f97316" },
  { name: "ורוד", nameHe: "ורוד", hex: "#ec4899" },
];

function generateRound(): { text: string; textColor: string; isMatch: boolean } {
  const textColor = COLORS[Math.floor(Math.random() * COLORS.length)];
  const isMatch = Math.random() > 0.5;
  const displayColor = isMatch
    ? textColor
    : COLORS.filter((c) => c.name !== textColor.name)[Math.floor(Math.random() * (COLORS.length - 1))];

  return {
    text: textColor.nameHe,
    textColor: displayColor.hex,
    isMatch,
  };
}

const GAME_DURATION = 30;

export default function ColorMatchPage() {
  const [round, setRound] = useState(() => generateRound());
  const [score, setScore] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [playing, setPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const { personalBest, leaderboard, loading: lbLoading, submitScore } = useGameScore("color-match");

  const startGame = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setScore(0);
    setWrong(0);
    setStreak(0);
    setTimeLeft(GAME_DURATION);
    setPlaying(true);
    setGameOver(false);
    setRound(generateRound());

    intervalRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          setPlaying(false);
          setGameOver(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  }, []);

  useEffect(() => {
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, []);

  useEffect(() => {
    if (gameOver) setBestStreak((b) => Math.max(b, streak));
  }, [gameOver, streak]);

  useEffect(() => {
    if (gameOver && score > 0) {
      submitScore(score);
    }
  }, [gameOver, score, submitScore]);

  const handleAnswer = (playerSaysMatch: boolean) => {
    if (!playing || feedback) return;

    const isCorrect = playerSaysMatch === round.isMatch;
    if (isCorrect) {
      setScore((s) => s + 1);
      setStreak((s) => s + 1);
      setFeedback("correct");
    } else {
      setWrong((w) => w + 1);
      setStreak(0);
      setFeedback("wrong");
    }

    setTimeout(() => {
      setFeedback(null);
      setRound(generateRound());
    }, 400);
  };

  useEffect(() => {
    if (!playing) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "d") handleAnswer(true);
      if (e.key === "ArrowLeft" || e.key === "a") handleAnswer(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  });

  const progress = (timeLeft / GAME_DURATION) * 100;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="flex-1">
      <Link href="/games" className="mb-6 inline-block rounded-xl px-3 py-1.5 text-sm text-body transition-colors hover:bg-surface-hover">
        → חזרה למשחקים
      </Link>

      <h1 className="mb-2 text-3xl font-bold text-heading">🎨 התאמת צבעים</h1>
      <p className="mb-6 text-body">האם שם הצבע מתאים לצבע בו הוא כתוב?</p>

      {!playing && !gameOver && (
        <div className="text-center">
          <div className="mb-6 rounded-3xl bg-surface-hover p-6">
            <p className="mb-2 text-body">למשל:</p>
            <p className="text-3xl font-bold" style={{ color: "#ef4444" }}>כחול</p>
            <p className="mt-2 text-sm text-body">כתוב &quot;כחול&quot; בצבע אדום → <strong>לא מתאים!</strong></p>
          </div>
          <button onClick={startGame} className="rounded-2xl bg-primary px-8 py-4 text-lg font-medium text-white transition-all hover:bg-primary-dark hover:shadow-md">
            🎮 התחל לשחק
          </button>
        </div>
      )}

      {playing && (
        <>
          <div className="mb-4 flex items-center justify-between text-sm text-body">
            <span>✅ {score} <span className="text-muted">/ ❌ {wrong}</span></span>
            <span>🔥 רצף: <strong className="text-heading">{streak}</strong></span>
            <span>⏱️ <strong className="text-heading">{timeLeft}</strong></span>
          </div>
          <div className="mb-6 overflow-hidden rounded-full bg-edge">
            <div className="h-2 rounded-full bg-primary transition-all duration-1000" style={{ width: `${progress}%` }} />
          </div>

          <div className={`mb-8 rounded-3xl p-12 text-center transition-colors duration-200 ${
            feedback === "correct" ? "bg-mint-light" : feedback === "wrong" ? "bg-rose-light" : "bg-surface"
          } border-2 border-edge`}>
            <p className="text-6xl font-bold" style={{ color: round.textColor }}>
              {round.text}
            </p>
            {feedback && (
              <p className="mt-4 text-xl">{feedback === "correct" ? "✅ נכון!" : "❌ טעות!"}</p>
            )}
          </div>

          <div className="flex gap-4">
            <button
              onClick={() => handleAnswer(true)}
              className="flex-1 rounded-2xl bg-mint-light py-5 text-xl font-bold text-heading transition-all hover:bg-mint hover:shadow-md active:scale-95"
            >
              ✅ מתאים
            </button>
            <button
              onClick={() => handleAnswer(false)}
              className="flex-1 rounded-2xl bg-rose-light py-5 text-xl font-bold text-heading transition-all hover:bg-rose hover:shadow-md active:scale-95"
            >
              ❌ לא מתאים
            </button>
          </div>
        </>
      )}

      {gameOver && (
        <div className="animate-pop rounded-3xl bg-lavender p-6 text-center">
          <p className="mb-1 text-3xl">🎉</p>
          <p className="text-2xl font-bold text-heading">{score} תשובות נכונות!</p>
          <p className="mt-1 text-body">{wrong} טעויות · רצף הכי ארוך: {bestStreak}</p>
          <p className="mt-2 text-lg">
            {score >= 25 ? "מוח על-אנושי! 🧠" : score >= 15 ? "מדהים! 🌟" : score >= 8 ? "יפה! 👏" : "נסו שוב! 💪"}
          </p>
          <button onClick={startGame} className="mt-4 rounded-2xl bg-primary px-6 py-3 font-medium text-white transition-all hover:bg-primary-dark">
            🔄 שחק שוב
          </button>
        </div>
      )}
        </div>
        <div className="w-full lg:w-72 lg:flex-shrink-0">
          <Leaderboard gameId="color-match" personalBest={personalBest} leaderboard={leaderboard} loading={lbLoading} />
        </div>
      </div>
    </div>
  );
}
