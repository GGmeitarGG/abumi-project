"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [guestName, setGuestName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"login" | "guest">("login");
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "שגיאה בהתחברות");
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setError("שגיאה בהתחברות");
    } finally {
      setLoading(false);
    }
  };

  const handleGuestLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/guest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: guestName }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "שגיאה בכניסה כאורח");
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setError("שגיאה בכניסה כאורח");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-primary-light via-cream to-page px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <span className="mb-2 block text-5xl">🏠</span>
          <h1 className="text-3xl font-bold text-heading">אבומי</h1>
          <p className="mt-2 text-body">בית דיגיטלי חם במקלט</p>
        </div>

        <div className="mb-4 flex gap-2 rounded-2xl border border-edge bg-surface p-1.5">
          <button
            onClick={() => { setMode("login"); setError(""); }}
            className={`flex-1 rounded-xl py-2.5 text-sm font-medium transition-all ${
              mode === "login"
                ? "bg-primary text-white shadow-sm"
                : "text-body hover:bg-surface-hover"
            }`}
          >
            התחברות
          </button>
          <button
            onClick={() => { setMode("guest"); setError(""); }}
            className={`flex-1 rounded-xl py-2.5 text-sm font-medium transition-all ${
              mode === "guest"
                ? "bg-primary text-white shadow-sm"
                : "text-body hover:bg-surface-hover"
            }`}
          >
            כניסה כאורח
          </button>
        </div>

        {mode === "login" ? (
          <form
            onSubmit={handleSubmit}
            className="rounded-3xl border border-edge bg-surface p-6 shadow-lg"
          >
            <h2 className="mb-6 text-center text-xl font-bold text-heading">
              התחברות
            </h2>

            {error && (
              <div className="mb-4 rounded-2xl bg-rose-light p-3 text-center text-sm font-medium text-heading">
                {error}
              </div>
            )}

            <div className="mb-4">
              <label
                htmlFor="username"
                className="mb-1.5 block text-sm font-medium text-body"
              >
                שם משתמש
              </label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoFocus
                className="w-full rounded-2xl border border-edge bg-page px-4 py-3 text-heading placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/40"
                placeholder="הכניסו שם משתמש"
              />
            </div>

            <div className="mb-6">
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-medium text-body"
              >
                סיסמה
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-2xl border border-edge bg-page px-4 py-3 text-heading placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/40"
                placeholder="הכניסו סיסמה"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-primary py-3 font-medium text-white transition-all hover:bg-primary-dark hover:shadow-md disabled:opacity-60"
            >
              {loading ? "מתחבר..." : "התחבר"}
            </button>

            <p className="mt-4 text-center text-sm text-body">
              אין לכם חשבון?{" "}
              <Link
                href="/auth/register"
                className="font-medium text-primary-dark underline"
              >
                צרו חשבון חדש
              </Link>
            </p>
          </form>
        ) : (
          <form
            onSubmit={handleGuestLogin}
            className="rounded-3xl border border-edge bg-surface p-6 shadow-lg"
          >
            <h2 className="mb-2 text-center text-xl font-bold text-heading">
              כניסה כאורח
            </h2>
            <p className="mb-6 text-center text-sm text-muted">
              בחרו שם זמני - ברגע שתצאו, החשבון ייעלם
            </p>

            {error && (
              <div className="mb-4 rounded-2xl bg-rose-light p-3 text-center text-sm font-medium text-heading">
                {error}
              </div>
            )}

            <div className="mb-6">
              <label
                htmlFor="guestName"
                className="mb-1.5 block text-sm font-medium text-body"
              >
                איך לקרוא לך?
              </label>
              <input
                id="guestName"
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                required
                autoFocus
                maxLength={20}
                className="w-full rounded-2xl border border-edge bg-page px-4 py-3 text-heading placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/40"
                placeholder="הכניסו שם"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-primary py-3 font-medium text-white transition-all hover:bg-primary-dark hover:shadow-md disabled:opacity-60"
            >
              {loading ? "נכנס..." : "היכנס כאורח"}
            </button>

            <p className="mt-4 text-center text-sm text-muted">
              כאורח לא ניתן לשמור היסטוריה בין כניסות
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
