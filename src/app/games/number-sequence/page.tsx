"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import { useGameScore } from "@/hooks/useGameScore";
import { Leaderboard } from "@/components/games/Leaderboard";

type Difficulty = "קל" | "בינוני" | "קשה";

interface Round {
  sequence: (number | null)[];
  answer: number;
  options: number[];
}

function generateRound(diff: Difficulty): Round {
  let nums: number[];

  if (diff === "קל") {
    const start = Math.floor(Math.random() * 10) + 1;
    const step = Math.floor(Math.random() * 3) + 1;
    nums = Array.from({ length: 6 }, (_, i) => start + step * i);
  } else if (diff === "בינוני") {
    const type = Math.floor(Math.random() * 3);
    if (type === 0) {
      const start = Math.floor(Math.random() * 10) + 1;
      const step = Math.floor(Math.random() * 5) + 4;
      nums = Array.from({ length: 6 }, (_, i) => start + step * i);
    } else if (type === 1) {
      const a = Math.floor(Math.random() * 3) + 1;
      const b = a + Math.floor(Math.random() * 3) + 1;
      nums = [a, b];
      for (let i = 2; i < 6; i++) nums.push(nums[i - 1] + nums[i - 2]);
    } else {
      const start = Math.floor(Math.random() * 15) + 35;
      const step = Math.floor(Math.random() * 3) + 3;
      nums = Array.from({ length: 6 }, (_, i) => start - step * i);
    }
  } else {
    const type = Math.floor(Math.random() * 3);
    if (type === 0) {
      const mult = Math.random() < 0.5 ? 2 : 3;
      const start = Math.floor(Math.random() * 3) + 1;
      nums = Array.from({ length: 6 }, (_, i) => start * Math.pow(mult, i));
    } else if (type === 1) {
      const base = Math.floor(Math.random() * 3) + 1;
      nums = Array.from({ length: 6 }, (_, i) => (base + i) ** 2);
    } else {
      const start = Math.floor(Math.random() * 20) + 10;
      const step = Math.floor(Math.random() * 7) + 5;
      nums = Array.from({ length: 6 }, (_, i) => start + step * i);
    }
  }

  const hideIdx = Math.floor(Math.random() * (nums.length - 2)) + 1;
  const answer = nums[hideIdx];
  const sequence = nums.map((n, i) => (i === hideIdx ? null : n));

  const options = new Set<number>([answer]);
  const range = Math.max(3, Math.ceil(answer * 0.15));
  while (options.size < 4) {
    const off = Math.floor(Math.random() * range * 2 + 1) - range;
    const w = answer + (off === 0 ? 1 : off);
    if (w >= 0) options.add(w);
  }

  return { sequence, answer, options: [...options].sort(() => Math.random() - 0.5) };
}

const TOTAL = 15;
const QUESTION_TIME = 20;

export default function NumberSequencePage() {
  const { personalBest, leaderboard, loading: lbLoading, submitScore } = useGameScore("number-sequence");
  const [diff, setDiff] = useState<Difficulty>("קל");
  const [phase, setPhase] = useState<"menu" | "play" | "end">("menu");
  const [round, setRound] = useState<Round | null>(null);
  const [score, setScore] = useState(0);
  const [num, setNum] = useState(1);
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME);
  const [fb, setFb] = useState<"correct" | "wrong" | null>(null);
  const timer = useRef<ReturnType<typeof setInterval>>(null);
  const fbTimer = useRef<ReturnType<typeof setTimeout>>(null);
  const numRef = useRef(1);

  const stop = useCallback(() => {
    if (timer.current) {
      clearInterval(timer.current);
      timer.current = null;
    }
  }, []);

  const startClock = useCallback(() => {
    stop();
    setTimeLeft(QUESTION_TIME);
    timer.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          stop();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  }, [stop]);

  const goNext = useCallback(() => {
    if (numRef.current >= TOTAL) {
      stop();
      setPhase("end");
    } else {
      numRef.current += 1;
      setNum(numRef.current);
      setRound(generateRound(diff));
      setFb(null);
      startClock();
    }
  }, [stop, startClock, diff]);

  const start = useCallback(
    (d: Difficulty) => {
      if (fbTimer.current) clearTimeout(fbTimer.current);
      setDiff(d);
      setScore(0);
      numRef.current = 1;
      setNum(1);
      setPhase("play");
      setRound(generateRound(d));
      setFb(null);
      startClock();
    },
    [startClock],
  );

  useEffect(
    () => () => {
      stop();
      if (fbTimer.current) clearTimeout(fbTimer.current);
    },
    [stop],
  );

  useEffect(() => {
    if (timeLeft === 0 && phase === "play" && fb === null) {
      setFb("wrong");
      fbTimer.current = setTimeout(goNext, 1500);
    }
  }, [timeLeft, phase, fb, goNext]);

  useEffect(() => {
    if (phase === "end" && score > 0) submitScore(score);
  }, [phase, score, submitScore]);

  const answer = (opt: number) => {
    if (!round || fb) return;
    stop();
    const ok = opt === round.answer;
    if (ok) setScore((s) => s + 1);
    setFb(ok ? "correct" : "wrong");
    fbTimer.current = setTimeout(goNext, 1200);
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

      <h1 className="mb-2 text-3xl font-bold text-heading">🔢 סדרות מספרים</h1>
      <p className="mb-6 text-body">מצאו את המספר החסר בסדרה!</p>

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
        </div>
      )}

      {phase === "play" && round && (
        <>
          <div className="mb-4 flex items-center justify-between text-sm text-body">
            <span>
              שאלה <strong>{num}</strong> מתוך {TOTAL}
            </span>
            <span>✅ {score}</span>
            <span>
              ⏱️ <strong className="text-heading">{timeLeft}</strong>
            </span>
          </div>
          <div className="mb-6 overflow-hidden rounded-full bg-edge">
            <div
              className="h-2 rounded-full bg-primary transition-all duration-1000"
              style={{ width: `${(timeLeft / QUESTION_TIME) * 100}%` }}
            />
          </div>

          <div
            className={`mb-6 rounded-3xl p-8 text-center transition-colors duration-300 ${
              fb === "correct" ? "bg-mint-light" : fb === "wrong" ? "bg-rose-light" : "bg-primary-light"
            }`}
          >
            <p className="text-3xl font-bold text-heading" dir="ltr">
              {round.sequence.map((v, i) => (
                <span key={i}>
                  {i > 0 && <span className="text-muted">{" , "}</span>}
                  {v === null ? (
                    <span className="inline-block rounded-xl bg-surface px-3 py-1 text-primary">
                      ?
                    </span>
                  ) : (
                    v
                  )}
                </span>
              ))}
            </p>
            {fb && (
              <p className="mt-4 text-lg">
                {fb === "correct" ? "✅ נכון!" : `❌ התשובה: ${round.answer}`}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            {round.options.map((opt) => (
              <button
                key={opt}
                onClick={() => answer(opt)}
                disabled={!!fb}
                className={`rounded-2xl border-2 border-edge bg-surface py-4 text-2xl font-bold text-heading transition-all hover:scale-105 hover:bg-surface-hover active:scale-95 ${
                  fb && opt === round.answer ? "border-green-400 bg-mint-light" : ""
                } ${fb && opt !== round.answer ? "opacity-50" : ""}`}
              >
                {opt}
              </button>
            ))}
          </div>
        </>
      )}

      {phase === "end" && (
        <div className="animate-pop rounded-3xl bg-peach-light p-8 text-center">
          <p className="mb-2 text-3xl">🎉</p>
          <p className="text-2xl font-bold text-heading">
            {score} מתוך {TOTAL}
          </p>
          <p className="mt-2 text-lg">
            {score >= 13
              ? "גאון מתמטי! 🧠"
              : score >= 10
                ? "מדהים! 🌟"
                : score >= 7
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
          <Leaderboard gameId="number-sequence" personalBest={personalBest} leaderboard={leaderboard} loading={lbLoading} />
        </div>
      </div>
    </div>
  );
}
