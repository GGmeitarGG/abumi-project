"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUser } from "@/hooks/useUser";

const navLinks = [
  { href: "/", label: "בית", emoji: "🏠" },
  { href: "/games", label: "משחקים", emoji: "🎮" },
  { href: "/brain-games", label: "חשיבה", emoji: "🧠" },
  { href: "/challenges", label: "אתגרים", emoji: "🧩" },
  { href: "/gallery", label: "גלריה", emoji: "🖼️" },
  { href: "/coloring", label: "צביעה", emoji: "🎨" },
  { href: "/calm", label: "רוגע", emoji: "🌙" },
  { href: "/parents", label: "הורים", emoji: "👨‍👩‍👧" },
  { href: "/contact", label: "צור קשר", emoji: "📬" },
];

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const { user, logout } = useUser();

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-50 border-b border-edge bg-surface/80 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:h-16">
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-bold text-heading transition-transform hover:scale-105 sm:text-xl"
        >
          <span className="text-xl sm:text-2xl">🏠</span>
          <span>אבומי</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => {
            const isActive =
              pathname === link.href ||
              (link.href !== "/" && pathname.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-xl px-3 py-2 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-primary-light text-primary-dark"
                    : "text-body hover:bg-surface-hover hover:text-heading"
                }`}
              >
                <span className="ml-1">{link.emoji}</span>
                {link.label}
              </Link>
            );
          })}
          <div className="mr-2 flex items-center gap-2">
            {user && (
              <div className="flex items-center gap-2 mr-1">
                {user.isAdmin && (
                  <Link
                    href="/admin"
                    className={`rounded-xl px-3 py-2 text-sm font-medium transition-all duration-200 ${
                      pathname === "/admin"
                        ? "bg-primary-light text-primary-dark"
                        : "text-body hover:bg-surface-hover hover:text-heading"
                    }`}
                  >
                    {"🛡️ ניהול"}
                  </Link>
                )}
                <span className="rounded-full bg-primary-light px-3 py-1 text-xs font-medium text-primary-dark">
                  {user.isAdmin ? "🛡️" : user.isGuest ? "👻" : "👤"} {user.username}
                  {user.isGuest && <span className="mr-1 opacity-70">(אורח)</span>}
                </span>
                <button
                  onClick={logout}
                  className="rounded-lg px-2 py-1 text-xs text-muted transition-colors hover:bg-surface-hover hover:text-heading"
                >
                  יציאה
                </button>
              </div>
            )}
          </div>
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-xl p-2 text-lg text-heading transition-colors hover:bg-surface-hover"
            aria-label="תפריט ניווט"
          >
            {mobileOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <>
          <div
            className="fixed inset-0 top-14 z-40 bg-black/30 md:hidden"
            onClick={() => setMobileOpen(false)}
          />
          <nav className="fixed inset-x-0 top-14 z-50 max-h-[calc(100vh-3.5rem)] overflow-y-auto border-t border-edge bg-surface px-4 pb-6 pt-2 animate-slide-up md:hidden">
            {navLinks.map((link) => {
              const isActive =
                pathname === link.href ||
                (link.href !== "/" && pathname.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`block rounded-xl px-4 py-3 font-medium transition-colors ${
                    isActive
                      ? "bg-primary-light text-primary-dark"
                      : "text-body hover:bg-surface-hover hover:text-heading"
                  }`}
                >
                  <span className="ml-2 text-lg">{link.emoji}</span>
                  {link.label}
                </Link>
              );
            })}
            {user && (
              <>
                {user.isAdmin && (
                  <Link
                    href="/admin"
                    className={`block rounded-xl px-4 py-3 font-medium transition-colors ${
                      pathname === "/admin"
                        ? "bg-primary-light text-primary-dark"
                        : "text-body hover:bg-surface-hover hover:text-heading"
                    }`}
                  >
                    <span className="ml-2 text-lg">{"🛡️"}</span>
                    {"ניהול"}
                  </Link>
                )}
                <div className="mt-2 flex items-center justify-between rounded-xl bg-surface-hover px-4 py-3">
                <span className="text-sm font-medium text-heading">
                  {user.isAdmin ? "🛡️" : user.isGuest ? "👻" : "👤"} {user.username}
                  {user.isGuest && <span className="mr-1 opacity-70">(אורח)</span>}
                </span>
                  <button
                    onClick={logout}
                    className="rounded-lg px-3 py-1 text-sm text-body transition-colors hover:bg-edge"
                  >
                    יציאה
                  </button>
                </div>
              </>
            )}
            {!user && (
              <div className="mt-3 flex gap-2">
                <Link
                  href="/auth/login"
                  className="flex-1 rounded-xl bg-primary py-3 text-center text-sm font-medium text-white transition-all hover:bg-primary-dark"
                >
                  {"🚀 התחברות"}
                </Link>
                <Link
                  href="/auth/register"
                  className="flex-1 rounded-xl border border-edge py-3 text-center text-sm font-medium text-body transition-all hover:bg-surface-hover"
                >
                  {"✨ הרשמה"}
                </Link>
              </div>
            )}
          </nav>
        </>
      )}
    </header>
  );
}
