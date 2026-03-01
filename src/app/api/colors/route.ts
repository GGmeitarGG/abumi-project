import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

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
