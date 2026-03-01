import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuthenticatedUser } from "@/lib/admin";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = 20;
    const skip = (page - 1) * limit;
    const filter = searchParams.get("filter"); // "public" | "my"

    if (filter === "my") {
      const user = await getAuthenticatedUser();
      if (!user) {
        return NextResponse.json({ error: "לא מחובר" }, { status: 401 });
      }

      const where = { userId: user.userId };
      const [drawings, total] = await Promise.all([
        prisma.drawing.findMany({
          where,
          include: { user: { select: { username: true } } },
          orderBy: { createdAt: "desc" },
          skip,
          take: limit,
        }),
        prisma.drawing.count({ where }),
      ]);

      return NextResponse.json({
        drawings: drawings.map((d) => ({
          id: d.id,
          title: d.title,
          imageData: d.imageData,
          isPublic: d.isPublic,
          username: d.user.username,
          userId: d.userId,
          createdAt: d.createdAt.toISOString(),
        })),
        total,
        pages: Math.ceil(total / limit),
        page,
      });
    }

    const where = { isPublic: true };
    const [drawings, total] = await Promise.all([
      prisma.drawing.findMany({
        where,
        include: { user: { select: { username: true } } },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.drawing.count({ where }),
    ]);

    const user = await getAuthenticatedUser();

    return NextResponse.json({
      drawings: drawings.map((d) => ({
        id: d.id,
        title: d.title,
        imageData: d.imageData,
        isPublic: d.isPublic,
        username: d.user.username,
        userId: d.userId,
        isOwner: user ? d.userId === user.userId : false,
        isAdmin: user?.isAdmin || false,
        createdAt: d.createdAt.toISOString(),
      })),
      total,
      pages: Math.ceil(total / limit),
      page,
    });
  } catch {
    return NextResponse.json(
      { error: "שגיאה בטעינת הציורים" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: "לא מחובר" }, { status: 401 });
    }

    const { title, imageData, isPublic } = await request.json();

    if (!title || !imageData) {
      return NextResponse.json(
        { error: "חסרים שם ציור או תמונה" },
        { status: 400 }
      );
    }

    if (title.length > 50) {
      return NextResponse.json(
        { error: "שם הציור ארוך מדי (עד 50 תווים)" },
        { status: 400 }
      );
    }

    if (!imageData.startsWith("data:image/")) {
      return NextResponse.json(
        { error: "פורמט תמונה לא תקין" },
        { status: 400 }
      );
    }

    const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2 MB
    if (imageData.length > MAX_IMAGE_SIZE) {
      return NextResponse.json(
        { error: "התמונה גדולה מדי (עד 2MB)" },
        { status: 400 }
      );
    }

    const drawing = await prisma.drawing.create({
      data: {
        userId: user.userId,
        title,
        imageData,
        isPublic: isPublic !== false,
      },
    });

    return NextResponse.json({
      success: true,
      id: drawing.id,
    });
  } catch {
    return NextResponse.json(
      { error: "שגיאה בשמירת הציור" },
      { status: 500 }
    );
  }
}
