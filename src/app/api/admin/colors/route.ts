import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin, getAuthenticatedUser } from "@/lib/admin";

const DEFAULT_DRAWING_COLORS = [
  "#7cb9e8", "#c4b5d4", "#a8d8b9", "#ffdab9", "#f0b8c8",
  "#e8dff5", "#d4eaf7", "#ffd700", "#ff9a76", "#2d2b3d", "#ffffff",
];

const DEFAULT_SITE_COLORS = {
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

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");

  try {
    if (type === "drawing") {
      const config = await prisma.siteConfig.findUnique({
        where: { key: "drawingColors" },
      });
      return NextResponse.json({
        colors: config ? JSON.parse(config.value) : DEFAULT_DRAWING_COLORS,
      });
    }

    if (type === "site") {
      const user = await getAuthenticatedUser();
      if (!user?.isAdmin) {
        return NextResponse.json({ error: "אין הרשאת מנהל" }, { status: 403 });
      }
      const config = await prisma.siteConfig.findUnique({
        where: { key: "siteColors" },
      });
      return NextResponse.json({
        colors: config ? JSON.parse(config.value) : DEFAULT_SITE_COLORS,
      });
    }

    return NextResponse.json({ error: "סוג לא תקין" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "שגיאה" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "אין הרשאת מנהל" }, { status: 403 });
  }

  try {
    const { type, colors } = await request.json();

    if (type === "drawing") {
      if (!Array.isArray(colors) || colors.length === 0) {
        return NextResponse.json({ error: "צריך לפחות צבע אחד" }, { status: 400 });
      }
      const validHex = colors.every(
        (c: string) => typeof c === "string" && /^#[0-9a-fA-F]{6}$/.test(c)
      );
      if (!validHex) {
        return NextResponse.json({ error: "פורמט צבע לא תקין" }, { status: 400 });
      }

      await prisma.siteConfig.upsert({
        where: { key: "drawingColors" },
        update: { value: JSON.stringify(colors) },
        create: { key: "drawingColors", value: JSON.stringify(colors) },
      });

      return NextResponse.json({ success: true, colors });
    }

    if (type === "site") {
      if (!colors || typeof colors !== "object") {
        return NextResponse.json({ error: "נתונים לא תקינים" }, { status: 400 });
      }

      await prisma.siteConfig.upsert({
        where: { key: "siteColors" },
        update: { value: JSON.stringify(colors) },
        create: { key: "siteColors", value: JSON.stringify(colors) },
      });

      return NextResponse.json({ success: true, colors });
    }

    return NextResponse.json({ error: "סוג לא תקין" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "שגיאה בשמירה" }, { status: 500 });
  }
}
