"use client";

import { useState, useEffect, useCallback } from "react";

interface QuestionItem {
  id: string;
  gameType: string;
  data: Record<string, unknown>;
  createdAt: string;
}

interface GameConfigItem {
  gameType: string;
  questionCount: number;
}

const GAME_TYPES = [
  { id: "trivia", label: "טריוויה", icon: "🧠" },
  { id: "true-or-false", label: "נכון או לא", icon: "⚡" },
  { id: "emoji-quiz", label: "חידון אמוג׳י", icon: "😀" },
  { id: "word-guess", label: "ניחוש מילים", icon: "📝" },
  { id: "odd-one-out", label: "מי לא שייך", icon: "🔍" },
] as const;

type GameType = (typeof GAME_TYPES)[number]["id"];

interface Props {
  addToast: (message: string, type: "success" | "error" | "info") => void;
}

export default function QuestionsManager({ addToast }: Props) {
  const [selectedGame, setSelectedGame] = useState<GameType>("trivia");
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [config, setConfig] = useState<GameConfigItem>({ gameType: "trivia", questionCount: 15 });
  const [countInput, setCountInput] = useState("15");
  const [savingConfig, setSavingConfig] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<QuestionItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Form state for each game type
  const [triviaForm, setTriviaForm] = useState({ question: "", options: ["", "", "", ""], answer: "", difficulty: "קל", category: "🧠 ידע כללי" });
  const [tfForm, setTfForm] = useState({ statement: "", isTrue: true, explanation: "" });
  const [emojiForm, setEmojiForm] = useState({ emojis: "", answer: "", options: ["", "", "", ""] });
  const [wordForm, setWordForm] = useState({ word: "", hint: "" });
  const [oddForm, setOddForm] = useState({
    category: "",
    items: [{ emoji: "", label: "" }, { emoji: "", label: "" }, { emoji: "", label: "" }],
    odd: { emoji: "", label: "" },
    explanation: "",
  });

  const fetchQuestions = useCallback(async (gameType: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/questions?gameType=${gameType}`);
      if (res.ok) {
        const data = await res.json();
        setQuestions(data.questions);
      } else {
        addToast("שגיאה בטעינת השאלות", "error");
      }
    } catch {
      addToast("שגיאה בטעינת השאלות", "error");
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  const fetchConfig = useCallback(async (gameType: string) => {
    try {
      const res = await fetch(`/api/admin/game-config?gameType=${gameType}`);
      if (res.ok) {
        const data = await res.json();
        setConfig(data.config);
        setCountInput(String(data.config.questionCount));
      }
    } catch { /* non-critical */ }
  }, []);

  useEffect(() => {
    fetchQuestions(selectedGame);
    fetchConfig(selectedGame);
  }, [selectedGame, fetchQuestions, fetchConfig]);

  const handleSaveConfig = async () => {
    const count = parseInt(countInput);
    if (isNaN(count) || count < 1) {
      addToast("מספר לא תקין", "error");
      return;
    }
    setSavingConfig(true);
    try {
      const res = await fetch("/api/admin/game-config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameType: selectedGame, questionCount: count }),
      });
      if (res.ok) {
        setConfig((prev) => ({ ...prev, questionCount: count }));
        addToast("כמות השאלות נשמרה", "success");
      } else {
        addToast("שגיאה בשמירת ההגדרה", "error");
      }
    } catch {
      addToast("שגיאה בשמירת ההגדרה", "error");
    } finally {
      setSavingConfig(false);
    }
  };

  const handleSeedDefaults = async () => {
    setSeeding(true);
    try {
      const res = await fetch("/api/admin/questions/seed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameType: selectedGame }),
      });
      if (res.ok) {
        const data = await res.json();
        addToast(`יובאו ${data.count} שאלות ברירת מחדל`, "success");
        fetchQuestions(selectedGame);
        fetchConfig(selectedGame);
      } else {
        const data = await res.json().catch(() => ({}));
        addToast(data.error || "שגיאה בייבוא", "error");
      }
    } catch {
      addToast("שגיאה בייבוא שאלות ברירת מחדל", "error");
    } finally {
      setSeeding(false);
    }
  };

  const getFormData = (): Record<string, unknown> | null => {
    switch (selectedGame) {
      case "trivia": {
        if (!triviaForm.question.trim() || !triviaForm.answer.trim() || triviaForm.options.some((o) => !o.trim())) {
          addToast("יש למלא את כל השדות", "error");
          return null;
        }
        return { ...triviaForm, options: triviaForm.options.map((o) => o.trim()), question: triviaForm.question.trim(), answer: triviaForm.answer.trim() };
      }
      case "true-or-false": {
        if (!tfForm.statement.trim() || !tfForm.explanation.trim()) {
          addToast("יש למלא את כל השדות", "error");
          return null;
        }
        return { ...tfForm, statement: tfForm.statement.trim(), explanation: tfForm.explanation.trim() };
      }
      case "emoji-quiz": {
        if (!emojiForm.emojis.trim() || !emojiForm.answer.trim() || emojiForm.options.some((o) => !o.trim())) {
          addToast("יש למלא את כל השדות", "error");
          return null;
        }
        return { ...emojiForm, options: emojiForm.options.map((o) => o.trim()), emojis: emojiForm.emojis.trim(), answer: emojiForm.answer.trim() };
      }
      case "word-guess": {
        if (!wordForm.word.trim() || !wordForm.hint.trim()) {
          addToast("יש למלא את כל השדות", "error");
          return null;
        }
        return { word: wordForm.word.trim(), hint: wordForm.hint.trim() };
      }
      case "odd-one-out": {
        if (!oddForm.category.trim() || !oddForm.explanation.trim() || oddForm.items.some((i) => !i.emoji.trim() || !i.label.trim()) || !oddForm.odd.emoji.trim() || !oddForm.odd.label.trim()) {
          addToast("יש למלא את כל השדות", "error");
          return null;
        }
        return {
          category: oddForm.category.trim(),
          items: oddForm.items.map((i) => ({ emoji: i.emoji.trim(), label: i.label.trim() })),
          odd: { emoji: oddForm.odd.emoji.trim(), label: oddForm.odd.label.trim() },
          explanation: oddForm.explanation.trim(),
        };
      }
    }
  };

  const resetForm = () => {
    setTriviaForm({ question: "", options: ["", "", "", ""], answer: "", difficulty: "קל", category: "🧠 ידע כללי" });
    setTfForm({ statement: "", isTrue: true, explanation: "" });
    setEmojiForm({ emojis: "", answer: "", options: ["", "", "", ""] });
    setWordForm({ word: "", hint: "" });
    setOddForm({ category: "", items: [{ emoji: "", label: "" }, { emoji: "", label: "" }, { emoji: "", label: "" }], odd: { emoji: "", label: "" }, explanation: "" });
    setEditingId(null);
    setShowForm(false);
  };

  const loadIntoForm = (q: QuestionItem) => {
    const d = q.data;
    setEditingId(q.id);
    setShowForm(true);
    switch (selectedGame) {
      case "trivia":
        setTriviaForm({
          question: (d.question as string) || "",
          options: (d.options as string[]) || ["", "", "", ""],
          answer: (d.answer as string) || "",
          difficulty: (d.difficulty as string) || "קל",
          category: (d.category as string) || "🧠 ידע כללי",
        });
        break;
      case "true-or-false":
        setTfForm({
          statement: (d.statement as string) || "",
          isTrue: d.isTrue as boolean ?? true,
          explanation: (d.explanation as string) || "",
        });
        break;
      case "emoji-quiz":
        setEmojiForm({
          emojis: (d.emojis as string) || "",
          answer: (d.answer as string) || "",
          options: (d.options as string[]) || ["", "", "", ""],
        });
        break;
      case "word-guess":
        setWordForm({
          word: (d.word as string) || "",
          hint: (d.hint as string) || "",
        });
        break;
      case "odd-one-out":
        setOddForm({
          category: (d.category as string) || "",
          items: (d.items as Array<{ emoji: string; label: string }>) || [{ emoji: "", label: "" }, { emoji: "", label: "" }, { emoji: "", label: "" }],
          odd: (d.odd as { emoji: string; label: string }) || { emoji: "", label: "" },
          explanation: (d.explanation as string) || "",
        });
        break;
    }
  };

  const handleSubmit = async () => {
    const data = getFormData();
    if (!data) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/questions", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingId ? { id: editingId, data } : { gameType: selectedGame, data }),
      });
      if (res.ok) {
        addToast(editingId ? "השאלה עודכנה" : "השאלה נוספה", "success");
        resetForm();
        fetchQuestions(selectedGame);
      } else {
        addToast("שגיאה בשמירת השאלה", "error");
      }
    } catch {
      addToast("שגיאה בשמירת השאלה", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (q: QuestionItem) => {
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/questions?id=${q.id}`, { method: "DELETE" });
      if (res.ok) {
        setQuestions((prev) => prev.filter((x) => x.id !== q.id));
        setDeleteConfirm(null);
        addToast("השאלה נמחקה", "success");
      } else {
        addToast("שגיאה במחיקת השאלה", "error");
      }
    } catch {
      addToast("שגיאה במחיקת השאלה", "error");
    } finally {
      setDeleting(false);
    }
  };

  const getQuestionPreview = (q: QuestionItem): string => {
    const d = q.data;
    switch (q.gameType) {
      case "trivia": return (d.question as string) || "שאלה";
      case "true-or-false": return (d.statement as string) || "טענה";
      case "emoji-quiz": return `${d.emojis} → ${d.answer}`;
      case "word-guess": return `${d.word} (${d.hint})`;
      case "odd-one-out": return `${d.category}: מי לא שייך?`;
      default: return "שאלה";
    }
  };

  const gameLabel = GAME_TYPES.find((g) => g.id === selectedGame)?.label || "";

  const inputClass = "w-full rounded-xl border border-edge bg-page px-4 py-2.5 text-heading placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/40";
  const labelClass = "mb-1.5 block text-sm font-medium text-heading";

  return (
    <div>
      {/* Game Type Selector */}
      <div className="mb-4 flex flex-wrap gap-2">
        {GAME_TYPES.map((game) => (
          <button
            key={game.id}
            onClick={() => { setSelectedGame(game.id); resetForm(); }}
            className={`rounded-xl px-3 py-2 text-sm font-medium transition-all ${
              selectedGame === game.id
                ? "bg-primary text-white shadow-md"
                : "border border-edge bg-surface text-body hover:bg-surface-hover"
            }`}
          >
            {game.icon} {game.label}
          </button>
        ))}
      </div>

      {/* Config: Question Count */}
      <div className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl border border-edge bg-surface p-4">
        <span className="text-sm font-medium text-heading">כמות שאלות במשחק:</span>
        <input
          type="number"
          min={1}
          max={200}
          value={countInput}
          onChange={(e) => setCountInput(e.target.value)}
          className="w-20 rounded-xl border border-edge bg-page px-3 py-2 text-center text-sm text-heading focus:outline-none focus:ring-2 focus:ring-primary/40"
        />
        <button
          onClick={handleSaveConfig}
          disabled={savingConfig}
          className="rounded-xl bg-primary px-4 py-2 text-sm font-medium text-white transition-all hover:bg-primary-dark active:scale-95 disabled:opacity-50"
        >
          {savingConfig ? "שומר..." : "💾 שמור"}
        </button>
        <span className="text-xs text-muted">
          (מתוך {questions.length} שאלות קיימות, ייבחרו {config.questionCount} באקראי)
        </span>
      </div>

      {/* Action Buttons */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs text-muted">{questions.length} שאלות ב{gameLabel}</div>
        <div className="flex gap-2">
          {questions.length === 0 && (
            <button
              onClick={handleSeedDefaults}
              disabled={seeding}
              className="rounded-xl border border-edge bg-surface px-4 py-2 text-sm font-medium text-body transition-all hover:bg-surface-hover active:scale-95 disabled:opacity-50"
            >
              {seeding ? "מייבא..." : "📥 ייבוא שאלות ברירת מחדל"}
            </button>
          )}
          {!showForm && (
            <button
              onClick={() => { resetForm(); setShowForm(true); }}
              className="rounded-xl bg-primary px-4 py-2 text-sm font-medium text-white transition-all hover:bg-primary-dark active:scale-95"
            >
              + הוסף שאלה
            </button>
          )}
        </div>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <div className="mb-6 rounded-3xl border border-edge bg-surface p-5 sm:p-6">
          <h3 className="mb-4 text-lg font-bold text-heading">
            {editingId ? "✏️ עריכת שאלה" : "➕ שאלה חדשה"} — {gameLabel}
          </h3>

          <div className="space-y-4">
            {/* Trivia Form */}
            {selectedGame === "trivia" && (
              <>
                <div>
                  <label className={labelClass}>שאלה</label>
                  <input type="text" value={triviaForm.question} onChange={(e) => setTriviaForm((f) => ({ ...f, question: e.target.value }))} placeholder="לדוגמה: מהי בירת צרפת?" className={inputClass} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {triviaForm.options.map((opt, i) => (
                    <div key={i}>
                      <label className={labelClass}>תשובה {i + 1}</label>
                      <input type="text" value={opt} onChange={(e) => { const opts = [...triviaForm.options]; opts[i] = e.target.value; setTriviaForm((f) => ({ ...f, options: opts })); }} placeholder={`אפשרות ${i + 1}`} className={inputClass} />
                    </div>
                  ))}
                </div>
                <div>
                  <label className={labelClass}>תשובה נכונה</label>
                  <select value={triviaForm.answer} onChange={(e) => setTriviaForm((f) => ({ ...f, answer: e.target.value }))} className={inputClass}>
                    <option value="">בחר תשובה נכונה</option>
                    {triviaForm.options.filter(Boolean).map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>רמת קושי</label>
                    <select value={triviaForm.difficulty} onChange={(e) => setTriviaForm((f) => ({ ...f, difficulty: e.target.value }))} className={inputClass}>
                      <option value="קל">קל</option>
                      <option value="בינוני">בינוני</option>
                      <option value="קשה">קשה</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>קטגוריה</label>
                    <select value={triviaForm.category} onChange={(e) => setTriviaForm((f) => ({ ...f, category: e.target.value }))} className={inputClass}>
                      <option value="🧠 ידע כללי">🧠 ידע כללי</option>
                      <option value="🔬 מדע">🔬 מדע</option>
                      <option value="🌍 גיאוגרפיה">🌍 גיאוגרפיה</option>
                      <option value="🐾 חיות">🐾 חיות</option>
                      <option value="📚 היסטוריה">📚 היסטוריה</option>
                    </select>
                  </div>
                </div>
              </>
            )}

            {/* True or False Form */}
            {selectedGame === "true-or-false" && (
              <>
                <div>
                  <label className={labelClass}>טענה</label>
                  <input type="text" value={tfForm.statement} onChange={(e) => setTfForm((f) => ({ ...f, statement: e.target.value }))} placeholder="לדוגמה: לדולפינים יש שמות" className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>האם נכון?</label>
                  <div className="flex gap-3">
                    <button onClick={() => setTfForm((f) => ({ ...f, isTrue: true }))} className={`flex-1 rounded-xl border-2 py-3 text-sm font-bold transition-all ${tfForm.isTrue ? "border-green-400 bg-mint-light text-heading" : "border-edge bg-surface text-body"}`}>
                      נכון ✅
                    </button>
                    <button onClick={() => setTfForm((f) => ({ ...f, isTrue: false }))} className={`flex-1 rounded-xl border-2 py-3 text-sm font-bold transition-all ${!tfForm.isTrue ? "border-red-400 bg-rose-light text-heading" : "border-edge bg-surface text-body"}`}>
                      לא נכון ❌
                    </button>
                  </div>
                </div>
                <div>
                  <label className={labelClass}>הסבר</label>
                  <input type="text" value={tfForm.explanation} onChange={(e) => setTfForm((f) => ({ ...f, explanation: e.target.value }))} placeholder="הסבר קצר לתשובה..." className={inputClass} />
                </div>
              </>
            )}

            {/* Emoji Quiz Form */}
            {selectedGame === "emoji-quiz" && (
              <>
                <div>
                  <label className={labelClass}>אמוג׳ים</label>
                  <input type="text" value={emojiForm.emojis} onChange={(e) => setEmojiForm((f) => ({ ...f, emojis: e.target.value }))} placeholder="לדוגמה: 🦁👑" className={inputClass} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {emojiForm.options.map((opt, i) => (
                    <div key={i}>
                      <label className={labelClass}>אפשרות {i + 1}</label>
                      <input type="text" value={opt} onChange={(e) => { const opts = [...emojiForm.options]; opts[i] = e.target.value; setEmojiForm((f) => ({ ...f, options: opts })); }} placeholder={`אפשרות ${i + 1}`} className={inputClass} />
                    </div>
                  ))}
                </div>
                <div>
                  <label className={labelClass}>תשובה נכונה</label>
                  <select value={emojiForm.answer} onChange={(e) => setEmojiForm((f) => ({ ...f, answer: e.target.value }))} className={inputClass}>
                    <option value="">בחר תשובה נכונה</option>
                    {emojiForm.options.filter(Boolean).map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
              </>
            )}

            {/* Word Guess Form */}
            {selectedGame === "word-guess" && (
              <>
                <div>
                  <label className={labelClass}>מילה</label>
                  <input type="text" value={wordForm.word} onChange={(e) => setWordForm((f) => ({ ...f, word: e.target.value }))} placeholder="לדוגמה: שמש" className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>רמז</label>
                  <input type="text" value={wordForm.hint} onChange={(e) => setWordForm((f) => ({ ...f, hint: e.target.value }))} placeholder="לדוגמה: מאירה ביום" className={inputClass} />
                </div>
              </>
            )}

            {/* Odd One Out Form */}
            {selectedGame === "odd-one-out" && (
              <>
                <div>
                  <label className={labelClass}>קטגוריה</label>
                  <input type="text" value={oddForm.category} onChange={(e) => setOddForm((f) => ({ ...f, category: e.target.value }))} placeholder="לדוגמה: פירות" className={inputClass} />
                </div>
                <div className="space-y-3">
                  <label className={labelClass}>פריטים שייכים (3)</label>
                  {oddForm.items.map((item, i) => (
                    <div key={i} className="grid grid-cols-2 gap-2">
                      <input type="text" value={item.emoji} onChange={(e) => { const items = [...oddForm.items]; items[i] = { ...items[i], emoji: e.target.value }; setOddForm((f) => ({ ...f, items })); }} placeholder="אמוג׳י" className={inputClass} />
                      <input type="text" value={item.label} onChange={(e) => { const items = [...oddForm.items]; items[i] = { ...items[i], label: e.target.value }; setOddForm((f) => ({ ...f, items })); }} placeholder="שם" className={inputClass} />
                    </div>
                  ))}
                </div>
                <div>
                  <label className={labelClass}>פריט שלא שייך</label>
                  <div className="grid grid-cols-2 gap-2">
                    <input type="text" value={oddForm.odd.emoji} onChange={(e) => setOddForm((f) => ({ ...f, odd: { ...f.odd, emoji: e.target.value } }))} placeholder="אמוג׳י" className={inputClass} />
                    <input type="text" value={oddForm.odd.label} onChange={(e) => setOddForm((f) => ({ ...f, odd: { ...f.odd, label: e.target.value } }))} placeholder="שם" className={inputClass} />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>הסבר</label>
                  <input type="text" value={oddForm.explanation} onChange={(e) => setOddForm((f) => ({ ...f, explanation: e.target.value }))} placeholder="לדוגמה: מכונית אינה פרי" className={inputClass} />
                </div>
              </>
            )}

            {/* Submit / Cancel */}
            <div className="flex items-center gap-3 pt-2">
              <button onClick={handleSubmit} disabled={saving} className="rounded-xl bg-primary px-6 py-2.5 text-sm font-medium text-white transition-all hover:bg-primary-dark active:scale-95 disabled:opacity-50">
                {saving ? "שומר..." : editingId ? "💾 שמור שינויים" : "✓ הוסף שאלה"}
              </button>
              <button onClick={resetForm} className="rounded-xl border border-edge px-4 py-2.5 text-sm text-body transition-colors hover:bg-surface-hover">
                ביטול
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Questions List */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-2xl bg-surface-hover" />
          ))}
        </div>
      ) : questions.length > 0 ? (
        <div className="space-y-2">
          {questions.map((q, idx) => (
            <div key={q.id} className="flex items-center gap-3 rounded-2xl border border-edge bg-surface p-3 transition-all hover:shadow-md">
              <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary-light text-xs font-bold text-primary-dark">
                {idx + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-heading">
                  {getQuestionPreview(q)}
                </p>
                {selectedGame === "trivia" && (
                  <p className="text-xs text-muted">
                    {q.data.difficulty as string} · {q.data.category as string} · תשובה: {q.data.answer as string}
                  </p>
                )}
                {selectedGame === "true-or-false" && (
                  <p className="text-xs text-muted">
                    {(q.data.isTrue as boolean) ? "✅ נכון" : "❌ לא נכון"} · {q.data.explanation as string}
                  </p>
                )}
                {selectedGame === "emoji-quiz" && (
                  <p className="text-xs text-muted">תשובה: {q.data.answer as string}</p>
                )}
                {selectedGame === "word-guess" && (
                  <p className="text-xs text-muted">רמז: {q.data.hint as string}</p>
                )}
                {selectedGame === "odd-one-out" && (
                  <p className="text-xs text-muted">
                    {((q.data.items as Array<{ emoji: string }>)?.map((i) => i.emoji).join(" ") || "")} + {(q.data.odd as { emoji: string })?.emoji} · {q.data.explanation as string}
                  </p>
                )}
              </div>
              <div className="flex flex-shrink-0 items-center gap-1">
                <button onClick={() => loadIntoForm(q)} className="rounded-xl px-2 py-1.5 text-xs text-body transition-colors hover:bg-primary-light hover:text-primary-dark" title="ערוך">
                  ✏️
                </button>
                <button onClick={() => setDeleteConfirm(q)} className="rounded-xl px-2 py-1.5 text-xs text-body transition-colors hover:bg-rose-light hover:text-rose" title="מחק">
                  🗑️
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-3xl bg-surface-hover py-16 text-center">
          <span className="mb-4 block text-5xl">{GAME_TYPES.find((g) => g.id === selectedGame)?.icon}</span>
          <p className="text-xl font-bold text-heading">אין שאלות</p>
          <p className="mt-2 text-body">לחצו &quot;ייבוא שאלות ברירת מחדל&quot; או &quot;הוסף שאלה&quot;</p>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 p-4 animate-fade-in"
          onClick={(e) => { if (e.target === e.currentTarget && !deleting) setDeleteConfirm(null); }}
        >
          <div className="w-full max-w-sm rounded-3xl bg-surface p-6 animate-pop">
            <div className="mb-4 text-center">
              <span className="mb-2 block text-5xl">🗑️</span>
              <h3 className="text-xl font-bold text-heading">מחיקת שאלה</h3>
              <p className="mt-2 text-sm text-body">
                בטוח שרוצה למחוק את השאלה?
              </p>
              <p className="mt-1 text-xs text-muted">הפעולה לא ניתנת לביטול</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => handleDelete(deleteConfirm)}
                disabled={deleting}
                className="flex-1 rounded-2xl bg-red-500 py-3 font-medium text-white transition-all hover:bg-red-600 active:scale-95 disabled:opacity-50"
              >
                {deleting ? "מוחק..." : "🗑️ כן, מחק"}
              </button>
              <button
                onClick={() => setDeleteConfirm(null)}
                disabled={deleting}
                className="rounded-2xl border border-edge bg-surface px-5 py-3 font-medium text-body transition-colors hover:bg-surface-hover"
              >
                ביטול
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
