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
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const perPage = 20;
    const filter = searchParams.get("filter");

    const where = filter === "unread" ? { isRead: false } : {};

    const [messages, total] = await Promise.all([
      prisma.contactMessage.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * perPage,
        take: perPage,
        include: {
          reason: { select: { label: true } },
        },
      }),
      prisma.contactMessage.count({ where }),
    ]);

    const unreadCount = await prisma.contactMessage.count({
      where: { isRead: false },
    });

    return NextResponse.json({
      messages: messages.map((m) => ({
        id: m.id,
        name: m.name,
        message: m.message,
        imageData: m.imageData,
        isRead: m.isRead,
        reasonLabel: m.reason.label,
        createdAt: m.createdAt.toISOString(),
      })),
      total,
      unreadCount,
      page,
      pages: Math.ceil(total / perPage),
    });
  } catch {
    return NextResponse.json(
      { error: "שגיאה בטעינת הפניות" },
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
    const { id, isRead } = await request.json();

    if (!id) {
      return NextResponse.json({ error: "חסר מזהה פנייה" }, { status: 400 });
    }

    await prisma.contactMessage.update({
      where: { id },
      data: { isRead },
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "שגיאה בעדכון הפנייה" },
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
      return NextResponse.json({ error: "חסר מזהה פנייה" }, { status: 400 });
    }

    await prisma.contactMessage.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "שגיאה במחיקת הפנייה" },
      { status: 500 }
    );
  }
}
