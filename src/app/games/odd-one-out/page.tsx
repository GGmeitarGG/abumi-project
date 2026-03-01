"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import Link from "next/link";

interface Item {
  emoji: string;
  label: string;
}

interface RoundDef {
  category: string;
  items: Item[];
  odd: Item;
  explanation: string;
}

interface PreparedRound {
  items: Item[];
  oddIndex: number;
  category: string;
  explanation: string;
}

const ALL_ROUNDS: RoundDef[] = [
  { category: "פירות", items: [{ emoji: "🍎", label: "תפוח" }, { emoji: "🍌", label: "בננה" }, { emoji: "🍊", label: "תפוז" }], odd: { emoji: "🚗", label: "מכונית" }, explanation: "מכונית אינה פרי" },
  { category: "בעלי חיים", items: [{ emoji: "🐕", label: "כלב" }, { emoji: "🐈", label: "חתול" }, { emoji: "🐰", label: "ארנב" }], odd: { emoji: "📚", label: "ספר" }, explanation: "ספר אינו בעל חיים" },
  { category: "כלי רכב", items: [{ emoji: "🚗", label: "מכונית" }, { emoji: "🚌", label: "אוטובוס" }, { emoji: "✈️", label: "מטוס" }], odd: { emoji: "🌸", label: "פרח" }, explanation: "פרח אינו כלי רכב" },
  { category: "כלי נגינה", items: [{ emoji: "🎸", label: "גיטרה" }, { emoji: "🎹", label: "פסנתר" }, { emoji: "🥁", label: "תוף" }], odd: { emoji: "🐟", label: "דג" }, explanation: "דג אינו כלי נגינה" },
  { category: "חלקי גוף", items: [{ emoji: "👁️", label: "עין" }, { emoji: "👂", label: "אוזן" }, { emoji: "👃", label: "אף" }], odd: { emoji: "🌳", label: "עץ" }, explanation: "עץ אינו חלק מהגוף" },
  { category: "ציוד לימודי", items: [{ emoji: "✏️", label: "עיפרון" }, { emoji: "📏", label: "סרגל" }, { emoji: "📓", label: "מחברת" }], odd: { emoji: "🍕", label: "פיצה" }, explanation: "פיצה אינה ציוד לימודי" },
  { category: "מזג אוויר", items: [{ emoji: "☀️", label: "שמש" }, { emoji: "🌧️", label: "גשם" }, { emoji: "❄️", label: "שלג" }], odd: { emoji: "🪑", label: "כיסא" }, explanation: "כיסא אינו תופעת מזג אוויר" },
  { category: "ביגוד", items: [{ emoji: "👕", label: "חולצה" }, { emoji: "👖", label: "מכנסיים" }, { emoji: "🧦", label: "גרביים" }], odd: { emoji: "🏀", label: "כדור" }, explanation: "כדור אינו בגד" },
  { category: "מזון מהיר", items: [{ emoji: "🍕", label: "פיצה" }, { emoji: "🍔", label: "המבורגר" }, { emoji: "🌭", label: "נקניקייה" }], odd: { emoji: "🎈", label: "בלון" }, explanation: "בלון אינו מזון" },
  { category: "ספורט", items: [{ emoji: "⚽", label: "כדורגל" }, { emoji: "🏀", label: "כדורסל" }, { emoji: "🎾", label: "טניס" }], odd: { emoji: "📱", label: "טלפון" }, explanation: "טלפון אינו ענף ספורט" },
  { category: "יצורי ים", items: [{ emoji: "🐟", label: "דג" }, { emoji: "🐙", label: "תמנון" }, { emoji: "🦀", label: "סרטן" }], odd: { emoji: "🎩", label: "כובע" }, explanation: "כובע אינו יצור ים" },
  { category: "רהיטים", items: [{ emoji: "🪑", label: "כיסא" }, { emoji: "🛋️", label: "ספה" }, { emoji: "🛏️", label: "מיטה" }], odd: { emoji: "🌈", label: "קשת" }, explanation: "קשת אינה רהיט" },
  { category: "צמחים", items: [{ emoji: "🌳", label: "עץ" }, { emoji: "🌸", label: "פרח" }, { emoji: "🌿", label: "עשב" }], odd: { emoji: "🎵", label: "מוזיקה" }, explanation: "מוזיקה אינה צמח" },
  { category: "משקאות", items: [{ emoji: "🥛", label: "חלב" }, { emoji: "☕", label: "קפה" }, { emoji: "🧃", label: "מיץ" }], odd: { emoji: "🎒", label: "תיק" }, explanation: "תיק אינו משקה" },
  { category: "קינוחים", items: [{ emoji: "🍰", label: "עוגה" }, { emoji: "🍦", label: "גלידה" }, { emoji: "🍫", label: "שוקולד" }], odd: { emoji: "🚲", label: "אופניים" }, explanation: "אופניים אינם קינוח" },
  { category: "מבנים", items: [{ emoji: "🏠", label: "בית" }, { emoji: "🏫", label: "בית ספר" }, { emoji: "🏥", label: "בית חולים" }], odd: { emoji: "🌙", label: "ירח" }, explanation: "ירח אינו מבנה" },
  { category: "עונות השנה", items: [{ emoji: "🌸", label: "אביב" }, { emoji: "☀️", label: "קיץ" }, { emoji: "🍂", label: "סתיו" }], odd: { emoji: "🎭", label: "תיאטרון" }, explanation: "תיאטרון אינו עונה" },
  { category: "ירקות", items: [{ emoji: "🥕", label: "גזר" }, { emoji: "🥒", label: "מלפפון" }, { emoji: "🍅", label: "עגבנייה" }], odd: { emoji: "🎯", label: "מטרה" }, explanation: "מטרה אינה ירק" },
  { category: "חרקים", items: [{ emoji: "🐝", label: "דבורה" }, { emoji: "🦋", label: "פרפר" }, { emoji: "🐛", label: "זחל" }], odd: { emoji: "🎨", label: "צבע" }, explanation: "צבע אינו חרק" },
  { category: "ציפורים", items: [{ emoji: "🦜", label: "תוכי" }, { emoji: "🦅", label: "נשר" }, { emoji: "🐧", label: "פינגווין" }], odd: { emoji: "🎪", label: "קרקס" }, explanation: "קרקס אינו ציפור" },
  { category: "מקצועות", items: [{ emoji: "👨‍⚕️", label: "רופא" }, { emoji: "👨‍🏫", label: "מורה" }, { emoji: "👨‍🍳", label: "טבח" }], odd: { emoji: "🏔️", label: "הר" }, explanation: "הר אינו מקצוע" },
  { category: "רגשות", items: [{ emoji: "😀", label: "שמח" }, { emoji: "😢", label: "עצוב" }, { emoji: "😡", label: "כועס" }], odd: { emoji: "🏠", label: "בית" }, explanation: "בית אינו רגש" },
  { category: "כלי מטבח", items: [{ emoji: "🍽️", label: "צלחת" }, { emoji: "🥄", label: "כפית" }, { emoji: "🔪", label: "סכין" }], odd: { emoji: "🎸", label: "גיטרה" }, explanation: "גיטרה אינה כלי מטבח" },
  { category: "צורות", items: [{ emoji: "⭐", label: "כוכב" }, { emoji: "🔵", label: "עיגול" }, { emoji: "🔺", label: "משולש" }], odd: { emoji: "🐕", label: "כלב" }, explanation: "כלב אינו צורה" },
  { category: "חגים", items: [{ emoji: "🕯️", label: "חנוכה" }, { emoji: "🍎", label: "ראש השנה" }, { emoji: "🌿", label: "סוכות" }], odd: { emoji: "🚀", label: "טיל" }, explanation: "טיל אינו חג" },
  { category: "כוכבי לכת", items: [{ emoji: "🪐", label: "שבתאי" }, { emoji: "🔴", label: "מאדים" }, { emoji: "🟤", label: "צדק" }], odd: { emoji: "🍌", label: "בננה" }, explanation: "בננה אינה כוכב לכת" },
];

function prepareRound(def: RoundDef): PreparedRound {
  const all = [...def.items, def.odd];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  return {
    items: all,
    oddIndex: all.indexOf(def.odd),
    category: def.category,
    explanation: def.explanation,
  };
}

const ROUNDS_PER_GAME = 12;

export default function OddOneOutPage() {
  const [phase, setPhase] = useState<"menu" | "play" | "end">("menu");
  const [rounds, setRounds] = useState<PreparedRound[]>([]);
  const [roundIdx, setRoundIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [fb, setFb] = useState<"correct" | "wrong" | null>(null);
  const fbTimer = useRef<ReturnType<typeof setTimeout>>(null);

  const current = rounds[roundIdx] ?? null;

  const start = useCallback(() => {
    if (fbTimer.current) clearTimeout(fbTimer.current);
    const shuffled = [...ALL_ROUNDS].sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, ROUNDS_PER_GAME).map(prepareRound);
    setRounds(selected);
    setRoundIdx(0);
    setScore(0);
    setChosen(null);
    setFb(null);
    setPhase("play");
  }, []);

  useEffect(
    () => () => {
      if (fbTimer.current) clearTimeout(fbTimer.current);
    },
    [],
  );

  const handlePick = (idx: number) => {
    if (fb !== null || !current) return;

    setChosen(idx);
    const ok = idx === current.oddIndex;
    if (ok) setScore((s) => s + 1);
    setFb(ok ? "correct" : "wrong");

    fbTimer.current = setTimeout(() => {
      if (roundIdx >= ROUNDS_PER_GAME - 1) {
        setPhase("end");
      } else {
        setRoundIdx((r) => r + 1);
        setChosen(null);
        setFb(null);
      }
    }, 2000);
  };

  const bgForItem = (idx: number) => {
    if (fb === null) return "bg-surface hover:bg-surface-hover hover:scale-105";
    if (idx === current?.oddIndex) return "bg-mint-light ring-2 ring-green-400";
    if (idx === chosen && fb === "wrong") return "bg-rose-light ring-2 ring-red-400";
    return "bg-surface opacity-50";
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <Link
        href="/games"
        className="mb-6 inline-block rounded-xl px-3 py-1.5 text-sm text-body transition-colors hover:bg-surface-hover"
      >
        → חזרה למשחקים
      </Link>

      <h1 className="mb-2 text-3xl font-bold text-heading">🤔 מי לא שייך?</h1>
      <p className="mb-6 text-body">מצאו את הפריט שלא שייך לקבוצה!</p>

      {phase === "menu" && (
        <div className="space-y-4 text-center">
          <p className="text-body">לחצו להתחיל:</p>
          <button
            onClick={start}
            className="rounded-2xl bg-primary px-8 py-4 text-lg font-medium text-white transition-all hover:bg-primary-dark hover:shadow-md"
          >
            🚀 התחילו לשחק
          </button>
        </div>
      )}

      {phase === "play" && current && (
        <>
          <div className="mb-4 flex items-center justify-between text-sm text-body">
            <span>
              שאלה <strong>{roundIdx + 1}</strong> מתוך {ROUNDS_PER_GAME}
            </span>
            <span>✅ {score}</span>
          </div>
          <div className="mb-6 overflow-hidden rounded-full bg-edge">
            <div
              className="h-2 rounded-full bg-primary transition-all duration-500"
              style={{ width: `${((roundIdx + 1) / ROUNDS_PER_GAME) * 100}%` }}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {current.items.map((item, i) => (
              <button
                key={i}
                onClick={() => handlePick(i)}
                disabled={fb !== null}
                className={`flex flex-col items-center gap-2 rounded-3xl border-2 border-edge p-6 transition-all active:scale-95 ${bgForItem(i)}`}
              >
                <span className="text-4xl">{item.emoji}</span>
                <span className="text-lg font-medium text-heading">{item.label}</span>
              </button>
            ))}
          </div>

          {fb && (
            <div
              className={`mt-4 rounded-2xl p-4 text-center ${fb === "correct" ? "bg-mint-light" : "bg-rose-light"}`}
            >
              <p className="text-lg font-medium">
                {fb === "correct" ? "✅ נכון!" : "❌ לא מדויק..."}
              </p>
              <p className="mt-1 text-body">
                הקטגוריה: <strong>{current.category}</strong> — {current.explanation}
              </p>
            </div>
          )}
        </>
      )}

      {phase === "end" && (
        <div className="animate-pop rounded-3xl bg-peach-light p-8 text-center">
          <p className="mb-2 text-3xl">🎉</p>
          <p className="text-2xl font-bold text-heading">
            {score} מתוך {ROUNDS_PER_GAME}
          </p>
          <p className="mt-2 text-lg">
            {score >= 11
              ? "מבריק! 🧠"
              : score >= 9
                ? "מעולה! 🌟"
                : score >= 6
                  ? "כל הכבוד! 👏"
                  : "ניסיון טוב! 💪"}
          </p>
          <button
            onClick={start}
            className="mt-4 rounded-2xl bg-primary px-6 py-3 font-medium text-white transition-all hover:bg-primary-dark"
          >
            🔄 שחק שוב
          </button>
        </div>
      )}
    </div>
  );
}
