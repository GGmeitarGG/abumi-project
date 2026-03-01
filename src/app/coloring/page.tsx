import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { DrawingCanvas } from "@/components/coloring/DrawingCanvas";

export const metadata: Metadata = {
  title: "דפי צביעה — אבומי",
  description: "ציור חופשי וצביעה רגועה לילדים ומשפחות",
};

export default function ColoringPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-8">
        <Link
          href="/"
          className="mb-4 inline-block rounded-xl px-3 py-1.5 text-sm text-body transition-colors hover:bg-surface-hover"
        >
          → חזרה לדף הבית
        </Link>
        <h1 className="text-3xl font-bold text-heading">🎨 דפי צביעה</h1>
        <p className="mt-2 text-body">
          בחרו צבע, גודל מכחול — וציירו מה שבא לכם!
        </p>
      </div>

      <Suspense
        fallback={
          <div className="flex items-center justify-center rounded-3xl border-2 border-edge bg-white p-8" style={{ minHeight: "400px" }}>
            <p className="text-sm text-muted">טוען...</p>
          </div>
        }
      >
        <DrawingCanvas />
      </Suspense>

      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-3xl bg-peach-light p-6 text-center">
          <p className="text-sm text-body">
            💡 טיפ: אפשר לפרסם לגלריה לכולם או לשמור רק בגלריה האישית!
          </p>
        </div>
        <Link
          href="/gallery"
          className="group rounded-3xl bg-lavender p-6 text-center transition-all hover:shadow-lg"
        >
          <p className="font-medium text-heading group-hover:text-primary-dark">
            🖼️ רוצים לראות ציורים של ילדים אחרים? כנסו לגלריה →
          </p>
        </Link>
      </div>
    </div>
  );
}
