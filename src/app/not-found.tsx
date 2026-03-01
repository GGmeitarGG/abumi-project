import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <span className="mb-4 block text-6xl animate-bounce-gentle">🔍</span>
      <h1 className="mb-2 text-3xl font-bold text-heading">
        אופס! הדף לא נמצא
      </h1>
      <p className="mb-8 text-body">
        נראה שהגעתם למקום שלא קיים. אל דאגה, אפשר לחזור הביתה!
      </p>
      <Link
        href="/"
        className="rounded-2xl bg-primary px-8 py-3 font-bold text-white transition-all hover:bg-primary-dark hover:shadow-lg"
      >
        חזרה לבית 🏠
      </Link>
    </div>
  );
}
