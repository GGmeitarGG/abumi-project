"use client";

import { useState } from "react";
import type { LeaderboardData } from "@/hooks/useGameScore";
import { GAME_CONFIGS, formatScore } from "@/data/gameConfig";

interface LeaderboardProps {
  gameId: string;
  personalBest: number | null;
  leaderboard: LeaderboardData | null;
  loading: boolean;
}

type Tab = "allTime" | "week" | "today";

const TABS: { id: Tab; label: string; emoji: string }[] = [
  { id: "allTime", label: "כל הזמנים", emoji: "🏆" },
  { id: "week", label: "השבוע", emoji: "📅" },
  { id: "today", label: "היום", emoji: "📍" },
];

export function Leaderboard({
  gameId,
  personalBest,
  leaderboard,
  loading,
}: LeaderboardProps) {
  const [tab, setTab] = useState<Tab>("allTime");
  const config = GAME_CONFIGS[gameId];

  if (loading) {
    return (
      <div className="rounded-3xl border border-edge bg-surface p-5">
        <div className="animate-pulse space-y-3">
          <div className="h-5 w-24 rounded-lg bg-surface-hover" />
          <div className="h-8 w-full rounded-lg bg-surface-hover" />
          <div className="h-4 w-full rounded-lg bg-surface-hover" />
          <div className="h-4 w-3/4 rounded-lg bg-surface-hover" />
        </div>
      </div>
    );
  }

  const entries = leaderboard?.[tab] || [];

  return (
    <div className="rounded-3xl border border-edge bg-surface p-5">
      {personalBest !== null && (
        <div className="mb-4 rounded-2xl bg-primary-light p-4 text-center">
          <p className="text-xs font-medium text-body">השיא האישי שלי</p>
          <p className="mt-1 text-2xl font-bold text-heading">
            {config ? formatScore(gameId, personalBest) : personalBest}
          </p>
        </div>
      )}

      <div className="mb-3 flex gap-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 rounded-xl px-2 py-1.5 text-xs font-medium transition-all ${
              tab === t.id
                ? "bg-primary text-white"
                : "bg-surface-hover text-body hover:text-heading"
            }`}
          >
            {t.emoji} {t.label}
          </button>
        ))}
      </div>

      {entries.length > 0 ? (
        <div className="space-y-1.5">
          {entries.map((entry) => (
            <div
              key={`${entry.rank}-${entry.username}`}
              className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm ${
                entry.rank <= 3 ? "bg-surface-hover" : ""
              }`}
            >
              <span className="w-6 text-center font-bold text-muted">
                {entry.rank === 1
                  ? "🥇"
                  : entry.rank === 2
                    ? "🥈"
                    : entry.rank === 3
                      ? "🥉"
                      : entry.rank}
              </span>
              <span className="flex-1 truncate font-medium text-heading">
                {entry.username}
              </span>
              <span className="text-xs font-medium text-body" dir="ltr">
                {config ? formatScore(gameId, entry.score) : entry.score}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-6 text-center">
          <span className="mb-2 block text-2xl">🏆</span>
          <p className="text-sm text-muted">
            {tab === "today"
              ? "עוד אין תוצאות היום"
              : tab === "week"
                ? "עוד אין תוצאות השבוע"
                : "שחקו ותהיו הראשונים!"}
          </p>
        </div>
      )}
    </div>
  );
}
