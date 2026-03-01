"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import Link from "next/link";

interface EmojiPuzzle {
  emojis: string;
  answer: string;
  options: string[];
}

const PUZZLES: EmojiPuzzle[] = [
  { emojis: "🦁👑", answer: "מלך האריות", options: ["מלך האריות", "ספר הג׳ונגל", "מדגסקר", "הקרקס"] },
  { emojis: "❄️👸", answer: "מלכת השלג", options: ["מלכת השלג", "שלגיה", "מוצאת חן", "פרוזן"] },
  { emojis: "🐠🔍", answer: "נמו", options: ["נמו", "הסנפיר הקטן", "בת הים", "צב הים"] },
  { emojis: "🧙‍♂️💍", answer: "שר הטבעות", options: ["שר הטבעות", "הארי פוטר", "נרניה", "המכשף"] },
  { emojis: "🕷️🦸", answer: "ספיידרמן", options: ["ספיידרמן", "באטמן", "סופרמן", "האלק"] },
  { emojis: "🧛‍♂️🏰", answer: "דרקולה", options: ["דרקולה", "פרנקנשטיין", "האריה", "שרק"] },
  { emojis: "🐭👨‍🍳", answer: "רטטוי", options: ["רטטוי", "רמי", "העכבר הקטן", "הטבח"] },
  { emojis: "🏴‍☠️🦜", answer: "שודדי הקאריביים", options: ["שודדי הקאריביים", "פיטר פן", "אי המטמון", "הספינה"] },
  { emojis: "🤖❤️🌱", answer: "וול-אי", options: ["וול-אי", "רובוטים", "הברזל הענק", "טרנספורמרס"] },
  { emojis: "🐉🔥", answer: "איך לאלף דרקון", options: ["איך לאלף דרקון", "הדרקון האחרון", "הובביט", "שרק"] },
  { emojis: "🧸🍯", answer: "פו הדב", options: ["פו הדב", "פדינגטון", "הדב יוגי", "ברניקו"] },
  { emojis: "🦇🌃", answer: "באטמן", options: ["באטמן", "ספיידרמן", "זורו", "הצל"] },
  { emojis: "👸🐸", answer: "הנסיכה והצפרדע", options: ["הנסיכה והצפרדע", "שלגיה", "שושנה", "סינדרלה"] },
  { emojis: "🚗⚡", answer: "מכוניות", options: ["מכוניות", "מירוץ מטורף", "מהיר ועצבני", "הנוסעים"] },
  { emojis: "👨‍🚀🌕", answer: "נחיתה על הירח", options: ["נחיתה על הירח", "מלחמת הכוכבים", "אפולו", "החלל"] },
  { emojis: "🐒🍌👑", answer: "מלך הקופים", options: ["מלך הקופים", "טרזן", "ספר הג׳ונגל", "קינג קונג"] },
  { emojis: "🧜‍♀️🌊", answer: "בת הים הקטנה", options: ["בת הים הקטנה", "מואנה", "אטלנטיס", "ים של אהבה"] },
  { emojis: "🏠⬆️🎈", answer: "UP - למעלה", options: ["UP - למעלה", "הבית המעופף", "בלונים", "פיטר פן"] },
  { emojis: "🐘👶", answer: "דמבו", options: ["דמבו", "הפיל הקטן", "בבר", "הג׳ונגל"] },
  { emojis: "⭐🤠", answer: "צעצוע של סיפור", options: ["צעצוע של סיפור", "הקאובוי", "וודי", "באז"] },
  { emojis: "🦈🔱", answer: "אקוומן", options: ["אקוומן", "נמו", "כריש", "פוסידון"] },
  { emojis: "👧🌈☁️", answer: "הקוסם מארץ עוץ", options: ["הקוסם מארץ עוץ", "הקשת", "פיטר פן", "אליס בארץ הפלאות"] },
  { emojis: "🎃👻", answer: "הלואין", options: ["הלואין", "קספר", "שדים", "הרפתקה"] },
  { emojis: "🐱🥾", answer: "החתול במגפיים", options: ["החתול במגפיים", "שרק", "גארפילד", "חתול בסתיו"] },
  { emojis: "🧊⛵🌊", answer: "טיטאניק", options: ["טיטאניק", "הקרחון", "מואנה", "הספינה"] },
  { emojis: "🏹🍎👸", answer: "שלגיה", options: ["שלגיה", "אמיצה", "רובין הוד", "הנסיכה"] },
  { emojis: "🐷🐷🐷🏠", answer: "שלושת החזרזירים", options: ["שלושת החזרזירים", "חוות החיות", "שרלוט", "בייב"] },
  { emojis: "🧞‍♂️🪔", answer: "אלאדין", options: ["אלאדין", "עלי באבא", "הנסיך", "סינדבד"] },
  { emojis: "🐝🍯🌸", answer: "סרט הדבורים", options: ["סרט הדבורים", "פו הדב", "מאיה הדבורה", "האביב"] },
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

export default function EmojiQuizPage() {
  const [gameState, setGameState] = useState<"menu" | "playing" | "gameover">("menu");
  const [puzzles, setPuzzles] = useState<EmojiPuzzle[]>([]);
  const [currentRound, setCurrentRound] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const feedbackTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (feedbackTimeout.current) clearTimeout(feedbackTimeout.current);
    };
  }, []);

  const startGame = useCallback(() => {
    const shuffled = shuffle(PUZZLES).slice(0, TOTAL_ROUNDS);
    setPuzzles(shuffled.map((p) => ({ ...p, options: shuffle(p.options) })));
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
      if (currentRound + 1 >= TOTAL_ROUNDS) {
        setGameState("gameover");
      } else {
        setCurrentRound((r) => r + 1);
      }
    }, 1000);
  };

  const progress = ((currentRound + 1) / TOTAL_ROUNDS) * 100;
  const puzzle = puzzles[currentRound];

  const getMessage = () => {
    if (score === TOTAL_ROUNDS) return "מדהים! פיצחת את כל האימוג׳ים! 🏆";
    if (score >= 12) return "וואו! אתה מומחה אימוג׳ים! 🌟";
    if (score >= 8) return "כל הכבוד! ממש טוב! 👏";
    if (score >= 5) return "יפה! יש לך כישרון! 💪";
    return "ניסיון מגניב! נסה שוב! 🔄";
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <Link href="/games" className="mb-6 inline-block rounded-xl px-3 py-1.5 text-sm text-body transition-colors hover:bg-surface-hover">
        → חזרה למשחקים
      </Link>

      <h1 className="mb-2 text-3xl font-bold text-heading">😎 חידון אימוג׳ים</h1>
      <p className="mb-6 text-body">נחשו מה מסתתר מאחורי האימוג׳ים!</p>

      {gameState === "menu" && (
        <div className="rounded-3xl bg-mint-light p-8 text-center">
          <p className="mb-4 text-6xl">🎭</p>
          <p className="mb-2 text-xl font-bold text-heading">מוכנים לפענח?</p>
          <p className="mb-6 text-body">{TOTAL_ROUNDS} חידות אימוג׳ים מגניבות</p>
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
  );
}
