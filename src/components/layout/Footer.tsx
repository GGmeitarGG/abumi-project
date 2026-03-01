import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-edge bg-surface px-4 py-6 pb-24 md:py-8 md:pb-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-4 flex flex-wrap justify-center gap-3 text-sm sm:gap-4">
          <Link href="/games" className="text-body transition-colors hover:text-heading">{"🎮 משחקים"}</Link>
          <Link href="/brain-games" className="text-body transition-colors hover:text-heading">{"🧠 חשיבה"}</Link>
          <Link href="/gallery" className="text-body transition-colors hover:text-heading">{"🖼️ גלריה"}</Link>
          <Link href="/coloring" className="text-body transition-colors hover:text-heading">{"🎨 צביעה"}</Link>
          <Link href="/calm" className="text-body transition-colors hover:text-heading">{"🌙 רוגע"}</Link>
          <Link href="/parents" className="text-body transition-colors hover:text-heading">{"👨‍👩‍👧 הורים"}</Link>
        </div>
        <div className="text-center">
          <p className="text-base sm:text-lg">
            {"נבנה באהבה 💛 עבור ילדים ומשפחות במקלט"}
          </p>
          <p className="mt-1.5 text-xs text-muted sm:text-sm">
            {"כל התכנים נבחרו בקפידה ובטוחים לצפייה · ללא פרסומות"}
          </p>
        </div>
      </div>
    </footer>
  );
}
