import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "אין הרשאת מנהל" }, { status: 403 });
  }

  try {
    const reasons = await prisma.contactReason.findMany({
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { messages: true } } },
    });

    return NextResponse.json({
      reasons: reasons.map((r) => ({
        id: r.id,
        label: r.label,
        sortOrder: r.sortOrder,
        isActive: r.isActive,
        messagesCount: r._count.messages,
        createdAt: r.createdAt.toISOString(),
      })),
    });
  } catch {
    return NextResponse.json(
      { error: "שגיאה בטעינת הסיבות" },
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
    const { label } = await request.json();

    if (!label?.trim()) {
      return NextResponse.json({ error: "יש להזין שם סיבה" }, { status: 400 });
    }

    const maxOrder = await prisma.contactReason.aggregate({
      _max: { sortOrder: true },
    });
    const nextOrder = (maxOrder._max.sortOrder ?? -1) + 1;

    const reason = await prisma.contactReason.create({
      data: { label: label.trim(), sortOrder: nextOrder },
    });

    return NextResponse.json({
      reason: {
        id: reason.id,
        label: reason.label,
        sortOrder: reason.sortOrder,
        isActive: reason.isActive,
        messagesCount: 0,
        createdAt: reason.createdAt.toISOString(),
      },
    });
  } catch {
    return NextResponse.json(
      { error: "שגיאה ביצירת הסיבה" },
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
    const { id, label, isActive, sortOrder } = await request.json();

    if (!id) {
      return NextResponse.json({ error: "חסר מזהה סיבה" }, { status: 400 });
    }

    const data: Record<string, unknown> = {};
    if (label !== undefined) data.label = label.trim();
    if (isActive !== undefined) data.isActive = isActive;
    if (sortOrder !== undefined) data.sortOrder = sortOrder;

    await prisma.contactReason.update({ where: { id }, data });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "שגיאה בעדכון הסיבה" },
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
      return NextResponse.json({ error: "חסר מזהה סיבה" }, { status: 400 });
    }

    const msgCount = await prisma.contactMessage.count({
      where: { reasonId: id },
    });

    if (msgCount > 0) {
      await prisma.contactMessage.deleteMany({ where: { reasonId: id } });
    }

    await prisma.contactReason.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "שגיאה במחיקת הסיבה" },
      { status: 500 }
    );
  }
}
