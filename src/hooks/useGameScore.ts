"use client";

import { useState, useEffect, useCallback } from "react";

export interface LeaderboardEntry {
  rank: number;
  username: string;
  score: number;
}

export interface LeaderboardData {
  today: LeaderboardEntry[];
  week: LeaderboardEntry[];
  allTime: LeaderboardEntry[];
}

export function useGameScore(gameId: string) {
  const [personalBest, setPersonalBest] = useState<number | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch(`/api/scores?gameId=${gameId}`);
      if (res.ok) {
        const data = await res.json();
        setPersonalBest(data.personalBest);
        setLeaderboard(data.leaderboard);
      }
    } catch {
      // silent fail
    } finally {
      setLoading(false);
    }
  }, [gameId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const submitScore = useCallback(
    async (score: number) => {
      try {
        const res = await fetch("/api/scores", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ gameId, score }),
        });
        if (res.ok) {
          const data = await res.json();
          setPersonalBest(data.personalBest);
          setTimeout(fetchData, 300);
        }
      } catch {
        // silent fail
      }
    },
    [gameId, fetchData]
  );

  return { personalBest, leaderboard, loading, submitScore, refresh: fetchData };
}
