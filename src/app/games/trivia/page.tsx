"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import Link from "next/link";

type Difficulty = "קל" | "בינוני" | "קשה";

interface TriviaQuestion {
  question: string;
  options: string[];
  answer: string;
  difficulty: Difficulty;
  category: string;
}

const QUESTIONS: TriviaQuestion[] = [
  { question: "מהי הפלנטה הגדולה ביותר במערכת השמש?", options: ["מאדים", "צדק", "שבתאי", "נפטון"], answer: "צדק", difficulty: "קל", category: "🔬 מדע" },
  { question: "כמה רגליים לתמנון?", options: ["6", "8", "10", "12"], answer: "8", difficulty: "קל", category: "🐾 חיות" },
  { question: "מהי בירת צרפת?", options: ["לונדון", "ברלין", "פריז", "מדריד"], answer: "פריז", difficulty: "קל", category: "🌍 גיאוגרפיה" },
  { question: "כמה צבעים יש בקשת?", options: ["5", "6", "7", "8"], answer: "7", difficulty: "קל", category: "🔬 מדע" },
  { question: "מהי החיה המהירה ביותר בעולם?", options: ["אריה", "ברדלס", "נשר", "סוס"], answer: "ברדלס", difficulty: "קל", category: "🐾 חיות" },
  { question: "כמה יבשות יש בעולם?", options: ["5", "6", "7", "8"], answer: "7", difficulty: "קל", category: "🌍 גיאוגרפיה" },
  { question: "מהו האיבר הגדול ביותר בגוף האדם?", options: ["הלב", "הכבד", "העור", "המוח"], answer: "העור", difficulty: "בינוני", category: "🔬 מדע" },
  { question: "באיזו מדינה נמצא מגדל אייפל?", options: ["איטליה", "צרפת", "ספרד", "גרמניה"], answer: "צרפת", difficulty: "קל", category: "🌍 גיאוגרפיה" },
  { question: "מהו היסוד הכימי של מים?", options: ["H2O", "CO2", "O2", "NaCl"], answer: "H2O", difficulty: "בינוני", category: "🔬 מדע" },
  { question: "כמה שיניים יש לאדם בוגר?", options: ["28", "30", "32", "34"], answer: "32", difficulty: "בינוני", category: "🔬 מדע" },
  { question: "מי המציא את הטלפון?", options: ["אדיסון", "בל", "טסלה", "מרקוני"], answer: "בל", difficulty: "בינוני", category: "📚 היסטוריה" },
  { question: "מהו האוקיינוס הגדול ביותר?", options: ["האטלנטי", "השקט", "ההודי", "הצפוני"], answer: "השקט", difficulty: "בינוני", category: "🌍 גיאוגרפיה" },
  { question: "כמה עצמות יש בגוף האדם הבוגר?", options: ["186", "206", "226", "256"], answer: "206", difficulty: "קשה", category: "🔬 מדע" },
  { question: "מהי המדינה הגדולה ביותר בעולם?", options: ["סין", "ארה״ב", "קנדה", "רוסיה"], answer: "רוסיה", difficulty: "בינוני", category: "🌍 גיאוגרפיה" },
  { question: "באיזה כוכב לכת יש טבעות?", options: ["צדק", "שבתאי", "נפטון", "כולם"], answer: "כולם", difficulty: "קשה", category: "🔬 מדע" },
  { question: "מהי השפה הנפוצה ביותר בעולם?", options: ["אנגלית", "ספרדית", "סינית", "הינדי"], answer: "סינית", difficulty: "בינוני", category: "🌍 גיאוגרפיה" },
  { question: "כמה לבבות לתמנון?", options: ["1", "2", "3", "4"], answer: "3", difficulty: "קשה", category: "🐾 חיות" },
  { question: "מהו ההר הגבוה ביותר בעולם?", options: ["קילימנג׳רו", "אוורסט", "מון בלאן", "K2"], answer: "אוורסט", difficulty: "קל", category: "🌍 גיאוגרפיה" },
  { question: "מי צייר את המונה ליזה?", options: ["פיקאסו", "ואן גוך", "דה וינצ׳י", "מיכלאנג׳לו"], answer: "דה וינצ׳י", difficulty: "בינוני", category: "📚 היסטוריה" },
  { question: "מהי החיה הגדולה ביותר שחיה אי פעם?", options: ["דינוזאור", "לוויתן כחול", "כריש מגלודון", "פיל"], answer: "לוויתן כחול", difficulty: "בינוני", category: "🐾 חיות" },
  { question: "כמה דקות יש ביום?", options: ["1,240", "1,340", "1,440", "1,540"], answer: "1,440", difficulty: "בינוני", category: "🧠 ידע כללי" },
  { question: "מהי בירת יפן?", options: ["אוסקה", "טוקיו", "קיוטו", "הירושימה"], answer: "טוקיו", difficulty: "קל", category: "🌍 גיאוגרפיה" },
  { question: "מאיזה חומר עשוי יהלום?", options: ["זכוכית", "מתכת", "פחמן", "סיליקון"], answer: "פחמן", difficulty: "בינוני", category: "🔬 מדע" },
  { question: "מי היה הנשיא הראשון של ארצות הברית?", options: ["לינקולן", "וושינגטון", "ג׳פרסון", "אדמס"], answer: "וושינגטון", difficulty: "בינוני", category: "📚 היסטוריה" },
  { question: "כמה צלעות יש בגוף האדם?", options: ["20", "22", "24", "26"], answer: "24", difficulty: "קשה", category: "🔬 מדע" },
  { question: "מהו הנהר הארוך ביותר בעולם?", options: ["הנילוס", "האמזונס", "המיסיסיפי", "היאנגצה"], answer: "הנילוס", difficulty: "בינוני", category: "🌍 גיאוגרפיה" },
  { question: "לאיזו חיה יש את השינה הארוכה ביותר?", options: ["חתול", "דב", "שבלול", "עטלף"], answer: "שבלול", difficulty: "קשה", category: "🐾 חיות" },
  { question: "כמה שחקנים יש בקבוצת כדורגל?", options: ["9", "10", "11", "12"], answer: "11", difficulty: "קל", category: "🧠 ידע כללי" },
  { question: "מאיזו מדינה מגיעה הפיצה?", options: ["צרפת", "ספרד", "איטליה", "יוון"], answer: "איטליה", difficulty: "קל", category: "🧠 ידע כללי" },
  { question: "מהו הכוכב הקרוב ביותר לכדור הארץ?", options: ["נוגה", "מאדים", "כוכב חמה", "השמש"], answer: "השמש", difficulty: "קל", category: "🔬 מדע" },
  { question: "באיזו שנה הומצא האינטרנט?", options: ["1969", "1983", "1991", "2000"], answer: "1983", difficulty: "קשה", category: "📚 היסטוריה" },
  { question: "מהי החיה הכי רעילה בעולם?", options: ["נחש קוברה", "מדוזת קופסה", "עקרב", "עכביש"], answer: "מדוזת קופסה", difficulty: "קשה", category: "🐾 חיות" },
  { question: "כמה אוקיינוסים יש בעולם?", options: ["3", "4", "5", "6"], answer: "5", difficulty: "קל", category: "🌍 גיאוגרפיה" },
  { question: "מהו המתכת היקרה ביותר?", options: ["זהב", "כסף", "פלטינה", "רודיום"], answer: "רודיום", difficulty: "קשה", category: "🔬 מדע" },
  { question: "כמה כרומוזומים יש לאדם?", options: ["23", "44", "46", "48"], answer: "46", difficulty: "קשה", category: "🔬 מדע" },
  { question: "מהו הפרח הגדול ביותר בעולם?", options: ["חמנייה", "רפלזיה", "לוטוס", "שושנה"], answer: "רפלזיה", difficulty: "קשה", category: "🔬 מדע" },
  { question: "באיזו מדינה הומצא השוקולד?", options: ["שווייץ", "בלגיה", "מקסיקו", "צרפת"], answer: "מקסיקו", difficulty: "בינוני", category: "📚 היסטוריה" },
  { question: "מי כתב את הארי פוטר?", options: ["ג׳יי קיי רולינג", "רואלד דאל", "סי אס לואיס", "טולקין"], answer: "ג׳יי קיי רולינג", difficulty: "קל", category: "🧠 ידע כללי" },
  { question: "כמה כוכבי לכת יש במערכת השמש?", options: ["7", "8", "9", "10"], answer: "8", difficulty: "קל", category: "🔬 מדע" },
  { question: "מהי העיר הגדולה ביותר בעולם?", options: ["ניו יורק", "טוקיו", "שנחאי", "מקסיקו סיטי"], answer: "טוקיו", difficulty: "בינוני", category: "🌍 גיאוגרפיה" },
  { question: "כמה גרם יש בקילוגרם?", options: ["10", "100", "1000", "10000"], answer: "1000", difficulty: "קל", category: "🧠 ידע כללי" },
  { question: "מהי החיה האיטית ביותר בעולם?", options: ["צב", "עצלן", "שבלול", "חמור"], answer: "עצלן", difficulty: "בינוני", category: "🐾 חיות" },
];

const TOTAL_ROUNDS = 15;
const TIME_PER_QUESTION = 15;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const difficultyEmoji: Record<Difficulty, string> = { "קל": "🌟", "בינוני": "⭐", "קשה": "🔥" };
const difficultyColor: Record<Difficulty, string> = {
  "קל": "bg-mint-light text-green-800",
  "בינוני": "bg-peach-light text-orange-800",
  "קשה": "bg-rose-light text-red-800",
};

export default function TriviaPage() {
  const [gameState, setGameState] = useState<"menu" | "playing" | "gameover">("menu");
  const [questions, setQuestions] = useState<TriviaQuestion[]>([]);
  const [currentRound, setCurrentRound] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<"correct" | "wrong" | "timeout" | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(TIME_PER_QUESTION);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const feedbackTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = useCallback(() => {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
    if (feedbackTimeout.current) { clearTimeout(feedbackTimeout.current); feedbackTimeout.current = null; }
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const advanceRound = useCallback(() => {
    setFeedback(null);
    setSelectedAnswer(null);
    setTimeLeft(TIME_PER_QUESTION);
    if (currentRound + 1 >= TOTAL_ROUNDS) {
      setGameState("gameover");
    } else {
      setCurrentRound((r) => r + 1);
    }
  }, [currentRound]);

  const startTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          setFeedback("timeout");
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  }, []);

  useEffect(() => {
    if (feedback === "timeout") {
      feedbackTimeout.current = setTimeout(advanceRound, 1200);
    }
  }, [feedback, advanceRound]);

  useEffect(() => {
    if (gameState === "playing" && !feedback) {
      startTimer();
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [gameState, currentRound, feedback, startTimer]);

  const startGame = useCallback(() => {
    clearTimers();
    const shuffled = shuffle(QUESTIONS).slice(0, TOTAL_ROUNDS);
    setQuestions(shuffled.map((q) => ({ ...q, options: shuffle(q.options) })));
    setCurrentRound(0);
    setScore(0);
    setFeedback(null);
    setSelectedAnswer(null);
    setTimeLeft(TIME_PER_QUESTION);
    setGameState("playing");
  }, [clearTimers]);

  const handleAnswer = (answer: string) => {
    if (feedback) return;
    if (timerRef.current) clearInterval(timerRef.current);

    const question = questions[currentRound];
    const isCorrect = answer === question.answer;

    setSelectedAnswer(answer);
    if (isCorrect) setScore((s) => s + 1);
    setFeedback(isCorrect ? "correct" : "wrong");

    feedbackTimeout.current = setTimeout(advanceRound, 1000);
  };

  const progress = ((currentRound + 1) / TOTAL_ROUNDS) * 100;
  const question = questions[currentRound];

  const getMessage = () => {
    if (score === TOTAL_ROUNDS) return "גאון! תשובות מושלמות! 🏆";
    if (score >= 12) return "מדהים! ידע מרשים! 🌟";
    if (score >= 8) return "כל הכבוד! ממש טוב! 👏";
    if (score >= 5) return "יפה! תמשיך ללמוד! 💪";
    return "ניסיון טוב! נסה שוב! 🔄";
  };

  const timerColor =
    timeLeft > 10 ? "text-heading" : timeLeft > 5 ? "text-orange-600" : "text-red-600";

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <Link href="/games" className="mb-6 inline-block rounded-xl px-3 py-1.5 text-sm text-body transition-colors hover:bg-surface-hover">
        → חזרה למשחקים
      </Link>

      <h1 className="mb-2 text-3xl font-bold text-heading">🧠 טריוויה לילדים</h1>
      <p className="mb-6 text-body">שאלות מכל התחומים - כמה תדעו?</p>

      {gameState === "menu" && (
        <div className="rounded-3xl bg-rose-light p-8 text-center">
          <p className="mb-4 text-6xl">🎓</p>
          <p className="mb-2 text-xl font-bold text-heading">מוכנים לאתגר?</p>
          <p className="mb-2 text-body">{TOTAL_ROUNDS} שאלות טריוויה מגוונות</p>
          <p className="mb-6 text-sm text-muted">⏱️ {TIME_PER_QUESTION} שניות לכל שאלה</p>
          <button
            onClick={startGame}
            className="rounded-2xl bg-primary px-8 py-3 font-medium text-white transition-all hover:bg-primary-dark hover:shadow-md"
          >
            🚀 התחל משחק
          </button>
        </div>
      )}

      {gameState === "playing" && question && (
        <>
          <div className="mb-4 flex items-center justify-between text-sm text-body">
            <span>שאלה {currentRound + 1} מתוך {TOTAL_ROUNDS}</span>
            <span className={`text-xl font-bold ${timerColor}`}>⏱️ {timeLeft}</span>
            <span>✅ {score} נכונות</span>
          </div>
          <div className="mb-6 overflow-hidden rounded-full bg-edge">
            <div
              className="h-2 rounded-full bg-primary transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div
            className={`mb-6 rounded-3xl p-6 text-center transition-colors duration-300 ${
              feedback === "correct"
                ? "bg-mint-light"
                : feedback === "wrong" || feedback === "timeout"
                  ? "bg-rose-light"
                  : "bg-primary-light"
            }`}
          >
            <div className="mb-3 flex items-center justify-center gap-2">
              <span className={`inline-block rounded-full px-3 py-0.5 text-xs font-bold ${difficultyColor[question.difficulty]}`}>
                {difficultyEmoji[question.difficulty]} {question.difficulty}
              </span>
              <span className="text-xs text-muted">{question.category}</span>
            </div>
            <p className="text-xl font-bold text-heading leading-relaxed">
              {question.question}
            </p>
            {feedback === "wrong" && (
              <p className="mt-2 text-sm font-semibold text-heading">
                התשובה הנכונה: {question.answer}
              </p>
            )}
            {feedback === "timeout" && (
              <p className="mt-2 text-sm font-semibold text-heading">
                ⏱️ נגמר הזמן! התשובה: {question.answer}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            {question.options.map((option) => {
              let btnClass =
                "rounded-2xl border-2 border-edge bg-surface py-4 px-2 text-base font-bold text-heading transition-all hover:bg-surface-hover hover:scale-105 active:scale-95";
              if (feedback && option === question.answer) {
                btnClass =
                  "rounded-2xl border-2 border-green-400 bg-mint-light py-4 px-2 text-base font-bold text-heading scale-105";
              } else if (feedback && option === selectedAnswer && option !== question.answer) {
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
