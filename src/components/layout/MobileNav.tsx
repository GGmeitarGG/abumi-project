"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/", label: "בית", emoji: "🏠" },
  { href: "/games", label: "משחקים", emoji: "🎮" },
  { href: "/brain-games", label: "חשיבה", emoji: "🧠" },
  { href: "/challenges", label: "אתגרים", emoji: "🧩" },
  { href: "/coloring", label: "צביעה", emoji: "🎨" },
  { href: "/calm", label: "רוגע", emoji: "🌙" },
  { href: "/contact", label: "צור קשר", emoji: "📬" },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-edge bg-surface/95 backdrop-blur-xl md:hidden safe-bottom">
      <div className="flex items-stretch justify-around">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-1 flex-col items-center gap-0.5 py-2 pt-2.5 text-center transition-colors ${
                isActive
                  ? "text-primary-dark"
                  : "text-muted"
              }`}
            >
              <span className={`text-xl leading-none transition-transform ${isActive ? "scale-110" : ""}`}>
                {item.emoji}
              </span>
              <span className={`text-[10px] font-medium leading-tight ${isActive ? "text-primary-dark" : ""}`}>
                {item.label}
              </span>
              {isActive && (
                <span className="absolute top-0 h-0.5 w-8 rounded-full bg-primary" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
