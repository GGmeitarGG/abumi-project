import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";

export async function GET(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "אין הרשאת מנהל" }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const gameType = searchParams.get("gameType");

    if (gameType) {
      const config = await prisma.gameConfig.findUnique({
        where: { gameType },
      });
      return NextResponse.json({
        config: config || { gameType, questionCount: 15 },
      });
    }

    const configs = await prisma.gameConfig.findMany();
    return NextResponse.json({ configs });
  } catch {
    return NextResponse.json(
      { error: "שגיאה בטעינת ההגדרות" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "אין הרשאת מנהל" }, { status: 403 });
  }

  try {
    const { gameType, questionCount } = await request.json();

    if (!gameType || typeof questionCount !== "number" || questionCount < 1) {
      return NextResponse.json({ error: "נתונים לא תקינים" }, { status: 400 });
    }

    const config = await prisma.gameConfig.upsert({
      where: { gameType },
      update: { questionCount },
      create: { gameType, questionCount },
    });

    return NextResponse.json({ config });
  } catch {
    return NextResponse.json(
      { error: "שגיאה בשמירת ההגדרות" },
      { status: 500 }
    );
  }
}
