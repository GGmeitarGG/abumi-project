"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import { useGameScore } from "@/hooks/useGameScore";
import { Leaderboard } from "@/components/games/Leaderboard";

const ROWS = 6;
const COLS = 7;
type Cell = 0 | 1 | 2; // 0=empty, 1=player(red), 2=computer(yellow)
type Board = Cell[][];

function createBoard(): Board {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(0) as Cell[]);
}

function clone(board: Board): Board {
  return board.map((row) => [...row]);
}

function dropPiece(board: Board, col: number, player: Cell): number {
  for (let row = ROWS - 1; row >= 0; row--) {
    if (board[row][col] === 0) {
      board[row][col] = player;
      return row;
    }
  }
  return -1;
}

function checkWin(board: Board, player: Cell): number[][] | null {
  const dirs = [
    [0, 1], [1, 0], [1, 1], [1, -1],
  ];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (board[r][c] !== player) continue;
      for (const [dr, dc] of dirs) {
        const cells: number[][] = [];
        let valid = true;
        for (let i = 0; i < 4; i++) {
          const nr = r + dr * i;
          const nc = c + dc * i;
          if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS || board[nr][nc] !== player) {
            valid = false;
            break;
          }
          cells.push([nr, nc]);
        }
        if (valid) return cells;
      }
    }
  }
  return null;
}

function isFull(board: Board): boolean {
  return board[0].every((cell) => cell !== 0);
}

function getValidCols(board: Board): number[] {
  return Array.from({ length: COLS }, (_, i) => i).filter((c) => board[0][c] === 0);
}

function aiMove(board: Board): number {
  const valid = getValidCols(board);
  if (valid.length === 0) return -1;

  for (const col of valid) {
    const test = clone(board);
    dropPiece(test, col, 2);
    if (checkWin(test, 2)) return col;
  }

  for (const col of valid) {
    const test = clone(board);
    dropPiece(test, col, 1);
    if (checkWin(test, 1)) return col;
  }

  const center = Math.floor(COLS / 2);
  const sorted = [...valid].sort((a, b) => Math.abs(a - center) - Math.abs(b - center));
  return sorted[0];
}

export default function ConnectFourPage() {
  const { personalBest, leaderboard, loading: lbLoading, submitScore } = useGameScore("connect-four");
  const [board, setBoard] = useState<Board>(createBoard);
  const [isPlayerTurn, setIsPlayerTurn] = useState(true);
  const [winner, setWinner] = useState<Cell | null>(null);
  const [winCells, setWinCells] = useState<number[][] | null>(null);
  const [isDraw, setIsDraw] = useState(false);
  const [droppingCol, setDroppingCol] = useState<number | null>(null);
  const [droppingRow, setDroppingRow] = useState<number | null>(null);
  const [animRow, setAnimRow] = useState(-1);
  const [hoverCol, setHoverCol] = useState<number | null>(null);
  const animRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const gameOver = winner !== null || isDraw;

  useEffect(() => {
    return () => {
      if (animRef.current) clearTimeout(animRef.current);
    };
  }, []);

  useEffect(() => { if (winner === 1) submitScore(1); }, [winner, submitScore]);

  const animateDrop = useCallback(
    (newBoard: Board, col: number, targetRow: number, player: Cell, cb: () => void) => {
      setDroppingCol(col);
      setDroppingRow(targetRow);
      let currentRow = -1;
      const step = () => {
        currentRow++;
        setAnimRow(currentRow);
        if (currentRow < targetRow) {
          animRef.current = setTimeout(step, 50);
        } else {
          setDroppingCol(null);
          setDroppingRow(null);
          setAnimRow(-1);
          newBoard[targetRow][col] = player;
          setBoard(clone(newBoard));
          cb();
        }
      };
      step();
    },
    [],
  );

  const handlePlayerMove = useCallback(
    (col: number) => {
      if (!isPlayerTurn || gameOver) return;
      if (board[0][col] !== 0) return;

      const newBoard = clone(board);
      let targetRow = -1;
      for (let r = ROWS - 1; r >= 0; r--) {
        if (newBoard[r][col] === 0) {
          targetRow = r;
          break;
        }
      }
      if (targetRow === -1) return;

      setIsPlayerTurn(false);

      animateDrop(newBoard, col, targetRow, 1, () => {
        const win = checkWin(newBoard, 1);
        if (win) {
          setWinner(1);
          setWinCells(win);
          return;
        }
        if (isFull(newBoard)) {
          setIsDraw(true);
          return;
        }

        setTimeout(() => {
          const aiCol = aiMove(newBoard);
          if (aiCol === -1) return;

          let aiRow = -1;
          for (let r = ROWS - 1; r >= 0; r--) {
            if (newBoard[r][aiCol] === 0) {
              aiRow = r;
              break;
            }
          }

          animateDrop(newBoard, aiCol, aiRow, 2, () => {
            const aiWin = checkWin(newBoard, 2);
            if (aiWin) {
              setWinner(2);
              setWinCells(aiWin);
              return;
            }
            if (isFull(newBoard)) {
              setIsDraw(true);
              return;
            }
            setIsPlayerTurn(true);
          });
        }, 300);
      });
    },
    [board, isPlayerTurn, gameOver, animateDrop],
  );

  const resetGame = useCallback(() => {
    if (animRef.current) clearTimeout(animRef.current);
    setBoard(createBoard());
    setIsPlayerTurn(true);
    setWinner(null);
    setWinCells(null);
    setIsDraw(false);
    setDroppingCol(null);
    setDroppingRow(null);
    setAnimRow(-1);
    setHoverCol(null);
  }, []);

  const isWinCell = (r: number, c: number) =>
    winCells?.some(([wr, wc]) => wr === r && wc === c) ?? false;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:py-8">
      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="flex-1">
      <Link href="/games" className="mb-4 sm:mb-6 inline-block rounded-xl px-3 py-1.5 text-sm text-body transition-colors hover:bg-surface-hover">
        → חזרה למשחקים
      </Link>

      <h1 className="mb-2 text-2xl sm:text-3xl font-bold text-heading">🔴 4 בשורה</h1>
      <p className="mb-6 text-body">חברו 4 אדומים ברצף לפני המחשב!</p>

      {!gameOver && (
        <div className="mb-4 text-center">
          <span className={`inline-block rounded-2xl px-4 py-2 text-sm font-medium ${
            isPlayerTurn ? "bg-rose-light text-heading" : "bg-peach-light text-heading"
          }`}>
            {isPlayerTurn ? "🔴 התור שלך" : "🟡 תור המחשב..."}
          </span>
        </div>
      )}

      <div className="mx-auto w-fit">
        <div className="mb-1 flex justify-center gap-1 px-1">
          {Array.from({ length: COLS }, (_, c) => (
            <button
              key={c}
              onClick={() => handlePlayerMove(c)}
              onMouseEnter={() => setHoverCol(c)}
              onMouseLeave={() => setHoverCol(null)}
              disabled={!isPlayerTurn || gameOver || board[0][c] !== 0}
              className="flex h-8 w-10 items-center justify-center text-lg transition-opacity sm:w-12 sm:h-10"
              aria-label={`עמודה ${c + 1}`}
            >
              {hoverCol === c && isPlayerTurn && !gameOver && board[0][c] === 0 ? "🔻" : ""}
            </button>
          ))}
        </div>

        <div className="rounded-3xl bg-primary p-2 shadow-lg sm:p-3">
          {board.map((row, r) => (
            <div key={r} className="flex gap-1 sm:gap-1.5">
              {row.map((cell, c) => {
                const isDropping = droppingCol === c && animRow === r && droppingRow !== null;
                const showDrop = isDropping && r <= droppingRow;

                return (
                  <button
                    key={c}
                    onClick={() => handlePlayerMove(c)}
                    disabled={!isPlayerTurn || gameOver}
                    className={`m-0.5 flex h-10 w-10 items-center justify-center rounded-full transition-all duration-150 sm:h-12 sm:w-12 ${
                      isWinCell(r, c) ? "scale-110 ring-2 ring-white ring-offset-1" : ""
                    } ${cell === 0 && !showDrop ? "bg-surface" : ""} ${
                      cell === 1 ? "bg-red-500 shadow-inner" : ""
                    } ${cell === 2 ? "bg-yellow-400 shadow-inner" : ""} ${
                      showDrop && droppingRow !== null ? (droppingRow === r ? "bg-red-500" : "") : ""
                    }`}
                  >
                    {isWinCell(r, c) && <span className="text-xs">⭐</span>}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {gameOver && (
        <div className="mt-6 animate-pop rounded-2xl sm:rounded-3xl bg-peach-light p-5 sm:p-6 text-center">
          <p className="mb-2 text-3xl">
            {winner === 1 ? "🎉" : winner === 2 ? "😢" : "🤝"}
          </p>
          <p className="text-2xl font-bold text-heading">
            {winner === 1 ? "ניצחת! כל הכבוד!" : winner === 2 ? "המחשב ניצח!" : "תיקו!"}
          </p>
          <p className="mt-2 text-lg">
            {winner === 1
              ? "שחקן מעולה! 🌟"
              : winner === 2
                ? "ניסיון טוב, נסה שוב! 💪"
                : "משחק מרגש! 🤝"}
          </p>
          <button
            onClick={resetGame}
            className="mt-4 rounded-2xl bg-primary px-6 py-3 font-medium text-white transition-all hover:bg-primary-dark active:scale-95"
          >
            🔄 שחק שוב
          </button>
        </div>
      )}
        </div>
        <div className="w-full lg:w-72 lg:flex-shrink-0">
          <Leaderboard gameId="connect-four" personalBest={personalBest} leaderboard={leaderboard} loading={lbLoading} />
        </div>
      </div>
    </div>
  );
}
