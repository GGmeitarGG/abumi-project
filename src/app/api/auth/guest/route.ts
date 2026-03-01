import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { createToken, getAuthCookieConfig, hashPassword } from "@/lib/auth";
import { randomBytes } from "crypto";

export async function POST(request: Request) {
  try {
    const { name } = await request.json();

    if (!name || typeof name !== "string") {
      return NextResponse.json(
        { error: "נדרש שם להתחברות כאורח" },
        { status: 400 }
      );
    }

    const trimmedName = name.trim();

    if (trimmedName.length < 2 || trimmedName.length > 20) {
      return NextResponse.json(
        { error: "השם צריך להיות בין 2 ל-20 תווים" },
        { status: 400 }
      );
    }

    const uniqueSuffix = randomBytes(4).toString("hex");
    const internalUsername = `_guest_${uniqueSuffix}`;
    const randomPassword = await hashPassword(randomBytes(16).toString("hex"));

    const user = await prisma.user.create({
      data: {
        username: internalUsername,
        password: randomPassword,
        isGuest: true,
        guestName: trimmedName,
      },
    });

    const token = await createToken({
      userId: user.id,
      username: trimmedName,
      isAdmin: false,
      isGuest: true,
    });

    const response = NextResponse.json({
      success: true,
      user: { id: user.id, username: trimmedName, isGuest: true },
    });

    const cookie = getAuthCookieConfig(token);
    response.cookies.set(cookie.name, cookie.value, {
      httpOnly: cookie.httpOnly,
      secure: cookie.secure,
      sameSite: cookie.sameSite,
      path: cookie.path,
      maxAge: cookie.maxAge,
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: "שגיאה בכניסה כאורח" },
      { status: 500 }
    );
  }
}
