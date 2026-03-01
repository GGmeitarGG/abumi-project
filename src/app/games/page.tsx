import type { Metadata } from "next";
import Link from "next/link";
import { GameGrid } from "@/components/games/GameGrid";

export const metadata: Metadata = {
  title: "משחקים — אבומי",
  description: "משחקים חמודים ומהנים לילדים ולמשפחות במקלט",
};

export default function GamesPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-8">
        <Link
          href="/"
          className="mb-4 inline-block rounded-xl px-3 py-1.5 text-sm text-body transition-colors hover:bg-surface-hover"
        >
          → חזרה לדף הבית
        </Link>
        <h1 className="text-3xl font-bold text-heading">🎮 משחקים</h1>
        <p className="mt-2 text-body">
          בחרו משחק ולחצו &quot;שחק עכשיו&quot; — כל המשחקים עובדים ישר בדפדפן!
        </p>
      </div>

      <div className="mb-8 rounded-2xl bg-gradient-to-l from-primary-light to-secondary-light p-4">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🧠</span>
          <div>
            <p className="font-medium text-heading">רוצים עוד אתגר?</p>
            <p className="text-sm text-body">
              נסו גם את{" "}
              <Link href="/brain-games" className="font-medium text-primary-dark underline decoration-primary/30 hover:decoration-primary">
                משחקי החשיבה
              </Link>
              {" "}— זיכרון, מהירות תגובה ומהירות לחיצה!
            </p>
          </div>
        </div>
      </div>

      <GameGrid />
    </div>
  );
}
