"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import Link from "next/link";
import { useGameScore } from "@/hooks/useGameScore";
import { Leaderboard } from "@/components/games/Leaderboard";

const COLORS = [
  { id: 0, name: "אדום", bg: "bg-rose-light", active: "bg-rose", ring: "ring-rose" },
  { id: 1, name: "כחול", bg: "bg-primary-light", active: "bg-primary", ring: "ring-primary" },
  { id: 2, name: "ירוק", bg: "bg-mint-light", active: "bg-mint", ring: "ring-mint" },
  { id: 3, name: "צהוב", bg: "bg-peach-light", active: "bg-peach", ring: "ring-peach" },
];

export default function SimonPage() {
  const { personalBest, leaderboard, loading: lbLoading, submitScore } = useGameScore("simon");
  const [sequence, setSequence] = useState<number[]>([]);
  const [playerIndex, setPlayerIndex] = useState(0);
  const [isShowingSequence, setIsShowingSequence] = useState(false);
  const [activeColor, setActiveColor] = useState<number | null>(null);
  const [gameOver, setGameOver] = useState(false);
  const [level, setLevel] = useState(0);
  const [bestLevel, setBestLevel] = useState(0);
  const [started, setStarted] = useState(false);
  const [message, setMessage] = useState("");
  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimeouts = useCallback(() => {
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];
  }, []);

  const showSequence = useCallback((seq: number[]) => {
    setIsShowingSequence(true);
    setActiveColor(null);

    seq.forEach((color, i) => {
      const showTimeout = setTimeout(() => {
        setActiveColor(color);
      }, i * 600 + 300);

      const hideTimeout = setTimeout(() => {
        setActiveColor(null);
        if (i === seq.length - 1) {
          setTimeout(() => setIsShowingSequence(false), 300);
        }
      }, i * 600 + 700);

      timeoutsRef.current.push(showTimeout, hideTimeout);
    });
  }, []);

  const nextRound = useCallback(() => {
    const nextColor = Math.floor(Math.random() * 4);
    const newSeq = [...sequence, nextColor];
    setSequence(newSeq);
    setPlayerIndex(0);
    setLevel((l) => l + 1);
    setMessage("צפו ברצף...");
    showSequence(newSeq);
  }, [sequence, showSequence]);

  const startGame = useCallback(() => {
    clearTimeouts();
    setSequence([]);
    setPlayerIndex(0);
    setGameOver(false);
    setLevel(0);
    setStarted(true);
    setMessage("צפו ברצף...");

    const firstColor = Math.floor(Math.random() * 4);
    const newSeq = [firstColor];
    setSequence(newSeq);
    setLevel(1);
    showSequence(newSeq);
  }, [clearTimeouts, showSequence]);

  useEffect(() => {
    return clearTimeouts;
  }, [clearTimeouts]);

  useEffect(() => {
    if (gameOver && level > 0) {
      submitScore(level);
    }
  }, [gameOver, level, submitScore]);

  const handleColorClick = (colorId: number) => {
    if (isShowingSequence || gameOver || !started) return;

    setActiveColor(colorId);
    setTimeout(() => setActiveColor(null), 200);

    if (sequence[playerIndex] === colorId) {
      const nextIndex = playerIndex + 1;
      if (nextIndex === sequence.length) {
        setMessage("מעולה! 🌟 מתכוננים לשלב הבא...");
        setPlayerIndex(0);
        setTimeout(() => nextRound(), 1000);
      } else {
        setPlayerIndex(nextIndex);
        setMessage(`${nextIndex}/${sequence.length}`);
      }
    } else {
      setGameOver(true);
      setBestLevel((b) => Math.max(b, level));
      setMessage(level >= 10 ? "מדהים! 🏆" : level >= 5 ? "כל הכבוד! 🌟" : "ניסיון טוב! 💪");
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:py-8">
      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="flex-1">
          <Link href="/games" className="mb-4 sm:mb-6 inline-block rounded-xl px-3 py-1.5 text-sm text-body transition-colors hover:bg-surface-hover">
            → חזרה למשחקים
          </Link>

          <h1 className="mb-2 text-2xl sm:text-3xl font-bold text-heading">🎵 סיימון אומר</h1>
          <p className="mb-6 text-body">זכרו את רצף הצבעים ולחצו עליהם באותו סדר!</p>

          {!started && (
            <div className="text-center">
              <button onClick={startGame} className="rounded-2xl bg-primary px-8 py-4 text-lg font-medium text-white transition-all hover:bg-primary-dark hover:shadow-md active:scale-95">
                🎮 התחל לשחק
              </button>
            </div>
          )}

          {started && (
            <>
              <div className="mb-4 flex items-center justify-between text-sm text-body">
                <span>🎯 שלב: <strong className="text-heading text-lg">{level}</strong></span>
                {bestLevel > 0 && <span>🏆 שיא: <strong className="text-heading">{bestLevel}</strong></span>}
              </div>

              {message && (
                <p className="mb-4 text-center text-lg font-medium text-heading">{message}</p>
              )}

              <div className="mx-auto grid max-w-xs grid-cols-2 gap-4">
                {COLORS.map((color) => (
                  <button
                    key={color.id}
                    onClick={() => handleColorClick(color.id)}
                    disabled={isShowingSequence || gameOver}
                    className={`aspect-square rounded-3xl transition-all duration-200 ${
                      activeColor === color.id ? `${color.active} scale-95 ring-4 ${color.ring} shadow-lg` : color.bg
                    } ${
                      !isShowingSequence && !gameOver ? "hover:scale-105 active:scale-95 cursor-pointer" : ""
                    }`}
                  />
                ))}
              </div>

              {gameOver && (
                <div className="mt-6 animate-pop rounded-2xl sm:rounded-3xl bg-lavender p-5 sm:p-6 text-center">
                  <p className="mb-1 text-3xl">{level >= 10 ? "🏆" : "🎉"}</p>
                  <p className="text-xl font-bold text-heading">הגעתם לשלב {level}!</p>
                  <p className="mt-1 text-body">{message}</p>
                  <button onClick={startGame} className="mt-4 rounded-2xl bg-primary px-6 py-3 font-medium text-white transition-all hover:bg-primary-dark active:scale-95">
                    🔄 שחק שוב
                  </button>
                </div>
              )}
            </>
          )}
        </div>
        <div className="w-full lg:w-72 lg:flex-shrink-0">
          <Leaderboard gameId="simon" personalBest={personalBest} leaderboard={leaderboard} loading={lbLoading} />
        </div>
      </div>
    </div>
  );
}
