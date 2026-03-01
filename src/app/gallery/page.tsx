"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useUser } from "@/hooks/useUser";

interface DrawingItem {
  id: string;
  title: string;
  imageData: string;
  isPublic: boolean;
  username: string;
  userId: string;
  isOwner?: boolean;
  isAdmin?: boolean;
  createdAt: string;
}

type GalleryTab = "public" | "my";

export default function GalleryPage() {
  const [drawings, setDrawings] = useState<DrawingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [viewDrawing, setViewDrawing] = useState<DrawingItem | null>(null);
  const [activeTab, setActiveTab] = useState<GalleryTab>("public");
  const [deleting, setDeleting] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  const { user, loading: userLoading } = useUser();
  const router = useRouter();

  const fetchDrawings = useCallback(
    async (p: number, tab: GalleryTab, signal?: AbortSignal) => {
      setLoading(true);
      try {
        const filter = tab === "my" ? "my" : "public";
        const res = await fetch(`/api/drawings?page=${p}&filter=${filter}`, { signal });
        if (res.ok) {
          const data = await res.json();
          setDrawings(data.drawings);
          setTotalPages(data.pages);
          setPage(data.page);
        }
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") return;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (activeTab === "my" && userLoading) return;
    const controller = new AbortController();
    fetchDrawings(1, activeTab, controller.signal);
    return () => controller.abort();
  }, [activeTab, fetchDrawings, userLoading]);

  const handleTabChange = (tab: GalleryTab) => {
    if (tab === "my" && !user) {
      router.push("/auth/login");
      return;
    }
    setActiveTab(tab);
    setPage(1);
    setDrawings([]);
  };

  const handleDelete = async (id: string) => {
    setDeleting(id);
    try {
      const res = await fetch(`/api/drawings/${id}`, { method: "DELETE" });
      if (res.ok) {
        setDrawings((prev) => prev.filter((d) => d.id !== id));
        setShowDeleteConfirm(null);
        if (viewDrawing?.id === id) setViewDrawing(null);
      }
    } catch {
      // silent
    } finally {
      setDeleting(null);
    }
  };

  const handleToggleVisibility = async (drawing: DrawingItem) => {
    try {
      const res = await fetch(`/api/drawings/${drawing.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublic: !drawing.isPublic }),
      });
      if (res.ok) {
        setDrawings((prev) =>
          prev.map((d) =>
            d.id === drawing.id ? { ...d, isPublic: !d.isPublic } : d
          )
        );
        if (viewDrawing?.id === drawing.id) {
          setViewDrawing({ ...viewDrawing, isPublic: !viewDrawing.isPublic });
        }
      }
    } catch {
      // silent
    }
  };

  const canEdit = (drawing: DrawingItem) => {
    if (user?.isAdmin) return true;
    if (activeTab === "my") return true;
    return drawing.isOwner || (user && drawing.userId === user.userId);
  };

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString("he-IL", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
      <div className="mb-6 sm:mb-8">
        <Link
          href="/"
          className="mb-4 inline-block rounded-xl px-3 py-1.5 text-sm text-body transition-colors hover:bg-surface-hover"
        >
          → חזרה לדף הבית
        </Link>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-heading sm:text-3xl">🖼️ גלריית ציורים</h1>
            <p className="mt-1 text-sm text-body sm:mt-2 sm:text-base">
              {activeTab === "public"
                ? "ציורים שפורסמו לכולם — כל אחד יכול לפרסם!"
                : "הציורים האישיים שלכם — רק אתם רואים אותם"}
            </p>
          </div>
          <Link
            href="/coloring"
            className="inline-flex w-fit items-center justify-center rounded-2xl bg-primary px-5 py-2.5 font-medium text-white transition-all hover:bg-primary-dark hover:shadow-md"
          >
            🎨 ציירו ופרסמו
          </Link>
        </div>
      </div>

      <div className="mb-6 flex gap-2 rounded-2xl bg-surface-hover p-1.5">
        <button
          onClick={() => handleTabChange("public")}
          className={`flex-1 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
            activeTab === "public"
              ? "bg-surface text-heading shadow-sm"
              : "text-body hover:text-heading"
          }`}
        >
          🌍 גלריה לכולם
        </button>
        <button
          onClick={() => handleTabChange("my")}
          className={`flex-1 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
            activeTab === "my"
              ? "bg-surface text-heading shadow-sm"
              : "text-body hover:text-heading"
          }`}
        >
          🔒 הגלריה שלי
          {!user && !userLoading && (
            <span className="mr-1 text-xs text-muted">(התחברו)</span>
          )}
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="animate-pulse rounded-2xl border border-edge bg-surface sm:rounded-3xl"
            >
              <div className="aspect-square rounded-t-2xl bg-surface-hover sm:rounded-t-3xl" />
              <div className="p-3">
                <div className="h-4 w-3/4 rounded bg-surface-hover" />
                <div className="mt-2 h-3 w-1/2 rounded bg-surface-hover" />
              </div>
            </div>
          ))}
        </div>
      ) : drawings.length > 0 ? (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {drawings.map((drawing) => (
              <div
                key={drawing.id}
                className="group relative overflow-hidden rounded-2xl border border-edge bg-surface transition-all duration-300 hover:shadow-lg sm:rounded-3xl sm:hover:scale-[1.02]"
              >
                <button
                  onClick={() => setViewDrawing(drawing)}
                  className="w-full text-right"
                >
                  <div className="aspect-square overflow-hidden bg-white">
                    <img
                      src={drawing.imageData}
                      alt={drawing.title}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="p-2.5 sm:p-3">
                    <h3 className="truncate text-sm font-bold text-heading sm:text-base">
                      {drawing.title}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-1 text-[10px] text-muted sm:text-xs">
                      <span>🎨 {drawing.username}</span>
                      <span className="hidden sm:inline">·</span>
                      <span className="hidden sm:inline">{formatDate(drawing.createdAt)}</span>
                      {activeTab === "my" && (
                        <>
                          <span>·</span>
                          <span>{drawing.isPublic ? "🌍" : "🔒"}</span>
                        </>
                      )}
                    </div>
                  </div>
                </button>

                {canEdit(drawing) && (
                  <div className="absolute left-1.5 top-1.5 flex gap-1 sm:left-2 sm:top-2 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100">
                    <Link
                      href={`/coloring?edit=${drawing.id}`}
                      className="rounded-lg bg-surface/90 px-2 py-1 text-[10px] font-medium text-heading shadow-sm backdrop-blur-sm transition-colors hover:bg-primary hover:text-white sm:rounded-xl sm:px-2.5 sm:py-1.5 sm:text-xs"
                    >
                      ✏️
                    </Link>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowDeleteConfirm(drawing.id);
                      }}
                      className="rounded-lg bg-surface/90 px-2 py-1 text-[10px] font-medium text-heading shadow-sm backdrop-blur-sm transition-colors hover:bg-red-500 hover:text-white sm:rounded-xl sm:px-2.5 sm:py-1.5 sm:text-xs"
                    >
                      🗑️
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-8 flex justify-center gap-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => fetchDrawings(p, activeTab)}
                  className={`h-10 w-10 rounded-xl text-sm font-medium transition-all ${
                    page === p
                      ? "bg-primary text-white shadow-md"
                      : "border border-edge bg-surface text-body hover:bg-surface-hover"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="rounded-3xl bg-surface-hover py-16 text-center sm:py-20">
          <span className="mb-4 block text-5xl sm:text-6xl">
            {activeTab === "my" ? "🔒" : "🎨"}
          </span>
          <p className="text-lg font-bold text-heading sm:text-xl">
            {activeTab === "my"
              ? "אין לכם ציורים עדיין"
              : "עוד אין ציורים בגלריה"}
          </p>
          <p className="mt-2 text-sm text-body">
            {activeTab === "my"
              ? "ציירו משהו ושמרו אותו בגלריה האישית!"
              : "היו הראשונים! ציירו משהו ופרסמו אותו"}
          </p>
          <Link
            href="/coloring"
            className="mt-6 inline-block rounded-2xl bg-primary px-6 py-3 font-medium text-white transition-all hover:bg-primary-dark"
          >
            🎨 התחילו לצייר
          </Link>
        </div>
      )}

      {viewDrawing && (
        <div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-black/60 animate-fade-in sm:items-center sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setViewDrawing(null);
          }}
        >
          <div className="flex max-h-[95vh] w-full flex-col overflow-hidden rounded-t-3xl bg-surface animate-slide-up sm:max-w-2xl sm:rounded-3xl sm:animate-pop">
            <div className="flex flex-col gap-2 border-b border-edge px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <div className="flex items-start justify-between sm:block">
                <div>
                  <h3 className="font-bold text-heading">{viewDrawing.title}</h3>
                  <p className="text-xs text-muted">
                    🎨 {viewDrawing.username} · {formatDate(viewDrawing.createdAt)}
                    {activeTab === "my" && (
                      <span className="mr-1">
                        · {viewDrawing.isPublic ? "🌍 ציבורי" : "🔒 אישי"}
                      </span>
                    )}
                  </p>
                </div>
                <button
                  onClick={() => setViewDrawing(null)}
                  className="rounded-xl p-2 text-lg text-muted transition-colors hover:bg-surface-hover sm:hidden"
                >
                  ✕
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                {canEdit(viewDrawing) && (
                  <>
                    <Link
                      href={`/coloring?edit=${viewDrawing.id}`}
                      className="rounded-xl bg-primary px-3 py-1.5 text-xs font-medium text-white transition-all hover:bg-primary-dark sm:text-sm"
                    >
                      ✏️ ערוך
                    </Link>
                    {(activeTab === "my" || user?.isAdmin) && (
                      <button
                        onClick={() => handleToggleVisibility(viewDrawing)}
                        className="rounded-xl border border-edge px-3 py-1.5 text-xs font-medium text-body transition-colors hover:bg-surface-hover sm:text-sm"
                      >
                        {viewDrawing.isPublic ? "🔒 אישי" : "🌍 ציבורי"}
                      </button>
                    )}
                    <button
                      onClick={() => setShowDeleteConfirm(viewDrawing.id)}
                      className="rounded-xl px-3 py-1.5 text-xs font-medium transition-colors hover:bg-rose-light sm:text-sm"
                    >
                      🗑️ מחק
                    </button>
                  </>
                )}
                <button
                  onClick={() => setViewDrawing(null)}
                  className="hidden rounded-xl px-3 py-1.5 text-sm font-medium transition-colors hover:bg-surface-hover sm:block"
                >
                  ✕ סגור
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto bg-white p-3 sm:p-4">
              <img
                src={viewDrawing.imageData}
                alt={viewDrawing.title}
                className="w-full object-contain"
              />
            </div>
          </div>
        </div>
      )}

      {showDeleteConfirm && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 p-4 animate-fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget && !deleting) {
              setShowDeleteConfirm(null);
            }
          }}
        >
          <div className="w-full max-w-sm rounded-3xl bg-surface p-6 animate-pop">
            <div className="mb-4 text-center">
              <span className="mb-2 block text-5xl">🗑️</span>
              <h3 className="text-xl font-bold text-heading">מחיקת ציור</h3>
              <p className="mt-2 text-sm text-body">
                בטוחים שרוצים למחוק את הציור? אי אפשר לבטל את זה.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => handleDelete(showDeleteConfirm)}
                disabled={!!deleting}
                className="flex-1 rounded-2xl bg-red-500 py-3 font-medium text-white transition-all hover:bg-red-600 disabled:opacity-50"
              >
                {deleting ? "מוחק..." : "🗑️ כן, מחק"}
              </button>
              <button
                onClick={() => setShowDeleteConfirm(null)}
                disabled={!!deleting}
                className="rounded-2xl border border-edge bg-surface px-5 py-3 font-medium text-body transition-colors hover:bg-surface-hover"
              >
                ביטול
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
