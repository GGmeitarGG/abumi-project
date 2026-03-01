"use client";

import { useState, useEffect } from "react";
import { CategoryCards } from "@/components/home/CategoryCards";

interface Announcement {
  id: string;
  content: string;
  createdAt: string;
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "עכשיו";
  if (mins < 60) return `לפני ${mins} דקות`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `לפני ${hours} שעות`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "אתמול";
  if (days < 7) return `לפני ${days} ימים`;
  return new Date(iso).toLocaleDateString("he-IL", {
    day: "numeric",
    month: "short",
  });
}

export default function HomePage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/announcements")
      .then((res) => (res.ok ? res.json() : { announcements: [] }))
      .then((data) => setAnnouncements(data.announcements ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      {/* Hero */}
      <section className="bg-gradient-to-b from-primary-light via-cream to-page px-4 py-10 sm:py-14">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="mb-2 text-2xl font-bold text-heading sm:text-3xl md:text-4xl">
            {"ברוכים הבאים לאבומי 💛"}
          </h1>
          <p className="text-sm text-body sm:text-base">
            {"משחקים, יצירה ופעילויות — הכל במקום אחד"}
          </p>
        </div>
      </section>

      {/* Announcements */}
      <section className="mx-auto max-w-3xl px-4 py-6 sm:py-8">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-heading sm:text-xl">
          <span>{"📢"}</span>
          {"עדכונים"}
        </h2>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-16 animate-pulse rounded-2xl bg-surface-hover"
              />
            ))}
          </div>
        ) : announcements.length > 0 ? (
          <div className="space-y-3">
            {announcements.map((a, i) => (
              <div
                key={a.id}
                className={`rounded-2xl border p-4 transition-all ${
                  i === 0
                    ? "border-primary/30 bg-primary-light/40"
                    : "border-edge bg-surface"
                }`}
              >
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-heading sm:text-base">
                  {a.content}
                </p>
                <p className="mt-2 text-xs text-muted">{timeAgo(a.createdAt)}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-edge bg-surface-hover/50 py-10 text-center">
            <p className="text-sm text-muted">{"אין עדכונים כרגע"}</p>
          </div>
        )}
      </section>

      {/* Categories */}
      <CategoryCards />
    </>
  );
}
