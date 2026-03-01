"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import { useGameScore } from "@/hooks/useGameScore";
import { Leaderboard } from "@/components/games/Leaderboard";

interface Country {
  flag: string;
  name: string;
}

const COUNTRIES: Country[] = [
  { flag: "🇫🇷", name: "צרפת" },
  { flag: "🇯🇵", name: "יפן" },
  { flag: "🇧🇷", name: "ברזיל" },
  { flag: "🇮🇹", name: "איטליה" },
  { flag: "🇩🇪", name: "גרמניה" },
  { flag: "🇪🇸", name: "ספרד" },
  { flag: "🇬🇧", name: "בריטניה" },
  { flag: "🇺🇸", name: "ארצות הברית" },
  { flag: "🇨🇦", name: "קנדה" },
  { flag: "🇦🇺", name: "אוסטרליה" },
  { flag: "🇰🇷", name: "דרום קוריאה" },
  { flag: "🇨🇳", name: "סין" },
  { flag: "🇷🇺", name: "רוסיה" },
  { flag: "🇮🇳", name: "הודו" },
  { flag: "🇲🇽", name: "מקסיקו" },
  { flag: "🇦🇷", name: "ארגנטינה" },
  { flag: "🇹🇷", name: "טורקיה" },
  { flag: "🇪🇬", name: "מצרים" },
  { flag: "🇿🇦", name: "דרום אפריקה" },
  { flag: "🇸🇪", name: "שוודיה" },
  { flag: "🇳🇴", name: "נורווגיה" },
  { flag: "🇩🇰", name: "דנמרק" },
  { flag: "🇫🇮", name: "פינלנד" },
  { flag: "🇵🇹", name: "פורטוגל" },
  { flag: "🇬🇷", name: "יוון" },
  { flag: "🇵🇱", name: "פולין" },
  { flag: "🇳🇱", name: "הולנד" },
  { flag: "🇧🇪", name: "בלגיה" },
  { flag: "🇨🇭", name: "שווייץ" },
  { flag: "🇦🇹", name: "אוסטריה" },
  { flag: "🇹🇭", name: "תאילנד" },
  { flag: "🇻🇳", name: "וייטנאם" },
  { flag: "🇵🇪", name: "פרו" },
  { flag: "🇨🇴", name: "קולומביה" },
  { flag: "🇮🇱", name: "ישראל" },
];

const TOTAL_ROUNDS = 15;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

interface Round {
  country: Country;
  options: string[];
}

function generateRounds(): Round[] {
  const pool = shuffle(COUNTRIES).slice(0, TOTAL_ROUNDS);
  return pool.map((country) => {
    const wrong = shuffle(COUNTRIES.filter((c) => c.name !== country.name))
      .slice(0, 3)
      .map((c) => c.name);
    return {
      country,
      options: shuffle([country.name, ...wrong]),
    };
  });
}

export default function FlagQuizPage() {
  const [gameState, setGameState] = useState<"menu" | "playing" | "gameover">("menu");
  const [rounds, setRounds] = useState<Round[]>([]);
  const [currentRound, setCurrentRound] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const feedbackTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { personalBest, leaderboard, loading: lbLoading, submitScore } = useGameScore("flag-quiz");

  useEffect(() => {
    return () => {
      if (feedbackTimeout.current) clearTimeout(feedbackTimeout.current);
    };
  }, []);

  useEffect(() => {
    if (gameState === "gameover" && score > 0) submitScore(score);
  }, [gameState, score, submitScore]);

  const startGame = useCallback(() => {
    setRounds(generateRounds());
    setCurrentRound(0);
    setScore(0);
    setFeedback(null);
    setSelectedAnswer(null);
    setGameState("playing");
  }, []);

  const handleAnswer = (answer: string) => {
    if (feedback) return;
    const correct = rounds[currentRound].country.name;
    const isCorrect = answer === correct;

    setSelectedAnswer(answer);
    if (isCorrect) setScore((s) => s + 1);
    setFeedback(isCorrect ? "correct" : "wrong");

    feedbackTimeout.current = setTimeout(() => {
      setFeedback(null);
      setSelectedAnswer(null);
      if (currentRound + 1 >= TOTAL_ROUNDS) {
        setGameState("gameover");
      } else {
        setCurrentRound((r) => r + 1);
      }
    }, 800);
  };

  const progress = ((currentRound + 1) / TOTAL_ROUNDS) * 100;
  const round = rounds[currentRound];

  const getMessage = () => {
    if (score === TOTAL_ROUNDS) return "מושלם! אתה גאון גיאוגרפיה! 🌍";
    if (score >= 12) return "מדהים! אתה מכיר את העולם! 🌟";
    if (score >= 8) return "כל הכבוד! ידע מרשים! 👏";
    if (score >= 5) return "לא רע! תמשיך להתאמן! 💪";
    return "ניסיון טוב! נסה שוב! 🔄";
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="flex-1">
      <Link href="/games" className="mb-6 inline-block rounded-xl px-3 py-1.5 text-sm text-body transition-colors hover:bg-surface-hover">
        → חזרה למשחקים
      </Link>

      <h1 className="mb-2 text-3xl font-bold text-heading">🏳️ חידון דגלים</h1>
      <p className="mb-6 text-body">זהו את המדינה לפי הדגל!</p>

      {gameState === "menu" && (
        <div className="rounded-3xl bg-primary-light p-8 text-center">
          <p className="mb-4 text-6xl">🌍</p>
          <p className="mb-2 text-xl font-bold text-heading">מוכנים לטייל בעולם?</p>
          <p className="mb-6 text-body">{TOTAL_ROUNDS} שאלות על דגלים ממדינות שונות</p>
          <button
            onClick={startGame}
            className="rounded-2xl bg-primary px-8 py-3 font-medium text-white transition-all hover:bg-primary-dark hover:shadow-md"
          >
            🚀 התחל משחק
          </button>
        </div>
      )}

      {gameState === "playing" && round && (
        <>
          <div className="mb-4 flex items-center justify-between text-sm text-body">
            <span>שאלה {currentRound + 1} מתוך {TOTAL_ROUNDS}</span>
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
                  : "bg-lavender"
            }`}
          >
            <p className="text-8xl">{round.country.flag}</p>
            <p className="mt-4 text-lg text-body">איזו מדינה זו?</p>
            {feedback === "wrong" && (
              <p className="mt-2 text-sm font-semibold text-heading">
                התשובה הנכונה: {round.country.name}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            {round.options.map((option) => {
              let btnClass =
                "rounded-2xl border-2 border-edge bg-surface py-4 text-lg font-bold text-heading transition-all hover:bg-surface-hover hover:scale-105 active:scale-95";
              if (feedback && option === round.country.name) {
                btnClass =
                  "rounded-2xl border-2 border-green-400 bg-mint-light py-4 text-lg font-bold text-heading scale-105";
              } else if (feedback && option === selectedAnswer && option !== round.country.name) {
                btnClass =
                  "rounded-2xl border-2 border-red-400 bg-rose-light py-4 text-lg font-bold text-heading opacity-75";
              } else if (feedback) {
                btnClass =
                  "rounded-2xl border-2 border-edge bg-surface py-4 text-lg font-bold text-heading opacity-50";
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
            {score} מתוך {TOTAL_ROUNDS}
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
          <Leaderboard gameId="flag-quiz" personalBest={personalBest} leaderboard={leaderboard} loading={lbLoading} />
        </div>
      </div>
    </div>
  );
}
