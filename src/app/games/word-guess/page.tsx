"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import { useGameScore } from "@/hooks/useGameScore";
import { Leaderboard } from "@/components/games/Leaderboard";

interface WordItem {
  word: string;
  hint: string;
}

const FALLBACK_WORDS: WordItem[] = [
  { word: "שמש", hint: "מאירה ביום" },
  { word: "ירח", hint: "מאיר בלילה" },
  { word: "כוכב", hint: "נוצץ בשמיים" },
  { word: "פרח", hint: "גדל בגינה" },
  { word: "דג", hint: "חי במים" },
  { word: "חתול", hint: "חיית מחמד שמיילת" },
  { word: "כלב", hint: "החבר הכי טוב של האדם" },
  { word: "ספר", hint: "קוראים אותו" },
  { word: "בית", hint: "גרים בו" },
  { word: "עץ", hint: "גדל מזרע" },
  { word: "גשם", hint: "יורד מהשמיים" },
  { word: "שלג", hint: "לבן וקר" },
  { word: "ים", hint: "מלא מים מלוחים" },
  { word: "ציפור", hint: "עפה בשמיים" },
  { word: "פרפר", hint: "חרק יפה עם כנפיים" },
  { word: "תפוח", hint: "פרי אדום או ירוק" },
  { word: "לב", hint: "דופק בתוכנו" },
  { word: "אריה", hint: "מלך החיות" },
  { word: "פיל", hint: "החיה הכי גדולה ביבשה" },
  { word: "קשת", hint: "צבעונית אחרי הגשם" },
];

const HEBREW_LETTERS = "אבגדהוזחטיכלמנסעפצקרשת".split("");

export default function WordGuessPage() {
  const { personalBest, leaderboard, loading: lbLoading, submitScore } = useGameScore("word-guess");
  const [wordPool, setWordPool] = useState<WordItem[]>(FALLBACK_WORDS);
  const [currentWord, setCurrentWord] = useState<WordItem>(() => FALLBACK_WORDS[Math.floor(Math.random() * FALLBACK_WORDS.length)]);
  const [guessed, setGuessed] = useState<Set<string>>(new Set());
  const [wrongCount, setWrongCount] = useState(0);
  const [wins, setWins] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const hasFetched = useRef(false);
  const MAX_WRONG = 6;

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;
    (async () => {
      try {
        const res = await fetch("/api/questions/word-guess");
        if (res.ok) {
          const data = await res.json();
          if (data.questions?.length > 0) {
            const words = data.questions as WordItem[];
            setWordPool(words);
            setCurrentWord(words[Math.floor(Math.random() * words.length)]);
          }
        }
      } catch { /* use fallback */ }
    })();
  }, []);

  const wordLetters = currentWord.word.split("");
  const revealed = wordLetters.map((l) => (guessed.has(l) ? l : "_"));
  const won = revealed.every((l) => l !== "_");
  const lost = wrongCount >= MAX_WRONG;
  const gameOver = won || lost;

  useEffect(() => {
    if (won && wins > 0) submitScore(wins);
  }, [won, wins, submitScore]);

  const newGame = useCallback(() => {
    setCurrentWord(wordPool[Math.floor(Math.random() * wordPool.length)]);
    setGuessed(new Set());
    setWrongCount(0);
    setShowHint(false);
  }, [wordPool]);

  const handleGuess = (letter: string) => {
    if (gameOver || guessed.has(letter)) return;

    const next = new Set(guessed);
    next.add(letter);
    setGuessed(next);

    if (!wordLetters.includes(letter)) {
      setWrongCount((c) => c + 1);
    }

    const newRevealed = wordLetters.map((l) => (next.has(l) ? l : "_"));
    if (newRevealed.every((l) => l !== "_")) {
      setWins((w) => w + 1);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:py-8">
      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="flex-1">
      <Link href="/games" className="mb-6 inline-block rounded-xl px-3 py-1.5 text-sm text-body transition-colors hover:bg-surface-hover">
        → חזרה למשחקים
      </Link>

      <h1 className="mb-2 text-3xl font-bold text-heading">📝 נחש את המילה</h1>
      <p className="mb-6 text-body">נחשו את המילה הסודית אות אחר אות!</p>

      <div className="mb-4 flex items-center justify-between text-sm text-body">
        <span>🏆 ניצחונות: <strong className="text-heading">{wins}</strong></span>
        <span>❤️ חיים: <strong className="text-heading">{MAX_WRONG - wrongCount}/{MAX_WRONG}</strong></span>
      </div>

      <div className="mb-6 flex justify-center gap-1 text-2xl">
        {Array.from({ length: MAX_WRONG }).map((_, i) => (
          <span key={i} className={`transition-all ${i < wrongCount ? "opacity-100 scale-100" : "opacity-20 scale-75"}`}>
            {i < wrongCount ? "💔" : "❤️"}
          </span>
        ))}
      </div>

      <div className="mb-6 rounded-3xl bg-primary-light p-8 text-center">
        <div className="mb-4 flex justify-center gap-3">
          {revealed.map((letter, i) => (
            <span key={i} className={`inline-flex h-12 w-12 items-center justify-center rounded-xl text-2xl font-bold ${
              letter !== "_" ? "bg-surface text-heading shadow-sm" : "border-b-4 border-primary text-transparent"
            }`}>
              {letter !== "_" ? letter : "ם"}
            </span>
          ))}
        </div>

        {!showHint && !gameOver && (
          <button onClick={() => setShowHint(true)} className="text-sm text-primary-dark underline">
            💡 רמז
          </button>
        )}
        {showHint && <p className="text-sm text-body">💡 {currentWord.hint}</p>}
      </div>

      <div className="mb-6 flex flex-wrap justify-center gap-2">
        {HEBREW_LETTERS.map((letter) => {
          const isGuessed = guessed.has(letter);
          const isInWord = wordLetters.includes(letter);
          return (
            <button
              key={letter}
              onClick={() => handleGuess(letter)}
              disabled={isGuessed || gameOver}
              className={`h-10 w-10 rounded-xl text-lg font-medium transition-all ${
                isGuessed
                  ? isInWord
                    ? "bg-mint-light text-heading"
                    : "bg-edge text-muted opacity-40"
                  : "border border-edge bg-surface text-heading hover:bg-surface-hover hover:scale-110 active:scale-95"
              }`}
            >
              {letter}
            </button>
          );
        })}
      </div>

      {gameOver && (
        <div className={`animate-pop rounded-3xl p-6 text-center ${won ? "bg-mint-light" : "bg-rose-light"}`}>
          <p className="mb-1 text-3xl">{won ? "🎉" : "😢"}</p>
          <p className="text-xl font-bold text-heading">
            {won ? "כל הכבוד! ניחשתם נכון!" : `המילה היתה: ${currentWord.word}`}
          </p>
          {won && <p className="mt-1 text-body">💡 {currentWord.hint}</p>}
          <button onClick={newGame} className="mt-4 rounded-2xl bg-primary px-6 py-3 font-medium text-white transition-all hover:bg-primary-dark">
            🔄 מילה חדשה
          </button>
        </div>
      )}
        </div>
        <div className="w-full lg:w-72 lg:flex-shrink-0">
          <Leaderboard gameId="word-guess" personalBest={personalBest} leaderboard={leaderboard} loading={lbLoading} />
        </div>
      </div>
    </div>
  );
}
