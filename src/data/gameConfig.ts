export interface GameConfig {
  id: string;
  name: string;
  emoji: string;
  unit: string;
  direction: "higher" | "lower";
}

export const GAME_CONFIGS: Record<string, GameConfig> = {
  "tic-tac-toe": { id: "tic-tac-toe", name: "איקס עיגול", emoji: "❌", unit: "ניצחונות", direction: "higher" },
  "word-guess": { id: "word-guess", name: "נחש מילה", emoji: "📝", unit: "ניצחונות", direction: "higher" },
  snake: { id: "snake", name: "נחש", emoji: "🐍", unit: "נקודות", direction: "higher" },
  "whack-a-mole": { id: "whack-a-mole", name: "הכה בחפרפרת", emoji: "🔨", unit: "פגיעות", direction: "higher" },
  "math-quiz": { id: "math-quiz", name: "חידון חשבון", emoji: "🔢", unit: "נכונות", direction: "higher" },
  simon: { id: "simon", name: "סיימון", emoji: "🎵", unit: "שלב", direction: "higher" },
  "puzzle-15": { id: "puzzle-15", name: "פאזל 15", emoji: "🧩", unit: "מהלכים", direction: "lower" },
  "bubble-pop": { id: "bubble-pop", name: "בועות", emoji: "🫧", unit: "בועות", direction: "higher" },
  "emoji-catch": { id: "emoji-catch", name: "תפוס אימוג׳י", emoji: "🧺", unit: "נתפסו", direction: "higher" },
  "color-match": { id: "color-match", name: "צבעים", emoji: "🎨", unit: "נכונות", direction: "higher" },
  memory: { id: "memory", name: "זיכרון", emoji: "🧩", unit: "מהלכים", direction: "lower" },
  reaction: { id: "reaction", name: "תגובה", emoji: "⚡", unit: "ms", direction: "lower" },
  "click-speed": { id: "click-speed", name: "מהירות לחיצה", emoji: "👆", unit: "CPS", direction: "higher" },
  "flag-quiz": { id: "flag-quiz", name: "חידון דגלים", emoji: "🏳️", unit: "נכונות", direction: "higher" },
  "true-or-false": { id: "true-or-false", name: "נכון/לא נכון", emoji: "✅", unit: "נכונות", direction: "higher" },
  "emoji-quiz": { id: "emoji-quiz", name: "חידון אימוג׳ים", emoji: "🤔", unit: "נכונות", direction: "higher" },
  trivia: { id: "trivia", name: "טריוויה", emoji: "🏆", unit: "נכונות", direction: "higher" },
  "number-sequence": { id: "number-sequence", name: "סדרות מספרים", emoji: "🔣", unit: "נכונות", direction: "higher" },
  "odd-one-out": { id: "odd-one-out", name: "מי לא שייך", emoji: "🔍", unit: "נכונות", direction: "higher" },
  "word-scramble": { id: "word-scramble", name: "ערבוב אותיות", emoji: "🔤", unit: "מילים", direction: "higher" },
  "pair-match": { id: "pair-match", name: "התאמת זוגות", emoji: "🔗", unit: "שניות", direction: "lower" },
  "rock-paper-scissors": { id: "rock-paper-scissors", name: "אבן נייר ומספריים", emoji: "✊", unit: "ניצחונות", direction: "higher" },
  "connect-four": { id: "connect-four", name: "4 בשורה", emoji: "🔴", unit: "ניצחונות", direction: "higher" },
  "catch-stars": { id: "catch-stars", name: "תפוס כוכבים", emoji: "⭐", unit: "כוכבים", direction: "higher" },
  "word-search": { id: "word-search", name: "חיפוש מילים", emoji: "🔎", unit: "שניות", direction: "lower" },
  maze: { id: "maze", name: "מבוך", emoji: "🏁", unit: "שניות", direction: "lower" },
  "quick-math": { id: "quick-math", name: "חישוב מהיר", emoji: "🧮", unit: "נכונות", direction: "higher" },
  "sequence-memory": { id: "sequence-memory", name: "זכרון רצפים", emoji: "💭", unit: "שלב", direction: "higher" },
};

export function formatScore(gameId: string, score: number): string {
  const config = GAME_CONFIGS[gameId];
  if (!config) return String(score);

  if (gameId === "click-speed") {
    return `${score.toFixed(1)} ${config.unit}`;
  }
  if (gameId === "reaction") {
    return `${Math.round(score)}${config.unit}`;
  }
  return `${Math.round(score)} ${config.unit}`;
}
