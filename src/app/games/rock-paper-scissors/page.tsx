"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import { useGameScore } from "@/hooks/useGameScore";
import { Leaderboard } from "@/components/games/Leaderboard";

type Choice = "rock" | "paper" | "scissors";
type Result = "win" | "lose" | "draw";

const CHOICES: { id: Choice; emoji: string; label: string }[] = [
  { id: "rock", emoji: "✊", label: "אבן" },
  { id: "paper", emoji: "✋", label: "נייר" },
  { id: "scissors", emoji: "✌️", label: "מספריים" },
];

const CYCLE_EMOJIS = ["✊", "✋", "✌️"];
const MAX_ROUNDS = 10;

function getResult(player: Choice, computer: Choice): Result {
  if (player === computer) return "draw";
  if (
    (player === "rock" && computer === "scissors") ||
    (player === "paper" && computer === "rock") ||
    (player === "scissors" && computer === "paper")
  ) return "win";
  return "lose";
}

const RESULT_TEXT: Record<Result, string> = {
  win: "ניצחת! 🎉",
  lose: "הפסדת 😢",
  draw: "תיקו 🤝",
};

const ENCOURAGING = [
  "משחק מעולה! 🌟",
  "כל הכבוד! 👏",
  "ניסיון מצוין! 💪",
  "אלופים! 🏆",
];

export default function RockPaperScissorsPage() {
  const { personalBest, leaderboard, loading: lbLoading, submitScore } = useGameScore("rock-paper-scissors");
  const [scores, setScores] = useState({ wins: 0, losses: 0, draws: 0 });
  const [round, setRound] = useState(0);
  const [playerChoice, setPlayerChoice] = useState<Choice | null>(null);
  const [computerChoice, setComputerChoice] = useState<Choice | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [animating, setAnimating] = useState(false);
  const [cycleIndex, setCycleIndex] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const animRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const cleanup = useCallback(() => {
    if (animRef.current) {
      clearInterval(animRef.current);
      animRef.current = null;
    }
  }, []);

  useEffect(() => cleanup, [cleanup]);

  useEffect(() => { if (gameOver && scores.wins > 0) submitScore(scores.wins); }, [gameOver, scores.wins, submitScore]);

  const play = useCallback((choice: Choice) => {
    if (animating || gameOver) return;
    setPlayerChoice(choice);
    setComputerChoice(null);
    setResult(null);
    setAnimating(true);

    let tick = 0;
    animRef.current = setInterval(() => {
      setCycleIndex((prev) => (prev + 1) % 3);
      tick++;
      if (tick >= 10) {
        cleanup();
        const compChoice = CHOICES[Math.floor(Math.random() * 3)].id;
        const roundResult = getResult(choice, compChoice);

        setComputerChoice(compChoice);
        setResult(roundResult);
        setAnimating(false);

        setScores((s) => ({
          wins: s.wins + (roundResult === "win" ? 1 : 0),
          losses: s.losses + (roundResult === "lose" ? 1 : 0),
          draws: s.draws + (roundResult === "draw" ? 1 : 0),
        }));

        setRound((r) => {
          const next = r + 1;
          if (next >= MAX_ROUNDS) setGameOver(true);
          return next;
        });
      }
    }, 100);
  }, [animating, gameOver, cleanup]);

  const resetGame = useCallback(() => {
    cleanup();
    setScores({ wins: 0, losses: 0, draws: 0 });
    setRound(0);
    setPlayerChoice(null);
    setComputerChoice(null);
    setResult(null);
    setAnimating(false);
    setGameOver(false);
  }, [cleanup]);

  const computerEmoji = animating
    ? CYCLE_EMOJIS[cycleIndex]
    : computerChoice
      ? CHOICES.find((c) => c.id === computerChoice)!.emoji
      : "❓";

  const playerEmoji = playerChoice
    ? CHOICES.find((c) => c.id === playerChoice)!.emoji
    : "❓";

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:py-8">
      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="flex-1">
      <Link href="/games" className="mb-6 inline-block rounded-xl px-3 py-1.5 text-sm text-body transition-colors hover:bg-surface-hover">
        → חזרה למשחקים
      </Link>

      <h1 className="mb-2 text-3xl font-bold text-heading">✊ אבן נייר ומספריים</h1>
      <p className="mb-6 text-body">הטוב מ-{MAX_ROUNDS} סיבובים!</p>

      <div className="mb-6 flex justify-center gap-6 text-sm text-body">
        <span>🏆 ניצחונות: <strong className="text-heading">{scores.wins}</strong></span>
        <span>😢 הפסדים: <strong className="text-heading">{scores.losses}</strong></span>
        <span>🤝 תיקו: <strong className="text-heading">{scores.draws}</strong></span>
      </div>

      <div className="mb-2 text-center text-sm text-muted">
        סיבוב {Math.min(round + 1, MAX_ROUNDS)} מתוך {MAX_ROUNDS}
      </div>

      <div className="mb-6 overflow-hidden rounded-full bg-edge">
        <div
          className="h-2 rounded-full bg-primary transition-all duration-500"
          style={{ width: `${(round / MAX_ROUNDS) * 100}%` }}
        />
      </div>

      {!gameOver && (
        <>
          <div className="mb-8 flex items-center justify-center gap-8">
            <div className="flex flex-col items-center gap-2">
              <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-primary-light text-5xl">
                {playerEmoji}
              </div>
              <span className="text-sm font-medium text-body">אתה</span>
            </div>

            <span className="text-2xl font-bold text-muted">VS</span>

            <div className="flex flex-col items-center gap-2">
              <div className={`flex h-24 w-24 items-center justify-center rounded-3xl bg-rose-light text-5xl ${animating ? "animate-wiggle" : ""}`}>
                {computerEmoji}
              </div>
              <span className="text-sm font-medium text-body">מחשב</span>
            </div>
          </div>

          {result && !animating && (
            <div className={`mb-6 rounded-2xl p-4 text-center text-xl font-bold ${
              result === "win" ? "bg-mint-light text-heading" :
              result === "lose" ? "bg-rose-light text-heading" :
              "bg-lavender text-heading"
            }`}>
              {RESULT_TEXT[result]}
            </div>
          )}

          <div className="flex justify-center gap-4">
            {CHOICES.map((c) => (
              <button
                key={c.id}
                onClick={() => play(c.id)}
                disabled={animating}
                className="flex flex-col items-center gap-2 rounded-2xl border-2 border-edge bg-surface px-6 py-4 transition-all hover:scale-110 hover:bg-surface-hover active:scale-95 disabled:opacity-50 disabled:hover:scale-100"
              >
                <span className="text-4xl">{c.emoji}</span>
                <span className="text-sm font-medium text-body">{c.label}</span>
              </button>
            ))}
          </div>
        </>
      )}

      {gameOver && (
        <div className="animate-pop rounded-3xl bg-peach-light p-8 text-center">
          <p className="mb-2 text-3xl">{scores.wins > scores.losses ? "🎉" : scores.wins === scores.losses ? "🤝" : "😢"}</p>
          <p className="text-2xl font-bold text-heading">
            {scores.wins > scores.losses ? "ניצחת!" : scores.wins === scores.losses ? "תיקו!" : "המחשב ניצח!"}
          </p>
          <p className="mt-2 text-body">
            {scores.wins} ניצחונות · {scores.losses} הפסדים · {scores.draws} תיקו
          </p>
          <p className="mt-2 text-lg">{ENCOURAGING[Math.floor(Math.random() * ENCOURAGING.length)]}</p>
          <button
            onClick={resetGame}
            className="mt-4 rounded-2xl bg-primary px-6 py-3 font-medium text-white transition-all hover:bg-primary-dark"
          >
            🔄 שחק שוב
          </button>
        </div>
      )}
        </div>
        <div className="w-full lg:w-72 lg:flex-shrink-0">
          <Leaderboard gameId="rock-paper-scissors" personalBest={personalBest} leaderboard={leaderboard} loading={lbLoading} />
        </div>
      </div>
    </div>
  );
}
