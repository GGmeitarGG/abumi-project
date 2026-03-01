"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import { useGameScore } from "@/hooks/useGameScore";
import { Leaderboard } from "@/components/games/Leaderboard";

type Difficulty = "קל" | "בינוני" | "קשה";

const WORDS: Record<Difficulty, string[]> = {
  "קל": [
    "כלב", "שמש", "ירח", "בית", "ספר", "ילד", "פרח", "גשם",
    "שלג", "דלת", "ענן", "רוח", "כדור", "עוגה", "חתול",
  ],
  "בינוני": [
    "תפוח", "בננה", "מחשב", "ארנב", "פרפר", "חלון", "עכבר",
    "שולחן", "מטריה", "טלפון", "לימון", "תפוז", "כוכב", "מטוס", "ילדה",
  ],
  "קשה": [
    "שוקולד", "מכונית", "ממתקים", "מחברת", "מקלדת", "תרמיל",
    "אופניים", "אוטובוס", "משקפיים", "תרנגול",
  ],
};

function scrambleWord(word: string): string[] {
  const chars = word.split("");
  let result: string[];
  do {
    result = [...chars].sort(() => Math.random() - 0.5);
  } while (result.join("") === word && chars.length > 1);
  return result;
}

const GAME_TIME = 120;

export default function WordScramblePage() {
  const { personalBest, leaderboard, loading: lbLoading, submitScore } = useGameScore("word-scramble");
  const [diff, setDiff] = useState<Difficulty>("קל");
  const [phase, setPhase] = useState<"menu" | "play" | "end">("menu");
  const [wordList, setWordList] = useState<string[]>([]);
  const [wordIdx, setWordIdx] = useState(0);
  const [scrambled, setScrambled] = useState<string[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [lockedCount, setLockedCount] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_TIME);
  const [hintsLeft, setHintsLeft] = useState(3);
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  const [hintIdx, setHintIdx] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setInterval>>(null);
  const fbTimer = useRef<ReturnType<typeof setTimeout>>(null);
  const wordListRef = useRef<string[]>([]);
  const wordIdxRef = useRef(0);

  const currentWord = wordList[wordIdx] ?? "";

  const stop = useCallback(() => {
    if (timer.current) {
      clearInterval(timer.current);
      timer.current = null;
    }
  }, []);

  const loadWord = useCallback((word: string) => {
    setScrambled(scrambleWord(word));
    setSelected([]);
    setLockedCount(0);
    setFeedback(null);
    setHintIdx(null);
  }, []);

  const goNextWord = useCallback(() => {
    const nextIdx = wordIdxRef.current + 1;
    if (nextIdx >= wordListRef.current.length) {
      stop();
      setPhase("end");
    } else {
      wordIdxRef.current = nextIdx;
      setWordIdx(nextIdx);
      loadWord(wordListRef.current[nextIdx]);
    }
  }, [stop, loadWord]);

  const start = useCallback(
    (d: Difficulty) => {
      if (fbTimer.current) clearTimeout(fbTimer.current);
      stop();
      setDiff(d);
      const words = [...WORDS[d]].sort(() => Math.random() - 0.5);
      wordListRef.current = words;
      wordIdxRef.current = 0;
      setWordList(words);
      setWordIdx(0);
      setScore(0);
      setTimeLeft(GAME_TIME);
      setHintsLeft(3);
      setPhase("play");
      loadWord(words[0]);

      timer.current = setInterval(() => {
        setTimeLeft((t) => {
          if (t <= 1) {
            stop();
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    },
    [stop, loadWord],
  );

  useEffect(() => {
    if (timeLeft === 0 && phase === "play") {
      setPhase("end");
    }
  }, [timeLeft, phase]);

  useEffect(
    () => () => {
      stop();
      if (fbTimer.current) clearTimeout(fbTimer.current);
    },
    [stop],
  );

  useEffect(() => {
    if (phase === "end" && score > 0) submitScore(score);
  }, [phase, score, submitScore]);

  const handleLetterClick = (scrIdx: number) => {
    if (selected.includes(scrIdx) || feedback === "correct") return;
    if (feedback === "wrong") setFeedback(null);

    const newSelected = [...selected, scrIdx];
    setSelected(newSelected);
    if (hintIdx === scrIdx) setHintIdx(null);

    if (newSelected.length === currentWord.length) {
      const attempt = newSelected.map((i) => scrambled[i]).join("");
      if (attempt === currentWord) {
        setScore((s) => s + 1);
        setFeedback("correct");
        fbTimer.current = setTimeout(goNextWord, 700);
      } else {
        setFeedback("wrong");
      }
    }
  };

  const handleAnswerClick = (pos: number) => {
    if (pos < lockedCount || feedback === "correct") return;
    setSelected((prev) => prev.slice(0, pos));
    setFeedback(null);
    setHintIdx(null);
  };

  const handleClear = () => {
    if (feedback === "correct") return;
    setSelected((prev) => prev.slice(0, lockedCount));
    setFeedback(null);
    setHintIdx(null);
  };

  const handleHint = () => {
    if (hintsLeft <= 0 || feedback === "correct" || !currentWord) return;

    const newLocked = lockedCount + 1;
    if (newLocked > currentWord.length) return;

    const correctSelected: number[] = [];
    const used = new Set<number>();
    for (let pos = 0; pos < newLocked; pos++) {
      const ch = currentWord[pos];
      const idx = scrambled.findIndex((c, i) => c === ch && !used.has(i));
      if (idx !== -1) {
        correctSelected.push(idx);
        used.add(idx);
      }
    }

    setSelected(correctSelected);
    setLockedCount(newLocked);
    setHintsLeft((h) => h - 1);
    setFeedback(null);
    setHintIdx(null);

    if (newLocked === currentWord.length) {
      setScore((s) => s + 1);
      setFeedback("correct");
      fbTimer.current = setTimeout(goNextWord, 700);
    }
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="flex-1">
      <Link
        href="/games"
        className="mb-6 inline-block rounded-xl px-3 py-1.5 text-sm text-body transition-colors hover:bg-surface-hover"
      >
        → חזרה למשחקים
      </Link>

      <h1 className="mb-2 text-3xl font-bold text-heading">🔤 ערבוב אותיות</h1>
      <p className="mb-6 text-body">סדרו את האותיות למילה הנכונה!</p>

      {phase === "menu" && (
        <div className="space-y-4 text-center">
          <p className="text-body">בחרו רמת קושי:</p>
          <div className="flex justify-center gap-3">
            {(["קל", "בינוני", "קשה"] as Difficulty[]).map((d) => (
              <button
                key={d}
                onClick={() => start(d)}
                className="rounded-2xl bg-primary px-6 py-3 font-medium text-white transition-all hover:bg-primary-dark hover:shadow-md"
              >
                {d === "קל" ? "🌟" : d === "בינוני" ? "⭐" : "🔥"} {d}
              </button>
            ))}
          </div>
          <p className="text-sm text-muted">
            קל: 3-4 אותיות · בינוני: 4-5 אותיות · קשה: 5-7 אותיות
          </p>
        </div>
      )}

      {phase === "play" && currentWord && (
        <>
          <div className="mb-4 flex items-center justify-between text-sm text-body">
            <span>✅ מילים: {score}</span>
            <span>
              💡 רמזים: <strong>{hintsLeft}</strong>
            </span>
            <span>
              ⏱️ <strong className="text-heading">{formatTime(timeLeft)}</strong>
            </span>
          </div>
          <div className="mb-6 overflow-hidden rounded-full bg-edge">
            <div
              className="h-2 rounded-full bg-primary transition-all duration-1000"
              style={{ width: `${(timeLeft / GAME_TIME) * 100}%` }}
            />
          </div>

          <div
            className={`mb-6 rounded-3xl p-6 transition-colors duration-300 ${
              feedback === "correct"
                ? "bg-mint-light"
                : feedback === "wrong"
                  ? "bg-rose-light"
                  : "bg-primary-light"
            }`}
          >
            <p className="mb-4 text-center text-sm text-muted">
              מילה {wordIdx + 1} מתוך {wordList.length}
            </p>

            <div className="mb-6 flex justify-center gap-2" dir="rtl">
              {Array.from({ length: currentWord.length }, (_, pos) => {
                const filled = pos < selected.length;
                const locked = pos < lockedCount;
                return (
                  <button
                    key={pos}
                    onClick={() => filled && handleAnswerClick(pos)}
                    disabled={!filled || locked}
                    className={`flex h-12 w-12 items-center justify-center rounded-xl text-2xl font-bold transition-all ${
                      filled
                        ? locked
                          ? "bg-lavender text-heading"
                          : "cursor-pointer bg-primary-light text-heading hover:bg-surface-hover"
                        : "border-2 border-dashed border-edge bg-surface"
                    }`}
                  >
                    {filled ? scrambled[selected[pos]] : ""}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap justify-center gap-2" dir="rtl">
              {scrambled.map((ch, i) => {
                const used = selected.includes(i);
                return (
                  <button
                    key={i}
                    onClick={() => !used && handleLetterClick(i)}
                    disabled={used}
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl text-2xl font-bold transition-all ${
                      used
                        ? "bg-edge text-muted opacity-30"
                        : hintIdx === i
                          ? "animate-pulse bg-primary text-white ring-2 ring-primary"
                          : "border-2 border-edge bg-surface text-heading hover:scale-110 hover:bg-surface-hover"
                    }`}
                  >
                    {ch}
                  </button>
                );
              })}
            </div>

            {feedback && (
              <p className="mt-4 text-center text-lg">
                {feedback === "correct" ? "✅ מצוין!" : "❌ נסו שוב..."}
              </p>
            )}
          </div>

          <div className="flex justify-center gap-3">
            <button
              onClick={handleClear}
              className="rounded-2xl border-2 border-edge bg-surface px-5 py-2.5 font-medium text-body transition-all hover:bg-surface-hover"
            >
              🗑️ נקה
            </button>
            <button
              onClick={handleHint}
              disabled={hintsLeft <= 0}
              className={`rounded-2xl px-5 py-2.5 font-medium transition-all ${
                hintsLeft > 0
                  ? "bg-lavender text-heading hover:opacity-80"
                  : "bg-edge text-muted"
              }`}
            >
              💡 רמז ({hintsLeft})
            </button>
          </div>
        </>
      )}

      {phase === "end" && (
        <div className="animate-pop rounded-3xl bg-peach-light p-8 text-center">
          <p className="mb-2 text-3xl">🎉</p>
          <p className="text-2xl font-bold text-heading">{score} מילים נפתרו!</p>
          <p className="mt-1 text-body">מתוך {wordList.length} מילים</p>
          <p className="mt-2 text-lg">
            {score >= wordList.length
              ? "מושלם! פתרת הכל! 🏆"
              : score >= wordList.length * 0.7
                ? "מדהים! 🌟"
                : score >= wordList.length * 0.4
                  ? "כל הכבוד! 👏"
                  : "ניסיון טוב! 💪"}
          </p>
          <button
            onClick={() => start(diff)}
            className="mt-4 rounded-2xl bg-primary px-6 py-3 font-medium text-white transition-all hover:bg-primary-dark"
          >
            🔄 שחק שוב
          </button>
        </div>
      )}
        </div>
        <div className="w-full lg:w-72 lg:flex-shrink-0">
          <Leaderboard gameId="word-scramble" personalBest={personalBest} leaderboard={leaderboard} loading={lbLoading} />
        </div>
      </div>
    </div>
  );
}
