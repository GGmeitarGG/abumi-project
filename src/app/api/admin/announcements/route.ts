import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "אין הרשאת מנהל" }, { status: 403 });
  }

  try {
    const announcements = await prisma.announcement.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      announcements: announcements.map((a) => ({
        id: a.id,
        content: a.content,
        createdAt: a.createdAt.toISOString(),
      })),
      total: announcements.length,
    });
  } catch {
    return NextResponse.json(
      { error: "שגיאה בטעינת העדכונים" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "אין הרשאת מנהל" }, { status: 403 });
  }

  try {
    const { content } = await request.json();

    if (!content?.trim()) {
      return NextResponse.json({ error: "תוכן העדכון לא יכול להיות ריק" }, { status: 400 });
    }

    const announcement = await prisma.announcement.create({
      data: { content: content.trim() },
    });

    return NextResponse.json({
      announcement: {
        id: announcement.id,
        content: announcement.content,
        createdAt: announcement.createdAt.toISOString(),
      },
    });
  } catch {
    return NextResponse.json(
      { error: "שגיאה ביצירת העדכון" },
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
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "חסר מזהה עדכון" }, { status: 400 });
    }

    await prisma.announcement.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "שגיאה במחיקת העדכון" },
      { status: 500 }
    );
  }
}
