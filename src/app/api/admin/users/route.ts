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
    const search = searchParams.get("search") || "";

    const where = search ? { username: { contains: search } } : {};

    const users = await prisma.user.findMany({
      where,
      select: {
        id: true,
        username: true,
        isAdmin: true,
        isGuest: true,
        createdAt: true,
        _count: { select: { drawings: true, scores: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      users: users.map((u) => ({
        id: u.id,
        username: u.username,
        isAdmin: u.isAdmin,
        isGuest: u.isGuest,
        createdAt: u.createdAt.toISOString(),
        drawingsCount: u._count.drawings,
        scoresCount: u._count.scores,
      })),
      total: users.length,
    });
  } catch {
    return NextResponse.json(
      { error: "שגיאה בטעינת משתמשים" },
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
    const { userId, isAdmin } = await request.json();

    if (!userId || typeof isAdmin !== "boolean") {
      return NextResponse.json({ error: "נתונים חסרים" }, { status: 400 });
    }

    if (userId === admin.userId) {
      return NextResponse.json(
        { error: "לא ניתן לשנות את ההרשאות של עצמך" },
        { status: 400 }
      );
    }

    await prisma.user.update({
      where: { id: userId },
      data: { isAdmin },
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "שגיאה בעדכון המשתמש" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "אין הרשאת מנהל" }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json(
        { error: "חסר מזהה משתמש" },
        { status: 400 }
      );
    }

    if (userId === admin.userId) {
      return NextResponse.json(
        { error: "לא ניתן למחוק את עצמך" },
        { status: 400 }
      );
    }

    await prisma.$transaction([
      prisma.score.deleteMany({ where: { userId } }),
      prisma.drawing.deleteMany({ where: { userId } }),
      prisma.user.delete({ where: { id: userId } }),
    ]);

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "שגיאה במחיקת המשתמש" },
      { status: 500 }
    );
  }
}
