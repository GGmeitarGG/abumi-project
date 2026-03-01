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

    if (!gameType) {
      return NextResponse.json({ error: "חסר סוג משחק" }, { status: 400 });
    }

    const questions = await prisma.question.findMany({
      where: { gameType },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      questions: questions.map((q) => ({
        id: q.id,
        gameType: q.gameType,
        data: JSON.parse(q.data),
        createdAt: q.createdAt.toISOString(),
      })),
      total: questions.length,
    });
  } catch {
    return NextResponse.json(
      { error: "שגיאה בטעינת השאלות" },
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
    const { gameType, data } = await request.json();

    if (!gameType || !data) {
      return NextResponse.json({ error: "חסרים שדות חובה" }, { status: 400 });
    }

    const question = await prisma.question.create({
      data: {
        gameType,
        data: JSON.stringify(data),
      },
    });

    return NextResponse.json({
      question: {
        id: question.id,
        gameType: question.gameType,
        data: JSON.parse(question.data),
        createdAt: question.createdAt.toISOString(),
      },
    });
  } catch {
    return NextResponse.json(
      { error: "שגיאה ביצירת השאלה" },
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
    const { id, data } = await request.json();

    if (!id || !data) {
      return NextResponse.json({ error: "חסרים שדות חובה" }, { status: 400 });
    }

    const question = await prisma.question.update({
      where: { id },
      data: { data: JSON.stringify(data) },
    });

    return NextResponse.json({
      question: {
        id: question.id,
        gameType: question.gameType,
        data: JSON.parse(question.data),
        createdAt: question.createdAt.toISOString(),
      },
    });
  } catch {
    return NextResponse.json(
      { error: "שגיאה בעדכון השאלה" },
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
      return NextResponse.json({ error: "חסר מזהה שאלה" }, { status: 400 });
    }

    await prisma.question.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "שגיאה במחיקת השאלה" },
      { status: 500 }
    );
  }
}
