"use client";

import { useState, useCallback, useEffect } from "react";
import Link from "next/link";
import { useGameScore } from "@/hooks/useGameScore";
import { Leaderboard } from "@/components/games/Leaderboard";

type Board = (number | null)[];

function createSolvedBoard(): Board {
  return [...Array.from({ length: 15 }, (_, i) => i + 1), null];
}

function shuffleBoard(): Board {
  const board = createSolvedBoard();
  let emptyIdx = 15;
  const moves = 200;

  for (let i = 0; i < moves; i++) {
    const neighbors = getNeighbors(emptyIdx);
    const randomNeighbor = neighbors[Math.floor(Math.random() * neighbors.length)];
    [board[emptyIdx], board[randomNeighbor]] = [board[randomNeighbor], board[emptyIdx]];
    emptyIdx = randomNeighbor;
  }
  return board;
}

function getNeighbors(index: number): number[] {
  const row = Math.floor(index / 4);
  const col = index % 4;
  const neighbors: number[] = [];
  if (row > 0) neighbors.push(index - 4);
  if (row < 3) neighbors.push(index + 4);
  if (col > 0) neighbors.push(index - 1);
  if (col < 3) neighbors.push(index + 1);
  return neighbors;
}

function isSolved(board: Board): boolean {
  for (let i = 0; i < 15; i++) {
    if (board[i] !== i + 1) return false;
  }
  return board[15] === null;
}

export default function Puzzle15Page() {
  const { personalBest, leaderboard, loading: lbLoading, submitScore } = useGameScore("puzzle-15");
  const [board, setBoard] = useState<Board>(() => shuffleBoard());
  const [moves, setMoves] = useState(0);
  const [won, setWon] = useState(false);
  const [bestMoves, setBestMoves] = useState<number | null>(null);

  useEffect(() => {
    if (won && moves > 0) {
      submitScore(moves);
    }
  }, [won, moves, submitScore]);

  const handleClick = useCallback((index: number) => {
    if (won) return;
    const emptyIdx = board.indexOf(null);
    const neighbors = getNeighbors(emptyIdx);

    if (neighbors.includes(index)) {
      const next = [...board];
      [next[emptyIdx], next[index]] = [next[index], next[emptyIdx]];
      setBoard(next);
      setMoves((m) => m + 1);

      if (isSolved(next)) {
        setWon(true);
        setBestMoves((b) => (b === null ? moves + 1 : Math.min(b, moves + 1)));
      }
    }
  }, [board, won, moves]);

  const reset = useCallback(() => {
    setBoard(shuffleBoard());
    setMoves(0);
    setWon(false);
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:py-8">
      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="flex-1">
          <Link href="/games" className="mb-4 sm:mb-6 inline-block rounded-xl px-3 py-1.5 text-sm text-body transition-colors hover:bg-surface-hover">
            → חזרה למשחקים
          </Link>

          <h1 className="mb-2 text-2xl sm:text-3xl font-bold text-heading">🧩 פאזל 15</h1>
          <p className="mb-6 text-body">סדרו את המספרים 1-15 בסדר הנכון ע״י הזזת האריחים.</p>

          <div className="mb-4 flex items-center justify-between text-sm text-body">
            <span>🎯 מהלכים: <strong className="text-heading">{moves}</strong></span>
            {bestMoves !== null && <span>🏆 שיא: <strong className="text-heading">{bestMoves}</strong></span>}
            <button onClick={reset} className="rounded-xl bg-surface-hover px-3 py-1.5 text-sm transition-colors hover:bg-edge">
              🔄 ערבב מחדש
            </button>
          </div>

          <div className="mx-auto grid max-w-xs grid-cols-4 gap-2">
            {board.map((num, i) => (
              <button
                key={i}
                onClick={() => handleClick(i)}
                disabled={num === null || won}
                className={`flex aspect-square items-center justify-center rounded-2xl text-xl font-bold transition-all duration-200
                  ${num === null ? "bg-transparent" : ""}
                  ${num !== null && num === i + 1 ? "bg-mint-light text-heading" : ""}
                  ${num !== null && num !== i + 1 ? "border-2 border-edge bg-surface text-heading shadow-sm hover:scale-105 hover:shadow-md active:scale-95" : ""}
                  ${won && num !== null ? "bg-mint-light" : ""}
                `}
              >
                {num}
              </button>
            ))}
          </div>

          {won && (
            <div className="mt-6 animate-pop rounded-2xl sm:rounded-3xl bg-mint-light p-5 sm:p-6 text-center">
              <p className="mb-1 text-3xl">🎉</p>
              <p className="text-xl font-bold text-heading">סידרתם את הפאזל!</p>
              <p className="mt-1 text-body">ב-{moves} מהלכים</p>
              <p className="mt-1 text-sm">
                {moves <= 50 ? "מדהים! 🏆" : moves <= 100 ? "יפה מאוד! 🌟" : "כל הכבוד! 👏"}
              </p>
              <button onClick={reset} className="mt-4 rounded-2xl bg-primary px-6 py-3 font-medium text-white transition-all hover:bg-primary-dark active:scale-95">
                🔄 פאזל חדש
              </button>
            </div>
          )}
        </div>
        <div className="w-full lg:w-72 lg:flex-shrink-0">
          <Leaderboard gameId="puzzle-15" personalBest={personalBest} leaderboard={leaderboard} loading={lbLoading} />
        </div>
      </div>
    </div>
  );
}
