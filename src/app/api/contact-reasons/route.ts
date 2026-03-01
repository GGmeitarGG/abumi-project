import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const reasons = await prisma.contactReason.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: { id: true, label: true },
    });

    return NextResponse.json({ reasons });
  } catch {
    return NextResponse.json(
      { error: "שגיאה בטעינת הסיבות" },
      { status: 500 }
    );
  }
}
