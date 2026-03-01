"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import { useGameScore } from "@/hooks/useGameScore";
import { Leaderboard } from "@/components/games/Leaderboard";

const GRID_SIZE = 10;
const HEBREW_LETTERS = "אבגדהוזחטיכלמנסעפצקרשת";

interface Puzzle {
  words: string[];
  placements: { word: string; row: number; col: number; dir: "h" | "v" }[];
}

const PUZZLES: Puzzle[] = [
  {
    words: ["שמש", "ילד", "פרח", "דגל", "ספר", "גשם"],
    placements: [
      { word: "שמש", row: 0, col: 0, dir: "h" },
      { word: "ילד", row: 2, col: 3, dir: "h" },
      { word: "פרח", row: 4, col: 6, dir: "v" },
      { word: "דגל", row: 1, col: 7, dir: "v" },
      { word: "ספר", row: 5, col: 1, dir: "h" },
      { word: "גשם", row: 7, col: 4, dir: "h" },
    ],
  },
  {
    words: ["בית", "חתול", "כלב", "שלג", "אור", "עץ"],
    placements: [
      { word: "בית", row: 0, col: 2, dir: "v" },
      { word: "חתול", row: 1, col: 5, dir: "v" },
      { word: "כלב", row: 3, col: 0, dir: "h" },
      { word: "שלג", row: 6, col: 7, dir: "v" },
      { word: "אור", row: 8, col: 1, dir: "h" },
      { word: "עץ", row: 0, col: 8, dir: "v" },
    ],
  },
  {
    words: ["מים", "דג", "ים", "גל", "חוף", "סירה"],
    placements: [
      { word: "מים", row: 0, col: 0, dir: "h" },
      { word: "דג", row: 2, col: 4, dir: "h" },
      { word: "ים", row: 4, col: 8, dir: "v" },
      { word: "גל", row: 3, col: 1, dir: "v" },
      { word: "חוף", row: 6, col: 2, dir: "h" },
      { word: "סירה", row: 1, col: 6, dir: "v" },
    ],
  },
  {
    words: ["תפוח", "ענב", "אגס", "דלעת", "לימון"],
    placements: [
      { word: "תפוח", row: 0, col: 0, dir: "v" },
      { word: "ענב", row: 1, col: 3, dir: "h" },
      { word: "אגס", row: 5, col: 5, dir: "h" },
      { word: "דלעת", row: 3, col: 7, dir: "v" },
      { word: "לימון", row: 7, col: 0, dir: "h" },
    ],
  },
  {
    words: ["כדור", "משחק", "חבל", "ריצה", "קפיצה"],
    placements: [
      { word: "כדור", row: 0, col: 1, dir: "h" },
      { word: "משחק", row: 2, col: 0, dir: "v" },
      { word: "חבל", row: 1, col: 6, dir: "v" },
      { word: "ריצה", row: 7, col: 3, dir: "h" },
      { word: "קפיצה", row: 4, col: 5, dir: "v" },
    ],
  },
];

type Grid = string[][];
type CellPos = { row: number; col: number };

function buildGrid(puzzle: Puzzle): Grid {
  const grid: Grid = Array.from({ length: GRID_SIZE }, () =>
    Array(GRID_SIZE).fill(""),
  );

  for (const p of puzzle.placements) {
    for (let i = 0; i < p.word.length; i++) {
      const r = p.dir === "v" ? p.row + i : p.row;
      const c = p.dir === "h" ? p.col + i : p.col;
      if (r < GRID_SIZE && c < GRID_SIZE) {
        grid[r][c] = p.word[i];
      }
    }
  }

  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (!grid[r][c]) {
        grid[r][c] = HEBREW_LETTERS[Math.floor(Math.random() * HEBREW_LETTERS.length)];
      }
    }
  }

  return grid;
}

function getCellsForWord(
  placement: Puzzle["placements"][0],
): CellPos[] {
  const cells: CellPos[] = [];
  for (let i = 0; i < placement.word.length; i++) {
    cells.push({
      row: placement.dir === "v" ? placement.row + i : placement.row,
      col: placement.dir === "h" ? placement.col + i : placement.col,
    });
  }
  return cells;
}

function cellKey(r: number, c: number): string {
  return `${r}-${c}`;
}

export default function WordSearchPage() {
  const { personalBest, leaderboard, loading: lbLoading, submitScore } = useGameScore("word-search");
  const [puzzleIndex, setPuzzleIndex] = useState(() =>
    Math.floor(Math.random() * PUZZLES.length),
  );
  const [grid, setGrid] = useState<Grid>(() => buildGrid(PUZZLES[puzzleIndex]));
  const [foundWords, setFoundWords] = useState<Set<string>>(new Set());
  const [highlightedCells, setHighlightedCells] = useState<Set<string>>(new Set());
  const [selectStart, setSelectStart] = useState<CellPos | null>(null);
  const [selectionCells, setSelectionCells] = useState<Set<string>>(new Set());
  const [timer, setTimer] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [started, setStarted] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const puzzle = PUZZLES[puzzleIndex];
  const allFound = foundWords.size === puzzle.words.length;

  useEffect(() => {
    if (allFound && !gameOver) {
      setGameOver(true);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  }, [allFound, gameOver]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  useEffect(() => { if (gameOver && timer > 0) submitScore(timer); }, [gameOver, timer, submitScore]);

  const startTimer = useCallback(() => {
    if (started) return;
    setStarted(true);
    timerRef.current = setInterval(() => {
      setTimer((t) => t + 1);
    }, 1000);
  }, [started]);

  const handleCellClick = useCallback(
    (row: number, col: number) => {
      if (gameOver) return;
      if (!started) startTimer();

      if (!selectStart) {
        setSelectStart({ row, col });
        setSelectionCells(new Set([cellKey(row, col)]));
        return;
      }

      const sr = selectStart.row;
      const sc = selectStart.col;
      const er = row;
      const ec = col;

      const isHorizontal = sr === er;
      const isVertical = sc === ec;

      if (!isHorizontal && !isVertical) {
        setSelectStart({ row, col });
        setSelectionCells(new Set([cellKey(row, col)]));
        return;
      }

      const minR = Math.min(sr, er);
      const maxR = Math.max(sr, er);
      const minC = Math.min(sc, ec);
      const maxC = Math.max(sc, ec);

      const selectedCells: CellPos[] = [];
      if (isHorizontal) {
        for (let c = minC; c <= maxC; c++) selectedCells.push({ row: sr, col: c });
      } else {
        for (let r = minR; r <= maxR; r++) selectedCells.push({ row: r, col: sc });
      }

      let selectedText = selectedCells.map((p) => grid[p.row][p.col]).join("");
      const reversedText = [...selectedText].reverse().join("");

      let matchedWord: string | null = null;
      let matchedPlacement: Puzzle["placements"][0] | null = null;

      for (const p of puzzle.placements) {
        if (foundWords.has(p.word)) continue;
        if (p.word === selectedText || p.word === reversedText) {
          matchedWord = p.word;
          matchedPlacement = p;
          break;
        }
      }

      if (matchedWord && matchedPlacement) {
        const wordCells = getCellsForWord(matchedPlacement);
        const newHighlighted = new Set(highlightedCells);
        wordCells.forEach((c) => newHighlighted.add(cellKey(c.row, c.col)));

        setFoundWords(new Set([...foundWords, matchedWord]));
        setHighlightedCells(newHighlighted);
      }

      setSelectStart(null);
      setSelectionCells(new Set());
    },
    [selectStart, grid, puzzle, foundWords, highlightedCells, gameOver, started, startTimer],
  );

  const newGame = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    const nextIndex = (puzzleIndex + 1) % PUZZLES.length;
    setPuzzleIndex(nextIndex);
    setGrid(buildGrid(PUZZLES[nextIndex]));
    setFoundWords(new Set());
    setHighlightedCells(new Set());
    setSelectStart(null);
    setSelectionCells(new Set());
    setTimer(0);
    setGameOver(false);
    setStarted(false);
  }, [puzzleIndex]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:py-8">
      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="flex-1">
      <Link href="/games" className="mb-4 sm:mb-6 inline-block rounded-xl px-3 py-1.5 text-sm text-body transition-colors hover:bg-surface-hover">
        → חזרה למשחקים
      </Link>

      <h1 className="mb-2 text-2xl sm:text-3xl font-bold text-heading">🔍 חיפוש מילים</h1>
      <p className="mb-6 text-body">מצאו את כל המילים המוסתרות בלוח!</p>

      <div className="mb-4 flex items-center justify-between text-sm text-body">
        <span>
          ✅ נמצאו: <strong className="text-heading">{foundWords.size}</strong> / {puzzle.words.length}
        </span>
        <span>
          ⏱️ <strong className="text-heading">{formatTime(timer)}</strong>
        </span>
      </div>

      <div className="mb-2 overflow-hidden rounded-full bg-edge">
        <div
          className="h-2 rounded-full bg-primary transition-all duration-500"
          style={{
            width: `${(foundWords.size / puzzle.words.length) * 100}%`,
          }}
        />
      </div>

      <div className="flex flex-col gap-6 sm:flex-row">
        <div className="flex-1">
          <div className="mx-auto w-fit rounded-3xl bg-primary-light p-3 sm:p-4">
            <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))` }}>
              {grid.map((row, r) =>
                row.map((letter, c) => {
                  const key = cellKey(r, c);
                  const isFound = highlightedCells.has(key);
                  const isSelected = selectionCells.has(key);
                  const isStart = selectStart?.row === r && selectStart?.col === c;

                  return (
                    <button
                      key={key}
                      onClick={() => handleCellClick(r, c)}
                      className={`flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold transition-all sm:h-9 sm:w-9 sm:text-base ${
                        isFound
                          ? "bg-mint text-white scale-105"
                          : isStart
                            ? "bg-primary text-white ring-2 ring-primary-dark"
                            : isSelected
                              ? "bg-secondary-light text-heading"
                              : "bg-surface text-heading hover:bg-surface-hover hover:scale-105"
                      } ${!isFound ? "cursor-pointer active:scale-95" : ""}`}
                    >
                      {letter}
                    </button>
                  );
                }),
              )}
            </div>
          </div>

          {selectStart && (
            <p className="mt-2 text-center text-xs text-muted">
              לחצו על תא נוסף באותה שורה או עמודה כדי לבחור מילה
            </p>
          )}
        </div>

        <div className="w-full sm:w-44">
          <div className="rounded-2xl bg-surface p-4 shadow-sm">
            <h3 className="mb-3 text-sm font-bold text-heading">📝 מילים למציאה:</h3>
            <ul className="space-y-2">
              {puzzle.words.map((word) => (
                <li
                  key={word}
                  className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-all ${
                    foundWords.has(word)
                      ? "bg-mint-light text-mint line-through"
                      : "bg-primary-light text-heading"
                  }`}
                >
                  <span>{foundWords.has(word) ? "✅" : "🔎"}</span>
                  <span>{word}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {gameOver && (
        <div className="mt-6 animate-pop rounded-2xl sm:rounded-3xl bg-peach-light p-5 sm:p-6 text-center">
          <p className="mb-2 text-3xl">🎉</p>
          <p className="text-2xl font-bold text-heading">מצאתם הכל!</p>
          <p className="mt-2 text-body">זמן: {formatTime(timer)}</p>
          <p className="mt-2 text-lg">
            {timer < 30
              ? "בזק! ⚡"
              : timer < 60
                ? "מהיר מאוד! 🌟"
                : timer < 120
                  ? "כל הכבוד! 👏"
                  : "עבודה יפה! 💪"}
          </p>
          <button
            onClick={newGame}
            className="mt-4 rounded-2xl bg-primary px-6 py-3 font-medium text-white transition-all hover:bg-primary-dark active:scale-95"
          >
            🔄 שחק שוב
          </button>
        </div>
      )}
        </div>
        <div className="w-full lg:w-72 lg:flex-shrink-0">
          <Leaderboard gameId="word-search" personalBest={personalBest} leaderboard={leaderboard} loading={lbLoading} />
        </div>
      </div>
    </div>
  );
}
