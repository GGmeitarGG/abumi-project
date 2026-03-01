import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const { reasonId, name, message, imageData } = await request.json();

    if (!reasonId || !name?.trim() || !message?.trim()) {
      return NextResponse.json(
        { error: "יש למלא את כל השדות" },
        { status: 400 }
      );
    }

    const reason = await prisma.contactReason.findUnique({
      where: { id: reasonId, isActive: true },
    });
    if (!reason) {
      return NextResponse.json(
        { error: "סיבת הפנייה לא נמצאה" },
        { status: 400 }
      );
    }

    if (imageData && imageData.length > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "התמונה גדולה מדי (מקסימום 5MB)" },
        { status: 400 }
      );
    }

    await prisma.contactMessage.create({
      data: {
        reasonId,
        name: name.trim(),
        message: message.trim(),
        imageData: imageData || null,
      },
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "שגיאה בשליחת הפנייה" },
      { status: 500 }
    );
  }
}
