"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useUser } from "@/hooks/useUser";

type AdminTab = "drawings" | "colors" | "users" | "challenges";

interface DrawingItem {
  id: string;
  title: string;
  imageData: string;
  isPublic: boolean;
  username: string;
  userId: string;
  createdAt: string;
}

interface UserItem {
  id: string;
  username: string;
  isAdmin: boolean;
  isGuest: boolean;
  createdAt: string;
  drawingsCount: number;
  scoresCount: number;
}

interface ChallengeItem {
  id: string;
  title: string;
  description: string;
  imageData: string;
  answer: string;
  sortOrder: number;
  createdAt: string;
}

interface SiteColors {
  primary: string;
  primaryLight: string;
  primaryDark: string;
  secondary: string;
  secondaryLight: string;
  mint: string;
  mintLight: string;
  peach: string;
  peachLight: string;
  rose: string;
  roseLight: string;
}

interface Stats {
  usersCount: number;
  drawingsCount: number;
  publicDrawingsCount: number;
  scoresCount: number;
  recentUsers: number;
  recentDrawings: number;
}

interface Toast {
  id: number;
  message: string;
  type: "success" | "error" | "info";
}

const SITE_COLOR_LABELS: Record<string, string> = {
  primary: "ראשי",
  primaryLight: "ראשי בהיר",
  primaryDark: "ראשי כהה",
  secondary: "משני",
  secondaryLight: "משני בהיר",
  mint: "מנטה",
  mintLight: "מנטה בהיר",
  peach: "אפרסק",
  peachLight: "אפרסק בהיר",
  rose: "ורוד",
  roseLight: "ורוד בהיר",
};

const DEFAULT_DRAWING_COLORS = [
  "#7cb9e8", "#c4b5d4", "#a8d8b9", "#ffdab9", "#f0b8c8",
  "#e8dff5", "#d4eaf7", "#ffd700", "#ff9a76", "#2d2b3d", "#ffffff",
];

const DEFAULT_SITE_COLORS: SiteColors = {
  primary: "#7cb9e8",
  primaryLight: "#d4eaf7",
  primaryDark: "#4a8abf",
  secondary: "#c4b5d4",
  secondaryLight: "#e8dff5",
  mint: "#a8d8b9",
  mintLight: "#d5f0e0",
  peach: "#ffdab9",
  peachLight: "#fff0e0",
  rose: "#f0b8c8",
  roseLight: "#fce0e8",
};

const STAT_CARDS = [
  { key: "usersCount" as const, label: "משתמשים", icon: "👥", bg: "bg-primary-light" },
  { key: "recentUsers" as const, label: "חדשים השבוע", icon: "🆕", bg: "bg-mint-light" },
  { key: "drawingsCount" as const, label: "ציורים", icon: "🖼️", bg: "bg-peach-light" },
  { key: "publicDrawingsCount" as const, label: "ציבוריים", icon: "🌍", bg: "bg-secondary-light" },
  { key: "recentDrawings" as const, label: "ציורים השבוע", icon: "✨", bg: "bg-rose-light" },
  { key: "scoresCount" as const, label: "ניקודים", icon: "🎮", bg: "bg-lavender" },
];

export default function AdminPage() {
  const { user, loading: userLoading } = useUser();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<AdminTab>("drawings");

  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastIdRef = useRef(0);

  const [stats, setStats] = useState<Stats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);

  const [drawings, setDrawings] = useState<DrawingItem[]>([]);
  const [drawingsLoading, setDrawingsLoading] = useState(false);
  const [drawingsPage, setDrawingsPage] = useState(1);
  const [drawingsTotalPages, setDrawingsTotalPages] = useState(1);
  const [drawingsTotal, setDrawingsTotal] = useState(0);
  const [drawingsSearch, setDrawingsSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [deletingDrawingId, setDeletingDrawingId] = useState<string | null>(null);
  const [deleteConfirmDrawing, setDeleteConfirmDrawing] = useState<DrawingItem | null>(null);
  const [previewDrawing, setPreviewDrawing] = useState<DrawingItem | null>(null);

  const [drawingColors, setDrawingColors] = useState<string[]>([]);
  const [newColor, setNewColor] = useState("#ff0000");
  const [colorsLoading, setColorsLoading] = useState(false);
  const [drawingColorsSaving, setDrawingColorsSaving] = useState(false);
  const [siteColors, setSiteColors] = useState<SiteColors | null>(null);
  const [siteColorsSaving, setSiteColorsSaving] = useState(false);

  const [users, setUsers] = useState<UserItem[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersSearch, setUsersSearch] = useState("");
  const [deleteConfirmUser, setDeleteConfirmUser] = useState<UserItem | null>(null);
  const [deletingUserId, setDeletingUserId] = useState<string | null>(null);
  const [togglingAdminId, setTogglingAdminId] = useState<string | null>(null);

  const [challenges, setChallenges] = useState<ChallengeItem[]>([]);
  const [challengesLoading, setChallengesLoading] = useState(false);
  const [showAddChallenge, setShowAddChallenge] = useState(false);
  const [editingChallenge, setEditingChallenge] = useState<ChallengeItem | null>(null);
  const [deleteConfirmChallenge, setDeleteConfirmChallenge] = useState<ChallengeItem | null>(null);
  const [deletingChallengeId, setDeletingChallengeId] = useState<string | null>(null);
  const [challengeForm, setChallengeForm] = useState({ title: "", description: "", answer: "", imageData: "" });
  const [challengeSaving, setChallengeSaving] = useState(false);
  const [challengePreview, setChallengePreview] = useState<ChallengeItem | null>(null);

  // ── Toast ──

  const addToast = useCallback((message: string, type: Toast["type"] = "info") => {
    const id = ++toastIdRef.current;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
  }, []);

  // ── Debounced search ──

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(drawingsSearch), 400);
    return () => clearTimeout(timer);
  }, [drawingsSearch]);

  // ── Auth redirect ──

  useEffect(() => {
    if (!userLoading && (!user || !user.isAdmin)) {
      router.push("/");
    }
  }, [user, userLoading, router]);

  // ── Data Fetchers ──

  const fetchStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const res = await fetch("/api/admin/stats");
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch {
      /* stats are non-critical */
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const fetchDrawings = useCallback(
    async (page: number, search: string) => {
      setDrawingsLoading(true);
      try {
        const params = new URLSearchParams({ page: String(page) });
        if (search) params.set("search", search);
        const res = await fetch(`/api/admin/drawings?${params}`);
        if (res.ok) {
          const data = await res.json();
          setDrawings(data.drawings);
          setDrawingsTotalPages(data.pages);
          setDrawingsPage(data.page);
          setDrawingsTotal(data.total);
        } else {
          addToast("שגיאה בטעינת הציורים", "error");
        }
      } catch {
        addToast("שגיאה בטעינת הציורים", "error");
      } finally {
        setDrawingsLoading(false);
      }
    },
    [addToast]
  );

  const fetchColors = useCallback(async () => {
    setColorsLoading(true);
    try {
      const [drawRes, siteRes] = await Promise.all([
        fetch("/api/colors?type=drawing"),
        fetch("/api/colors?type=site"),
      ]);
      if (drawRes.ok) {
        const data = await drawRes.json();
        setDrawingColors(data.colors);
      }
      if (siteRes.ok) {
        const data = await siteRes.json();
        setSiteColors(data.colors);
      }
    } catch {
      addToast("שגיאה בטעינת הצבעים", "error");
    } finally {
      setColorsLoading(false);
    }
  }, [addToast]);

  const fetchUsers = useCallback(async () => {
    setUsersLoading(true);
    try {
      const res = await fetch("/api/admin/users");
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users);
      } else {
        addToast("שגיאה בטעינת המשתמשים", "error");
      }
    } catch {
      addToast("שגיאה בטעינת המשתמשים", "error");
    } finally {
      setUsersLoading(false);
    }
  }, [addToast]);

  const fetchChallenges = useCallback(async () => {
    setChallengesLoading(true);
    try {
      const res = await fetch("/api/admin/challenges");
      if (res.ok) {
        const data = await res.json();
        setChallenges(data.challenges);
      } else {
        addToast("שגיאה בטעינת האתגרים", "error");
      }
    } catch {
      addToast("שגיאה בטעינת האתגרים", "error");
    } finally {
      setChallengesLoading(false);
    }
  }, [addToast]);

  // ── Initial data load ──

  useEffect(() => {
    if (user?.isAdmin) fetchStats();
  }, [user, fetchStats]);

  useEffect(() => {
    if (!user?.isAdmin) return;
    if (activeTab === "colors") fetchColors();
    if (activeTab === "users") fetchUsers();
    if (activeTab === "challenges") fetchChallenges();
  }, [activeTab, user, fetchColors, fetchUsers, fetchChallenges]);

  useEffect(() => {
    if (!user?.isAdmin || activeTab !== "drawings") return;
    fetchDrawings(1, debouncedSearch);
  }, [activeTab, user, debouncedSearch, fetchDrawings]);

  // ── Drawing Actions ──

  const handleRename = async (id: string) => {
    if (!renameValue.trim()) return;
    try {
      const res = await fetch(`/api/drawings/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: renameValue.trim() }),
      });
      if (res.ok) {
        setDrawings((prev) =>
          prev.map((d) => (d.id === id ? { ...d, title: renameValue.trim() } : d))
        );
        setRenamingId(null);
        setRenameValue("");
        addToast("השם עודכן בהצלחה", "success");
      } else {
        addToast("שגיאה בשינוי השם", "error");
      }
    } catch {
      addToast("שגיאה בשינוי השם", "error");
    }
  };

  const handleDeleteDrawing = async (drawing: DrawingItem) => {
    setDeletingDrawingId(drawing.id);
    try {
      const res = await fetch(`/api/drawings/${drawing.id}`, { method: "DELETE" });
      if (res.ok) {
        setDrawings((prev) => prev.filter((d) => d.id !== drawing.id));
        setDeleteConfirmDrawing(null);
        addToast(`הציור "${drawing.title}" נמחק`, "success");
        fetchStats();
      } else {
        addToast("שגיאה במחיקת הציור", "error");
      }
    } catch {
      addToast("שגיאה במחיקת הציור", "error");
    } finally {
      setDeletingDrawingId(null);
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
          prev.map((d) => (d.id === drawing.id ? { ...d, isPublic: !d.isPublic } : d))
        );
        addToast(
          drawing.isPublic ? "הציור הפך לאישי" : "הציור הפך לציבורי",
          "success"
        );
      } else {
        addToast("שגיאה בשינוי הנראות", "error");
      }
    } catch {
      addToast("שגיאה בשינוי הנראות", "error");
    }
  };

  // ── Color Actions ──

  const handleAddColor = () => {
    if (!newColor || drawingColors.includes(newColor)) {
      if (drawingColors.includes(newColor)) addToast("הצבע כבר קיים", "info");
      return;
    }
    setDrawingColors((prev) => [...prev, newColor]);
  };

  const handleRemoveColor = (color: string) => {
    if (drawingColors.length <= 1) {
      addToast("חייב להישאר לפחות צבע אחד", "info");
      return;
    }
    setDrawingColors((prev) => prev.filter((c) => c !== color));
  };

  const handleSaveDrawingColors = async () => {
    setDrawingColorsSaving(true);
    try {
      const res = await fetch("/api/admin/colors", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "drawing", colors: drawingColors }),
      });
      if (res.ok) {
        addToast("צבעי הציור נשמרו בהצלחה", "success");
      } else {
        addToast("שגיאה בשמירת צבעי הציור", "error");
      }
    } catch {
      addToast("שגיאה בשמירת צבעי הציור", "error");
    } finally {
      setDrawingColorsSaving(false);
    }
  };

  const handleResetDrawingColors = () => {
    setDrawingColors([...DEFAULT_DRAWING_COLORS]);
    addToast("צבעי הציור אופסו לברירת מחדל — לחץ שמור כדי להחיל", "info");
  };

  const handleSaveSiteColors = async () => {
    if (!siteColors) return;
    setSiteColorsSaving(true);
    try {
      const res = await fetch("/api/admin/colors", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "site", colors: siteColors }),
      });
      if (res.ok) {
        addToast("צבעי האתר נשמרו בהצלחה", "success");
      } else {
        addToast("שגיאה בשמירת צבעי האתר", "error");
      }
    } catch {
      addToast("שגיאה בשמירת צבעי האתר", "error");
    } finally {
      setSiteColorsSaving(false);
    }
  };

  const handleResetSiteColors = () => {
    setSiteColors({ ...DEFAULT_SITE_COLORS });
    addToast("צבעי האתר אופסו לברירת מחדל — לחץ שמור כדי להחיל", "info");
  };

  // ── User Actions ──

  const handleToggleAdmin = async (u: UserItem) => {
    setTogglingAdminId(u.id);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: u.id, isAdmin: !u.isAdmin }),
      });
      if (res.ok) {
        setUsers((prev) =>
          prev.map((usr) => (usr.id === u.id ? { ...usr, isAdmin: !usr.isAdmin } : usr))
        );
        addToast(
          u.isAdmin
            ? `הוסרה הרשאת מנהל מ-${u.username}`
            : `${u.username} קיבל הרשאת מנהל`,
          "success"
        );
      } else {
        const data = await res.json().catch(() => ({}));
        addToast(data.error || "שגיאה בעדכון ההרשאות", "error");
      }
    } catch {
      addToast("שגיאה בעדכון ההרשאות", "error");
    } finally {
      setTogglingAdminId(null);
    }
  };

  const handleDeleteUser = async (u: UserItem) => {
    setDeletingUserId(u.id);
    try {
      const res = await fetch(`/api/admin/users?userId=${u.id}`, { method: "DELETE" });
      if (res.ok) {
        setUsers((prev) => prev.filter((usr) => usr.id !== u.id));
        setDeleteConfirmUser(null);
        addToast(`המשתמש "${u.username}" נמחק`, "success");
        fetchStats();
      } else {
        const data = await res.json().catch(() => ({}));
        addToast(data.error || "שגיאה במחיקת המשתמש", "error");
      }
    } catch {
      addToast("שגיאה במחיקת המשתמש", "error");
    } finally {
      setDeletingUserId(null);
    }
  };

  // ── Challenge Actions ──

  const handleChallengeImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      addToast("הקובץ גדול מדי (מקסימום 5MB)", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setChallengeForm((prev) => ({ ...prev, imageData: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  const handleAddChallenge = async () => {
    if (!challengeForm.title.trim() || !challengeForm.description.trim() || !challengeForm.answer.trim() || !challengeForm.imageData) {
      addToast("יש למלא את כל השדות ולהעלות תמונה", "error");
      return;
    }
    setChallengeSaving(true);
    try {
      const res = await fetch("/api/admin/challenges", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(challengeForm),
      });
      if (res.ok) {
        const data = await res.json();
        setChallenges((prev) => [...prev, data.challenge]);
        setChallengeForm({ title: "", description: "", answer: "", imageData: "" });
        setShowAddChallenge(false);
        addToast("האתגר נוסף בהצלחה", "success");
      } else {
        addToast("שגיאה בהוספת האתגר", "error");
      }
    } catch {
      addToast("שגיאה בהוספת האתגר", "error");
    } finally {
      setChallengeSaving(false);
    }
  };

  const handleEditChallenge = async () => {
    if (!editingChallenge) return;
    if (!challengeForm.title.trim() || !challengeForm.description.trim() || !challengeForm.answer.trim() || !challengeForm.imageData) {
      addToast("יש למלא את כל השדות", "error");
      return;
    }
    setChallengeSaving(true);
    try {
      const res = await fetch("/api/admin/challenges", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editingChallenge.id, ...challengeForm }),
      });
      if (res.ok) {
        setChallenges((prev) =>
          prev.map((c) =>
            c.id === editingChallenge.id ? { ...c, ...challengeForm } : c
          )
        );
        setEditingChallenge(null);
        setChallengeForm({ title: "", description: "", answer: "", imageData: "" });
        addToast("האתגר עודכן בהצלחה", "success");
      } else {
        addToast("שגיאה בעדכון האתגר", "error");
      }
    } catch {
      addToast("שגיאה בעדכון האתגר", "error");
    } finally {
      setChallengeSaving(false);
    }
  };

  const handleDeleteChallenge = async (challenge: ChallengeItem) => {
    setDeletingChallengeId(challenge.id);
    try {
      const res = await fetch(`/api/admin/challenges?id=${challenge.id}`, { method: "DELETE" });
      if (res.ok) {
        setChallenges((prev) => prev.filter((c) => c.id !== challenge.id));
        setDeleteConfirmChallenge(null);
        addToast(`האתגר "${challenge.title}" נמחק`, "success");
      } else {
        addToast("שגיאה במחיקת האתגר", "error");
      }
    } catch {
      addToast("שגיאה במחיקת האתגר", "error");
    } finally {
      setDeletingChallengeId(null);
    }
  };

  const openEditChallenge = (c: ChallengeItem) => {
    setEditingChallenge(c);
    setChallengeForm({
      title: c.title,
      description: c.description,
      answer: c.answer,
      imageData: c.imageData,
    });
    setShowAddChallenge(false);
  };

  const cancelChallengeForm = () => {
    setEditingChallenge(null);
    setShowAddChallenge(false);
    setChallengeForm({ title: "", description: "", answer: "", imageData: "" });
  };

  // ── Helpers ──

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString("he-IL", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const filteredUsers = usersSearch
    ? users.filter((u) => u.username.includes(usersSearch))
    : users;

  // ── Loading & Auth ──

  if (userLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mb-4 text-4xl animate-pulse-soft">🔐</div>
          <p className="text-body">טוען...</p>
        </div>
      </div>
    );
  }

  if (!user?.isAdmin) return null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
      {/* ── Toasts ── */}
      <div className="fixed left-1/2 top-20 z-[200] flex -translate-x-1/2 flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`animate-slide-up rounded-2xl px-5 py-3 text-sm font-medium shadow-lg backdrop-blur-sm transition-all ${
              toast.type === "success"
                ? "bg-mint/90 text-heading"
                : toast.type === "error"
                  ? "bg-rose/90 text-heading"
                  : "bg-primary-light/90 text-heading"
            }`}
          >
            <span className="ml-2">
              {toast.type === "success" ? "✓" : toast.type === "error" ? "✕" : "ℹ"}
            </span>
            {toast.message}
          </div>
        ))}
      </div>

      {/* ── Header ── */}
      <div className="mb-6">
        <Link
          href="/"
          className="mb-3 inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-sm text-body transition-colors hover:bg-surface-hover hover:text-heading"
        >
          ← חזרה לדף הבית
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-heading sm:text-3xl">
              🛡️ לוח בקרה
            </h1>
            <p className="mt-1 text-sm text-body">ניהול האתר, גלריות, צבעים ומשתמשים</p>
          </div>
          <button
            onClick={() => {
              fetchStats();
              if (activeTab === "drawings") fetchDrawings(drawingsPage, debouncedSearch);
              if (activeTab === "colors") fetchColors();
              if (activeTab === "users") fetchUsers();
              if (activeTab === "challenges") fetchChallenges();
            }}
            className="rounded-xl border border-edge bg-surface px-3 py-2 text-sm text-body transition-all hover:bg-surface-hover hover:text-heading active:scale-95"
            title="רענן נתונים"
          >
            🔄 רענן
          </button>
        </div>
      </div>

      {/* ── Stats Dashboard ── */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {STAT_CARDS.map((card) => (
          <div
            key={card.key}
            className={`rounded-2xl ${card.bg} p-3 transition-all hover:scale-[1.02] sm:p-4`}
          >
            <div className="mb-1 text-lg sm:text-xl">{card.icon}</div>
            {statsLoading ? (
              <div className="h-7 w-12 animate-pulse rounded-lg bg-surface/50" />
            ) : (
              <div className="text-xl font-bold text-heading sm:text-2xl">
                {stats?.[card.key]?.toLocaleString("he-IL") ?? "—"}
              </div>
            )}
            <div className="mt-0.5 text-xs font-medium text-body">{card.label}</div>
          </div>
        ))}
      </div>

      {/* ── Tabs ── */}
      <div className="mb-6 flex gap-1.5 rounded-2xl bg-surface-hover p-1.5 sm:gap-2">
        {(
          [
            {
              id: "drawings" as AdminTab,
              label: "ציורים",
              icon: "🖼️",
              count: drawingsTotal,
            },
            { id: "colors" as AdminTab, label: "צבעים", icon: "🎨" },
            {
              id: "users" as AdminTab,
              label: "משתמשים",
              icon: "👥",
              count: users.length || undefined,
            },
            {
              id: "challenges" as AdminTab,
              label: "אתגרים",
              icon: "🧩",
              count: challenges.length || undefined,
            },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-all sm:px-4 ${
              activeTab === tab.id
                ? "bg-surface text-heading shadow-sm"
                : "text-body hover:text-heading"
            }`}
          >
            <span>{tab.icon}</span>
            <span className="hidden xs:inline">{tab.label}</span>
            {"count" in tab && tab.count ? (
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                  activeTab === tab.id
                    ? "bg-primary/15 text-primary-dark"
                    : "bg-surface text-muted"
                }`}
              >
                {tab.count}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      {/* ══════════════ DRAWINGS TAB ══════════════ */}
      {activeTab === "drawings" && (
        <div>
          <div className="mb-4">
            <div className="relative">
              <input
                type="text"
                value={drawingsSearch}
                onChange={(e) => setDrawingsSearch(e.target.value)}
                placeholder="חיפוש לפי שם ציור או שם משתמש..."
                className="w-full rounded-2xl border border-edge bg-surface py-3 pr-11 pl-4 text-heading placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted">
                🔍
              </span>
            </div>
          </div>

          {drawingsLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="h-20 animate-pulse rounded-2xl bg-surface-hover"
                />
              ))}
            </div>
          ) : drawings.length > 0 ? (
            <>
              <div className="mb-3 text-xs text-muted">
                {drawingsTotal} ציורים סה"כ · עמוד {drawingsPage} מתוך{" "}
                {drawingsTotalPages}
              </div>

              <div className="space-y-3">
                {drawings.map((drawing) => (
                  <div
                    key={drawing.id}
                    className="flex items-center gap-3 rounded-2xl border border-edge bg-surface p-3 transition-all hover:shadow-md sm:gap-4"
                  >
                    {/* Thumbnail */}
                    <button
                      onClick={() => setPreviewDrawing(drawing)}
                      className="h-14 w-14 flex-shrink-0 cursor-pointer overflow-hidden rounded-xl bg-white transition-transform hover:scale-105 sm:h-16 sm:w-16"
                      title="לחץ לתצוגה מקדימה"
                    >
                      <img
                        src={drawing.imageData}
                        alt={drawing.title}
                        className="h-full w-full object-contain"
                      />
                    </button>

                    {/* Info */}
                    <div className="min-w-0 flex-1">
                      {renamingId === drawing.id ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={renameValue}
                            onChange={(e) => setRenameValue(e.target.value)}
                            maxLength={50}
                            autoFocus
                            onKeyDown={(e) => {
                              if (e.key === "Enter") handleRename(drawing.id);
                              if (e.key === "Escape") setRenamingId(null);
                            }}
                            className="flex-1 rounded-xl border border-edge bg-page px-3 py-1.5 text-sm text-heading focus:outline-none focus:ring-2 focus:ring-primary/40"
                          />
                          <button
                            onClick={() => handleRename(drawing.id)}
                            className="rounded-xl bg-primary px-3 py-1.5 text-xs font-medium text-white hover:bg-primary-dark"
                          >
                            שמור
                          </button>
                          <button
                            onClick={() => setRenamingId(null)}
                            className="rounded-xl px-3 py-1.5 text-xs text-muted hover:bg-surface-hover"
                          >
                            ביטול
                          </button>
                        </div>
                      ) : (
                        <>
                          <h3 className="truncate font-bold text-heading">
                            {drawing.title}
                          </h3>
                          <p className="text-xs text-muted">
                            <span className="inline-flex items-center gap-1">
                              👤 {drawing.username}
                            </span>
                            <span className="mx-1.5">·</span>
                            {formatDate(drawing.createdAt)}
                            <span className="mx-1.5">·</span>
                            <span
                              className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-medium ${
                                drawing.isPublic
                                  ? "bg-mint-light text-heading"
                                  : "bg-surface-hover text-muted"
                              }`}
                            >
                              {drawing.isPublic ? "🌍 ציבורי" : "🔒 אישי"}
                            </span>
                          </p>
                        </>
                      )}
                    </div>

                    {/* Actions */}
                    {renamingId !== drawing.id && (
                      <div className="flex flex-shrink-0 items-center gap-1">
                        <button
                          onClick={() => {
                            setRenamingId(drawing.id);
                            setRenameValue(drawing.title);
                          }}
                          className="rounded-xl px-2 py-1.5 text-xs text-body transition-colors hover:bg-primary-light hover:text-primary-dark"
                          title="שנה שם"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => handleToggleVisibility(drawing)}
                          className="rounded-xl px-2 py-1.5 text-xs text-body transition-colors hover:bg-surface-hover"
                          title={drawing.isPublic ? "הפוך לאישי" : "הפוך לציבורי"}
                        >
                          {drawing.isPublic ? "🔒" : "🌍"}
                        </button>
                        <button
                          onClick={() => setPreviewDrawing(drawing)}
                          className="rounded-xl px-2 py-1.5 text-xs text-body transition-colors hover:bg-surface-hover"
                          title="תצוגה מקדימה"
                        >
                          👁️
                        </button>
                        <button
                          onClick={() => setDeleteConfirmDrawing(drawing)}
                          className="rounded-xl px-2 py-1.5 text-xs text-body transition-colors hover:bg-rose-light hover:text-rose"
                          title="מחק"
                        >
                          🗑️
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {drawingsTotalPages > 1 && (
                <div className="mt-6 flex items-center justify-center gap-2">
                  <button
                    onClick={() => fetchDrawings(drawingsPage - 1, debouncedSearch)}
                    disabled={drawingsPage <= 1}
                    className="rounded-xl border border-edge bg-surface px-3 py-2 text-sm text-body transition-all hover:bg-surface-hover disabled:opacity-30"
                  >
                    →
                  </button>
                  {Array.from({ length: drawingsTotalPages }, (_, i) => i + 1)
                    .filter((p) => {
                      if (drawingsTotalPages <= 7) return true;
                      if (p === 1 || p === drawingsTotalPages) return true;
                      return Math.abs(p - drawingsPage) <= 1;
                    })
                    .map((p, idx, arr) => {
                      const showEllipsis = idx > 0 && p - arr[idx - 1] > 1;
                      return (
                        <span key={p} className="flex items-center gap-2">
                          {showEllipsis && (
                            <span className="text-xs text-muted">···</span>
                          )}
                          <button
                            onClick={() => fetchDrawings(p, debouncedSearch)}
                            className={`h-9 w-9 rounded-xl text-sm font-medium transition-all ${
                              drawingsPage === p
                                ? "bg-primary text-white shadow-md"
                                : "border border-edge bg-surface text-body hover:bg-surface-hover"
                            }`}
                          >
                            {p}
                          </button>
                        </span>
                      );
                    })}
                  <button
                    onClick={() => fetchDrawings(drawingsPage + 1, debouncedSearch)}
                    disabled={drawingsPage >= drawingsTotalPages}
                    className="rounded-xl border border-edge bg-surface px-3 py-2 text-sm text-body transition-all hover:bg-surface-hover disabled:opacity-30"
                  >
                    ←
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-3xl bg-surface-hover py-16 text-center">
              <span className="mb-4 block text-5xl">🖼️</span>
              <p className="text-xl font-bold text-heading">אין ציורים</p>
              <p className="mt-2 text-body">
                {drawingsSearch
                  ? "לא נמצאו ציורים לחיפוש זה"
                  : "עדיין אין ציורים באתר"}
              </p>
            </div>
          )}
        </div>
      )}

      {/* ══════════════ COLORS TAB ══════════════ */}
      {activeTab === "colors" && (
        <div className="space-y-8">
          {colorsLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="h-24 animate-pulse rounded-2xl bg-surface-hover"
                />
              ))}
            </div>
          ) : (
            <>
              {/* Drawing Colors */}
              <div className="rounded-3xl border border-edge bg-surface p-5 sm:p-6">
                <div className="mb-4 flex items-start justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-heading">🎨 צבעי ציור</h2>
                    <p className="mt-1 text-sm text-body">
                      הצבעים שזמינים למשתמשים בדף הצביעה
                    </p>
                  </div>
                  <button
                    onClick={handleResetDrawingColors}
                    className="rounded-xl border border-edge px-3 py-1.5 text-xs text-muted transition-colors hover:bg-surface-hover hover:text-body"
                    title="אפס לברירת מחדל"
                  >
                    ↺ ברירת מחדל
                  </button>
                </div>

                <div className="mb-4 flex flex-wrap gap-3">
                  {drawingColors.map((color) => (
                    <div key={color} className="group relative">
                      <div
                        className="h-12 w-12 rounded-xl border-2 border-edge shadow-sm transition-transform hover:scale-110"
                        style={{ backgroundColor: color }}
                      />
                      <button
                        onClick={() => handleRemoveColor(color)}
                        className="absolute -left-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] text-white opacity-0 transition-opacity group-hover:opacity-100"
                      >
                        ✕
                      </button>
                      <p className="mt-1 text-center text-[10px] text-muted">{color}</p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="color"
                    value={newColor}
                    onChange={(e) => setNewColor(e.target.value)}
                    className="h-10 w-14 cursor-pointer rounded-lg border border-edge"
                  />
                  <input
                    type="text"
                    value={newColor}
                    onChange={(e) => setNewColor(e.target.value)}
                    placeholder="#ff0000"
                    className="w-28 rounded-xl border border-edge bg-page px-3 py-2 text-sm text-heading focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                  <button
                    onClick={handleAddColor}
                    className="rounded-xl bg-mint px-4 py-2 text-sm font-medium text-heading transition-all hover:bg-mint-light active:scale-95"
                  >
                    + הוסף צבע
                  </button>
                  <button
                    onClick={handleSaveDrawingColors}
                    disabled={drawingColorsSaving}
                    className="rounded-xl bg-primary px-4 py-2 text-sm font-medium text-white transition-all hover:bg-primary-dark active:scale-95 disabled:opacity-50"
                  >
                    {drawingColorsSaving ? "שומר..." : "💾 שמור שינויים"}
                  </button>
                </div>
              </div>

              {/* Site Colors */}
              {siteColors && (
                <div className="rounded-3xl border border-edge bg-surface p-5 sm:p-6">
                  <div className="mb-4 flex items-start justify-between">
                    <div>
                      <h2 className="text-xl font-bold text-heading">
                        🌈 צבעי האתר
                      </h2>
                      <p className="mt-1 text-sm text-body">
                        צבעי העיצוב הכלליים של האתר
                      </p>
                    </div>
                    <button
                      onClick={handleResetSiteColors}
                      className="rounded-xl border border-edge px-3 py-1.5 text-xs text-muted transition-colors hover:bg-surface-hover hover:text-body"
                      title="אפס לברירת מחדל"
                    >
                      ↺ ברירת מחדל
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
                    {Object.entries(siteColors).map(([key, value]) => (
                      <div
                        key={key}
                        className="rounded-2xl border border-edge bg-page p-3"
                      >
                        <div className="mb-2 flex items-center gap-2">
                          <div
                            className="h-8 w-8 rounded-lg border border-edge"
                            style={{ backgroundColor: value }}
                          />
                          <span className="text-xs font-medium text-heading sm:text-sm">
                            {SITE_COLOR_LABELS[key] || key}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={value}
                            onChange={(e) =>
                              setSiteColors((prev) =>
                                prev ? { ...prev, [key]: e.target.value } : prev
                              )
                            }
                            className="h-8 w-10 cursor-pointer rounded border border-edge"
                          />
                          <input
                            type="text"
                            value={value}
                            onChange={(e) =>
                              setSiteColors((prev) =>
                                prev ? { ...prev, [key]: e.target.value } : prev
                              )
                            }
                            className="flex-1 rounded-lg border border-edge bg-surface px-2 py-1 text-xs text-heading focus:outline-none focus:ring-2 focus:ring-primary/40"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 flex justify-end">
                    <button
                      onClick={handleSaveSiteColors}
                      disabled={siteColorsSaving}
                      className="rounded-xl bg-primary px-6 py-2.5 text-sm font-medium text-white transition-all hover:bg-primary-dark active:scale-95 disabled:opacity-50"
                    >
                      {siteColorsSaving ? "שומר..." : "💾 שמור צבעי אתר"}
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ══════════════ USERS TAB ══════════════ */}
      {activeTab === "users" && (
        <div>
          <div className="mb-4">
            <div className="relative">
              <input
                type="text"
                value={usersSearch}
                onChange={(e) => setUsersSearch(e.target.value)}
                placeholder="חיפוש משתמש לפי שם..."
                className="w-full rounded-2xl border border-edge bg-surface py-3 pr-11 pl-4 text-heading placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted">
                🔍
              </span>
            </div>
          </div>

          {usersLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="h-20 animate-pulse rounded-2xl bg-surface-hover"
                />
              ))}
            </div>
          ) : filteredUsers.length > 0 ? (
            <>
              <div className="mb-3 text-xs text-muted">
                {filteredUsers.length} משתמשים
                {usersSearch ? ` (מסוננים מתוך ${users.length})` : ""}
              </div>

              <div className="space-y-3">
                {filteredUsers.map((u) => {
                  const isSelf = u.id === user?.userId;
                  return (
                    <div
                      key={u.id}
                      className={`flex items-center gap-3 rounded-2xl border bg-surface p-3 transition-all hover:shadow-md sm:gap-4 sm:p-4 ${
                        isSelf ? "border-primary/30" : "border-edge"
                      }`}
                    >
                      {/* Avatar */}
                      <div
                        className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full text-lg sm:h-12 sm:w-12 ${
                          u.isAdmin
                            ? "bg-primary-light"
                            : u.isGuest
                              ? "bg-surface-hover"
                              : "bg-mint-light"
                        }`}
                      >
                        {u.isAdmin ? "🛡️" : u.isGuest ? "👻" : "👤"}
                      </div>

                      {/* Info */}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h3 className="truncate font-bold text-heading">
                            {u.username}
                          </h3>
                          {u.isAdmin && (
                            <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-white">
                              מנהל
                            </span>
                          )}
                          {u.isGuest && (
                            <span className="rounded-full bg-surface-hover px-2 py-0.5 text-[10px] font-medium text-muted">
                              אורח
                            </span>
                          )}
                          {isSelf && (
                            <span className="rounded-full bg-mint-light px-2 py-0.5 text-[10px] font-medium text-heading">
                              את/ה
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-muted">
                          הצטרף {formatDate(u.createdAt)}
                          <span className="mx-1.5">·</span>
                          {u.drawingsCount} ציורים
                          <span className="mx-1.5">·</span>
                          {u.scoresCount} ניקודים
                        </p>
                      </div>

                      {/* Actions */}
                      {!isSelf && (
                        <div className="flex flex-shrink-0 items-center gap-1">
                          <button
                            onClick={() => handleToggleAdmin(u)}
                            disabled={togglingAdminId === u.id}
                            className={`rounded-xl px-2.5 py-1.5 text-xs font-medium transition-colors disabled:opacity-50 ${
                              u.isAdmin
                                ? "text-body hover:bg-surface-hover"
                                : "text-body hover:bg-primary-light hover:text-primary-dark"
                            }`}
                            title={u.isAdmin ? "הסר הרשאת מנהל" : "הפוך למנהל"}
                          >
                            {togglingAdminId === u.id
                              ? "..."
                              : u.isAdmin
                                ? "🚫 הסר מנהל"
                                : "🛡️ הפוך למנהל"}
                          </button>
                          <button
                            onClick={() => setDeleteConfirmUser(u)}
                            className="rounded-xl px-2.5 py-1.5 text-xs font-medium text-body transition-colors hover:bg-rose-light hover:text-rose"
                            title="מחק משתמש"
                          >
                            🗑️
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="rounded-3xl bg-surface-hover py-16 text-center">
              <span className="mb-4 block text-5xl">👥</span>
              <p className="text-xl font-bold text-heading">
                {usersSearch ? "לא נמצאו משתמשים" : "אין משתמשים"}
              </p>
              {usersSearch && (
                <p className="mt-2 text-body">
                  לא נמצאו משתמשים שתואמים ל&quot;{usersSearch}&quot;
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* ══════════════ CHALLENGES TAB ══════════════ */}
      {activeTab === "challenges" && (
        <div>
          <div className="mb-4 flex items-center justify-between">
            <div className="text-xs text-muted">{challenges.length} אתגרים</div>
            {!showAddChallenge && !editingChallenge && (
              <button
                onClick={() => {
                  setShowAddChallenge(true);
                  setChallengeForm({ title: "", description: "", answer: "", imageData: "" });
                }}
                className="rounded-xl bg-primary px-4 py-2 text-sm font-medium text-white transition-all hover:bg-primary-dark active:scale-95"
              >
                + הוסף אתגר
              </button>
            )}
          </div>

          {(showAddChallenge || editingChallenge) && (
            <div className="mb-6 rounded-3xl border border-edge bg-surface p-5 sm:p-6">
              <h3 className="mb-4 text-lg font-bold text-heading">
                {editingChallenge ? "✏️ עריכת אתגר" : "➕ אתגר חדש"}
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-heading">כותרת</label>
                  <input
                    type="text"
                    value={challengeForm.title}
                    onChange={(e) => setChallengeForm((prev) => ({ ...prev, title: e.target.value }))}
                    placeholder="לדוגמה: כמה משולשים יש בתמונה?"
                    maxLength={100}
                    className="w-full rounded-xl border border-edge bg-page px-4 py-2.5 text-heading placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-heading">תיאור</label>
                  <textarea
                    value={challengeForm.description}
                    onChange={(e) => setChallengeForm((prev) => ({ ...prev, description: e.target.value }))}
                    placeholder="תיאור קצר של האתגר..."
                    maxLength={500}
                    rows={3}
                    className="w-full resize-none rounded-xl border border-edge bg-page px-4 py-2.5 text-heading placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-heading">תשובה</label>
                  <input
                    type="text"
                    value={challengeForm.answer}
                    onChange={(e) => setChallengeForm((prev) => ({ ...prev, answer: e.target.value }))}
                    placeholder="התשובה שתיחשף בלחיצה על הכפתור..."
                    maxLength={300}
                    className="w-full rounded-xl border border-edge bg-page px-4 py-2.5 text-heading placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-heading">תמונה</label>
                  <div className="flex flex-wrap items-center gap-4">
                    <label className="cursor-pointer rounded-xl border-2 border-dashed border-edge px-6 py-4 text-center transition-colors hover:border-primary hover:bg-primary-light/30">
                      <span className="block text-2xl mb-1">📷</span>
                      <span className="text-xs text-body">לחצו להעלאת תמונה</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleChallengeImageUpload}
                        className="hidden"
                      />
                    </label>
                    {challengeForm.imageData && (
                      <div className="relative h-24 w-24 overflow-hidden rounded-xl border border-edge bg-white">
                        <img
                          src={challengeForm.imageData}
                          alt="תצוגה מקדימה"
                          className="h-full w-full object-contain"
                        />
                        <button
                          onClick={() => setChallengeForm((prev) => ({ ...prev, imageData: "" }))}
                          className="absolute left-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] text-white"
                        >
                          ✕
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    onClick={editingChallenge ? handleEditChallenge : handleAddChallenge}
                    disabled={challengeSaving}
                    className="rounded-xl bg-primary px-6 py-2.5 text-sm font-medium text-white transition-all hover:bg-primary-dark active:scale-95 disabled:opacity-50"
                  >
                    {challengeSaving
                      ? "שומר..."
                      : editingChallenge
                        ? "💾 שמור שינויים"
                        : "✓ הוסף אתגר"}
                  </button>
                  <button
                    onClick={cancelChallengeForm}
                    className="rounded-xl border border-edge px-4 py-2.5 text-sm text-body transition-colors hover:bg-surface-hover"
                  >
                    ביטול
                  </button>
                </div>
              </div>
            </div>
          )}

          {challengesLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-24 animate-pulse rounded-2xl bg-surface-hover"
                />
              ))}
            </div>
          ) : challenges.length > 0 ? (
            <div className="space-y-3">
              {challenges.map((challenge) => (
                <div
                  key={challenge.id}
                  className="flex items-center gap-3 rounded-2xl border border-edge bg-surface p-3 transition-all hover:shadow-md sm:gap-4"
                >
                  <button
                    onClick={() => setChallengePreview(challenge)}
                    className="h-16 w-16 flex-shrink-0 cursor-pointer overflow-hidden rounded-xl bg-white transition-transform hover:scale-105 sm:h-20 sm:w-20"
                  >
                    <img
                      src={challenge.imageData}
                      alt={challenge.title}
                      className="h-full w-full object-contain"
                    />
                  </button>

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-bold text-heading">{challenge.title}</h3>
                    <p className="mt-0.5 truncate text-xs text-body">{challenge.description}</p>
                    <p className="mt-0.5 text-xs text-muted">
                      💡 תשובה: <span className="font-medium text-heading">{challenge.answer}</span>
                    </p>
                  </div>

                  <div className="flex flex-shrink-0 items-center gap-1">
                    <button
                      onClick={() => setChallengePreview(challenge)}
                      className="rounded-xl px-2 py-1.5 text-xs text-body transition-colors hover:bg-surface-hover"
                      title="תצוגה מקדימה"
                    >
                      👁️
                    </button>
                    <button
                      onClick={() => openEditChallenge(challenge)}
                      className="rounded-xl px-2 py-1.5 text-xs text-body transition-colors hover:bg-primary-light hover:text-primary-dark"
                      title="ערוך"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => setDeleteConfirmChallenge(challenge)}
                      className="rounded-xl px-2 py-1.5 text-xs text-body transition-colors hover:bg-rose-light hover:text-rose"
                      title="מחק"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl bg-surface-hover py-16 text-center">
              <span className="mb-4 block text-5xl">🧩</span>
              <p className="text-xl font-bold text-heading">אין אתגרים</p>
              <p className="mt-2 text-body">לחצו &quot;הוסף אתגר&quot; כדי להתחיל</p>
            </div>
          )}
        </div>
      )}

      {/* ══════════════ MODALS ══════════════ */}

      {/* Drawing Preview */}
      {previewDrawing && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/70 p-4 animate-fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewDrawing(null);
          }}
        >
          <div className="relative w-full max-w-lg animate-pop">
            <button
              onClick={() => setPreviewDrawing(null)}
              className="absolute -left-2 -top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-surface text-heading shadow-lg transition-transform hover:scale-110"
            >
              ✕
            </button>
            <div className="overflow-hidden rounded-3xl bg-surface shadow-2xl">
              <div className="flex aspect-square items-center justify-center bg-white p-4">
                <img
                  src={previewDrawing.imageData}
                  alt={previewDrawing.title}
                  className="max-h-full max-w-full object-contain"
                />
              </div>
              <div className="p-4">
                <h3 className="text-lg font-bold text-heading">
                  {previewDrawing.title}
                </h3>
                <p className="mt-1 text-sm text-muted">
                  🎨 {previewDrawing.username} · {formatDate(previewDrawing.createdAt)} ·{" "}
                  {previewDrawing.isPublic ? "🌍 ציבורי" : "🔒 אישי"}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Drawing Confirmation */}
      {deleteConfirmDrawing && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 p-4 animate-fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget && !deletingDrawingId) {
              setDeleteConfirmDrawing(null);
            }
          }}
        >
          <div className="w-full max-w-sm rounded-3xl bg-surface p-6 animate-pop">
            <div className="mb-4 text-center">
              <span className="mb-2 block text-5xl">🗑️</span>
              <h3 className="text-xl font-bold text-heading">מחיקת ציור</h3>
              <p className="mt-2 text-sm text-body">
                בטוח שרוצה למחוק את &quot;{deleteConfirmDrawing.title}&quot;?
              </p>
              <p className="mt-1 text-xs text-muted">הפעולה לא ניתנת לביטול</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => handleDeleteDrawing(deleteConfirmDrawing)}
                disabled={!!deletingDrawingId}
                className="flex-1 rounded-2xl bg-red-500 py-3 font-medium text-white transition-all hover:bg-red-600 active:scale-95 disabled:opacity-50"
              >
                {deletingDrawingId ? "מוחק..." : "🗑️ כן, מחק"}
              </button>
              <button
                onClick={() => setDeleteConfirmDrawing(null)}
                disabled={!!deletingDrawingId}
                className="rounded-2xl border border-edge bg-surface px-5 py-3 font-medium text-body transition-colors hover:bg-surface-hover"
              >
                ביטול
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete User Confirmation */}
      {deleteConfirmUser && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 p-4 animate-fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget && !deletingUserId) {
              setDeleteConfirmUser(null);
            }
          }}
        >
          <div className="w-full max-w-sm rounded-3xl bg-surface p-6 animate-pop">
            <div className="mb-4 text-center">
              <span className="mb-2 block text-5xl">⚠️</span>
              <h3 className="text-xl font-bold text-heading">מחיקת משתמש</h3>
              <p className="mt-2 text-sm text-body">
                בטוח שרוצה למחוק את &quot;{deleteConfirmUser.username}&quot;?
              </p>
              <p className="mt-1 text-xs text-muted">
                כל הציורים ({deleteConfirmUser.drawingsCount}) והניקודים (
                {deleteConfirmUser.scoresCount}) של המשתמש יימחקו לצמיתות
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => handleDeleteUser(deleteConfirmUser)}
                disabled={!!deletingUserId}
                className="flex-1 rounded-2xl bg-red-500 py-3 font-medium text-white transition-all hover:bg-red-600 active:scale-95 disabled:opacity-50"
              >
                {deletingUserId ? "מוחק..." : "🗑️ כן, מחק"}
              </button>
              <button
                onClick={() => setDeleteConfirmUser(null)}
                disabled={!!deletingUserId}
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
