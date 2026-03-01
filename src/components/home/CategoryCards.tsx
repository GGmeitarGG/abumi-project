import Link from "next/link";
import { categoryCards } from "@/data/content";

export function CategoryCards() {
  return (
    <section id="categories" className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
      <h2 className="mb-6 text-center text-xl font-bold text-heading sm:mb-8 sm:text-2xl">
        {"מה בא לכם לעשות? 👇"}
      </h2>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 md:gap-6">
        {categoryCards.map((card, i) => (
          <Link
            key={card.id}
            href={card.href}
            className={`group rounded-2xl p-4 transition-all duration-300 hover:shadow-lg sm:rounded-3xl sm:p-6 sm:hover:scale-[1.03] md:p-8 ${card.color}`}
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <span className="mb-2 block text-3xl transition-transform duration-300 group-hover:animate-wiggle sm:mb-3 sm:text-4xl md:text-5xl">
              {card.emoji}
            </span>
            <h3 className="mb-0.5 text-base font-bold text-heading sm:mb-1 sm:text-lg md:text-xl">
              {card.title}
            </h3>
            <p className="text-xs leading-relaxed text-body sm:text-sm">
              {card.description}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
