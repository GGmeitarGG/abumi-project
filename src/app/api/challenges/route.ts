import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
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
    });
  } catch {
    return NextResponse.json(
      { error: "שגיאה בטעינת האתגרים" },
      { status: 500 }
    );
  }
}
