"use client";

import Link from "next/link";
import type { GameItem } from "@/data/content";

interface GameCardProps {
  game: GameItem;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

export function GameCard({ game, isFavorite, onToggleFavorite }: GameCardProps) {
  return (
    <div className="group flex flex-col rounded-3xl border border-edge bg-surface p-5 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg">
      <div className="mb-3 flex items-start justify-between">
        <span className="text-3xl transition-transform duration-300 group-hover:scale-110">
          {game.emoji}
        </span>
        <button
          onClick={(e) => {
            e.preventDefault();
            onToggleFavorite();
          }}
          className="text-xl transition-transform duration-200 hover:scale-125 active:scale-90"
          aria-label={isFavorite ? "הסר ממועדפים" : "הוסף למועדפים"}
        >
          {isFavorite ? "❤️" : "🤍"}
        </button>
      </div>

      <h3 className="mb-1 font-bold text-heading">{game.title}</h3>
      <p className="mb-4 flex-1 text-sm leading-relaxed text-body">
        {game.description}
      </p>

      <span className="mb-3 inline-block self-start rounded-full bg-primary-light px-3 py-1 text-xs font-medium text-primary-dark">
        {game.category}
      </span>

      <Link
        href={game.href}
        className="block w-full rounded-2xl bg-primary py-3 text-center font-medium text-white transition-all duration-300 hover:bg-primary-dark hover:shadow-md active:scale-[0.98]"
      >
        🎮 שחק עכשיו
      </Link>
    </div>
  );
}
