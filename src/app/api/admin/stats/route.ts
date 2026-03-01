import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "אין הרשאת מנהל" }, { status: 403 });
  }

  try {
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [
      usersCount,
      drawingsCount,
      publicDrawingsCount,
      scoresCount,
      recentUsers,
      recentDrawings,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.drawing.count(),
      prisma.drawing.count({ where: { isPublic: true } }),
      prisma.score.count(),
      prisma.user.count({ where: { createdAt: { gte: weekAgo } } }),
      prisma.drawing.count({ where: { createdAt: { gte: weekAgo } } }),
    ]);

    return NextResponse.json({
      usersCount,
      drawingsCount,
      publicDrawingsCount,
      scoresCount,
      recentUsers,
      recentDrawings,
    });
  } catch {
    return NextResponse.json(
      { error: "שגיאה בטעינת הנתונים" },
      { status: 500 }
    );
  }
}
