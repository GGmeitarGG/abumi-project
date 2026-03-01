"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import { useGameScore } from "@/hooks/useGameScore";
import { Leaderboard } from "@/components/games/Leaderboard";

interface Fact {
  statement: string;
  isTrue: boolean;
  explanation: string;
}

const FALLBACK_FACTS: Fact[] = [
  { statement: "לדולפינים יש שמות", isTrue: true, explanation: "דולפינים משתמשים בצלילים ייחודיים כדי לקרוא זה לזה" },
  { statement: "השמש היא כוכב", isTrue: true, explanation: "השמש היא כוכב ננסי צהוב" },
  { statement: "לעכבישים יש 6 רגליים", isTrue: false, explanation: "לעכבישים יש 8 רגליים" },
  { statement: "החומה הסינית נראית מהחלל", isTrue: false, explanation: "החומה צרה מדי כדי להיראות מהחלל בעין רגילה" },
  { statement: "בננות הן פירות של עשב", isTrue: true, explanation: "צמח הבננה הוא למעשה עשב ענק" },
  { statement: "יהלומים עשויים מפחמן", isTrue: true, explanation: "יהלומים הם צורה גבישית של פחמן" },
  { statement: "לתמנון יש 3 לבבות", isTrue: true, explanation: "שני לבבות מזרימים דם לזימים ואחד לשאר הגוף" },
  { statement: "הירח מאיר באור עצמי", isTrue: false, explanation: "הירח מחזיר את אור השמש" },
  { statement: "עצם הירך היא העצם הארוכה ביותר בגוף", isTrue: true, explanation: "עצם הירך היא העצם הארוכה והחזקה ביותר" },
  { statement: "לדבש יש תאריך תפוגה", isTrue: false, explanation: "דבש יכול להישמר אלפי שנים בלי להתקלקל" },
  { statement: "כוכב הלכת הגדול ביותר הוא צדק", isTrue: true, explanation: "צדק הוא כוכב הלכת הגדול במערכת השמש" },
  { statement: "לפינגווינים יש ברכיים", isTrue: true, explanation: "הברכיים שלהם מוסתרות בתוך הגוף" },
  { statement: "המים חמים קופאים מהר יותר ממים קרים", isTrue: true, explanation: "תופעה זו נקראת אפקט מפמבה" },
  { statement: "ברקים לא פוגעים באותו מקום פעמיים", isTrue: false, explanation: "ברקים יכולים לפגוע באותו מקום הרבה פעמים" },
  { statement: "סוסים יכולים לישון בעמידה", isTrue: true, explanation: "לסוסים יש מנגנון נעילת רגליים" },
];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function TrueOrFalsePage() {
  const [gameState, setGameState] = useState<"menu" | "playing" | "gameover">("menu");
  const [facts, setFacts] = useState<Fact[]>([]);
  const [totalRounds, setTotalRounds] = useState(15);
  const [currentRound, setCurrentRound] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const feedbackTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { personalBest, leaderboard, loading: lbLoading, submitScore } = useGameScore("true-or-false");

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
      const res = await fetch("/api/questions/true-or-false");
      if (res.ok) {
        const data = await res.json();
        if (data.questions?.length > 0) {
          setFacts(data.questions as Fact[]);
          setTotalRounds(data.questions.length);
          setCurrentRound(0);
          setScore(0);
          setFeedback(null);
          setShowExplanation(false);
          setGameState("playing");
          return;
        }
      }
    } catch { /* fallback */ }
    const shuffled = shuffle(FALLBACK_FACTS).slice(0, 15);
    setFacts(shuffled);
    setTotalRounds(shuffled.length);
    setCurrentRound(0);
    setScore(0);
    setFeedback(null);
    setShowExplanation(false);
    setGameState("playing");
  }, []);

  const handleAnswer = (answer: boolean) => {
    if (feedback) return;
    const fact = facts[currentRound];
    const isCorrect = answer === fact.isTrue;

    if (isCorrect) setScore((s) => s + 1);
    setFeedback(isCorrect ? "correct" : "wrong");
    setShowExplanation(true);

    feedbackTimeout.current = setTimeout(() => {
      setFeedback(null);
      setShowExplanation(false);
      if (currentRound + 1 >= totalRounds) {
        setGameState("gameover");
      } else {
        setCurrentRound((r) => r + 1);
      }
    }, 1500);
  };

  const progress = ((currentRound + 1) / totalRounds) * 100;
  const fact = facts[currentRound];

  const getMessage = () => {
    if (score === totalRounds) return "מושלם! אתה יודע הכל! 🧠";
    if (score >= totalRounds * 0.8) return "מדהים! ידע כללי מרשים! 🌟";
    if (score >= totalRounds * 0.5) return "כל הכבוד! המשך ללמוד! 👏";
    if (score >= totalRounds * 0.3) return "לא רע! יש עוד הרבה לגלות! 💪";
    return "ניסיון טוב! נסה שוב! 🔄";
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="flex-1">
      <Link href="/games" className="mb-6 inline-block rounded-xl px-3 py-1.5 text-sm text-body transition-colors hover:bg-surface-hover">
        → חזרה למשחקים
      </Link>

      <h1 className="mb-2 text-3xl font-bold text-heading">⚡ נכון או לא נכון</h1>
      <p className="mb-6 text-body">בדקו את הידע שלכם עם עובדות מעניינות!</p>

      {gameState === "menu" && (
        <div className="rounded-3xl bg-lavender p-8 text-center">
          <p className="mb-4 text-6xl">🤔</p>
          <p className="mb-2 text-xl font-bold text-heading">מוכנים לאתגר?</p>
          <p className="mb-6 text-body">עובדות מעניינות - נכון או לא?</p>
          <button
            onClick={startGame}
            className="rounded-2xl bg-primary px-8 py-3 font-medium text-white transition-all hover:bg-primary-dark hover:shadow-md"
          >
            🚀 התחל משחק
          </button>
        </div>
      )}

      {gameState === "playing" && fact && (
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
                  : "bg-primary-light"
            }`}
          >
            <p className="mb-2 text-2xl">💡</p>
            <p className="text-xl font-bold text-heading leading-relaxed">
              {fact.statement}
            </p>
            {showExplanation && (
              <p className="mt-3 text-sm text-body">
                {feedback === "correct" ? "✅ " : "❌ "}
                {fact.explanation}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => handleAnswer(true)}
              disabled={!!feedback}
              className={`rounded-2xl border-2 py-5 text-xl font-bold transition-all hover:scale-105 active:scale-95 ${
                feedback && fact.isTrue
                  ? "border-green-400 bg-mint-light text-heading"
                  : feedback
                    ? "border-edge bg-surface text-heading opacity-50"
                    : "border-green-300 bg-surface text-heading hover:bg-mint-light"
              }`}
            >
              נכון ✅
            </button>
            <button
              onClick={() => handleAnswer(false)}
              disabled={!!feedback}
              className={`rounded-2xl border-2 py-5 text-xl font-bold transition-all hover:scale-105 active:scale-95 ${
                feedback && !fact.isTrue
                  ? "border-green-400 bg-mint-light text-heading"
                  : feedback
                    ? "border-edge bg-surface text-heading opacity-50"
                    : "border-red-300 bg-surface text-heading hover:bg-rose-light"
              }`}
            >
              לא נכון ❌
            </button>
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
          <Leaderboard gameId="true-or-false" personalBest={personalBest} leaderboard={leaderboard} loading={lbLoading} />
        </div>
      </div>
    </div>
  );
}
