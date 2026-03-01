"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

interface Challenge {
  id: string;
  title: string;
  description: string;
  imageData: string;
  answer: string;
}

export default function ChallengesPage() {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [revealedAnswers, setRevealedAnswers] = useState<Set<string>>(new Set());
  const [zoomedImage, setZoomedImage] = useState<Challenge | null>(null);

  useEffect(() => {
    async function fetchChallenges() {
      try {
        const res = await fetch("/api/challenges");
        if (res.ok) {
          const data = await res.json();
          setChallenges(data.challenges);
        }
      } catch {
        /* non-critical */
      } finally {
        setLoading(false);
      }
    }
    fetchChallenges();
  }, []);

  const toggleAnswer = (id: string) => {
    setRevealedAnswers((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
      <Link
        href="/"
        className="mb-4 inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-sm text-body transition-colors hover:bg-surface-hover hover:text-heading"
      >
        ← חזרה לדף הבית
      </Link>

      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-heading sm:text-4xl">
          🧩 אתגרים
        </h1>
        <p className="mt-2 text-body">
          צפו בתמונות, חשבו טוב ונסו לפתור את האתגר — ואז גלו את התשובה!
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-80 animate-pulse rounded-3xl bg-surface-hover"
            />
          ))}
        </div>
      ) : challenges.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {challenges.map((challenge) => {
            const isRevealed = revealedAnswers.has(challenge.id);
            return (
              <div
                key={challenge.id}
                className="group overflow-hidden rounded-3xl border border-edge bg-surface transition-all duration-300 hover:shadow-lg"
              >
                <button
                  onClick={() => setZoomedImage(challenge)}
                  className="relative w-full cursor-pointer overflow-hidden bg-white"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden">
                    <img
                      src={challenge.imageData}
                      alt={challenge.title}
                      className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover:bg-black/10">
                    <span className="rounded-full bg-white/80 px-3 py-1.5 text-xs font-medium text-heading opacity-0 shadow-sm backdrop-blur-sm transition-opacity group-hover:opacity-100">
                      🔍 הגדל תמונה
                    </span>
                  </div>
                </button>

                <div className="p-4 sm:p-5">
                  <h2 className="mb-1.5 text-lg font-bold text-heading">
                    {challenge.title}
                  </h2>
                  <p className="mb-4 text-sm leading-relaxed text-body">
                    {challenge.description}
                  </p>

                  <div className="space-y-3">
                    <button
                      onClick={() => toggleAnswer(challenge.id)}
                      className={`w-full rounded-2xl px-4 py-3 text-sm font-medium transition-all active:scale-[0.98] ${
                        isRevealed
                          ? "bg-mint-light text-heading hover:bg-mint"
                          : "bg-primary text-white hover:bg-primary-dark"
                      }`}
                    >
                      {isRevealed ? "🙈 הסתר תשובה" : "✨ גלה תשובה"}
                    </button>

                    <div
                      className={`overflow-hidden transition-all duration-300 ${
                        isRevealed ? "max-h-40 opacity-100" : "max-h-0 opacity-0"
                      }`}
                    >
                      <div className="rounded-2xl bg-mint-light/60 px-4 py-3 text-center">
                        <p className="text-sm font-medium text-heading">
                          💡 {challenge.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-3xl bg-surface-hover py-20 text-center">
          <span className="mb-4 block text-6xl">🧩</span>
          <p className="text-xl font-bold text-heading">עוד אין אתגרים</p>
          <p className="mt-2 text-body">בקרוב יתווספו אתגרים חדשים ומרתקים!</p>
        </div>
      )}

      {zoomedImage && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/70 p-4 animate-fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) setZoomedImage(null);
          }}
        >
          <div className="relative w-full max-w-2xl animate-pop">
            <button
              onClick={() => setZoomedImage(null)}
              className="absolute -left-2 -top-2 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-surface text-heading shadow-lg transition-transform hover:scale-110"
            >
              ✕
            </button>
            <div className="overflow-hidden rounded-3xl bg-white shadow-2xl">
              <div className="flex items-center justify-center p-4">
                <img
                  src={zoomedImage.imageData}
                  alt={zoomedImage.title}
                  className="max-h-[75vh] max-w-full object-contain"
                />
              </div>
              <div className="border-t border-edge bg-surface p-4">
                <h3 className="text-lg font-bold text-heading">
                  {zoomedImage.title}
                </h3>
                <p className="mt-1 text-sm text-body">
                  {zoomedImage.description}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
