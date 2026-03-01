import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "משחקי חשיבה — אבומי",
  description: "משחקי חשיבה מהנים ומאתגרים לילדים — זיכרון, מהירות תגובה ועוד",
};

const miniGames = [
  {
    id: "memory",
    emoji: "🧩",
    title: "משחק זיכרון",
    description: "מצאו את הזוגות התואמים — כמה מהר תצליחו?",
    href: "/brain-games/memory",
    color: "bg-primary-light",
  },
  {
    id: "reaction",
    emoji: "⚡",
    title: "מהירות תגובה",
    description: "כמה מהר תגיבו כשהצבע משתנה?",
    href: "/brain-games/reaction",
    color: "bg-mint-light",
  },
  {
    id: "click-speed",
    emoji: "👆",
    title: "מהירות לחיצה",
    description: "כמה לחיצות תצליחו ב-10 שניות?",
    href: "/brain-games/click-speed",
    color: "bg-peach-light",
  },
  {
    id: "maze",
    emoji: "🏁",
    title: "מבוך",
    description: "מצאו את הדרך מההתחלה ליציאה — כמה מהר תגיעו?",
    href: "/brain-games/maze",
    color: "bg-secondary-light",
  },
  {
    id: "quick-math",
    emoji: "🧮",
    title: "חישוב מהיר",
    description: "פתרו תרגילי חשבון פשוטים במהירות שיא!",
    href: "/brain-games/quick-math",
    color: "bg-rose-light",
  },
  {
    id: "sequence-memory",
    emoji: "💭",
    title: "זכרון רצפים",
    description: "זכרו את רצף המספרים — כמה ארוך תגיעו?",
    href: "/brain-games/sequence-memory",
    color: "bg-lavender",
  },
];

export default function BrainGamesPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:py-8">
      <div className="mb-8">
        <Link
          href="/"
          className="mb-4 inline-block rounded-xl px-3 py-1.5 text-sm text-body transition-colors hover:bg-surface-hover"
        >
          → חזרה לדף הבית
        </Link>
        <h1 className="text-2xl sm:text-3xl font-bold text-heading">🧠 משחקי חשיבה</h1>
        <p className="mt-2 text-body">
          משחקים קצרים שמפעילים את המוח ומעבירים את הזמן בכיף
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        {miniGames.map((game) => (
          <Link
            key={game.id}
            href={game.href}
            className={`group flex flex-col items-center rounded-2xl p-4 text-center transition-all duration-300 hover:shadow-lg active:scale-95 sm:rounded-3xl sm:p-8 sm:hover:scale-[1.03] ${game.color}`}
          >
            <span className="mb-2 block text-3xl transition-transform duration-300 group-hover:animate-wiggle sm:mb-4 sm:text-5xl">
              {game.emoji}
            </span>
            <h3 className="mb-1 text-sm font-bold text-heading sm:mb-2 sm:text-xl">
              {game.title}
            </h3>
            <p className="hidden text-sm leading-relaxed text-body sm:block">
              {game.description}
            </p>
            <span className="mt-2 rounded-full bg-white/60 px-3 py-1.5 text-xs font-medium text-heading transition-colors group-hover:bg-white dark:bg-white/10 dark:group-hover:bg-white/20 sm:mt-4 sm:px-4 sm:py-2 sm:text-sm">
              🎮 שחק
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
