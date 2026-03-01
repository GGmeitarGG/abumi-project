import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "אין הרשאת מנהל" }, { status: 403 });
  }

  try {
    const challenges = await prisma.challenge.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });

    return NextResponse.json({
      challenges: challenges.map((c) => ({
        id: c.id,
        title: c.title,
        description: c.description,
        imageData: c.imageData,
        answer: c.answer,
        sortOrder: c.sortOrder,
        createdAt: c.createdAt.toISOString(),
      })),
      total: challenges.length,
    });
  } catch {
    return NextResponse.json(
      { error: "שגיאה בטעינת האתגרים" },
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
    const { title, description, imageData, answer } = await request.json();

    if (!title?.trim() || !description?.trim() || !imageData || !answer?.trim()) {
      return NextResponse.json({ error: "כל השדות חובה" }, { status: 400 });
    }

    const maxOrder = await prisma.challenge.aggregate({ _max: { sortOrder: true } });
    const nextOrder = (maxOrder._max.sortOrder ?? -1) + 1;

    const challenge = await prisma.challenge.create({
      data: {
        title: title.trim(),
        description: description.trim(),
        imageData,
        answer: answer.trim(),
        sortOrder: nextOrder,
      },
    });

    return NextResponse.json({
      challenge: {
        id: challenge.id,
        title: challenge.title,
        description: challenge.description,
        imageData: challenge.imageData,
        answer: challenge.answer,
        sortOrder: challenge.sortOrder,
        createdAt: challenge.createdAt.toISOString(),
      },
    });
  } catch {
    return NextResponse.json(
      { error: "שגיאה ביצירת האתגר" },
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
    const { id, title, description, imageData, answer, sortOrder } = await request.json();

    if (!id) {
      return NextResponse.json({ error: "חסר מזהה אתגר" }, { status: 400 });
    }

    const data: Record<string, unknown> = {};
    if (title !== undefined) data.title = title.trim();
    if (description !== undefined) data.description = description.trim();
    if (imageData !== undefined) data.imageData = imageData;
    if (answer !== undefined) data.answer = answer.trim();
    if (sortOrder !== undefined) data.sortOrder = sortOrder;

    await prisma.challenge.update({ where: { id }, data });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "שגיאה בעדכון האתגר" },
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
      return NextResponse.json({ error: "חסר מזהה אתגר" }, { status: 400 });
    }

    await prisma.challenge.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "שגיאה במחיקת האתגר" },
      { status: 500 }
    );
  }
}
