"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import { useGameScore } from "@/hooks/useGameScore";
import { Leaderboard } from "@/components/games/Leaderboard";

type Difficulty = "קל" | "בינוני" | "קשה";

interface Problem {
  question: string;
  answer: number;
  options: number[];
}

function generateProblem(diff: Difficulty): Problem {
  const ops = diff === "קל" ? ["+", "-"] : diff === "בינוני" ? ["+", "-", "×"] : ["+", "-", "×", "÷"];
  const op = ops[Math.floor(Math.random() * ops.length)];
  let a: number, b: number, answer: number;

  switch (op) {
    case "+":
      a = diff === "קל" ? Math.floor(Math.random() * 10) + 1 : Math.floor(Math.random() * 50) + 1;
      b = diff === "קל" ? Math.floor(Math.random() * 10) + 1 : Math.floor(Math.random() * 50) + 1;
      answer = a + b;
      break;
    case "-":
      b = diff === "קל" ? Math.floor(Math.random() * 10) + 1 : Math.floor(Math.random() * 30) + 1;
      a = b + Math.floor(Math.random() * (diff === "קל" ? 10 : 30)) + 1;
      answer = a - b;
      break;
    case "×":
      a = Math.floor(Math.random() * (diff === "בינוני" ? 10 : 12)) + 1;
      b = Math.floor(Math.random() * (diff === "בינוני" ? 10 : 12)) + 1;
      answer = a * b;
      break;
    default:
      b = Math.floor(Math.random() * 10) + 1;
      answer = Math.floor(Math.random() * 10) + 1;
      a = b * answer;
      break;
  }

  const options = new Set<number>([answer]);
  while (options.size < 4) {
    const offset = Math.floor(Math.random() * 10) - 5;
    const wrong = answer + (offset === 0 ? 1 : offset);
    if (wrong > 0) options.add(wrong);
  }

  return {
    question: `${a} ${op} ${b} = ?`,
    answer,
    options: [...options].sort(() => Math.random() - 0.5),
  };
}

const GAME_TIME = 60;

export default function MathQuizPage() {
  const { personalBest, leaderboard, loading: lbLoading, submitScore } = useGameScore("math-quiz");
  const [difficulty, setDifficulty] = useState<Difficulty>("קל");
  const [playing, setPlaying] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_TIME);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  const [gameOver, setGameOver] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const nextProblem = useCallback((diff: Difficulty) => {
    setProblem(generateProblem(diff));
    setFeedback(null);
  }, []);

  const startGame = useCallback((diff: Difficulty) => {
    setDifficulty(diff);
    setCorrect(0);
    setWrong(0);
    setStreak(0);
    setTimeLeft(GAME_TIME);
    setPlaying(true);
    setGameOver(false);
    nextProblem(diff);

    if (intervalRef.current) clearInterval(intervalRef.current);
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
  }, [nextProblem]);

  useEffect(() => {
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, []);

  useEffect(() => {
    if (gameOver) setBestStreak((b) => Math.max(b, streak));
  }, [gameOver, streak]);

  useEffect(() => {
    if (gameOver && correct > 0) {
      submitScore(correct);
    }
  }, [gameOver, correct, submitScore]);

  const handleAnswer = (option: number) => {
    if (!problem || feedback) return;

    if (option === problem.answer) {
      setCorrect((c) => c + 1);
      setStreak((s) => s + 1);
      setFeedback("correct");
    } else {
      setWrong((w) => w + 1);
      setStreak(0);
      setFeedback("wrong");
    }

    setTimeout(() => nextProblem(difficulty), 600);
  };

  const progress = (timeLeft / GAME_TIME) * 100;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="flex-1">
          <Link href="/games" className="mb-6 inline-block rounded-xl px-3 py-1.5 text-sm text-body transition-colors hover:bg-surface-hover">
            → חזרה למשחקים
          </Link>

          <h1 className="mb-2 text-3xl font-bold text-heading">🔢 חידון חשבון</h1>
          <p className="mb-6 text-body">כמה תרגילים תצליחו לפתור בדקה?</p>

          {!playing && !gameOver && (
        <div className="space-y-4 text-center">
          <p className="text-body">בחרו רמת קושי:</p>
          <div className="flex justify-center gap-3">
            {(["קל", "בינוני", "קשה"] as Difficulty[]).map((d) => (
              <button key={d} onClick={() => startGame(d)}
                className="rounded-2xl bg-primary px-6 py-3 font-medium text-white transition-all hover:bg-primary-dark hover:shadow-md">
                {d === "קל" ? "🌟" : d === "בינוני" ? "⭐" : "🔥"} {d}
              </button>
            ))}
          </div>
        </div>
      )}

      {playing && problem && (
        <>
          <div className="mb-4 flex items-center justify-between text-sm text-body">
            <span>✅ {correct} <span className="text-muted">/ ❌ {wrong}</span></span>
            <span>🔥 רצף: <strong className="text-heading">{streak}</strong></span>
            <span>⏱️ <strong className="text-heading">{timeLeft}</strong></span>
          </div>
          <div className="mb-6 overflow-hidden rounded-full bg-edge">
            <div className="h-2 rounded-full bg-primary transition-all duration-1000" style={{ width: `${progress}%` }} />
          </div>

          <div className={`mb-6 rounded-3xl p-8 text-center transition-colors duration-300 ${
            feedback === "correct" ? "bg-mint-light" : feedback === "wrong" ? "bg-rose-light" : "bg-primary-light"
          }`}>
            <p className="text-sm text-muted">רמה: {difficulty}</p>
            <p className="mt-2 text-4xl font-bold text-heading" dir="ltr">{problem.question}</p>
            {feedback && (
              <p className="mt-2 text-lg">{feedback === "correct" ? "✅ נכון!" : `❌ התשובה: ${problem.answer}`}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            {problem.options.map((opt) => (
              <button key={opt} onClick={() => handleAnswer(opt)}
                disabled={!!feedback}
                className={`rounded-2xl border-2 border-edge bg-surface py-4 text-2xl font-bold text-heading transition-all hover:bg-surface-hover hover:scale-105 active:scale-95 ${
                  feedback && opt === problem.answer ? "border-mint bg-mint-light" : ""
                } ${feedback && opt !== problem.answer && feedback === "wrong" ? "opacity-50" : ""}`}>
                {opt}
              </button>
            ))}
          </div>
        </>
      )}

      {gameOver && (
        <div className="animate-pop rounded-3xl bg-peach-light p-8 text-center">
          <p className="mb-2 text-3xl">🎉</p>
          <p className="text-2xl font-bold text-heading">{correct} תשובות נכונות!</p>
          <p className="mt-1 text-body">{wrong} טעויות · רצף הכי ארוך: {bestStreak}</p>
          <p className="mt-2 text-lg">
            {correct >= 30 ? "גאון מתמטי! 🧠" : correct >= 20 ? "מדהים! 🌟" : correct >= 10 ? "כל הכבוד! 👏" : "ניסיון טוב! 💪"}
          </p>
          <div className="mt-4 flex justify-center gap-3">
            <button onClick={() => startGame(difficulty)}
              className="rounded-2xl bg-primary px-6 py-3 font-medium text-white transition-all hover:bg-primary-dark">
              🔄 שחק שוב
            </button>
          </div>
        </div>
      )}
        </div>
        <div className="w-full lg:w-72 lg:flex-shrink-0">
          <Leaderboard gameId="math-quiz" personalBest={personalBest} leaderboard={leaderboard} loading={lbLoading} />
        </div>
      </div>
    </div>
  );
}
