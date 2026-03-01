"use client";

import { useState, useCallback, useEffect } from "react";
import Link from "next/link";
import { useGameScore } from "@/hooks/useGameScore";
import { Leaderboard } from "@/components/games/Leaderboard";

type Player = "X" | "O" | null;
type Board = Player[];

const WINNING_COMBOS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function checkWinner(board: Board): Player {
  for (const [a, b, c] of WINNING_COMBOS) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }
  return null;
}

function getWinningLine(board: Board): number[] | null {
  for (const combo of WINNING_COMBOS) {
    const [a, b, c] = combo;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return combo;
    }
  }
  return null;
}

function getBestMove(board: Board): number {
  const empty = board.map((v, i) => (v === null ? i : -1)).filter((i) => i !== -1);

  for (const i of empty) {
    const test = [...board];
    test[i] = "O";
    if (checkWinner(test) === "O") return i;
  }
  for (const i of empty) {
    const test = [...board];
    test[i] = "X";
    if (checkWinner(test) === "X") return i;
  }
  if (board[4] === null) return 4;
  const corners = [0, 2, 6, 8].filter((i) => board[i] === null);
  if (corners.length) return corners[Math.floor(Math.random() * corners.length)];
  return empty[Math.floor(Math.random() * empty.length)];
}

export default function TicTacToePage() {
  const { personalBest, leaderboard, loading: lbLoading, submitScore } = useGameScore("tic-tac-toe");
  const [board, setBoard] = useState<Board>(Array(9).fill(null));
  const [isPlayerTurn, setIsPlayerTurn] = useState(true);
  const [vsComputer, setVsComputer] = useState(true);
  const [scores, setScores] = useState({ x: 0, o: 0, draw: 0 });

  const winner = checkWinner(board);
  const winLine = getWinningLine(board);
  const isDraw = !winner && board.every((c) => c !== null);
  const gameOver = !!winner || isDraw;

  useEffect(() => {
    if (vsComputer && winner === "X" && scores.x > 0) submitScore(scores.x);
  }, [vsComputer, winner, scores.x, submitScore]);

  const resetBoard = useCallback(() => {
    setBoard(Array(9).fill(null));
    setIsPlayerTurn(true);
  }, []);

  const handleClick = (index: number) => {
    if (board[index] || gameOver) return;
    if (vsComputer && !isPlayerTurn) return;

    const next = [...board];
    const currentPlayer: Player = vsComputer ? "X" : isPlayerTurn ? "X" : "O";
    next[index] = currentPlayer;
    setBoard(next);

    const w = checkWinner(next);
    const d = !w && next.every((c) => c !== null);

    if (w) {
      setScores((s) => ({ ...s, [w.toLowerCase()]: s[w.toLowerCase() as "x" | "o"] + 1 }));
      return;
    }
    if (d) {
      setScores((s) => ({ ...s, draw: s.draw + 1 }));
      return;
    }

    if (vsComputer) {
      setIsPlayerTurn(false);
      setTimeout(() => {
        const move = getBestMove(next);
        const aiBoard = [...next];
        aiBoard[move] = "O";
        setBoard(aiBoard);
        setIsPlayerTurn(true);

        const aiW = checkWinner(aiBoard);
        const aiD = !aiW && aiBoard.every((c) => c !== null);
        if (aiW) setScores((s) => ({ ...s, o: s.o + 1 }));
        else if (aiD) setScores((s) => ({ ...s, draw: s.draw + 1 }));
      }, 400);
    } else {
      setIsPlayerTurn(!isPlayerTurn);
    }
  };

  const toggleMode = () => {
    setVsComputer(!vsComputer);
    resetBoard();
    setScores({ x: 0, o: 0, draw: 0 });
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:py-8">
      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="flex-1">
      <Link href="/games" className="mb-4 sm:mb-6 inline-block rounded-xl px-3 py-1.5 text-sm text-body transition-colors hover:bg-surface-hover">
        → חזרה למשחקים
      </Link>

      <h1 className="mb-2 text-2xl sm:text-3xl font-bold text-heading">❌ איקס עיגול</h1>
      <p className="mb-6 text-body">
        {vsComputer ? "שחקו נגד המחשב — אתם X!" : "שחקו יחד — X מתחיל!"}
      </p>

      <div className="mb-6 flex justify-center gap-3">
        <button
          onClick={toggleMode}
          className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${
            vsComputer ? "bg-primary text-white shadow-md" : "border border-edge bg-surface text-body hover:bg-surface-hover"
          }`}
        >
          🤖 נגד מחשב
        </button>
        <button
          onClick={toggleMode}
          className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${
            !vsComputer ? "bg-primary text-white shadow-md" : "border border-edge bg-surface text-body hover:bg-surface-hover"
          }`}
        >
          👫 שני שחקנים
        </button>
      </div>

      <div className="mb-4 flex justify-center gap-6 text-sm text-body">
        <span>❌ X: <strong className="text-heading">{scores.x}</strong></span>
        <span>⭕ O: <strong className="text-heading">{scores.o}</strong></span>
        <span>🤝 תיקו: <strong className="text-heading">{scores.draw}</strong></span>
      </div>

      <div className="mx-auto grid max-w-xs grid-cols-3 gap-3">
        {board.map((cell, i) => (
          <button
            key={i}
            onClick={() => handleClick(i)}
            disabled={!!cell || gameOver}
            className={`flex aspect-square items-center justify-center rounded-2xl text-3xl sm:text-4xl font-bold transition-all duration-200
              ${winLine?.includes(i) ? "scale-110 bg-mint-light ring-2 ring-mint" : ""}
              ${cell ? "bg-primary-light" : "border-2 border-edge bg-surface hover:bg-surface-hover hover:scale-105"}
              ${!cell && !gameOver ? "cursor-pointer active:scale-95" : ""}
            `}
          >
            {cell === "X" ? "❌" : cell === "O" ? "⭕" : ""}
          </button>
        ))}
      </div>

      {!gameOver && !vsComputer && (
        <p className="mt-4 text-center text-sm text-body">
          תור של: <strong className="text-heading">{isPlayerTurn ? "❌ X" : "⭕ O"}</strong>
        </p>
      )}

      {gameOver && (
        <div className="mt-6 animate-pop rounded-2xl sm:rounded-3xl bg-peach-light p-5 sm:p-6 text-center">
          <p className="mb-1 text-3xl">{winner ? "🎉" : "🤝"}</p>
          <p className="text-xl font-bold text-heading">
            {winner ? `${winner === "X" ? "❌" : "⭕"} ${winner} ניצח!` : "תיקו!"}
          </p>
          <button
            onClick={resetBoard}
            className="mt-4 rounded-2xl bg-primary px-6 py-3 font-medium text-white transition-all hover:bg-primary-dark active:scale-95"
          >
            🔄 משחק חדש
          </button>
        </div>
      )}
        </div>
        <div className="w-full lg:w-72 lg:flex-shrink-0">
          <Leaderboard gameId="tic-tac-toe" personalBest={personalBest} leaderboard={leaderboard} loading={lbLoading} />
        </div>
      </div>
    </div>
  );
}
