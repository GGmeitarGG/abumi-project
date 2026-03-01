"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";

interface Reason {
  id: string;
  label: string;
}

export default function ContactPage() {
  const [reasons, setReasons] = useState<Reason[]>([]);
  const [reasonsLoading, setReasonsLoading] = useState(true);

  const [selectedReason, setSelectedReason] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [imageData, setImageData] = useState<string | null>(null);
  const [imageName, setImageName] = useState("");

  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/contact-reasons")
      .then((res) => res.json())
      .then((data) => setReasons(data.reasons || []))
      .catch(() => {})
      .finally(() => setReasonsLoading(false));
  }, []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError("התמונה גדולה מדי (מקסימום 5MB)");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setImageData(reader.result as string);
      setImageName(file.name);
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImageData(null);
    setImageName("");
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!selectedReason || !name.trim() || !message.trim()) {
      setError("יש למלא את כל השדות");
      return;
    }

    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reasonId: selectedReason,
          name: name.trim(),
          message: message.trim(),
          imageData,
        }),
      });

      if (res.ok) {
        setSent(true);
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "שגיאה בשליחת הפנייה");
      }
    } catch {
      setError("שגיאה בשליחת הפנייה");
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-mint-light">
          <span className="text-5xl">✓</span>
        </div>
        <h1 className="mb-3 text-3xl font-bold text-heading">הפנייה נשלחה בהצלחה!</h1>
        <p className="mb-8 text-body">
          תודה שפנית אלינו. נקרא את ההודעה שלך בהקדם.
        </p>
        <div className="flex justify-center gap-3">
          <Link
            href="/"
            className="rounded-2xl bg-primary px-6 py-3 font-medium text-white transition-all hover:bg-primary-dark active:scale-95"
          >
            חזרה לדף הבית
          </Link>
          <button
            onClick={() => {
              setSent(false);
              setSelectedReason("");
              setName("");
              setMessage("");
              setImageData(null);
              setImageName("");
            }}
            className="rounded-2xl border border-edge px-6 py-3 font-medium text-body transition-all hover:bg-surface-hover"
          >
            שליחת פנייה נוספת
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:py-12">
      <Link
        href="/"
        className="mb-4 inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-sm text-body transition-colors hover:bg-surface-hover hover:text-heading"
      >
        ← חזרה לדף הבית
      </Link>

      <div className="mb-8 text-center">
        <div className="mb-4 text-5xl">📬</div>
        <h1 className="text-3xl font-bold text-heading sm:text-4xl">צור קשר</h1>
        <p className="mt-2 text-body">
          יש לך שאלה, הצעה, או בעיה? נשמח לשמוע ממך!
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-3xl border border-edge bg-surface p-5 sm:p-8"
      >
        <div>
          <label className="mb-2 block text-sm font-medium text-heading">
            סיבת הפנייה
          </label>
          {reasonsLoading ? (
            <div className="h-12 animate-pulse rounded-2xl bg-surface-hover" />
          ) : (
            <select
              value={selectedReason}
              onChange={(e) => setSelectedReason(e.target.value)}
              className="w-full appearance-none rounded-2xl border border-edge bg-page px-4 py-3 text-heading focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              <option value="">בחרו סיבה...</option>
              {reasons.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
          )}
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-heading">
            שם
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="איך קוראים לך?"
            maxLength={50}
            className="w-full rounded-2xl border border-edge bg-page px-4 py-3 text-heading placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-heading">
            הודעה
          </label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="ספרו לנו מה קורה..."
            maxLength={2000}
            rows={5}
            className="w-full resize-none rounded-2xl border border-edge bg-page px-4 py-3 text-heading placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
          <div className="mt-1 text-left text-xs text-muted">
            {message.length}/2000
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-heading">
            תמונה (אופציונלי)
          </label>
          {imageData ? (
            <div className="flex items-center gap-3 rounded-2xl border border-edge bg-page p-3">
              <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl bg-white">
                <img
                  src={imageData}
                  alt="תצוגה מקדימה"
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-heading">
                  {imageName}
                </p>
                <p className="text-xs text-muted">לחצו X להסרה</p>
              </div>
              <button
                type="button"
                onClick={removeImage}
                className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-rose-light text-sm text-rose transition-colors hover:bg-rose/20"
              >
                ✕
              </button>
            </div>
          ) : (
            <label className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-edge px-6 py-6 transition-colors hover:border-primary hover:bg-primary-light/20">
              <span className="text-3xl">📷</span>
              <span className="text-sm text-body">
                לחצו להעלאת תמונה
              </span>
              <span className="text-xs text-muted">עד 5MB</span>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>
          )}
        </div>

        {error && (
          <div className="rounded-2xl bg-rose-light px-4 py-3 text-sm font-medium text-rose">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={sending}
          className="w-full rounded-2xl bg-primary py-3.5 text-base font-bold text-white transition-all hover:bg-primary-dark active:scale-[0.98] disabled:opacity-50"
        >
          {sending ? "שולח..." : "📨 שלח פנייה"}
        </button>
      </form>
    </div>
  );
}
