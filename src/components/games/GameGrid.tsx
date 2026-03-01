"use client";

import { useState, useMemo } from "react";
import { games } from "@/data/content";
import { GameCard } from "./GameCard";
import { useFavorites } from "@/hooks/useFavorites";

const categories = ["הכל", "הרפתקה", "פאזל", "קלאסי", "יצירה", "חשיבה", "חידון"] as const;

export function GameGrid() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("הכל");
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const { toggleFavorite, isFavorite } = useFavorites("games");

  const filtered = useMemo(() => {
    return games.filter((game) => {
      const matchesSearch =
        !search ||
        game.title.includes(search) ||
        game.description.includes(search);
      const matchesCategory =
        category === "הכל" || game.category === category;
      const matchesFav = !showFavoritesOnly || isFavorite(game.id);
      return matchesSearch && matchesCategory && matchesFav;
    });
  }, [search, category, showFavoritesOnly, isFavorite]);

  return (
    <div>
      <div className="mb-6">
        <input
          type="text"
          placeholder="🔍 חפש משחקים..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-2xl border border-edge bg-surface px-5 py-3 text-heading placeholder:text-muted transition-shadow focus:outline-none focus:ring-2 focus:ring-primary/40"
        />
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 ${
              category === cat
                ? "bg-primary text-white shadow-md"
                : "border border-edge bg-surface text-body hover:bg-surface-hover"
            }`}
          >
            {cat}
          </button>
        ))}
        <button
          onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
          className={`rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 ${
            showFavoritesOnly
              ? "bg-rose text-white shadow-md"
              : "border border-edge bg-surface text-body hover:bg-surface-hover"
          }`}
        >
          {showFavoritesOnly ? "❤️ מועדפים" : "🤍 מועדפים"}
        </button>
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((game) => (
            <GameCard
              key={game.id}
              game={game}
              isFavorite={isFavorite(game.id)}
              onToggleFavorite={() => toggleFavorite(game.id)}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl bg-surface-hover py-16 text-center">
          <span className="mb-4 block text-5xl">🔍</span>
          <p className="text-lg font-medium text-heading">לא נמצאו משחקים</p>
          <p className="mt-1 text-sm text-body">נסו לחפש משהו אחר</p>
        </div>
      )}
    </div>
  );
}
