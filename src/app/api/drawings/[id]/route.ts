import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuthenticatedUser } from "@/lib/admin";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const drawing = await prisma.drawing.findUnique({
      where: { id },
      include: { user: { select: { username: true } } },
    });

    if (!drawing) {
      return NextResponse.json({ error: "ציור לא נמצא" }, { status: 404 });
    }

    const user = await getAuthenticatedUser();
    const isOwner = user ? drawing.userId === user.userId : false;
    const isAdmin = user?.isAdmin || false;

    if (!drawing.isPublic && !isOwner && !isAdmin) {
      return NextResponse.json({ error: "אין הרשאה" }, { status: 403 });
    }

    return NextResponse.json({
      id: drawing.id,
      title: drawing.title,
      imageData: drawing.imageData,
      isPublic: drawing.isPublic,
      username: drawing.user.username,
      userId: drawing.userId,
      isOwner,
      isAdmin,
      createdAt: drawing.createdAt.toISOString(),
    });
  } catch {
    return NextResponse.json(
      { error: "שגיאה בטעינת הציור" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: "לא מחובר" }, { status: 401 });
    }

    const { id } = await params;
    const drawing = await prisma.drawing.findUnique({ where: { id } });

    if (!drawing) {
      return NextResponse.json({ error: "ציור לא נמצא" }, { status: 404 });
    }

    if (drawing.userId !== user.userId && !user.isAdmin) {
      return NextResponse.json({ error: "אין הרשאה לערוך" }, { status: 403 });
    }

    const { title, imageData, isPublic } = await request.json();

    const updateData: Record<string, unknown> = {};
    if (title !== undefined) {
      if (title.length > 50) {
        return NextResponse.json(
          { error: "שם הציור ארוך מדי (עד 50 תווים)" },
          { status: 400 }
        );
      }
      updateData.title = title;
    }
    if (imageData !== undefined) {
      if (!imageData.startsWith("data:image/")) {
        return NextResponse.json(
          { error: "פורמט תמונה לא תקין" },
          { status: 400 }
        );
      }
      updateData.imageData = imageData;
    }
    if (isPublic !== undefined) {
      updateData.isPublic = isPublic;
    }

    const updated = await prisma.drawing.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({ success: true, id: updated.id });
  } catch {
    return NextResponse.json(
      { error: "שגיאה בעדכון הציור" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: "לא מחובר" }, { status: 401 });
    }

    const { id } = await params;
    const drawing = await prisma.drawing.findUnique({ where: { id } });

    if (!drawing) {
      return NextResponse.json({ error: "ציור לא נמצא" }, { status: 404 });
    }

    if (drawing.userId !== user.userId && !user.isAdmin) {
      return NextResponse.json({ error: "אין הרשאה למחוק" }, { status: 403 });
    }

    await prisma.drawing.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "שגיאה במחיקת הציור" },
      { status: 500 }
    );
  }
}
