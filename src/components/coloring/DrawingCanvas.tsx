"use client";

import {
  useRef,
  useState,
  useEffect,
  useCallback,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";

const DEFAULT_COLORS = [
  "#7cb9e8",
  "#c4b5d4",
  "#a8d8b9",
  "#ffdab9",
  "#f0b8c8",
  "#e8dff5",
  "#d4eaf7",
  "#ffd700",
  "#ff9a76",
  "#2d2b3d",
  "#ffffff",
];

const SIZES = [
  { label: "דק", value: 4 },
  { label: "רגיל", value: 8 },
  { label: "עבה", value: 14 },
  { label: "גדול", value: 24 },
];

interface EditData {
  id: string;
  title: string;
  imageData: string;
  isPublic: boolean;
}

export function DrawingCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [colors, setColors] = useState(DEFAULT_COLORS);
  const [color, setColor] = useState(DEFAULT_COLORS[0]);
  const [size, setSize] = useState(8);
  const [isDrawing, setIsDrawing] = useState(false);
  const [history, setHistory] = useState<ImageData[]>([]);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);

  const [showPublish, setShowPublish] = useState(false);
  const [publishTitle, setPublishTitle] = useState("");
  const [publishIsPublic, setPublishIsPublic] = useState(true);
  const [publishing, setPublishing] = useState(false);
  const [publishResult, setPublishResult] = useState<"success" | "error" | null>(null);

  const [editData, setEditData] = useState<EditData | null>(null);
  const [editLoading, setEditLoading] = useState(false);

  const router = useRouter();
  const searchParams = useSearchParams();

  const getCtx = useCallback(() => {
    return canvasRef.current?.getContext("2d") || null;
  }, []);

  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    const ctx = getCtx();
    const imageData = ctx?.getImageData(0, 0, canvas.width, canvas.height);

    canvas.width = parent.clientWidth;
    canvas.height = Math.max(300, Math.min(parent.clientHeight, window.innerHeight * 0.55));

    if (ctx && imageData) {
      ctx.putImageData(imageData, 0, 0);
    }
  }, [getCtx]);

  useEffect(() => {
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    return () => window.removeEventListener("resize", resizeCanvas);
  }, [resizeCanvas]);

  useEffect(() => {
    fetch("/api/colors?type=drawing")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.colors?.length) {
          setColors(data.colors);
          setColor(data.colors[0]);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const drawingId = searchParams.get("edit");
    if (!drawingId) return;

    setEditLoading(true);
    fetch(`/api/drawings/${drawingId}`)
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data) => {
        setEditData({
          id: data.id,
          title: data.title,
          imageData: data.imageData,
          isPublic: data.isPublic,
        });
        setPublishTitle(data.title);
        setPublishIsPublic(data.isPublic);

        const img = new Image();
        img.onload = () => {
          const canvas = canvasRef.current;
          const ctx = canvas?.getContext("2d");
          if (!canvas || !ctx) return;
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          const scale = Math.min(canvas.width / img.width, canvas.height / img.height);
          const x = (canvas.width - img.width * scale) / 2;
          const y = (canvas.height - img.height * scale) / 2;
          ctx.drawImage(img, x, y, img.width * scale, img.height * scale);
        };
        img.src = data.imageData;
      })
      .catch(() => {})
      .finally(() => setEditLoading(false));
  }, [searchParams]);

  const saveState = useCallback(() => {
    const ctx = getCtx();
    const canvas = canvasRef.current;
    if (!ctx || !canvas) return;
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
    setHistory((prev) => [...prev.slice(-20), data]);
  }, [getCtx]);

  const getPos = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const startDraw = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    saveState();
    setIsDrawing(true);
    const pos = getPos(e);
    lastPosRef.current = pos;

    const ctx = getCtx();
    if (!ctx) return;
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, size / 2, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  };

  const draw = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !lastPosRef.current) return;
    const ctx = getCtx();
    if (!ctx) return;

    const pos = getPos(e);
    ctx.beginPath();
    ctx.moveTo(lastPosRef.current.x, lastPosRef.current.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.strokeStyle = color;
    ctx.lineWidth = size;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
    lastPosRef.current = pos;
  };

  const endDraw = () => {
    setIsDrawing(false);
    lastPosRef.current = null;
  };

  const undo = () => {
    const ctx = getCtx();
    const canvas = canvasRef.current;
    if (!ctx || !canvas || history.length === 0) return;
    const prev = history[history.length - 1];
    ctx.putImageData(prev, 0, 0);
    setHistory((h) => h.slice(0, -1));
  };

  const clear = () => {
    const ctx = getCtx();
    const canvas = canvasRef.current;
    if (!ctx || !canvas) return;
    saveState();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const isCanvasEmpty = () => {
    const canvas = canvasRef.current;
    const ctx = getCtx();
    if (!canvas || !ctx) return true;
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    return !data.some((v, i) => i % 4 === 3 && v > 0);
  };

  const handlePublish = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !publishTitle.trim()) return;

    setPublishing(true);
    setPublishResult(null);

    try {
      const imageData = canvas.toDataURL("image/png");

      if (editData) {
        const res = await fetch(`/api/drawings/${editData.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: publishTitle.trim(),
            imageData,
            isPublic: publishIsPublic,
          }),
        });

        if (res.ok) {
          setPublishResult("success");
          setTimeout(() => {
            setShowPublish(false);
            setPublishTitle("");
            setPublishResult(null);
            router.push("/gallery");
          }, 1500);
        } else {
          setPublishResult("error");
        }
      } else {
        const res = await fetch("/api/drawings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: publishTitle.trim(),
            imageData,
            isPublic: publishIsPublic,
          }),
        });

        if (res.ok) {
          setPublishResult("success");
          setTimeout(() => {
            setShowPublish(false);
            setPublishTitle("");
            setPublishResult(null);
            router.push("/gallery");
          }, 1500);
        } else {
          setPublishResult("error");
        }
      }
    } catch {
      setPublishResult("error");
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="space-y-3 sm:space-y-4">
      {editData && (
        <div className="flex items-center gap-3 rounded-2xl bg-primary-light p-3">
          <span className="text-lg">✏️</span>
          <div className="flex-1">
            <p className="text-sm font-bold text-heading">
              עורכים את: {editData.title}
            </p>
            <p className="text-xs text-muted">
              {editData.isPublic ? "גלריה ציבורית" : "גלריה אישית"}
            </p>
          </div>
          <button
            onClick={() => {
              setEditData(null);
              setPublishTitle("");
              setPublishIsPublic(true);
              clear();
              router.replace("/coloring");
            }}
            className="rounded-xl px-3 py-1.5 text-xs font-medium text-body transition-colors hover:bg-surface-hover"
          >
            ✕ ציור חדש
          </button>
        </div>
      )}

      {editLoading && (
        <div className="flex items-center justify-center rounded-2xl bg-surface-hover p-4">
          <p className="text-sm text-muted">טוען ציור לעריכה...</p>
        </div>
      )}

      {/* Toolbar - stacks vertically on mobile */}
      <div className="flex flex-col gap-3 rounded-2xl border border-edge bg-surface p-3 sm:flex-row sm:flex-wrap sm:items-center sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0">
        {/* Color palette */}
        <div className="flex flex-wrap gap-1.5 sm:gap-2">
          {colors.map((c) => (
            <button
              key={c}
              onClick={() => setColor(c)}
              className={`h-8 w-8 rounded-full border-2 transition-transform hover:scale-110 sm:h-9 sm:w-9 ${
                color === c ? "border-heading scale-110 ring-2 ring-primary/40" : "border-edge"
              }`}
              style={{ backgroundColor: c }}
              aria-label={`צבע ${c}`}
            />
          ))}
        </div>

        <div className="hidden h-8 w-px bg-edge sm:block" />

        {/* Size + Actions row on mobile */}
        <div className="flex items-center justify-between gap-2 sm:contents">
          <div className="flex gap-1">
            {SIZES.map((s) => (
              <button
                key={s.value}
                onClick={() => setSize(s.value)}
                className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-all ${
                  size === s.value
                    ? "bg-primary text-white"
                    : "bg-surface-hover text-body hover:bg-edge"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="hidden h-8 w-px bg-edge sm:block" />

          <div className="flex gap-1">
            <button
              onClick={undo}
              disabled={history.length === 0}
              className="rounded-xl px-2.5 py-1.5 text-sm transition-colors hover:bg-surface-hover disabled:opacity-30 sm:px-3"
            >
              ↩️
            </button>
            <button
              onClick={clear}
              className="rounded-xl px-2.5 py-1.5 text-sm transition-colors hover:bg-rose-light sm:px-3"
            >
              🗑️
            </button>
            <button
              onClick={() => {
                if (isCanvasEmpty()) return;
                setShowPublish(true);
              }}
              className="rounded-xl bg-primary px-3 py-1.5 text-xs font-medium text-white transition-all hover:bg-primary-dark hover:shadow-md sm:px-4 sm:text-sm"
            >
              {editData ? "💾 שמור" : "🖼️ פרסם"}
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border-2 border-edge bg-white sm:rounded-3xl">
        <canvas
          ref={canvasRef}
          className="w-full cursor-crosshair touch-none"
          style={{ minHeight: "300px" }}
          onPointerDown={startDraw}
          onPointerMove={draw}
          onPointerUp={endDraw}
          onPointerLeave={endDraw}
        />
      </div>

      {showPublish && (
        <div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-black/60 animate-fade-in sm:items-center sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget && !publishing) {
              setShowPublish(false);
              setPublishResult(null);
            }
          }}
        >
          <div className="w-full max-w-sm rounded-t-3xl bg-surface p-6 animate-slide-up sm:rounded-3xl sm:animate-pop">
            {publishResult === "success" ? (
              <div className="text-center">
                <span className="mb-2 block text-5xl">🎉</span>
                <p className="text-xl font-bold text-heading">
                  {editData ? "הציור עודכן!" : "הציור פורסם!"}
                </p>
                <p className="mt-1 text-sm text-body">מעביר לגלריה...</p>
              </div>
            ) : (
              <>
                <h3 className="mb-4 text-center text-xl font-bold text-heading">
                  {editData ? "💾 עדכון ציור" : "🖼️ פרסום ציור"}
                </h3>

                {publishResult === "error" && (
                  <div className="mb-4 rounded-2xl bg-rose-light p-3 text-center text-sm font-medium text-heading">
                    שגיאה — נסו שוב
                  </div>
                )}

                <input
                  type="text"
                  value={publishTitle}
                  onChange={(e) => setPublishTitle(e.target.value)}
                  placeholder="שם הציור..."
                  maxLength={50}
                  autoFocus
                  className="mb-4 w-full rounded-2xl border border-edge bg-page px-4 py-3 text-heading placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/40"
                />

                <div className="mb-4 rounded-2xl border border-edge bg-page p-3">
                  <p className="mb-2 text-sm font-medium text-heading">
                    לאן לפרסם?
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setPublishIsPublic(true)}
                      className={`flex-1 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                        publishIsPublic
                          ? "bg-primary text-white shadow-md"
                          : "bg-surface-hover text-body hover:bg-edge"
                      }`}
                    >
                      🌍 לכולם
                    </button>
                    <button
                      onClick={() => setPublishIsPublic(false)}
                      className={`flex-1 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                        !publishIsPublic
                          ? "bg-primary text-white shadow-md"
                          : "bg-surface-hover text-body hover:bg-edge"
                      }`}
                    >
                      🔒 אישי
                    </button>
                  </div>
                  <p className="mt-2 text-center text-xs text-muted">
                    {publishIsPublic
                      ? "כל המשתמשים יוכלו לראות את הציור"
                      : "רק אתם תוכלו לראות את הציור"}
                  </p>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={handlePublish}
                    disabled={!publishTitle.trim() || publishing}
                    className="flex-1 rounded-2xl bg-primary py-3 font-medium text-white transition-all hover:bg-primary-dark disabled:opacity-50"
                  >
                    {publishing
                      ? "שומר..."
                      : editData
                        ? "💾 שמור"
                        : "🖼️ פרסם!"}
                  </button>
                  <button
                    onClick={() => {
                      setShowPublish(false);
                      setPublishResult(null);
                    }}
                    disabled={publishing}
                    className="rounded-2xl border border-edge bg-surface px-5 py-3 font-medium text-body transition-colors hover:bg-surface-hover"
                  >
                    ביטול
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
