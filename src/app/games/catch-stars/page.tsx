"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import { useGameScore } from "@/hooks/useGameScore";
import { Leaderboard } from "@/components/games/Leaderboard";

interface FallingItem {
  id: number;
  x: number;
  y: number;
  type: "star" | "bonus" | "slow" | "bomb";
  emoji: string;
  speed: number;
}

const ITEM_CONFIG = {
  star: { emoji: "⭐", points: 1 },
  bonus: { emoji: "🌟", points: 3 },
  slow: { emoji: "💫", points: 0 },
  bomb: { emoji: "💣", points: -3 },
};

const GAME_DURATION = 60;
const CATCHER_WIDTH = 60;
const ITEM_SIZE = 32;

const ENCOURAGING = [
  "אלוף הכוכבים! 🌟",
  "כל הכבוד! 👏",
  "מדהים! ✨",
  "ניסיון מעולה! 💪",
  "כוכב על! ⭐",
];

export default function CatchStarsPage() {
  const { personalBest, leaderboard, loading: lbLoading, submitScore } = useGameScore("catch-stars");
  const [playing, setPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [catcherX, setCatcherX] = useState(50);
  const [items, setItems] = useState<FallingItem[]>([]);
  const [flash, setFlash] = useState<string | null>(null);
  const [slowMode, setSlowMode] = useState(false);

  const areaRef = useRef<HTMLDivElement>(null);
  const animFrameRef = useRef<number>(0);
  const lastTimeRef = useRef(0);
  const spawnTimerRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const itemIdRef = useRef(0);
  const scoreRef = useRef(0);
  const itemsRef = useRef<FallingItem[]>([]);
  const catcherRef = useRef(50);
  const slowRef = useRef(false);
  const elapsedRef = useRef(0);
  const touchStartRef = useRef<number | null>(null);

  const cleanup = useCallback(() => {
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    if (timerRef.current) clearInterval(timerRef.current);
  }, []);

  useEffect(() => cleanup, [cleanup]);

  useEffect(() => { if (gameOver && score > 0) submitScore(score); }, [gameOver, score, submitScore]);

  const spawnItem = useCallback(() => {
    const rand = Math.random();
    let type: FallingItem["type"] = "star";
    if (rand > 0.92) type = "bomb";
    else if (rand > 0.85) type = "slow";
    else if (rand > 0.75) type = "bonus";

    const speedMultiplier = 1 + elapsedRef.current / 90;
    const baseSpeed = (0.8 + Math.random() * 1.2) * speedMultiplier;

    const item: FallingItem = {
      id: itemIdRef.current++,
      x: 5 + Math.random() * 90,
      y: -5,
      type,
      emoji: ITEM_CONFIG[type].emoji,
      speed: slowRef.current ? baseSpeed * 0.5 : baseSpeed,
    };
    itemsRef.current = [...itemsRef.current, item];
  }, []);

  const gameLoop = useCallback(
    (timestamp: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = timestamp;
      const delta = (timestamp - lastTimeRef.current) / 16;
      lastTimeRef.current = timestamp;

      spawnTimerRef.current += delta;
      const spawnRate = Math.max(15, 40 - elapsedRef.current / 3);
      if (spawnTimerRef.current > spawnRate) {
        spawnItem();
        spawnTimerRef.current = 0;
      }

      const cx = catcherRef.current;
      const catchLeft = cx - 5;
      const catchRight = cx + 5;

      const alive: FallingItem[] = [];
      let scoreChange = 0;
      let gotSlow = false;

      for (const item of itemsRef.current) {
        const newY = item.y + item.speed * delta;

        if (newY >= 88 && newY <= 98 && item.x >= catchLeft && item.x <= catchRight) {
          scoreChange += ITEM_CONFIG[item.type].points;
          if (item.type === "slow") gotSlow = true;
          continue;
        }

        if (newY > 105) continue;
        alive.push({ ...item, y: newY });
      }

      if (scoreChange !== 0) {
        scoreRef.current = Math.max(0, scoreRef.current + scoreChange);
        setScore(scoreRef.current);
        setFlash(scoreChange > 0 ? "green" : "red");
        setTimeout(() => setFlash(null), 200);
      }

      if (gotSlow) {
        slowRef.current = true;
        setSlowMode(true);
        setTimeout(() => {
          slowRef.current = false;
          setSlowMode(false);
        }, 3000);
      }

      itemsRef.current = alive;
      setItems([...alive]);
      animFrameRef.current = requestAnimationFrame(gameLoop);
    },
    [spawnItem],
  );

  const startGame = useCallback(() => {
    cleanup();
    setScore(0);
    setTimeLeft(GAME_DURATION);
    setItems([]);
    setGameOver(false);
    setPlaying(true);
    setSlowMode(false);
    setCatcherX(50);
    scoreRef.current = 0;
    itemsRef.current = [];
    catcherRef.current = 50;
    slowRef.current = false;
    elapsedRef.current = 0;
    lastTimeRef.current = 0;
    spawnTimerRef.current = 0;
    itemIdRef.current = 0;

    timerRef.current = setInterval(() => {
      elapsedRef.current += 1;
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

    animFrameRef.current = requestAnimationFrame(gameLoop);
  }, [cleanup, gameLoop]);

  useEffect(() => {
    if (!playing) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a") {
        catcherRef.current = Math.max(3, catcherRef.current - 3);
        setCatcherX(catcherRef.current);
      } else if (e.key === "ArrowRight" || e.key === "d") {
        catcherRef.current = Math.min(97, catcherRef.current + 3);
        setCatcherX(catcherRef.current);
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [playing]);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartRef.current = e.touches[0].clientX;
  }, []);

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (!areaRef.current || touchStartRef.current === null) return;
      const rect = areaRef.current.getBoundingClientRect();
      const touchX = e.touches[0].clientX;
      const pct = ((touchX - rect.left) / rect.width) * 100;
      const clamped = Math.max(3, Math.min(97, pct));
      catcherRef.current = clamped;
      setCatcherX(clamped);
    },
    [],
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!playing || !areaRef.current) return;
      const rect = areaRef.current.getBoundingClientRect();
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      const clamped = Math.max(3, Math.min(97, pct));
      catcherRef.current = clamped;
      setCatcherX(clamped);
    },
    [playing],
  );

  const progress = (timeLeft / GAME_DURATION) * 100;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:py-8">
      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="flex-1">
      <Link href="/games" className="mb-4 sm:mb-6 inline-block rounded-xl px-3 py-1.5 text-sm text-body transition-colors hover:bg-surface-hover">
        → חזרה למשחקים
      </Link>

      <h1 className="mb-2 text-2xl sm:text-3xl font-bold text-heading">⭐ תפוס כוכבים</h1>
      <p className="mb-6 text-body">תפסו כמה שיותר כוכבים ב-{GAME_DURATION} שניות!</p>

      {!playing && !gameOver && (
        <div className="space-y-4 text-center">
          <div className="rounded-3xl bg-primary-light p-6">
            <p className="mb-3 text-body">
              ⭐ = +1 נקודה · 🌟 = +3 נקודות · 💫 = האטה · 💣 = -3 נקודות
            </p>
            <p className="text-sm text-muted">
              הזיזו את הסל עם העכבר, חצים או מגע
            </p>
          </div>
          <button
            onClick={startGame}
            className="rounded-2xl bg-primary px-8 py-4 text-lg font-medium text-white transition-all hover:bg-primary-dark hover:shadow-md active:scale-95"
          >
            🚀 התחל משחק
          </button>
        </div>
      )}

      {playing && (
        <>
          <div className="mb-4 flex items-center justify-between text-sm text-body">
            <span>⭐ ניקוד: <strong className="text-heading">{score}</strong></span>
            {slowMode && <span className="rounded-full bg-lavender px-3 py-1 text-xs">💫 האטה!</span>}
            <span>⏱️ <strong className="text-heading">{timeLeft}</strong></span>
          </div>
          <div className="mb-4 overflow-hidden rounded-full bg-edge">
            <div
              className={`h-2 rounded-full transition-all duration-1000 ${timeLeft <= 10 ? "bg-red-400" : "bg-primary"}`}
              style={{ width: `${progress}%` }}
            />
          </div>

          <div
            ref={areaRef}
            onMouseMove={handleMouseMove}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            className={`relative h-96 w-full cursor-none overflow-hidden rounded-3xl border-2 border-edge transition-colors sm:h-[28rem] ${
              flash === "green" ? "bg-mint-light" : flash === "red" ? "bg-rose-light" : slowMode ? "bg-lavender" : "bg-primary-light"
            }`}
          >
            {items.map((item) => (
              <div
                key={item.id}
                className="absolute transition-none"
                style={{
                  left: `${item.x}%`,
                  top: `${item.y}%`,
                  transform: "translate(-50%, -50%)",
                  fontSize: `${ITEM_SIZE}px`,
                  lineHeight: 1,
                }}
              >
                {item.emoji}
              </div>
            ))}

            <div
              className="absolute bottom-2 transition-none"
              style={{
                left: `${catcherX}%`,
                transform: "translateX(-50%)",
                width: `${CATCHER_WIDTH}px`,
              }}
            >
              <div className="text-center text-4xl">🧺</div>
            </div>
          </div>
        </>
      )}

      {gameOver && (
        <div className="animate-pop rounded-2xl sm:rounded-3xl bg-peach-light p-5 sm:p-6 text-center">
          <p className="mb-2 text-3xl">🎉</p>
          <p className="text-2xl font-bold text-heading">סיימת! {score} נקודות</p>
          <p className="mt-2 text-lg">
            {score >= 50
              ? "אלוף הכוכבים! 🌟"
              : score >= 30
                ? "מדהים! ✨"
                : score >= 15
                  ? "כל הכבוד! 👏"
                  : ENCOURAGING[Math.floor(Math.random() * ENCOURAGING.length)]}
          </p>
          <button
            onClick={startGame}
            className="mt-4 rounded-2xl bg-primary px-6 py-3 font-medium text-white transition-all hover:bg-primary-dark active:scale-95"
          >
            🔄 שחק שוב
          </button>
        </div>
      )}
        </div>
        <div className="w-full lg:w-72 lg:flex-shrink-0">
          <Leaderboard gameId="catch-stars" personalBest={personalBest} leaderboard={leaderboard} loading={lbLoading} />
        </div>
      </div>
    </div>
  );
}
