"use client";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <span className="mb-4 block text-6xl animate-bounce-gentle">😯</span>
      <h1 className="mb-2 text-3xl font-bold text-heading">
        משהו השתבש
      </h1>
      <p className="mb-8 text-body">
        קרתה שגיאה, אבל הכל בסדר — אפשר לנסות שוב!
      </p>
      <div className="flex gap-3">
        <button
          onClick={reset}
          className="rounded-2xl bg-primary px-8 py-3 font-bold text-white transition-all hover:bg-primary-dark hover:shadow-lg"
        >
          נסו שוב 🔄
        </button>
        <a
          href="/"
          className="rounded-2xl border-2 border-edge bg-surface px-8 py-3 font-bold text-heading transition-all hover:bg-surface-hover hover:shadow-lg"
        >
          חזרה לבית 🏠
        </a>
      </div>
    </div>
  );
}
