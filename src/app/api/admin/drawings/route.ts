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
    const search = searchParams.get("search") || "";
    const limit = 20;
    const skip = (page - 1) * limit;

    const where = search
      ? {
          OR: [
            { title: { contains: search } },
            { user: { username: { contains: search } } },
          ],
        }
      : {};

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
  } catch {
    return NextResponse.json(
      { error: "שגיאה בטעינת הציורים" },
      { status: 500 }
    );
  }
}
