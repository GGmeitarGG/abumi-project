import type { Metadata } from "next";
import Link from "next/link";
import { parentTips } from "@/data/content";

export const metadata: Metadata = {
  title: "להורים — אבומי",
  description: "טיפים וכלים פשוטים להורים בזמן שהייה במקלט",
};

export default function ParentsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-8">
        <Link
          href="/"
          className="mb-4 inline-block rounded-xl px-3 py-1.5 text-sm text-body transition-colors hover:bg-surface-hover"
        >
          → חזרה לדף הבית
        </Link>
        <h1 className="text-3xl font-bold text-heading">👨‍👩‍👧 להורים</h1>
        <p className="mt-2 text-body">
          כלים פשוטים ומעשיים שעוזרים בזמן לחץ
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {parentTips.map((tip) => (
          <div
            key={tip.id}
            className="rounded-3xl border border-edge bg-surface p-6 transition-all duration-300 hover:shadow-md"
          >
            <span className="mb-3 block text-3xl">{tip.emoji}</span>
            <h3 className="mb-2 text-lg font-bold text-heading">{tip.title}</h3>
            <p className="text-sm leading-relaxed text-body">{tip.text}</p>
          </div>
        ))}
      </div>

      <section className="mt-10 rounded-3xl bg-lavender p-8">
        <h2 className="mb-4 text-xl font-bold text-heading">
          📞 קווים חמים לסיוע
        </h2>
        <div className="space-y-3 text-sm text-body">
          <div className="flex items-center gap-3 rounded-2xl bg-surface p-4">
            <span className="text-xl">🆘</span>
            <div>
              <p className="font-medium text-heading">ער&quot;ן — עזרה ראשונה נפשית</p>
              <p dir="ltr" className="text-left font-mono">1201</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-2xl bg-surface p-4">
            <span className="text-xl">💛</span>
            <div>
              <p className="font-medium text-heading">נט&quot;ל — קו חירום לילדים ונוער</p>
              <p dir="ltr" className="text-left font-mono">1-800-363-363</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-2xl bg-surface p-4">
            <span className="text-xl">🤝</span>
            <div>
              <p className="font-medium text-heading">משרד הרווחה — מוקד חירום</p>
              <p dir="ltr" className="text-left font-mono">118</p>
            </div>
          </div>
        </div>
      </section>

      <div className="mt-8 rounded-3xl bg-rose-light p-6 text-center">
        <p className="text-lg font-medium text-heading">
          💛 אתם עושים עבודה מדהימה. הילדים שלכם רואים את הכוח שלכם.
        </p>
      </div>
    </div>
  );
}
