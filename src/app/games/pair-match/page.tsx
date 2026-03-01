"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import { useGameScore } from "@/hooks/useGameScore";
import { Leaderboard } from "@/components/games/Leaderboard";

type Category = "חיות" | "מדינות" | "הפכים";

interface Pair {
  id: number;
  left: string;
  right: string;
}

interface PairItem {
  id: number;
  text: string;
}

const PAIR_DATA: Record<Category, { left: string; right: string; pairs: Omit<Pair, "id">[] }> = {
  "חיות": {
    left: "חיה",
    right: "קול",
    pairs: [
      { left: "🐕 כלב", right: "הב הב" },
      { left: "🐈 חתול", right: "מיאו" },
      { left: "🐄 פרה", right: "מוּ" },
      { left: "🐓 תרנגול", right: "קוקוריקו" },
      { left: "🐑 כבשה", right: "מעע" },
      { left: "🐦 ציפור", right: "ציוץ" },
    ],
  },
  "מדינות": {
    left: "מדינה",
    right: "בירה",
    pairs: [
      { left: "ישראל", right: "ירושלים" },
      { left: "צרפת", right: "פריז" },
      { left: "אנגליה", right: "לונדון" },
      { left: "ספרד", right: "מדריד" },
      { left: "יפן", right: "טוקיו" },
      { left: "איטליה", right: "רומא" },
    ],
  },
  "הפכים": {
    left: "מילה",
    right: "הפך",
    pairs: [
      { left: "גדול", right: "קטן" },
      { left: "חם", right: "קר" },
      { left: "מהיר", right: "איטי" },
      { left: "חזק", right: "חלש" },
      { left: "שמח", right: "עצוב" },
      { left: "יפה", right: "מכוער" },
    ],
  },
};

function shuffle<T>(arr: T[]): T[] {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export default function PairMatchPage() {
  const { personalBest, leaderboard, loading: lbLoading, submitScore } = useGameScore("pair-match");
  const [phase, setPhase] = useState<"menu" | "play" | "end">("menu");
  const [cat, setCat] = useState<Category>("חיות");
  const [leftItems, setLeftItems] = useState<PairItem[]>([]);
  const [rightItems, setRightItems] = useState<PairItem[]>([]);
  const [selectedLeft, setSelectedLeft] = useState<number | null>(null);
  const [selectedRight, setSelectedRight] = useState<number | null>(null);
  const [matched, setMatched] = useState<Set<number>>(new Set());
  const [wrongFlash, setWrongFlash] = useState(false);
  const [moves, setMoves] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const elapsedTimer = useRef<ReturnType<typeof setInterval>>(null);
  const flashTimer = useRef<ReturnType<typeof setTimeout>>(null);

  const stopTimer = useCallback(() => {
    if (elapsedTimer.current) {
      clearInterval(elapsedTimer.current);
      elapsedTimer.current = null;
    }
  }, []);

  const start = useCallback(
    (c: Category) => {
      if (flashTimer.current) clearTimeout(flashTimer.current);
      stopTimer();
      setCat(c);

      const pairs: Pair[] = PAIR_DATA[c].pairs.map((p, i) => ({ ...p, id: i }));
      setLeftItems(shuffle(pairs.map((p) => ({ id: p.id, text: p.left }))));
      setRightItems(shuffle(pairs.map((p) => ({ id: p.id, text: p.right }))));
      setSelectedLeft(null);
      setSelectedRight(null);
      setMatched(new Set());
      setWrongFlash(false);
      setMoves(0);
      setElapsed(0);
      setPhase("play");

      elapsedTimer.current = setInterval(() => {
        setElapsed((t) => t + 1);
      }, 1000);
    },
    [stopTimer],
  );

  useEffect(
    () => () => {
      stopTimer();
      if (flashTimer.current) clearTimeout(flashTimer.current);
    },
    [stopTimer],
  );

  useEffect(() => {
    if (phase === "play" && matched.size === 6) {
      stopTimer();
      setPhase("end");
    }
  }, [matched, phase, stopTimer]);

  useEffect(() => {
    if (phase === "end" && elapsed > 0) submitScore(elapsed);
  }, [phase, elapsed, submitScore]);

  const checkMatch = (leftIdx: number, rightIdx: number) => {
    setMoves((m) => m + 1);
    if (leftItems[leftIdx].id === rightItems[rightIdx].id) {
      setMatched((prev) => new Set([...prev, leftItems[leftIdx].id]));
      setSelectedLeft(null);
      setSelectedRight(null);
    } else {
      setWrongFlash(true);
      flashTimer.current = setTimeout(() => {
        setWrongFlash(false);
        setSelectedLeft(null);
        setSelectedRight(null);
      }, 600);
    }
  };

  const handleClick = (side: "left" | "right", idx: number) => {
    if (wrongFlash) return;
    const items = side === "left" ? leftItems : rightItems;
    if (matched.has(items[idx].id)) return;

    if (side === "left") {
      if (selectedLeft === idx) {
        setSelectedLeft(null);
        return;
      }
      if (selectedRight !== null) {
        checkMatch(idx, selectedRight);
      } else {
        setSelectedLeft(idx);
      }
    } else {
      if (selectedRight === idx) {
        setSelectedRight(null);
        return;
      }
      if (selectedLeft !== null) {
        checkMatch(selectedLeft, idx);
      } else {
        setSelectedRight(idx);
      }
    }
  };

  const itemClass = (side: "left" | "right", idx: number) => {
    const items = side === "left" ? leftItems : rightItems;
    const sel = side === "left" ? selectedLeft : selectedRight;
    const item = items[idx];

    if (matched.has(item.id))
      return "border-green-400 bg-mint-light text-muted opacity-60 cursor-default";
    if (sel === idx && wrongFlash) return "border-red-400 bg-rose-light ring-2 ring-red-300";
    if (sel === idx) return "border-primary bg-primary-light ring-2 ring-primary";
    return "border-edge bg-surface hover:bg-surface-hover";
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  const catInfo = PAIR_DATA[cat];

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:py-8">
      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="flex-1">
      <Link
        href="/games"
        className="mb-4 sm:mb-6 inline-block rounded-xl px-3 py-1.5 text-sm text-body transition-colors hover:bg-surface-hover"
      >
        → חזרה למשחקים
      </Link>

      <h1 className="mb-2 text-2xl sm:text-3xl font-bold text-heading">🔗 התאמת זוגות</h1>
      <p className="mb-6 text-body">התאימו בין הפריטים בשתי העמודות!</p>

      {phase === "menu" && (
        <div className="space-y-4 text-center">
          <p className="text-body">בחרו קטגוריה:</p>
          <div className="flex justify-center gap-3">
            {(["חיות", "מדינות", "הפכים"] as Category[]).map((c) => (
              <button
                key={c}
                onClick={() => start(c)}
                className="rounded-2xl bg-primary px-6 py-3 font-medium text-white transition-all hover:bg-primary-dark hover:shadow-md active:scale-95"
              >
                {c === "חיות" ? "🐾" : c === "מדינות" ? "🌍" : "🔄"} {c}
              </button>
            ))}
          </div>
          <div className="mt-4 space-y-1 text-sm text-muted">
            <p>🐾 חיות — התאימו חיה לקול שלה</p>
            <p>🌍 מדינות — התאימו מדינה לבירה שלה</p>
            <p>🔄 הפכים — התאימו מילים הפוכות</p>
          </div>
        </div>
      )}

      {phase === "play" && (
        <>
          <div className="mb-4 flex items-center justify-between text-sm text-body">
            <span>
              ✅ {matched.size} / 6
            </span>
            <span>
              🔄 מהלכים: <strong>{moves}</strong>
            </span>
            <span>
              ⏱️ <strong className="text-heading">{formatTime(elapsed)}</strong>
            </span>
          </div>
          <div className="mb-6 overflow-hidden rounded-full bg-edge">
            <div
              className="h-2 rounded-full bg-primary transition-all duration-500"
              style={{ width: `${(matched.size / 6) * 100}%` }}
            />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-3">
              <p className="text-center text-sm font-bold text-heading">{catInfo.left}</p>
              {leftItems.map((item, i) => (
                <button
                  key={item.id}
                  onClick={() => handleClick("left", i)}
                  disabled={matched.has(item.id)}
                  className={`w-full rounded-2xl border-2 p-3 text-lg font-medium transition-all active:scale-95 ${itemClass("left", i)}`}
                >
                  {item.text}
                </button>
              ))}
            </div>
            <div className="space-y-3">
              <p className="text-center text-sm font-bold text-heading">{catInfo.right}</p>
              {rightItems.map((item, i) => (
                <button
                  key={item.id}
                  onClick={() => handleClick("right", i)}
                  disabled={matched.has(item.id)}
                  className={`w-full rounded-2xl border-2 p-3 text-lg font-medium transition-all active:scale-95 ${itemClass("right", i)}`}
                >
                  {item.text}
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      {phase === "end" && (
        <div className="animate-pop rounded-2xl sm:rounded-3xl bg-peach-light p-5 sm:p-6 text-center">
          <p className="mb-2 text-3xl">🎉</p>
          <p className="text-2xl font-bold text-heading">סיימתם!</p>
          <p className="mt-1 text-body">
            ⏱️ {formatTime(elapsed)} · 🔄 {moves} מהלכים
          </p>
          <p className="mt-2 text-lg">
            {moves <= 6
              ? "מושלם! 🏆"
              : moves <= 8
                ? "מצוין! 🌟"
                : moves <= 12
                  ? "כל הכבוד! 👏"
                  : "ניסיון טוב! 💪"}
          </p>
          <button
            onClick={() => start(cat)}
            className="mt-4 rounded-2xl bg-primary px-6 py-3 font-medium text-white transition-all hover:bg-primary-dark active:scale-95"
          >
            🔄 שחק שוב
          </button>
        </div>
      )}
        </div>
        <div className="w-full lg:w-72 lg:flex-shrink-0">
          <Leaderboard gameId="pair-match" personalBest={personalBest} leaderboard={leaderboard} loading={lbLoading} />
        </div>
      </div>
    </div>
  );
}
