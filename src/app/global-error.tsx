"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="he" dir="rtl">
      <body
        style={{
          fontFamily: "Rubik, system-ui, sans-serif",
          background: "#fdf8f3",
          color: "#2d2b3d",
          margin: 0,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "100vh",
            padding: "1rem",
            textAlign: "center",
          }}
        >
          <span style={{ fontSize: "4rem", marginBottom: "1rem" }}>😯</span>
          <h1 style={{ fontSize: "1.875rem", fontWeight: 700, marginBottom: "0.5rem" }}>
            משהו השתבש
          </h1>
          <p style={{ color: "#6b6880", marginBottom: "2rem" }}>
            קרתה שגיאה, אבל הכל בסדר — אפשר לנסות שוב!
          </p>
          <div style={{ display: "flex", gap: "0.75rem" }}>
            <button
              onClick={reset}
              style={{
                borderRadius: "1rem",
                background: "#7cb9e8",
                padding: "0.75rem 2rem",
                fontWeight: 700,
                color: "#fff",
                border: "none",
                cursor: "pointer",
                fontSize: "1rem",
              }}
            >
              נסו שוב 🔄
            </button>
            <a
              href="/"
              style={{
                borderRadius: "1rem",
                border: "2px solid #e8e5e0",
                background: "#ffffff",
                padding: "0.75rem 2rem",
                fontWeight: 700,
                color: "#2d2b3d",
                textDecoration: "none",
                fontSize: "1rem",
              }}
            >
              חזרה לבית 🏠
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
