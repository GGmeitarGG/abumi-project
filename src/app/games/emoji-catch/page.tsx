"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { useGameScore } from "@/hooks/useGameScore";
import { Leaderboard } from "@/components/games/Leaderboard";

interface FallingItem {
  id: number;
  emoji: string;
  x: number;
  y: number;
  speed: number;
  isGood: boolean;
}

const GOOD_EMOJIS = ["🍎", "🍊", "🍋", "🍇", "🍓", "🍑", "🌟", "💎"];
const BAD_EMOJIS = ["💣", "🌵", "🔥"];
const GAME_DURATION = 30;

export default function EmojiCatchPage() {
  const { personalBest, leaderboard, loading: lbLoading, submitScore } = useGameScore("emoji-catch");
  const [items, setItems] = useState<FallingItem[]>([]);
  const [basketX, setBasketX] = useState(50);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [playing, setPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [bestScore, setBestScore] = useState(0);
  const [caught, setCaught] = useState<string | null>(null);
  const nextId = useRef(0);
  const refs = useRef<ReturnType<typeof setInterval>[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const basketXRef = useRef(50);

  const cleanup = useCallback(() => {
    refs.current.forEach(clearInterval);
    refs.current = [];
  }, []);

  const startGame = useCallback(() => {
    cleanup();
    setItems([]);
    setScore(0);
    setLives(3);
    setTimeLeft(GAME_DURATION);
    setPlaying(true);
    setGameOver(false);
    setBasketX(50);
    basketXRef.current = 50;
    nextId.current = 0;

    const timer = setInterval(() => {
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

    const spawner = setInterval(() => {
      const isGood = Math.random() > 0.25;
      const pool = isGood ? GOOD_EMOJIS : BAD_EMOJIS;
      setItems((prev) => [...prev, {
        id: nextId.current++,
        emoji: pool[Math.floor(Math.random() * pool.length)],
        x: 5 + Math.random() * 90,
        y: -5,
        speed: 1 + Math.random() * 2,
        isGood,
      }]);
    }, 600);

    const mover = setInterval(() => {
      setItems((prev) => {
        const next: FallingItem[] = [];
        const caughtItems: FallingItem[] = [];

        for (const item of prev) {
          const newY = item.y + item.speed;
          if (newY >= 85) {
            if (Math.abs(item.x - basketXRef.current) < 12) {
              caughtItems.push(item);
            }
            continue;
          }
          next.push({ ...item, y: newY });
        }

        for (const item of caughtItems) {
          if (item.isGood) {
            setScore((s) => s + 1);
            setCaught(item.emoji);
            setTimeout(() => setCaught(null), 300);
          } else {
            setLives((l) => {
              const newLives = l - 1;
              if (newLives <= 0) {
                cleanup();
                setPlaying(false);
                setGameOver(true);
              }
              return newLives;
            });
          }
        }

        return next;
      });
    }, 50);

    refs.current = [timer, spawner, mover];
  }, [cleanup]);

  useEffect(() => cleanup, [cleanup]);

  useEffect(() => {
    if (gameOver) setBestScore((b) => Math.max(b, score));
  }, [gameOver, score]);

  useEffect(() => {
    if (gameOver && score > 0) {
      submitScore(score);
    }
  }, [gameOver, score, submitScore]);

  const handleMove = useCallback((clientX: number) => {
    if (!containerRef.current || !playing) return;
    const rect = containerRef.current.getBoundingClientRect();
    const pct = Math.max(5, Math.min(95, ((clientX - rect.left) / rect.width) * 100));
    basketXRef.current = pct;
    setBasketX(pct);
  }, [playing]);

  useEffect(() => {
    if (!playing) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a") {
        basketXRef.current = Math.max(5, basketXRef.current - 5);
        setBasketX(basketXRef.current);
      }
      if (e.key === "ArrowRight" || e.key === "d") {
        basketXRef.current = Math.min(95, basketXRef.current + 5);
        setBasketX(basketXRef.current);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [playing]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:py-8">
      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="flex-1">
          <Link href="/games" className="mb-4 sm:mb-6 inline-block rounded-xl px-3 py-1.5 text-sm text-body transition-colors hover:bg-surface-hover">
            → חזרה למשחקים
          </Link>

          <h1 className="mb-2 text-2xl sm:text-3xl font-bold text-heading">🧺 תפוס את האימוג׳י</h1>
          <p className="mb-6 text-body">תפסו פירות וכוכבים, הימנעו מפצצות!</p>

          {!playing && !gameOver && (
            <div className="text-center">
              <button onClick={startGame} className="rounded-2xl bg-primary px-8 py-4 text-lg font-medium text-white transition-all hover:bg-primary-dark hover:shadow-md active:scale-95">
                🎮 התחל לשחק
              </button>
              <p className="mt-3 text-sm text-muted">הזיזו את הסל עם העכבר/מגע או מקשי חצים</p>
            </div>
          )}

          {playing && (
            <div className="mb-4 flex items-center justify-between text-sm text-body">
              <span>🍎 ניקוד: <strong className="text-heading text-lg">{score}</strong></span>
              <span>❤️ {"❤️".repeat(lives)}{"🖤".repeat(Math.max(0, 3 - lives))}</span>
              <span>⏱️ <strong className="text-heading text-lg">{timeLeft}</strong></span>
            </div>
          )}

          {(playing || gameOver) && (
            <div
              ref={containerRef}
              className="relative h-72 sm:h-96 overflow-hidden rounded-3xl border-2 border-edge bg-gradient-to-b from-primary-light/20 to-mint-light/20 select-none"
              onMouseMove={(e) => handleMove(e.clientX)}
              onTouchMove={(e) => handleMove(e.touches[0].clientX)}
            >
              {items.map((item) => (
                <div
                  key={item.id}
                  className="absolute text-2xl transition-none"
                  style={{ left: `${item.x}%`, top: `${item.y}%`, transform: "translate(-50%, -50%)" }}
                >
                  {item.emoji}
                </div>
              ))}

              <div
                className="absolute bottom-2 text-4xl transition-all duration-75"
                style={{ left: `${basketX}%`, transform: "translateX(-50%)" }}
              >
                🧺
                {caught && (
                  <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-xl animate-bounce">
                    {caught}
                  </span>
                )}
              </div>
            </div>
          )}

          {gameOver && (
            <div className="mt-6 animate-pop rounded-2xl sm:rounded-3xl bg-peach-light p-5 sm:p-6 text-center">
              <p className="mb-1 text-3xl">🎉</p>
              <p className="text-2xl font-bold text-heading">{score} אימוג׳ים!</p>
              <p className="mt-1 text-body">
                {score >= 25 ? "תופס מקצועי! 🏆" : score >= 15 ? "יפה מאוד! 🌟" : "ניסיון טוב! 💪"}
              </p>
              {bestScore > 0 && <p className="mt-1 text-sm text-muted">🏆 שיא: {bestScore}</p>}
              <button onClick={startGame} className="mt-4 rounded-2xl bg-primary px-6 py-3 font-medium text-white transition-all hover:bg-primary-dark active:scale-95">
                🔄 שחק שוב
              </button>
            </div>
          )}
        </div>
        <div className="w-full lg:w-72 lg:flex-shrink-0">
          <Leaderboard gameId="emoji-catch" personalBest={personalBest} leaderboard={leaderboard} loading={lbLoading} />
        </div>
      </div>
    </div>
  );
}
