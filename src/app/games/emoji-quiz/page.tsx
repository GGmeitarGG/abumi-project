"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import { useGameScore } from "@/hooks/useGameScore";
import { Leaderboard } from "@/components/games/Leaderboard";

interface EmojiPuzzle {
  emojis: string;
  answer: string;
  options: string[];
}

const FALLBACK_PUZZLES: EmojiPuzzle[] = [
  { emojis: "🦁👑", answer: "מלך האריות", options: ["מלך האריות", "ספר הג׳ונגל", "מדגסקר", "הקרקס"] },
  { emojis: "❄️👸", answer: "מלכת השלג", options: ["מלכת השלג", "שלגיה", "מוצאת חן", "פרוזן"] },
  { emojis: "🐠🔍", answer: "נמו", options: ["נמו", "הסנפיר הקטן", "בת הים", "צב הים"] },
  { emojis: "🧙‍♂️💍", answer: "שר הטבעות", options: ["שר הטבעות", "הארי פוטר", "נרניה", "המכשף"] },
  { emojis: "🕷️🦸", answer: "ספיידרמן", options: ["ספיידרמן", "באטמן", "סופרמן", "האלק"] },
  { emojis: "🐭👨‍🍳", answer: "רטטוי", options: ["רטטוי", "רמי", "העכבר הקטן", "הטבח"] },
  { emojis: "🤖❤️🌱", answer: "וול-אי", options: ["וול-אי", "רובוטים", "הברזל הענק", "טרנספורמרס"] },
  { emojis: "🐉🔥", answer: "איך לאלף דרקון", options: ["איך לאלף דרקון", "הדרקון האחרון", "הובביט", "שרק"] },
  { emojis: "🧸🍯", answer: "פו הדב", options: ["פו הדב", "פדינגטון", "הדב יוגי", "ברניקו"] },
  { emojis: "🦇🌃", answer: "באטמן", options: ["באטמן", "ספיידרמן", "זורו", "הצל"] },
  { emojis: "👸🐸", answer: "הנסיכה והצפרדע", options: ["הנסיכה והצפרדע", "שלגיה", "שושנה", "סינדרלה"] },
  { emojis: "🚗⚡", answer: "מכוניות", options: ["מכוניות", "מירוץ מטורף", "מהיר ועצבני", "הנוסעים"] },
  { emojis: "🧜‍♀️🌊", answer: "בת הים הקטנה", options: ["בת הים הקטנה", "מואנה", "אטלנטיס", "ים של אהבה"] },
  { emojis: "⭐🤠", answer: "צעצוע של סיפור", options: ["צעצוע של סיפור", "הקאובוי", "וודי", "באז"] },
  { emojis: "🧞‍♂️🪔", answer: "אלאדין", options: ["אלאדין", "עלי באבא", "הנסיך", "סינדבד"] },
];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function EmojiQuizPage() {
  const [gameState, setGameState] = useState<"menu" | "playing" | "gameover">("menu");
  const [puzzles, setPuzzles] = useState<EmojiPuzzle[]>([]);
  const [totalRounds, setTotalRounds] = useState(15);
  const [currentRound, setCurrentRound] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const feedbackTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { personalBest, leaderboard, loading: lbLoading, submitScore } = useGameScore("emoji-quiz");

  useEffect(() => {
    return () => {
      if (feedbackTimeout.current) clearTimeout(feedbackTimeout.current);
    };
  }, []);

  useEffect(() => {
    if (gameState === "gameover" && score > 0) submitScore(score);
  }, [gameState, score, submitScore]);

  const startGame = useCallback(async () => {
    try {
      const res = await fetch("/api/questions/emoji-quiz");
      if (res.ok) {
        const data = await res.json();
        if (data.questions?.length > 0) {
          const fetched = (data.questions as EmojiPuzzle[]).map((p) => ({ ...p, options: shuffle(p.options) }));
          setPuzzles(fetched);
          setTotalRounds(fetched.length);
          setCurrentRound(0);
          setScore(0);
          setFeedback(null);
          setSelectedAnswer(null);
          setGameState("playing");
          return;
        }
      }
    } catch { /* fallback */ }
    const shuffled = shuffle(FALLBACK_PUZZLES).slice(0, 15);
    setPuzzles(shuffled.map((p) => ({ ...p, options: shuffle(p.options) })));
    setTotalRounds(shuffled.length);
    setCurrentRound(0);
    setScore(0);
    setFeedback(null);
    setSelectedAnswer(null);
    setGameState("playing");
  }, []);

  const handleAnswer = (answer: string) => {
    if (feedback) return;
    const puzzle = puzzles[currentRound];
    const isCorrect = answer === puzzle.answer;

    setSelectedAnswer(answer);
    if (isCorrect) setScore((s) => s + 1);
    setFeedback(isCorrect ? "correct" : "wrong");

    feedbackTimeout.current = setTimeout(() => {
      setFeedback(null);
      setSelectedAnswer(null);
      if (currentRound + 1 >= totalRounds) {
        setGameState("gameover");
      } else {
        setCurrentRound((r) => r + 1);
      }
    }, 1000);
  };

  const progress = ((currentRound + 1) / totalRounds) * 100;
  const puzzle = puzzles[currentRound];

  const getMessage = () => {
    if (score === totalRounds) return "מדהים! פיצחת את כל האימוג׳ים! 🏆";
    if (score >= totalRounds * 0.8) return "וואו! אתה מומחה אימוג׳ים! 🌟";
    if (score >= totalRounds * 0.5) return "כל הכבוד! ממש טוב! 👏";
    if (score >= totalRounds * 0.3) return "יפה! יש לך כישרון! 💪";
    return "ניסיון מגניב! נסה שוב! 🔄";
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="flex-1">
      <Link href="/games" className="mb-6 inline-block rounded-xl px-3 py-1.5 text-sm text-body transition-colors hover:bg-surface-hover">
        → חזרה למשחקים
      </Link>

      <h1 className="mb-2 text-3xl font-bold text-heading">😎 חידון אימוג׳ים</h1>
      <p className="mb-6 text-body">נחשו מה מסתתר מאחורי האימוג׳ים!</p>

      {gameState === "menu" && (
        <div className="rounded-3xl bg-mint-light p-8 text-center">
          <p className="mb-4 text-6xl">🎭</p>
          <p className="mb-2 text-xl font-bold text-heading">מוכנים לפענח?</p>
          <p className="mb-6 text-body">חידות אימוג׳ים מגניבות</p>
          <button
            onClick={startGame}
            className="rounded-2xl bg-primary px-8 py-3 font-medium text-white transition-all hover:bg-primary-dark hover:shadow-md"
          >
            🚀 התחל משחק
          </button>
        </div>
      )}

      {gameState === "playing" && puzzle && (
        <>
          <div className="mb-4 flex items-center justify-between text-sm text-body">
            <span>שאלה {currentRound + 1} מתוך {totalRounds}</span>
            <span>✅ {score} נכונות</span>
          </div>
          <div className="mb-6 overflow-hidden rounded-full bg-edge">
            <div
              className="h-2 rounded-full bg-primary transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div
            className={`mb-6 rounded-3xl p-8 text-center transition-colors duration-300 ${
              feedback === "correct"
                ? "bg-mint-light"
                : feedback === "wrong"
                  ? "bg-rose-light"
                  : "bg-peach-light"
            }`}
          >
            <p className="text-6xl leading-relaxed tracking-widest">{puzzle.emojis}</p>
            <p className="mt-4 text-lg text-body">מה זה מתאר?</p>
            {feedback === "wrong" && (
              <p className="mt-2 text-sm font-semibold text-heading">
                התשובה הנכונה: {puzzle.answer}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            {puzzle.options.map((option) => {
              let btnClass =
                "rounded-2xl border-2 border-edge bg-surface py-4 px-2 text-base font-bold text-heading transition-all hover:bg-surface-hover hover:scale-105 active:scale-95";
              if (feedback && option === puzzle.answer) {
                btnClass =
                  "rounded-2xl border-2 border-green-400 bg-mint-light py-4 px-2 text-base font-bold text-heading scale-105";
              } else if (feedback && option === selectedAnswer && option !== puzzle.answer) {
                btnClass =
                  "rounded-2xl border-2 border-red-400 bg-rose-light py-4 px-2 text-base font-bold text-heading opacity-75";
              } else if (feedback) {
                btnClass =
                  "rounded-2xl border-2 border-edge bg-surface py-4 px-2 text-base font-bold text-heading opacity-50";
              }
              return (
                <button
                  key={option}
                  onClick={() => handleAnswer(option)}
                  disabled={!!feedback}
                  className={btnClass}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </>
      )}

      {gameState === "gameover" && (
        <div className="animate-pop rounded-3xl bg-peach-light p-8 text-center">
          <p className="mb-2 text-4xl">🎉</p>
          <p className="text-2xl font-bold text-heading">
            {score} מתוך {totalRounds}
          </p>
          <p className="mt-2 text-lg text-body">{getMessage()}</p>
          <div className="mt-6 flex justify-center gap-3">
            <button
              onClick={startGame}
              className="rounded-2xl bg-primary px-6 py-3 font-medium text-white transition-all hover:bg-primary-dark"
            >
              🔄 שחק שוב
            </button>
          </div>
        </div>
      )}
        </div>
        <div className="w-full lg:w-72 lg:flex-shrink-0">
          <Leaderboard gameId="emoji-quiz" personalBest={personalBest} leaderboard={leaderboard} loading={lbLoading} />
        </div>
      </div>
    </div>
  );
}
