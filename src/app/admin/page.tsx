"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useUser } from "@/hooks/useUser";

type AdminTab =
  | "dashboard"
  | "drawings"
  | "users"
  | "challenges"
  | "messages"
  | "colors"
  | "game-settings"
  | "contact-reasons";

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

interface ContactMessage {
  id: string;
  name: string;
  message: string;
  imageData: string | null;
  isRead: boolean;
  reasonLabel: string;
  createdAt: string;
}

interface ContactReasonItem {
  id: string;
  label: string;
  sortOrder: number;
  isActive: boolean;
  messagesCount: number;
  createdAt: string;
}

interface GameConfigItem {
  gameType: string;
  questionCount: number;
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

const GAME_TYPE_LABELS: Record<string, string> = {
  "flag-quiz": "חידון דגלים",
  "true-or-false": "נכון או לא נכון",
  "emoji-quiz": "חידון אימוג׳ים",
  "trivia": "טריוויה לילדים",
  "number-sequence": "סדרות מספרים",
  "odd-one-out": "מי לא שייך",
  "word-scramble": "ערבוב אותיות",
  "pair-match": "התאמת זוגות",
  "word-guess": "נחש את המילה",
  "math-quiz": "חידון חשבון",
  "word-search": "חיפוש מילים",
};

interface NavItem {
  id: AdminTab;
  label: string;
  icon: string;
  group: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: "dashboard", label: "דשבורד", icon: "📊", group: "ראשי" },
  { id: "drawings", label: "ציורים", icon: "🖼️", group: "תוכן" },
  { id: "challenges", label: "אתגרים", icon: "🧩", group: "תוכן" },
  { id: "users", label: "משתמשים", icon: "👥", group: "ניהול" },
  { id: "messages", label: "פניות", icon: "📬", group: "ניהול" },
  { id: "contact-reasons", label: "סיבות פנייה", icon: "📋", group: "ניהול" },
  { id: "colors", label: "עיצוב", icon: "🎨", group: "הגדרות" },
  { id: "game-settings", label: "הגדרות משחקים", icon: "⚙️", group: "הגדרות" },
];

export default function AdminPage() {
  const { user, loading: userLoading } = useUser();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastIdRef = useRef(0);

  // ── Stats ──
  const [stats, setStats] = useState<Stats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);

  // ── Drawings ──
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

  // ── Colors ──
  const [drawingColors, setDrawingColors] = useState<string[]>([]);
  const [newColor, setNewColor] = useState("#ff0000");
  const [colorsLoading, setColorsLoading] = useState(false);
  const [drawingColorsSaving, setDrawingColorsSaving] = useState(false);
  const [siteColors, setSiteColors] = useState<SiteColors | null>(null);
  const [siteColorsSaving, setSiteColorsSaving] = useState(false);

  // ── Users ──
  const [users, setUsers] = useState<UserItem[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersSearch, setUsersSearch] = useState("");
  const [deleteConfirmUser, setDeleteConfirmUser] = useState<UserItem | null>(null);
  const [deletingUserId, setDeletingUserId] = useState<string | null>(null);
  const [togglingAdminId, setTogglingAdminId] = useState<string | null>(null);

  // ── Challenges ──
  const [challenges, setChallenges] = useState<ChallengeItem[]>([]);
  const [challengesLoading, setChallengesLoading] = useState(false);
  const [showAddChallenge, setShowAddChallenge] = useState(false);
  const [editingChallenge, setEditingChallenge] = useState<ChallengeItem | null>(null);
  const [deleteConfirmChallenge, setDeleteConfirmChallenge] = useState<ChallengeItem | null>(null);
  const [deletingChallengeId, setDeletingChallengeId] = useState<string | null>(null);
  const [challengeForm, setChallengeForm] = useState({ title: "", description: "", answer: "", imageData: "" });
  const [challengeSaving, setChallengeSaving] = useState(false);
  const [challengePreview, setChallengePreview] = useState<ChallengeItem | null>(null);

  // ── Messages ──
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [messagesPage, setMessagesPage] = useState(1);
  const [messagesTotalPages, setMessagesTotalPages] = useState(1);
  const [messagesTotal, setMessagesTotal] = useState(0);
  const [messagesUnread, setMessagesUnread] = useState(0);
  const [messagesFilter, setMessagesFilter] = useState<"all" | "unread">("all");
  const [deleteConfirmMessage, setDeleteConfirmMessage] = useState<ContactMessage | null>(null);
  const [deletingMessageId, setDeletingMessageId] = useState<string | null>(null);
  const [expandedMessage, setExpandedMessage] = useState<string | null>(null);

  // ── Contact Reasons ──
  const [contactReasons, setContactReasons] = useState<ContactReasonItem[]>([]);
  const [contactReasonsLoading, setContactReasonsLoading] = useState(false);
  const [newReasonLabel, setNewReasonLabel] = useState("");
  const [reasonSaving, setReasonSaving] = useState(false);
  const [editingReason, setEditingReason] = useState<ContactReasonItem | null>(null);
  const [editReasonLabel, setEditReasonLabel] = useState("");
  const [deleteConfirmReason, setDeleteConfirmReason] = useState<ContactReasonItem | null>(null);
  const [deletingReasonId, setDeletingReasonId] = useState<string | null>(null);

  // ── Game Config ──
  const [gameConfigs, setGameConfigs] = useState<GameConfigItem[]>([]);
  const [gameConfigsLoading, setGameConfigsLoading] = useState(false);
  const [savingGameType, setSavingGameType] = useState<string | null>(null);
  const [editedConfigs, setEditedConfigs] = useState<Record<string, number>>({});

  // ══════════════════════════════════════════
  //  TOAST
  // ══════════════════════════════════════════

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

  // ══════════════════════════════════════════
  //  DATA FETCHERS
  // ══════════════════════════════════════════

  const fetchStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const res = await fetch("/api/admin/stats");
      if (res.ok) setStats(await res.json());
    } catch { /* non-critical */ } finally {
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
      if (drawRes.ok) setDrawingColors((await drawRes.json()).colors);
      if (siteRes.ok) setSiteColors((await siteRes.json()).colors);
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
      if (res.ok) setUsers((await res.json()).users);
      else addToast("שגיאה בטעינת המשתמשים", "error");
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
      if (res.ok) setChallenges((await res.json()).challenges);
      else addToast("שגיאה בטעינת האתגרים", "error");
    } catch {
      addToast("שגיאה בטעינת האתגרים", "error");
    } finally {
      setChallengesLoading(false);
    }
  }, [addToast]);

  const fetchMessages = useCallback(async (page: number, filter: "all" | "unread") => {
    setMessagesLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page) });
      if (filter === "unread") params.set("filter", "unread");
      const res = await fetch(`/api/admin/contact-messages?${params}`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages);
        setMessagesTotalPages(data.pages);
        setMessagesPage(data.page);
        setMessagesTotal(data.total);
        setMessagesUnread(data.unreadCount);
      } else {
        addToast("שגיאה בטעינת הפניות", "error");
      }
    } catch {
      addToast("שגיאה בטעינת הפניות", "error");
    } finally {
      setMessagesLoading(false);
    }
  }, [addToast]);

  const fetchContactReasons = useCallback(async () => {
    setContactReasonsLoading(true);
    try {
      const res = await fetch("/api/admin/contact-reasons");
      if (res.ok) {
        const data = await res.json();
        setContactReasons(data.reasons);
      } else {
        addToast("שגיאה בטעינת סיבות הפנייה", "error");
      }
    } catch {
      addToast("שגיאה בטעינת סיבות הפנייה", "error");
    } finally {
      setContactReasonsLoading(false);
    }
  }, [addToast]);

  const fetchGameConfigs = useCallback(async () => {
    setGameConfigsLoading(true);
    try {
      const res = await fetch("/api/admin/game-config");
      if (res.ok) {
        const data = await res.json();
        setGameConfigs(data.configs || []);
      } else {
        addToast("שגיאה בטעינת הגדרות המשחקים", "error");
      }
    } catch {
      addToast("שגיאה בטעינת הגדרות המשחקים", "error");
    } finally {
      setGameConfigsLoading(false);
    }
  }, [addToast]);

  // ── Initial + tab data load ──

  useEffect(() => {
    if (user?.isAdmin) fetchStats();
  }, [user, fetchStats]);

  useEffect(() => {
    if (!user?.isAdmin) return;
    if (activeTab === "colors") fetchColors();
    if (activeTab === "users") fetchUsers();
    if (activeTab === "challenges") fetchChallenges();
    if (activeTab === "messages") fetchMessages(1, messagesFilter);
    if (activeTab === "game-settings") fetchGameConfigs();
    if (activeTab === "contact-reasons") fetchContactReasons();
  }, [activeTab, user, fetchColors, fetchUsers, fetchChallenges, fetchMessages, fetchGameConfigs, fetchContactReasons, messagesFilter]);

  useEffect(() => {
    if (!user?.isAdmin || activeTab !== "drawings") return;
    fetchDrawings(1, debouncedSearch);
  }, [activeTab, user, debouncedSearch, fetchDrawings]);

  // fetch unread count for sidebar badge
  useEffect(() => {
    if (!user?.isAdmin) return;
    fetch("/api/admin/contact-messages?page=1")
      .then((r) => r.ok ? r.json() : null)
      .then((d) => { if (d) setMessagesUnread(d.unreadCount); })
      .catch(() => {});
  }, [user]);

  // ══════════════════════════════════════════
  //  DRAWING ACTIONS
  // ══════════════════════════════════════════

  const handleRename = async (id: string) => {
    if (!renameValue.trim()) return;
    try {
      const res = await fetch(`/api/drawings/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: renameValue.trim() }),
      });
      if (res.ok) {
        setDrawings((prev) => prev.map((d) => (d.id === id ? { ...d, title: renameValue.trim() } : d)));
        setRenamingId(null);
        setRenameValue("");
        addToast("השם עודכן בהצלחה", "success");
      } else addToast("שגיאה בשינוי השם", "error");
    } catch { addToast("שגיאה בשינוי השם", "error"); }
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
      } else addToast("שגיאה במחיקת הציור", "error");
    } catch { addToast("שגיאה במחיקת הציור", "error"); }
    finally { setDeletingDrawingId(null); }
  };

  const handleToggleVisibility = async (drawing: DrawingItem) => {
    try {
      const res = await fetch(`/api/drawings/${drawing.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublic: !drawing.isPublic }),
      });
      if (res.ok) {
        setDrawings((prev) => prev.map((d) => (d.id === drawing.id ? { ...d, isPublic: !d.isPublic } : d)));
        addToast(drawing.isPublic ? "הציור הפך לאישי" : "הציור הפך לציבורי", "success");
      } else addToast("שגיאה בשינוי הנראות", "error");
    } catch { addToast("שגיאה בשינוי הנראות", "error"); }
  };

  // ══════════════════════════════════════════
  //  COLOR ACTIONS
  // ══════════════════════════════════════════

  const handleAddColor = () => {
    if (!newColor || drawingColors.includes(newColor)) {
      if (drawingColors.includes(newColor)) addToast("הצבע כבר קיים", "info");
      return;
    }
    setDrawingColors((prev) => [...prev, newColor]);
  };

  const handleRemoveColor = (color: string) => {
    if (drawingColors.length <= 1) { addToast("חייב להישאר לפחות צבע אחד", "info"); return; }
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
      if (res.ok) addToast("צבעי הציור נשמרו בהצלחה", "success");
      else addToast("שגיאה בשמירת צבעי הציור", "error");
    } catch { addToast("שגיאה בשמירת צבעי הציור", "error"); }
    finally { setDrawingColorsSaving(false); }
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
      if (res.ok) addToast("צבעי האתר נשמרו בהצלחה", "success");
      else addToast("שגיאה בשמירת צבעי האתר", "error");
    } catch { addToast("שגיאה בשמירת צבעי האתר", "error"); }
    finally { setSiteColorsSaving(false); }
  };

  const handleResetSiteColors = () => {
    setSiteColors({ ...DEFAULT_SITE_COLORS });
    addToast("צבעי האתר אופסו לברירת מחדל — לחץ שמור כדי להחיל", "info");
  };

  // ══════════════════════════════════════════
  //  USER ACTIONS
  // ══════════════════════════════════════════

  const handleToggleAdmin = async (u: UserItem) => {
    setTogglingAdminId(u.id);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: u.id, isAdmin: !u.isAdmin }),
      });
      if (res.ok) {
        setUsers((prev) => prev.map((usr) => (usr.id === u.id ? { ...usr, isAdmin: !usr.isAdmin } : usr)));
        addToast(u.isAdmin ? `הוסרה הרשאת מנהל מ-${u.username}` : `${u.username} קיבל הרשאת מנהל`, "success");
      } else {
        const data = await res.json().catch(() => ({}));
        addToast(data.error || "שגיאה בעדכון ההרשאות", "error");
      }
    } catch { addToast("שגיאה בעדכון ההרשאות", "error"); }
    finally { setTogglingAdminId(null); }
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
    } catch { addToast("שגיאה במחיקת המשתמש", "error"); }
    finally { setDeletingUserId(null); }
  };

  // ══════════════════════════════════════════
  //  CHALLENGE ACTIONS
  // ══════════════════════════════════════════

  const handleChallengeImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { addToast("הקובץ גדול מדי (מקסימום 5MB)", "error"); return; }
    const reader = new FileReader();
    reader.onload = () => setChallengeForm((prev) => ({ ...prev, imageData: reader.result as string }));
    reader.readAsDataURL(file);
  };

  const handleAddChallenge = async () => {
    if (!challengeForm.title.trim() || !challengeForm.description.trim() || !challengeForm.answer.trim() || !challengeForm.imageData) {
      addToast("יש למלא את כל השדות ולהעלות תמונה", "error"); return;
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
      } else addToast("שגיאה בהוספת האתגר", "error");
    } catch { addToast("שגיאה בהוספת האתגר", "error"); }
    finally { setChallengeSaving(false); }
  };

  const handleEditChallenge = async () => {
    if (!editingChallenge) return;
    if (!challengeForm.title.trim() || !challengeForm.description.trim() || !challengeForm.answer.trim() || !challengeForm.imageData) {
      addToast("יש למלא את כל השדות", "error"); return;
    }
    setChallengeSaving(true);
    try {
      const res = await fetch("/api/admin/challenges", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editingChallenge.id, ...challengeForm }),
      });
      if (res.ok) {
        setChallenges((prev) => prev.map((c) => (c.id === editingChallenge.id ? { ...c, ...challengeForm } : c)));
        setEditingChallenge(null);
        setChallengeForm({ title: "", description: "", answer: "", imageData: "" });
        addToast("האתגר עודכן בהצלחה", "success");
      } else addToast("שגיאה בעדכון האתגר", "error");
    } catch { addToast("שגיאה בעדכון האתגר", "error"); }
    finally { setChallengeSaving(false); }
  };

  const handleDeleteChallenge = async (challenge: ChallengeItem) => {
    setDeletingChallengeId(challenge.id);
    try {
      const res = await fetch(`/api/admin/challenges?id=${challenge.id}`, { method: "DELETE" });
      if (res.ok) {
        setChallenges((prev) => prev.filter((c) => c.id !== challenge.id));
        setDeleteConfirmChallenge(null);
        addToast(`האתגר "${challenge.title}" נמחק`, "success");
      } else addToast("שגיאה במחיקת האתגר", "error");
    } catch { addToast("שגיאה במחיקת האתגר", "error"); }
    finally { setDeletingChallengeId(null); }
  };

  const openEditChallenge = (c: ChallengeItem) => {
    setEditingChallenge(c);
    setChallengeForm({ title: c.title, description: c.description, answer: c.answer, imageData: c.imageData });
    setShowAddChallenge(false);
  };

  const cancelChallengeForm = () => {
    setEditingChallenge(null);
    setShowAddChallenge(false);
    setChallengeForm({ title: "", description: "", answer: "", imageData: "" });
  };

  // ══════════════════════════════════════════
  //  MESSAGE ACTIONS
  // ══════════════════════════════════════════

  const handleToggleMessageRead = async (msg: ContactMessage) => {
    try {
      const res = await fetch("/api/admin/contact-messages", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: msg.id, isRead: !msg.isRead }),
      });
      if (res.ok) {
        setMessages((prev) => prev.map((m) => (m.id === msg.id ? { ...m, isRead: !m.isRead } : m)));
        setMessagesUnread((prev) => msg.isRead ? prev + 1 : Math.max(0, prev - 1));
        addToast(msg.isRead ? "הפנייה סומנה כלא נקראה" : "הפנייה סומנה כנקראה", "success");
      } else addToast("שגיאה בעדכון הפנייה", "error");
    } catch { addToast("שגיאה בעדכון הפנייה", "error"); }
  };

  const handleDeleteMessage = async (msg: ContactMessage) => {
    setDeletingMessageId(msg.id);
    try {
      const res = await fetch(`/api/admin/contact-messages?id=${msg.id}`, { method: "DELETE" });
      if (res.ok) {
        setMessages((prev) => prev.filter((m) => m.id !== msg.id));
        setDeleteConfirmMessage(null);
        if (!msg.isRead) setMessagesUnread((prev) => Math.max(0, prev - 1));
        addToast("הפנייה נמחקה", "success");
      } else addToast("שגיאה במחיקת הפנייה", "error");
    } catch { addToast("שגיאה במחיקת הפנייה", "error"); }
    finally { setDeletingMessageId(null); }
  };

  // ══════════════════════════════════════════
  //  GAME CONFIG ACTIONS
  // ══════════════════════════════════════════

  const handleSaveGameConfig = async (gameType: string) => {
    const count = editedConfigs[gameType];
    if (count === undefined || count < 1) { addToast("מספר השאלות חייב להיות לפחות 1", "error"); return; }
    setSavingGameType(gameType);
    try {
      const res = await fetch("/api/admin/game-config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameType, questionCount: count }),
      });
      if (res.ok) {
        setGameConfigs((prev) => {
          const exists = prev.find((c) => c.gameType === gameType);
          if (exists) return prev.map((c) => (c.gameType === gameType ? { ...c, questionCount: count } : c));
          return [...prev, { gameType, questionCount: count }];
        });
        setEditedConfigs((prev) => { const next = { ...prev }; delete next[gameType]; return next; });
        addToast(`הגדרות ${GAME_TYPE_LABELS[gameType] || gameType} נשמרו`, "success");
      } else addToast("שגיאה בשמירת ההגדרות", "error");
    } catch { addToast("שגיאה בשמירת ההגדרות", "error"); }
    finally { setSavingGameType(null); }
  };

  // ══════════════════════════════════════════
  //  CONTACT REASON ACTIONS
  // ══════════════════════════════════════════

  const handleAddReason = async () => {
    if (!newReasonLabel.trim()) {
      addToast("יש להזין שם סיבה", "error");
      return;
    }
    setReasonSaving(true);
    try {
      const res = await fetch("/api/admin/contact-reasons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label: newReasonLabel.trim() }),
      });
      if (res.ok) {
        const data = await res.json();
        setContactReasons((prev) => [...prev, data.reason]);
        setNewReasonLabel("");
        addToast("הסיבה נוספה בהצלחה", "success");
      } else {
        addToast("שגיאה בהוספת הסיבה", "error");
      }
    } catch {
      addToast("שגיאה בהוספת הסיבה", "error");
    } finally {
      setReasonSaving(false);
    }
  };

  const handleUpdateReason = async () => {
    if (!editingReason || !editReasonLabel.trim()) return;
    try {
      const res = await fetch("/api/admin/contact-reasons", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editingReason.id, label: editReasonLabel.trim() }),
      });
      if (res.ok) {
        setContactReasons((prev) =>
          prev.map((r) => (r.id === editingReason.id ? { ...r, label: editReasonLabel.trim() } : r))
        );
        setEditingReason(null);
        setEditReasonLabel("");
        addToast("הסיבה עודכנה בהצלחה", "success");
      } else {
        addToast("שגיאה בעדכון הסיבה", "error");
      }
    } catch {
      addToast("שגיאה בעדכון הסיבה", "error");
    }
  };

  const handleToggleReasonActive = async (reason: ContactReasonItem) => {
    try {
      const res = await fetch("/api/admin/contact-reasons", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: reason.id, isActive: !reason.isActive }),
      });
      if (res.ok) {
        setContactReasons((prev) =>
          prev.map((r) => (r.id === reason.id ? { ...r, isActive: !r.isActive } : r))
        );
        addToast(reason.isActive ? "הסיבה הושבתה" : "הסיבה הופעלה", "success");
      } else {
        addToast("שגיאה בעדכון הסיבה", "error");
      }
    } catch {
      addToast("שגיאה בעדכון הסיבה", "error");
    }
  };

  const handleDeleteReason = async (reason: ContactReasonItem) => {
    setDeletingReasonId(reason.id);
    try {
      const res = await fetch(`/api/admin/contact-reasons?id=${reason.id}`, { method: "DELETE" });
      if (res.ok) {
        setContactReasons((prev) => prev.filter((r) => r.id !== reason.id));
        setDeleteConfirmReason(null);
        addToast(`הסיבה "${reason.label}" נמחקה`, "success");
      } else {
        addToast("שגיאה במחיקת הסיבה", "error");
      }
    } catch {
      addToast("שגיאה במחיקת הסיבה", "error");
    } finally {
      setDeletingReasonId(null);
    }
  };

  // ══════════════════════════════════════════
  //  HELPERS
  // ══════════════════════════════════════════

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString("he-IL", {
      day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
    });
  };

  const formatDateShort = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString("he-IL", { day: "numeric", month: "short" });
  };

  const filteredUsers = usersSearch ? users.filter((u) => u.username.includes(usersSearch)) : users;

  const getConfigValue = (gameType: string) => {
    if (editedConfigs[gameType] !== undefined) return editedConfigs[gameType];
    const config = gameConfigs.find((c) => c.gameType === gameType);
    return config?.questionCount ?? 15;
  };

  const navigateTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setSidebarOpen(false);
  };

  const refreshCurrentTab = () => {
    fetchStats();
    if (activeTab === "drawings") fetchDrawings(drawingsPage, debouncedSearch);
    if (activeTab === "colors") fetchColors();
    if (activeTab === "users") fetchUsers();
    if (activeTab === "challenges") fetchChallenges();
    if (activeTab === "messages") fetchMessages(messagesPage, messagesFilter);
    if (activeTab === "game-settings") fetchGameConfigs();
    if (activeTab === "contact-reasons") fetchContactReasons();
  };

  // ══════════════════════════════════════════
  //  LOADING & AUTH GUARD
  // ══════════════════════════════════════════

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

  // ══════════════════════════════════════════
  //  RENDER
  // ══════════════════════════════════════════

  const groups = [...new Set(NAV_ITEMS.map((n) => n.group))];

  return (
    <div className="min-h-screen bg-page">
      {/* ── Toasts ── */}
      <div className="fixed left-1/2 top-20 z-[200] flex -translate-x-1/2 flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`animate-slide-up rounded-2xl px-5 py-3 text-sm font-medium shadow-lg backdrop-blur-sm transition-all ${
              toast.type === "success" ? "bg-mint/90 text-heading"
                : toast.type === "error" ? "bg-rose/90 text-heading"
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

      {/* ── Mobile Header ── */}
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-edge bg-surface/95 px-4 py-3 backdrop-blur-sm lg:hidden">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="flex h-10 w-10 items-center justify-center rounded-xl text-xl transition-colors hover:bg-surface-hover"
        >
          {sidebarOpen ? "✕" : "☰"}
        </button>
        <h1 className="text-lg font-bold text-heading">🛡️ לוח בקרה</h1>
        <button
          onClick={refreshCurrentTab}
          className="flex h-10 w-10 items-center justify-center rounded-xl text-lg transition-colors hover:bg-surface-hover"
        >
          🔄
        </button>
      </div>

      <div className="flex">
        {/* ── Sidebar Overlay (mobile) ── */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-30 bg-black/40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* ── Sidebar ── */}
        <aside
          className={`fixed top-0 z-40 flex h-full w-64 flex-col border-l border-edge bg-surface transition-transform duration-300 lg:sticky lg:top-0 lg:z-auto lg:translate-x-0 ${
            sidebarOpen ? "translate-x-0" : "translate-x-full lg:translate-x-0"
          }`}
        >
          {/* Sidebar header */}
          <div className="border-b border-edge p-5">
            <Link href="/" className="group flex items-center gap-2">
              <span className="text-2xl">🛡️</span>
              <div>
                <h2 className="text-lg font-bold text-heading">לוח בקרה</h2>
                <p className="text-xs text-muted group-hover:text-body transition-colors">← חזרה לאתר</p>
              </div>
            </Link>
          </div>

          {/* Nav items */}
          <nav className="flex-1 overflow-y-auto p-3">
            {groups.map((group) => (
              <div key={group} className="mb-4">
                <p className="mb-1.5 px-3 text-[11px] font-bold uppercase tracking-wider text-muted">
                  {group}
                </p>
                {NAV_ITEMS.filter((n) => n.group === group).map((item) => (
                  <button
                    key={item.id}
                    onClick={() => navigateTab(item.id)}
                    className={`mb-0.5 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                      activeTab === item.id
                        ? "bg-primary/10 text-primary-dark shadow-sm"
                        : "text-body hover:bg-surface-hover hover:text-heading"
                    }`}
                  >
                    <span className="text-lg">{item.icon}</span>
                    <span className="flex-1 text-start">{item.label}</span>
                    {item.id === "messages" && messagesUnread > 0 && (
                      <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-rose px-1.5 text-[10px] font-bold text-white">
                        {messagesUnread}
                      </span>
                    )}
                    {item.id === "drawings" && drawingsTotal > 0 && activeTab !== "drawings" && (
                      <span className="rounded-full bg-surface-hover px-1.5 py-0.5 text-[10px] text-muted">{drawingsTotal}</span>
                    )}
                  </button>
                ))}
              </div>
            ))}
          </nav>

          {/* Sidebar footer */}
          <div className="border-t border-edge p-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-light text-sm">
                🛡️
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-heading">{user.username}</p>
                <p className="text-[11px] text-muted">מנהל</p>
              </div>
              <button
                onClick={refreshCurrentTab}
                className="hidden lg:flex h-8 w-8 items-center justify-center rounded-lg text-sm transition-colors hover:bg-surface-hover"
                title="רענן נתונים"
              >
                🔄
              </button>
            </div>
          </div>
        </aside>

        {/* ── Main Content ── */}
        <main className="min-h-screen flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-5xl">

            {/* ═══════════ DASHBOARD ═══════════ */}
            {activeTab === "dashboard" && (
              <div>
                <div className="mb-6">
                  <h1 className="text-2xl font-bold text-heading sm:text-3xl">ברוך הבא, {user.username}</h1>
                  <p className="mt-1 text-sm text-body">סקירה כללית של האתר</p>
                </div>

                {/* Stats Grid */}
                <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-3">
                  {[
                    { label: "משתמשים", value: stats?.usersCount, icon: "👥", bg: "bg-primary-light", tab: "users" as AdminTab },
                    { label: "חדשים השבוע", value: stats?.recentUsers, icon: "🆕", bg: "bg-mint-light" },
                    { label: "ציורים", value: stats?.drawingsCount, icon: "🖼️", bg: "bg-peach-light", tab: "drawings" as AdminTab },
                    { label: "ציורים ציבוריים", value: stats?.publicDrawingsCount, icon: "🌍", bg: "bg-secondary-light" },
                    { label: "ציורים השבוע", value: stats?.recentDrawings, icon: "✨", bg: "bg-rose-light" },
                    { label: "ניקודים", value: stats?.scoresCount, icon: "🎮", bg: "bg-lavender" },
                  ].map((card) => (
                    <button
                      key={card.label}
                      onClick={() => card.tab && navigateTab(card.tab)}
                      className={`rounded-2xl ${card.bg} p-4 text-start transition-all hover:scale-[1.02] hover:shadow-md ${card.tab ? "cursor-pointer" : "cursor-default"}`}
                    >
                      <div className="mb-1.5 text-xl">{card.icon}</div>
                      {statsLoading ? (
                        <div className="h-8 w-14 animate-pulse rounded-lg bg-surface/50" />
                      ) : (
                        <div className="text-2xl font-bold text-heading">{card.value?.toLocaleString("he-IL") ?? "—"}</div>
                      )}
                      <div className="mt-1 text-xs font-medium text-body">{card.label}</div>
                    </button>
                  ))}
                </div>

                {/* Quick Actions */}
                <div className="mb-8">
                  <h2 className="mb-4 text-lg font-bold text-heading">פעולות מהירות</h2>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {[
                      { label: "ניהול משתמשים", icon: "👥", tab: "users" as AdminTab },
                      { label: "ניהול ציורים", icon: "🖼️", tab: "drawings" as AdminTab },
                      { label: "פניות", icon: "📬", tab: "messages" as AdminTab, badge: messagesUnread },
                      { label: "הגדרות משחקים", icon: "⚙️", tab: "game-settings" as AdminTab },
                      { label: "ניהול אתגרים", icon: "🧩", tab: "challenges" as AdminTab },
                      { label: "עיצוב האתר", icon: "🎨", tab: "colors" as AdminTab },
                    ].map((action) => (
                      <button
                        key={action.label}
                        onClick={() => navigateTab(action.tab)}
                        className="relative flex flex-col items-center gap-2 rounded-2xl border border-edge bg-surface p-4 transition-all hover:border-primary/30 hover:shadow-md active:scale-[0.98]"
                      >
                        <span className="text-2xl">{action.icon}</span>
                        <span className="text-sm font-medium text-heading">{action.label}</span>
                        {action.badge && action.badge > 0 ? (
                          <span className="absolute left-2 top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose px-1.5 text-[10px] font-bold text-white">
                            {action.badge}
                          </span>
                        ) : null}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Status Overview */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-edge bg-surface p-5">
                    <h3 className="mb-3 text-base font-bold text-heading">📋 סטטוס מערכת</h3>
                    <div className="space-y-2.5">
                      {[
                        { label: "משתמשים פעילים", value: stats?.usersCount ?? 0 },
                        { label: "ציורים שמורים", value: stats?.drawingsCount ?? 0 },
                        { label: "אתגרים באתר", value: challenges.length || "—" },
                        { label: "פניות ממתינות", value: messagesUnread || 0, highlight: messagesUnread > 0 },
                      ].map((row) => (
                        <div key={row.label} className="flex items-center justify-between">
                          <span className="text-sm text-body">{row.label}</span>
                          <span className={`text-sm font-bold ${row.highlight ? "text-rose" : "text-heading"}`}>
                            {statsLoading ? "..." : row.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-edge bg-surface p-5">
                    <h3 className="mb-3 text-base font-bold text-heading">🔗 קישורים מהירים</h3>
                    <div className="space-y-2">
                      {[
                        { href: "/", label: "דף הבית", icon: "🏠" },
                        { href: "/gallery", label: "גלריית ציורים", icon: "🖼️" },
                        { href: "/games", label: "דף משחקים", icon: "🎮" },
                        { href: "/challenges", label: "דף אתגרים", icon: "🧩" },
                        { href: "/calm", label: "פינת רוגע", icon: "🌙" },
                        { href: "/parents", label: "להורים", icon: "👨‍👩‍👧" },
                      ].map((link) => (
                        <Link
                          key={link.href}
                          href={link.href}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-body transition-colors hover:bg-surface-hover hover:text-heading"
                        >
                          <span>{link.icon}</span>
                          <span>{link.label}</span>
                          <span className="mr-auto text-xs text-muted">←</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ═══════════ DRAWINGS TAB ═══════════ */}
            {activeTab === "drawings" && (
              <div>
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h1 className="text-2xl font-bold text-heading">🖼️ ניהול ציורים</h1>
                    <p className="mt-1 text-sm text-body">ניהול כל הציורים באתר</p>
                  </div>
                </div>

                <div className="mb-4">
                  <div className="relative">
                    <input
                      type="text"
                      value={drawingsSearch}
                      onChange={(e) => setDrawingsSearch(e.target.value)}
                      placeholder="חיפוש לפי שם ציור או שם משתמש..."
                      className="w-full rounded-2xl border border-edge bg-surface py-3 pr-11 pl-4 text-heading placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                    <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted">🔍</span>
                  </div>
                </div>

                {drawingsLoading ? (
                  <div className="space-y-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <div key={i} className="h-20 animate-pulse rounded-2xl bg-surface-hover" />
                    ))}
                  </div>
                ) : drawings.length > 0 ? (
                  <>
                    <div className="mb-3 text-xs text-muted">
                      {drawingsTotal} ציורים סה&quot;כ · עמוד {drawingsPage} מתוך {drawingsTotalPages}
                    </div>

                    <div className="space-y-3">
                      {drawings.map((drawing) => (
                        <div key={drawing.id} className="flex items-center gap-3 rounded-2xl border border-edge bg-surface p-3 transition-all hover:shadow-md sm:gap-4">
                          <button
                            onClick={() => setPreviewDrawing(drawing)}
                            className="h-14 w-14 flex-shrink-0 cursor-pointer overflow-hidden rounded-xl bg-white transition-transform hover:scale-105 sm:h-16 sm:w-16"
                          >
                            <img src={drawing.imageData} alt={drawing.title} className="h-full w-full object-contain" />
                          </button>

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
                                <button onClick={() => handleRename(drawing.id)} className="rounded-xl bg-primary px-3 py-1.5 text-xs font-medium text-white hover:bg-primary-dark">שמור</button>
                                <button onClick={() => setRenamingId(null)} className="rounded-xl px-3 py-1.5 text-xs text-muted hover:bg-surface-hover">ביטול</button>
                              </div>
                            ) : (
                              <>
                                <h3 className="truncate font-bold text-heading">{drawing.title}</h3>
                                <p className="text-xs text-muted">
                                  <span className="inline-flex items-center gap-1">👤 {drawing.username}</span>
                                  <span className="mx-1.5">·</span>
                                  {formatDate(drawing.createdAt)}
                                  <span className="mx-1.5">·</span>
                                  <span className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-medium ${drawing.isPublic ? "bg-mint-light text-heading" : "bg-surface-hover text-muted"}`}>
                                    {drawing.isPublic ? "🌍 ציבורי" : "🔒 אישי"}
                                  </span>
                                </p>
                              </>
                            )}
                          </div>

                          {renamingId !== drawing.id && (
                            <div className="flex flex-shrink-0 items-center gap-1">
                              <button onClick={() => { setRenamingId(drawing.id); setRenameValue(drawing.title); }} className="rounded-xl px-2 py-1.5 text-xs text-body transition-colors hover:bg-primary-light hover:text-primary-dark" title="שנה שם">✏️</button>
                              <button onClick={() => handleToggleVisibility(drawing)} className="rounded-xl px-2 py-1.5 text-xs text-body transition-colors hover:bg-surface-hover" title={drawing.isPublic ? "הפוך לאישי" : "הפוך לציבורי"}>{drawing.isPublic ? "🔒" : "🌍"}</button>
                              <button onClick={() => setPreviewDrawing(drawing)} className="rounded-xl px-2 py-1.5 text-xs text-body transition-colors hover:bg-surface-hover" title="תצוגה מקדימה">👁️</button>
                              <button onClick={() => setDeleteConfirmDrawing(drawing)} className="rounded-xl px-2 py-1.5 text-xs text-body transition-colors hover:bg-rose-light hover:text-rose" title="מחק">🗑️</button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    {drawingsTotalPages > 1 && (
                      <div className="mt-6 flex items-center justify-center gap-2">
                        <button
                          onClick={() => fetchDrawings(drawingsPage - 1, debouncedSearch)}
                          disabled={drawingsPage <= 1}
                          className="rounded-xl border border-edge bg-surface px-3 py-2 text-sm text-body transition-all hover:bg-surface-hover disabled:opacity-30"
                        >→</button>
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
                                {showEllipsis && <span className="text-xs text-muted">···</span>}
                                <button
                                  onClick={() => fetchDrawings(p, debouncedSearch)}
                                  className={`h-9 w-9 rounded-xl text-sm font-medium transition-all ${drawingsPage === p ? "bg-primary text-white shadow-md" : "border border-edge bg-surface text-body hover:bg-surface-hover"}`}
                                >{p}</button>
                              </span>
                            );
                          })}
                        <button
                          onClick={() => fetchDrawings(drawingsPage + 1, debouncedSearch)}
                          disabled={drawingsPage >= drawingsTotalPages}
                          className="rounded-xl border border-edge bg-surface px-3 py-2 text-sm text-body transition-all hover:bg-surface-hover disabled:opacity-30"
                        >←</button>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="rounded-3xl bg-surface-hover py-16 text-center">
                    <span className="mb-4 block text-5xl">🖼️</span>
                    <p className="text-xl font-bold text-heading">אין ציורים</p>
                    <p className="mt-2 text-body">{drawingsSearch ? "לא נמצאו ציורים לחיפוש זה" : "עדיין אין ציורים באתר"}</p>
                  </div>
                )}
              </div>
            )}

            {/* ═══════════ USERS TAB ═══════════ */}
            {activeTab === "users" && (
              <div>
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h1 className="text-2xl font-bold text-heading">👥 ניהול משתמשים</h1>
                    <p className="mt-1 text-sm text-body">ניהול הרשאות ומשתמשים</p>
                  </div>
                  <div className="rounded-xl bg-primary-light px-3 py-1.5 text-sm font-medium text-primary-dark">
                    {users.length} משתמשים
                  </div>
                </div>

                <div className="mb-4">
                  <div className="relative">
                    <input
                      type="text"
                      value={usersSearch}
                      onChange={(e) => setUsersSearch(e.target.value)}
                      placeholder="חיפוש משתמש לפי שם..."
                      className="w-full rounded-2xl border border-edge bg-surface py-3 pr-11 pl-4 text-heading placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                    <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted">🔍</span>
                  </div>
                </div>

                {usersLoading ? (
                  <div className="space-y-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <div key={i} className="h-20 animate-pulse rounded-2xl bg-surface-hover" />
                    ))}
                  </div>
                ) : filteredUsers.length > 0 ? (
                  <>
                    {usersSearch && (
                      <div className="mb-3 text-xs text-muted">{filteredUsers.length} מסוננים מתוך {users.length}</div>
                    )}

                    <div className="space-y-3">
                      {filteredUsers.map((u) => {
                        const isSelf = u.id === user?.userId;
                        return (
                          <div key={u.id} className={`flex items-center gap-3 rounded-2xl border bg-surface p-3 transition-all hover:shadow-md sm:gap-4 sm:p-4 ${isSelf ? "border-primary/30" : "border-edge"}`}>
                            <div className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full text-lg sm:h-12 sm:w-12 ${u.isAdmin ? "bg-primary-light" : u.isGuest ? "bg-surface-hover" : "bg-mint-light"}`}>
                              {u.isAdmin ? "🛡️" : u.isGuest ? "👻" : "👤"}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <h3 className="truncate font-bold text-heading">{u.username}</h3>
                                {u.isAdmin && <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-white">מנהל</span>}
                                {u.isGuest && <span className="rounded-full bg-surface-hover px-2 py-0.5 text-[10px] font-medium text-muted">אורח</span>}
                                {isSelf && <span className="rounded-full bg-mint-light px-2 py-0.5 text-[10px] font-medium text-heading">את/ה</span>}
                              </div>
                              <p className="mt-0.5 text-xs text-muted">
                                הצטרף {formatDate(u.createdAt)}
                                <span className="mx-1.5">·</span>{u.drawingsCount} ציורים
                                <span className="mx-1.5">·</span>{u.scoresCount} ניקודים
                              </p>
                            </div>
                            {!isSelf && (
                              <div className="flex flex-shrink-0 items-center gap-1">
                                <button
                                  onClick={() => handleToggleAdmin(u)}
                                  disabled={togglingAdminId === u.id}
                                  className={`rounded-xl px-2.5 py-1.5 text-xs font-medium transition-colors disabled:opacity-50 ${u.isAdmin ? "text-body hover:bg-surface-hover" : "text-body hover:bg-primary-light hover:text-primary-dark"}`}
                                  title={u.isAdmin ? "הסר הרשאת מנהל" : "הפוך למנהל"}
                                >
                                  {togglingAdminId === u.id ? "..." : u.isAdmin ? "🚫 הסר מנהל" : "🛡️ הפוך למנהל"}
                                </button>
                                <button onClick={() => setDeleteConfirmUser(u)} className="rounded-xl px-2.5 py-1.5 text-xs font-medium text-body transition-colors hover:bg-rose-light hover:text-rose" title="מחק משתמש">🗑️</button>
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
                    <p className="text-xl font-bold text-heading">{usersSearch ? "לא נמצאו משתמשים" : "אין משתמשים"}</p>
                    {usersSearch && <p className="mt-2 text-body">לא נמצאו משתמשים שתואמים ל&quot;{usersSearch}&quot;</p>}
                  </div>
                )}
              </div>
            )}

            {/* ═══════════ CHALLENGES TAB ═══════════ */}
            {activeTab === "challenges" && (
              <div>
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h1 className="text-2xl font-bold text-heading">🧩 ניהול אתגרים</h1>
                    <p className="mt-1 text-sm text-body">ניהול אתגרי התמונות באתר</p>
                  </div>
                  {!showAddChallenge && !editingChallenge && (
                    <button
                      onClick={() => {
                        setShowAddChallenge(true);
                        setChallengeForm({ title: "", description: "", answer: "", imageData: "" });
                      }}
                      className="rounded-xl bg-primary px-4 py-2 text-sm font-medium text-white transition-all hover:bg-primary-dark active:scale-95"
                    >+ הוסף אתגר</button>
                  )}
                </div>

                {(showAddChallenge || editingChallenge) && (
                  <div className="mb-6 rounded-3xl border border-edge bg-surface p-5 sm:p-6">
                    <h3 className="mb-4 text-lg font-bold text-heading">{editingChallenge ? "✏️ עריכת אתגר" : "➕ אתגר חדש"}</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="mb-1.5 block text-sm font-medium text-heading">כותרת</label>
                        <input type="text" value={challengeForm.title} onChange={(e) => setChallengeForm((prev) => ({ ...prev, title: e.target.value }))} placeholder="לדוגמה: כמה משולשים יש בתמונה?" maxLength={100} className="w-full rounded-xl border border-edge bg-page px-4 py-2.5 text-heading placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/40" />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-sm font-medium text-heading">תיאור</label>
                        <textarea value={challengeForm.description} onChange={(e) => setChallengeForm((prev) => ({ ...prev, description: e.target.value }))} placeholder="תיאור קצר של האתגר..." maxLength={500} rows={3} className="w-full resize-none rounded-xl border border-edge bg-page px-4 py-2.5 text-heading placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/40" />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-sm font-medium text-heading">תשובה</label>
                        <input type="text" value={challengeForm.answer} onChange={(e) => setChallengeForm((prev) => ({ ...prev, answer: e.target.value }))} placeholder="התשובה שתיחשף בלחיצה על הכפתור..." maxLength={300} className="w-full rounded-xl border border-edge bg-page px-4 py-2.5 text-heading placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/40" />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-sm font-medium text-heading">תמונה</label>
                        <div className="flex flex-wrap items-center gap-4">
                          <label className="cursor-pointer rounded-xl border-2 border-dashed border-edge px-6 py-4 text-center transition-colors hover:border-primary hover:bg-primary-light/30">
                            <span className="block text-2xl mb-1">📷</span>
                            <span className="text-xs text-body">לחצו להעלאת תמונה</span>
                            <input type="file" accept="image/*" onChange={handleChallengeImageUpload} className="hidden" />
                          </label>
                          {challengeForm.imageData && (
                            <div className="relative h-24 w-24 overflow-hidden rounded-xl border border-edge bg-white">
                              <img src={challengeForm.imageData} alt="תצוגה מקדימה" className="h-full w-full object-contain" />
                              <button onClick={() => setChallengeForm((prev) => ({ ...prev, imageData: "" }))} className="absolute left-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] text-white">✕</button>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-3 pt-2">
                        <button
                          onClick={editingChallenge ? handleEditChallenge : handleAddChallenge}
                          disabled={challengeSaving}
                          className="rounded-xl bg-primary px-6 py-2.5 text-sm font-medium text-white transition-all hover:bg-primary-dark active:scale-95 disabled:opacity-50"
                        >{challengeSaving ? "שומר..." : editingChallenge ? "💾 שמור שינויים" : "✓ הוסף אתגר"}</button>
                        <button onClick={cancelChallengeForm} className="rounded-xl border border-edge px-4 py-2.5 text-sm text-body transition-colors hover:bg-surface-hover">ביטול</button>
                      </div>
                    </div>
                  </div>
                )}

                {challengesLoading ? (
                  <div className="space-y-3">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className="h-24 animate-pulse rounded-2xl bg-surface-hover" />
                    ))}
                  </div>
                ) : challenges.length > 0 ? (
                  <div className="space-y-3">
                    {challenges.map((challenge) => (
                      <div key={challenge.id} className="flex items-center gap-3 rounded-2xl border border-edge bg-surface p-3 transition-all hover:shadow-md sm:gap-4">
                        <button onClick={() => setChallengePreview(challenge)} className="h-16 w-16 flex-shrink-0 cursor-pointer overflow-hidden rounded-xl bg-white transition-transform hover:scale-105 sm:h-20 sm:w-20">
                          <img src={challenge.imageData} alt={challenge.title} className="h-full w-full object-contain" />
                        </button>
                        <div className="min-w-0 flex-1">
                          <h3 className="truncate font-bold text-heading">{challenge.title}</h3>
                          <p className="mt-0.5 truncate text-xs text-body">{challenge.description}</p>
                          <p className="mt-0.5 text-xs text-muted">💡 תשובה: <span className="font-medium text-heading">{challenge.answer}</span></p>
                        </div>
                        <div className="flex flex-shrink-0 items-center gap-1">
                          <button onClick={() => setChallengePreview(challenge)} className="rounded-xl px-2 py-1.5 text-xs text-body transition-colors hover:bg-surface-hover" title="תצוגה מקדימה">👁️</button>
                          <button onClick={() => openEditChallenge(challenge)} className="rounded-xl px-2 py-1.5 text-xs text-body transition-colors hover:bg-primary-light hover:text-primary-dark" title="ערוך">✏️</button>
                          <button onClick={() => setDeleteConfirmChallenge(challenge)} className="rounded-xl px-2 py-1.5 text-xs text-body transition-colors hover:bg-rose-light hover:text-rose" title="מחק">🗑️</button>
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

            {/* ═══════════ MESSAGES TAB ═══════════ */}
            {activeTab === "messages" && (
              <div>
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h1 className="text-2xl font-bold text-heading">📬 ניהול פניות</h1>
                    <p className="mt-1 text-sm text-body">פניות שהתקבלו מהמשתמשים</p>
                  </div>
                  {messagesUnread > 0 && (
                    <div className="rounded-xl bg-rose-light px-3 py-1.5 text-sm font-medium text-rose">
                      {messagesUnread} לא נקראו
                    </div>
                  )}
                </div>

                {/* Filter buttons */}
                <div className="mb-4 flex gap-2">
                  <button
                    onClick={() => { setMessagesFilter("all"); fetchMessages(1, "all"); }}
                    className={`rounded-xl px-4 py-2 text-sm font-medium transition-all ${messagesFilter === "all" ? "bg-primary text-white" : "border border-edge bg-surface text-body hover:bg-surface-hover"}`}
                  >הכל ({messagesTotal})</button>
                  <button
                    onClick={() => { setMessagesFilter("unread"); fetchMessages(1, "unread"); }}
                    className={`rounded-xl px-4 py-2 text-sm font-medium transition-all ${messagesFilter === "unread" ? "bg-primary text-white" : "border border-edge bg-surface text-body hover:bg-surface-hover"}`}
                  >לא נקראו ({messagesUnread})</button>
                </div>

                {messagesLoading ? (
                  <div className="space-y-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <div key={i} className="h-24 animate-pulse rounded-2xl bg-surface-hover" />
                    ))}
                  </div>
                ) : messages.length > 0 ? (
                  <>
                    <div className="space-y-3">
                      {messages.map((msg) => (
                        <div
                          key={msg.id}
                          className={`rounded-2xl border bg-surface transition-all hover:shadow-md ${!msg.isRead ? "border-primary/30 bg-primary-light/5" : "border-edge"}`}
                        >
                          <div className="flex items-start gap-3 p-4">
                            <div className={`mt-0.5 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-lg ${!msg.isRead ? "bg-primary-light" : "bg-surface-hover"}`}>
                              {!msg.isRead ? "📩" : "📧"}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="font-bold text-heading">{msg.name}</h3>
                                <span className="rounded-full bg-secondary-light px-2 py-0.5 text-[10px] font-medium text-heading">{msg.reasonLabel}</span>
                                {!msg.isRead && <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-white">חדש</span>}
                              </div>
                              <p className="mt-1 text-xs text-muted">{formatDate(msg.createdAt)}</p>
                              <p className={`mt-2 text-sm text-body ${expandedMessage === msg.id ? "" : "line-clamp-2"}`}>{msg.message}</p>
                              {msg.message.length > 120 && (
                                <button
                                  onClick={() => setExpandedMessage(expandedMessage === msg.id ? null : msg.id)}
                                  className="mt-1 text-xs font-medium text-primary hover:text-primary-dark"
                                >{expandedMessage === msg.id ? "הצג פחות" : "הצג עוד..."}</button>
                              )}
                              {msg.imageData && (
                                <div className="mt-3">
                                  <img src={msg.imageData} alt="תמונה מצורפת" className="max-h-40 rounded-xl border border-edge object-contain" />
                                </div>
                              )}
                            </div>
                            <div className="flex flex-shrink-0 flex-col gap-1">
                              <button
                                onClick={() => handleToggleMessageRead(msg)}
                                className="rounded-xl px-2.5 py-1.5 text-xs text-body transition-colors hover:bg-surface-hover"
                                title={msg.isRead ? "סמן כלא נקרא" : "סמן כנקרא"}
                              >{msg.isRead ? "📩" : "✓"}</button>
                              <button
                                onClick={() => setDeleteConfirmMessage(msg)}
                                className="rounded-xl px-2.5 py-1.5 text-xs text-body transition-colors hover:bg-rose-light hover:text-rose"
                                title="מחק"
                              >🗑️</button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {messagesTotalPages > 1 && (
                      <div className="mt-6 flex items-center justify-center gap-2">
                        <button
                          onClick={() => fetchMessages(messagesPage - 1, messagesFilter)}
                          disabled={messagesPage <= 1}
                          className="rounded-xl border border-edge bg-surface px-3 py-2 text-sm text-body transition-all hover:bg-surface-hover disabled:opacity-30"
                        >→</button>
                        <span className="px-3 text-sm text-body">עמוד {messagesPage} מתוך {messagesTotalPages}</span>
                        <button
                          onClick={() => fetchMessages(messagesPage + 1, messagesFilter)}
                          disabled={messagesPage >= messagesTotalPages}
                          className="rounded-xl border border-edge bg-surface px-3 py-2 text-sm text-body transition-all hover:bg-surface-hover disabled:opacity-30"
                        >←</button>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="rounded-3xl bg-surface-hover py-16 text-center">
                    <span className="mb-4 block text-5xl">📬</span>
                    <p className="text-xl font-bold text-heading">{messagesFilter === "unread" ? "אין פניות שלא נקראו" : "אין פניות"}</p>
                    <p className="mt-2 text-body">לא התקבלו פניות {messagesFilter === "unread" ? "חדשות" : ""}</p>
                  </div>
                )}
              </div>
            )}

            {/* ═══════════ CONTACT REASONS TAB ═══════════ */}
            {activeTab === "contact-reasons" && (
              <div>
                <div className="mb-6">
                  <h1 className="text-2xl font-bold text-heading">📋 ניהול סיבות פנייה</h1>
                  <p className="mt-1 text-sm text-body">ניהול הסיבות שמופיעות בטופס יצירת קשר</p>
                </div>

                {/* Add new reason */}
                <div className="mb-6 flex gap-3">
                  <input
                    type="text"
                    value={newReasonLabel}
                    onChange={(e) => setNewReasonLabel(e.target.value)}
                    placeholder="שם סיבה חדשה..."
                    maxLength={100}
                    onKeyDown={(e) => { if (e.key === "Enter") handleAddReason(); }}
                    className="flex-1 rounded-2xl border border-edge bg-surface px-4 py-3 text-heading placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                  <button
                    onClick={handleAddReason}
                    disabled={reasonSaving || !newReasonLabel.trim()}
                    className="rounded-2xl bg-primary px-5 py-3 text-sm font-medium text-white transition-all hover:bg-primary-dark active:scale-95 disabled:opacity-50"
                  >
                    {reasonSaving ? "מוסיף..." : "+ הוסף סיבה"}
                  </button>
                </div>

                {contactReasonsLoading ? (
                  <div className="space-y-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <div key={i} className="h-16 animate-pulse rounded-2xl bg-surface-hover" />
                    ))}
                  </div>
                ) : contactReasons.length > 0 ? (
                  <>
                    <div className="mb-3 text-xs text-muted">{contactReasons.length} סיבות</div>
                    <div className="space-y-2">
                      {contactReasons.map((reason) => (
                        <div
                          key={reason.id}
                          className={`flex items-center gap-3 rounded-2xl border bg-surface p-3 transition-all hover:shadow-sm sm:p-4 ${reason.isActive ? "border-edge" : "border-edge opacity-60"}`}
                        >
                          <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-lg ${reason.isActive ? "bg-primary-light" : "bg-surface-hover"}`}>
                            {reason.isActive ? "📋" : "🚫"}
                          </div>

                          <div className="min-w-0 flex-1">
                            {editingReason?.id === reason.id ? (
                              <div className="flex items-center gap-2">
                                <input
                                  type="text"
                                  value={editReasonLabel}
                                  onChange={(e) => setEditReasonLabel(e.target.value)}
                                  maxLength={100}
                                  autoFocus
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") handleUpdateReason();
                                    if (e.key === "Escape") { setEditingReason(null); setEditReasonLabel(""); }
                                  }}
                                  className="flex-1 rounded-xl border border-edge bg-page px-3 py-1.5 text-sm text-heading focus:outline-none focus:ring-2 focus:ring-primary/40"
                                />
                                <button onClick={handleUpdateReason} className="rounded-xl bg-primary px-3 py-1.5 text-xs font-medium text-white hover:bg-primary-dark">שמור</button>
                                <button onClick={() => { setEditingReason(null); setEditReasonLabel(""); }} className="rounded-xl px-3 py-1.5 text-xs text-muted hover:bg-surface-hover">ביטול</button>
                              </div>
                            ) : (
                              <>
                                <h3 className="font-bold text-heading">{reason.label}</h3>
                                <p className="mt-0.5 text-xs text-muted">
                                  {reason.messagesCount} פניות
                                  {!reason.isActive && <span className="mr-2 text-rose">· מושבת</span>}
                                </p>
                              </>
                            )}
                          </div>

                          {editingReason?.id !== reason.id && (
                            <div className="flex flex-shrink-0 items-center gap-1">
                              <button
                                onClick={() => { setEditingReason(reason); setEditReasonLabel(reason.label); }}
                                className="rounded-xl px-2.5 py-1.5 text-xs text-body transition-colors hover:bg-primary-light hover:text-primary-dark"
                                title="ערוך"
                              >✏️</button>
                              <button
                                onClick={() => handleToggleReasonActive(reason)}
                                className="rounded-xl px-2.5 py-1.5 text-xs text-body transition-colors hover:bg-surface-hover"
                                title={reason.isActive ? "השבת" : "הפעל"}
                              >{reason.isActive ? "🚫" : "✓"}</button>
                              <button
                                onClick={() => setDeleteConfirmReason(reason)}
                                className="rounded-xl px-2.5 py-1.5 text-xs text-body transition-colors hover:bg-rose-light hover:text-rose"
                                title="מחק"
                              >🗑️</button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="rounded-3xl bg-surface-hover py-16 text-center">
                    <span className="mb-4 block text-5xl">📋</span>
                    <p className="text-xl font-bold text-heading">אין סיבות פנייה</p>
                    <p className="mt-2 text-body">הוסיפו סיבה ראשונה למעלה</p>
                  </div>
                )}
              </div>
            )}

            {/* ═══════════ COLORS TAB ═══════════ */}
            {activeTab === "colors" && (
              <div>
                <div className="mb-6">
                  <h1 className="text-2xl font-bold text-heading">🎨 עיצוב האתר</h1>
                  <p className="mt-1 text-sm text-body">ניהול צבעי הציור וצבעי האתר</p>
                </div>

                {colorsLoading ? (
                  <div className="space-y-4">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="h-24 animate-pulse rounded-2xl bg-surface-hover" />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-8">
                    {/* Drawing Colors */}
                    <div className="rounded-3xl border border-edge bg-surface p-5 sm:p-6">
                      <div className="mb-4 flex items-start justify-between">
                        <div>
                          <h2 className="text-xl font-bold text-heading">🎨 צבעי ציור</h2>
                          <p className="mt-1 text-sm text-body">הצבעים שזמינים למשתמשים בדף הצביעה</p>
                        </div>
                        <button onClick={handleResetDrawingColors} className="rounded-xl border border-edge px-3 py-1.5 text-xs text-muted transition-colors hover:bg-surface-hover hover:text-body">↺ ברירת מחדל</button>
                      </div>

                      <div className="mb-4 flex flex-wrap gap-3">
                        {drawingColors.map((color) => (
                          <div key={color} className="group relative">
                            <div className="h-12 w-12 rounded-xl border-2 border-edge shadow-sm transition-transform hover:scale-110" style={{ backgroundColor: color }} />
                            <button onClick={() => handleRemoveColor(color)} className="absolute -left-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] text-white opacity-0 transition-opacity group-hover:opacity-100">✕</button>
                            <p className="mt-1 text-center text-[10px] text-muted">{color}</p>
                          </div>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <input type="color" value={newColor} onChange={(e) => setNewColor(e.target.value)} className="h-10 w-14 cursor-pointer rounded-lg border border-edge" />
                        <input type="text" value={newColor} onChange={(e) => setNewColor(e.target.value)} placeholder="#ff0000" className="w-28 rounded-xl border border-edge bg-page px-3 py-2 text-sm text-heading focus:outline-none focus:ring-2 focus:ring-primary/40" />
                        <button onClick={handleAddColor} className="rounded-xl bg-mint px-4 py-2 text-sm font-medium text-heading transition-all hover:bg-mint-light active:scale-95">+ הוסף צבע</button>
                        <button onClick={handleSaveDrawingColors} disabled={drawingColorsSaving} className="rounded-xl bg-primary px-4 py-2 text-sm font-medium text-white transition-all hover:bg-primary-dark active:scale-95 disabled:opacity-50">
                          {drawingColorsSaving ? "שומר..." : "💾 שמור שינויים"}
                        </button>
                      </div>
                    </div>

                    {/* Site Colors */}
                    {siteColors && (
                      <div className="rounded-3xl border border-edge bg-surface p-5 sm:p-6">
                        <div className="mb-4 flex items-start justify-between">
                          <div>
                            <h2 className="text-xl font-bold text-heading">🌈 צבעי האתר</h2>
                            <p className="mt-1 text-sm text-body">צבעי העיצוב הכלליים של האתר</p>
                          </div>
                          <button onClick={handleResetSiteColors} className="rounded-xl border border-edge px-3 py-1.5 text-xs text-muted transition-colors hover:bg-surface-hover hover:text-body">↺ ברירת מחדל</button>
                        </div>

                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
                          {Object.entries(siteColors).map(([key, value]) => (
                            <div key={key} className="rounded-2xl border border-edge bg-page p-3">
                              <div className="mb-2 flex items-center gap-2">
                                <div className="h-8 w-8 rounded-lg border border-edge" style={{ backgroundColor: value }} />
                                <span className="text-xs font-medium text-heading sm:text-sm">{SITE_COLOR_LABELS[key] || key}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <input type="color" value={value} onChange={(e) => setSiteColors((prev) => prev ? { ...prev, [key]: e.target.value } : prev)} className="h-8 w-10 cursor-pointer rounded border border-edge" />
                                <input type="text" value={value} onChange={(e) => setSiteColors((prev) => prev ? { ...prev, [key]: e.target.value } : prev)} className="flex-1 rounded-lg border border-edge bg-surface px-2 py-1 text-xs text-heading focus:outline-none focus:ring-2 focus:ring-primary/40" />
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="mt-4 flex justify-end">
                          <button onClick={handleSaveSiteColors} disabled={siteColorsSaving} className="rounded-xl bg-primary px-6 py-2.5 text-sm font-medium text-white transition-all hover:bg-primary-dark active:scale-95 disabled:opacity-50">
                            {siteColorsSaving ? "שומר..." : "💾 שמור צבעי אתר"}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* ═══════════ GAME SETTINGS TAB ═══════════ */}
            {activeTab === "game-settings" && (
              <div>
                <div className="mb-6">
                  <h1 className="text-2xl font-bold text-heading">⚙️ הגדרות משחקים</h1>
                  <p className="mt-1 text-sm text-body">הגדרת מספר השאלות לכל סוג משחק</p>
                </div>

                {gameConfigsLoading ? (
                  <div className="space-y-3">
                    {Array.from({ length: 6 }).map((_, i) => (
                      <div key={i} className="h-16 animate-pulse rounded-2xl bg-surface-hover" />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-3xl border border-edge bg-surface p-5 sm:p-6">
                    <div className="mb-4">
                      <h2 className="text-lg font-bold text-heading">📝 מספר שאלות לכל משחק</h2>
                      <p className="mt-1 text-sm text-body">כמה שאלות יוצגו בכל סבב של משחקי חידון</p>
                    </div>

                    <div className="space-y-3">
                      {Object.entries(GAME_TYPE_LABELS).map(([gameType, label]) => {
                        const currentValue = getConfigValue(gameType);
                        const hasChange = editedConfigs[gameType] !== undefined;
                        return (
                          <div key={gameType} className={`flex items-center gap-4 rounded-2xl border p-4 transition-all ${hasChange ? "border-primary/30 bg-primary-light/5" : "border-edge"}`}>
                            <div className="min-w-0 flex-1">
                              <h3 className="font-medium text-heading">{label}</h3>
                              <p className="text-xs text-muted">{gameType}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => {
                                  const newVal = Math.max(1, currentValue - 1);
                                  setEditedConfigs((prev) => ({ ...prev, [gameType]: newVal }));
                                }}
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-edge bg-page text-sm font-bold text-heading transition-colors hover:bg-surface-hover"
                              >−</button>
                              <input
                                type="number"
                                min={1}
                                max={100}
                                value={currentValue}
                                onChange={(e) => {
                                  const val = parseInt(e.target.value) || 1;
                                  setEditedConfigs((prev) => ({ ...prev, [gameType]: Math.max(1, Math.min(100, val)) }));
                                }}
                                className="w-16 rounded-lg border border-edge bg-page px-2 py-1.5 text-center text-sm font-bold text-heading focus:outline-none focus:ring-2 focus:ring-primary/40"
                              />
                              <button
                                onClick={() => {
                                  const newVal = Math.min(100, currentValue + 1);
                                  setEditedConfigs((prev) => ({ ...prev, [gameType]: newVal }));
                                }}
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-edge bg-page text-sm font-bold text-heading transition-colors hover:bg-surface-hover"
                              >+</button>
                              {hasChange && (
                                <button
                                  onClick={() => handleSaveGameConfig(gameType)}
                                  disabled={savingGameType === gameType}
                                  className="mr-2 rounded-xl bg-primary px-3 py-1.5 text-xs font-medium text-white transition-all hover:bg-primary-dark active:scale-95 disabled:opacity-50"
                                >{savingGameType === gameType ? "..." : "💾 שמור"}</button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

          </div>
        </main>
      </div>

      {/* ═══════════ MODALS ═══════════ */}

      {/* Drawing Preview */}
      {previewDrawing && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/70 p-4 animate-fade-in" onClick={(e) => { if (e.target === e.currentTarget) setPreviewDrawing(null); }}>
          <div className="relative w-full max-w-lg animate-pop">
            <button onClick={() => setPreviewDrawing(null)} className="absolute -left-2 -top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-surface text-heading shadow-lg transition-transform hover:scale-110">✕</button>
            <div className="overflow-hidden rounded-3xl bg-surface shadow-2xl">
              <div className="flex aspect-square items-center justify-center bg-white p-4">
                <img src={previewDrawing.imageData} alt={previewDrawing.title} className="max-h-full max-w-full object-contain" />
              </div>
              <div className="p-4">
                <h3 className="text-lg font-bold text-heading">{previewDrawing.title}</h3>
                <p className="mt-1 text-sm text-muted">🎨 {previewDrawing.username} · {formatDate(previewDrawing.createdAt)} · {previewDrawing.isPublic ? "🌍 ציבורי" : "🔒 אישי"}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Drawing Confirmation */}
      {deleteConfirmDrawing && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 p-4 animate-fade-in" onClick={(e) => { if (e.target === e.currentTarget && !deletingDrawingId) setDeleteConfirmDrawing(null); }}>
          <div className="w-full max-w-sm rounded-3xl bg-surface p-6 animate-pop">
            <div className="mb-4 text-center">
              <span className="mb-2 block text-5xl">🗑️</span>
              <h3 className="text-xl font-bold text-heading">מחיקת ציור</h3>
              <p className="mt-2 text-sm text-body">בטוח שרוצה למחוק את &quot;{deleteConfirmDrawing.title}&quot;?</p>
              <p className="mt-1 text-xs text-muted">הפעולה לא ניתנת לביטול</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => handleDeleteDrawing(deleteConfirmDrawing)} disabled={!!deletingDrawingId} className="flex-1 rounded-2xl bg-red-500 py-3 font-medium text-white transition-all hover:bg-red-600 active:scale-95 disabled:opacity-50">{deletingDrawingId ? "מוחק..." : "🗑️ כן, מחק"}</button>
              <button onClick={() => setDeleteConfirmDrawing(null)} disabled={!!deletingDrawingId} className="rounded-2xl border border-edge bg-surface px-5 py-3 font-medium text-body transition-colors hover:bg-surface-hover">ביטול</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete User Confirmation */}
      {deleteConfirmUser && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 p-4 animate-fade-in" onClick={(e) => { if (e.target === e.currentTarget && !deletingUserId) setDeleteConfirmUser(null); }}>
          <div className="w-full max-w-sm rounded-3xl bg-surface p-6 animate-pop">
            <div className="mb-4 text-center">
              <span className="mb-2 block text-5xl">⚠️</span>
              <h3 className="text-xl font-bold text-heading">מחיקת משתמש</h3>
              <p className="mt-2 text-sm text-body">בטוח שרוצה למחוק את &quot;{deleteConfirmUser.username}&quot;?</p>
              <p className="mt-1 text-xs text-muted">כל הציורים ({deleteConfirmUser.drawingsCount}) והניקודים ({deleteConfirmUser.scoresCount}) של המשתמש יימחקו לצמיתות</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => handleDeleteUser(deleteConfirmUser)} disabled={!!deletingUserId} className="flex-1 rounded-2xl bg-red-500 py-3 font-medium text-white transition-all hover:bg-red-600 active:scale-95 disabled:opacity-50">{deletingUserId ? "מוחק..." : "🗑️ כן, מחק"}</button>
              <button onClick={() => setDeleteConfirmUser(null)} disabled={!!deletingUserId} className="rounded-2xl border border-edge bg-surface px-5 py-3 font-medium text-body transition-colors hover:bg-surface-hover">ביטול</button>
            </div>
          </div>
        </div>
      )}

      {/* Challenge Preview */}
      {challengePreview && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/70 p-4 animate-fade-in" onClick={(e) => { if (e.target === e.currentTarget) setChallengePreview(null); }}>
          <div className="relative w-full max-w-lg animate-pop">
            <button onClick={() => setChallengePreview(null)} className="absolute -left-2 -top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-surface text-heading shadow-lg transition-transform hover:scale-110">✕</button>
            <div className="overflow-hidden rounded-3xl bg-surface shadow-2xl">
              <div className="flex aspect-[4/3] items-center justify-center bg-white p-4">
                <img src={challengePreview.imageData} alt={challengePreview.title} className="max-h-full max-w-full object-contain" />
              </div>
              <div className="p-4">
                <h3 className="text-lg font-bold text-heading">{challengePreview.title}</h3>
                <p className="mt-1 text-sm text-body">{challengePreview.description}</p>
                <p className="mt-2 text-sm text-muted">💡 תשובה: <span className="font-medium text-heading">{challengePreview.answer}</span></p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Challenge Confirmation */}
      {deleteConfirmChallenge && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 p-4 animate-fade-in" onClick={(e) => { if (e.target === e.currentTarget && !deletingChallengeId) setDeleteConfirmChallenge(null); }}>
          <div className="w-full max-w-sm rounded-3xl bg-surface p-6 animate-pop">
            <div className="mb-4 text-center">
              <span className="mb-2 block text-5xl">🗑️</span>
              <h3 className="text-xl font-bold text-heading">מחיקת אתגר</h3>
              <p className="mt-2 text-sm text-body">בטוח שרוצה למחוק את &quot;{deleteConfirmChallenge.title}&quot;?</p>
              <p className="mt-1 text-xs text-muted">הפעולה לא ניתנת לביטול</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => handleDeleteChallenge(deleteConfirmChallenge)} disabled={!!deletingChallengeId} className="flex-1 rounded-2xl bg-red-500 py-3 font-medium text-white transition-all hover:bg-red-600 active:scale-95 disabled:opacity-50">{deletingChallengeId ? "מוחק..." : "🗑️ כן, מחק"}</button>
              <button onClick={() => setDeleteConfirmChallenge(null)} disabled={!!deletingChallengeId} className="rounded-2xl border border-edge bg-surface px-5 py-3 font-medium text-body transition-colors hover:bg-surface-hover">ביטול</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Contact Reason Confirmation */}
      {deleteConfirmReason && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 p-4 animate-fade-in" onClick={(e) => { if (e.target === e.currentTarget && !deletingReasonId) setDeleteConfirmReason(null); }}>
          <div className="w-full max-w-sm rounded-3xl bg-surface p-6 animate-pop">
            <div className="mb-4 text-center">
              <span className="mb-2 block text-5xl">🗑️</span>
              <h3 className="text-xl font-bold text-heading">מחיקת סיבת פנייה</h3>
              <p className="mt-2 text-sm text-body">בטוח שרוצה למחוק את &quot;{deleteConfirmReason.label}&quot;?</p>
              {deleteConfirmReason.messagesCount > 0 && (
                <p className="mt-1 text-xs text-rose font-medium">{deleteConfirmReason.messagesCount} פניות שמשויכות לסיבה זו יימחקו גם</p>
              )}
              <p className="mt-1 text-xs text-muted">הפעולה לא ניתנת לביטול</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => handleDeleteReason(deleteConfirmReason)} disabled={!!deletingReasonId} className="flex-1 rounded-2xl bg-red-500 py-3 font-medium text-white transition-all hover:bg-red-600 active:scale-95 disabled:opacity-50">{deletingReasonId ? "מוחק..." : "🗑️ כן, מחק"}</button>
              <button onClick={() => setDeleteConfirmReason(null)} disabled={!!deletingReasonId} className="rounded-2xl border border-edge bg-surface px-5 py-3 font-medium text-body transition-colors hover:bg-surface-hover">ביטול</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Message Confirmation */}
      {deleteConfirmMessage && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 p-4 animate-fade-in" onClick={(e) => { if (e.target === e.currentTarget && !deletingMessageId) setDeleteConfirmMessage(null); }}>
          <div className="w-full max-w-sm rounded-3xl bg-surface p-6 animate-pop">
            <div className="mb-4 text-center">
              <span className="mb-2 block text-5xl">🗑️</span>
              <h3 className="text-xl font-bold text-heading">מחיקת פנייה</h3>
              <p className="mt-2 text-sm text-body">בטוח שרוצה למחוק את הפנייה מ-&quot;{deleteConfirmMessage.name}&quot;?</p>
              <p className="mt-1 text-xs text-muted">הפעולה לא ניתנת לביטול</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => handleDeleteMessage(deleteConfirmMessage)} disabled={!!deletingMessageId} className="flex-1 rounded-2xl bg-red-500 py-3 font-medium text-white transition-all hover:bg-red-600 active:scale-95 disabled:opacity-50">{deletingMessageId ? "מוחק..." : "🗑️ כן, מחק"}</button>
              <button onClick={() => setDeleteConfirmMessage(null)} disabled={!!deletingMessageId} className="rounded-2xl border border-edge bg-surface px-5 py-3 font-medium text-body transition-colors hover:bg-surface-hover">ביטול</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
