"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useGameScore } from "@/hooks/useGameScore";
import { Leaderboard } from "@/components/games/Leaderboard";

const EMOJI_POOL = [
  "🐶", "🐱", "🐰", "🦊", "🐻", "🐼", "🐸", "🦄",
  "🐝", "🦋", "🐬", "🦁", "🐧", "🐙", "🦀", "🐢",
];

interface Card {
  id: number;
  emoji: string;
  flipped: boolean;
  matched: boolean;
}

function createDeck(pairs: number): Card[] {
  const selected = EMOJI_POOL.slice(0, pairs);
  const deck = [...selected, ...selected].map((emoji, i) => ({
    id: i,
    emoji,
    flipped: false,
    matched: false,
  }));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

const DIFFICULTIES = [
  { label: "קל", pairs: 6, cols: "grid-cols-3 sm:grid-cols-4" },
  { label: "בינוני", pairs: 8, cols: "grid-cols-3 sm:grid-cols-4" },
  { label: "קשה", pairs: 12, cols: "grid-cols-4 sm:grid-cols-6" },
] as const;

export default function MemoryGamePage() {
  const [difficulty, setDifficulty] = useState(0);
  const [cards, setCards] = useState<Card[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [won, setWon] = useState(false);
  const [locked, setLocked] = useState(false);

  const { personalBest, leaderboard, loading: lbLoading, submitScore } = useGameScore("memory");

  const startGame = useCallback((diffIndex: number) => {
    setDifficulty(diffIndex);
    setCards(createDeck(DIFFICULTIES[diffIndex].pairs));
    setSelected([]);
    setMoves(0);
    setWon(false);
    setLocked(false);
  }, []);

  useEffect(() => {
    startGame(0);
  }, [startGame]);

  useEffect(() => {
    if (won && moves > 0) {
      submitScore(moves);
    }
  }, [won, moves, submitScore]);

  const handleClick = (index: number) => {
    if (locked) return;
    const card = cards[index];
    if (card.flipped || card.matched) return;

    const next = cards.map((c, i) =>
      i === index ? { ...c, flipped: true } : c,
    );
    setCards(next);

    const nextSelected = [...selected, index];
    setSelected(nextSelected);

    if (nextSelected.length === 2) {
      setMoves((m) => m + 1);
      setLocked(true);

      const [a, b] = nextSelected;
      if (next[a].emoji === next[b].emoji) {
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c, i) =>
              i === a || i === b ? { ...c, matched: true } : c,
            ),
          );
          setSelected([]);
          setLocked(false);

          const allMatched = next.every(
            (c, i) => c.matched || i === a || i === b,
          );
          if (allMatched) setWon(true);
        }, 400);
      } else {
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c, i) =>
              i === a || i === b ? { ...c, flipped: false } : c,
            ),
          );
          setSelected([]);
          setLocked(false);
        }, 700);
      }
    }
  };

  const getMessage = () => {
    const d = DIFFICULTIES[difficulty];
    if (moves <= d.pairs) return "מדהים! 🌟 זיכרון של אלוף!";
    if (moves <= d.pairs * 1.5) return "כל הכבוד! 🎉 ממש טוב!";
    return "יופי! 👏 ניסיון מצוין!";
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

      <h1 className="mb-2 text-2xl sm:text-3xl font-bold text-heading">🧩 משחק זיכרון</h1>
      <p className="mb-6 text-body">מצאו את כל הזוגות התואמים</p>

      <div className="mb-6 flex flex-wrap gap-2">
        {DIFFICULTIES.map((d, i) => (
          <button
            key={d.label}
            onClick={() => startGame(i)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-all active:scale-95 ${
              difficulty === i
                ? "bg-primary text-white shadow-md"
                : "border border-edge bg-surface text-body hover:bg-surface-hover"
            }`}
          >
            {d.label} ({d.pairs} זוגות)
          </button>
        ))}
      </div>

      <div className="mb-6 flex items-center justify-center gap-6 text-sm text-body">
        <span>🎯 מהלכים: <strong className="text-heading">{moves}</strong></span>
        <span>
          ✅ נמצאו: <strong className="text-heading">
            {cards.filter((c) => c.matched).length / 2}
          </strong> / {DIFFICULTIES[difficulty].pairs}
        </span>
      </div>

      <div className={`grid gap-3 ${DIFFICULTIES[difficulty].cols}`}>
        {cards.map((card, i) => (
          <button
            key={card.id}
            onClick={() => handleClick(i)}
            disabled={card.matched}
            className={`flex aspect-square items-center justify-center rounded-2xl text-2xl font-bold transition-all duration-300 active:scale-95 sm:text-3xl ${
              card.flipped || card.matched
                ? "scale-95 bg-primary-light"
                : "border-2 border-edge bg-surface shadow-sm hover:scale-105 hover:shadow-md"
            } ${card.matched ? "opacity-50" : ""}`}
          >
            {card.flipped || card.matched ? card.emoji : "❓"}
          </button>
        ))}
      </div>

      {won && (
        <div className="mt-8 animate-pop rounded-2xl sm:rounded-3xl bg-mint-light p-5 sm:p-6 text-center">
          <p className="mb-2 text-3xl">🎉</p>
          <p className="text-xl font-bold text-heading">{getMessage()}</p>
          <p className="mt-1 text-sm text-body">
            סיימתם ב-{moves} מהלכים
          </p>
          <button
            onClick={() => startGame(difficulty)}
            className="mt-4 rounded-2xl bg-primary px-6 py-3 font-medium text-white transition-all hover:bg-primary-dark hover:shadow-md active:scale-95"
          >
            🔄 שחק שוב
          </button>
        </div>
      )}
        </div>
        <div className="w-full lg:w-72 lg:flex-shrink-0">
          <Leaderboard gameId="memory" personalBest={personalBest} leaderboard={leaderboard} loading={lbLoading} />
        </div>
      </div>
    </div>
  );
}
