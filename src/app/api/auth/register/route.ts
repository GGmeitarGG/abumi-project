import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { hashPassword, createToken, getAuthCookieConfig } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json();

    if (!username || !password) {
      return NextResponse.json(
        { error: "שם משתמש וסיסמה נדרשים" },
        { status: 400 }
      );
    }

    if (username.length < 2 || username.length > 20) {
      return NextResponse.json(
        { error: "שם המשתמש צריך להיות בין 2 ל-20 תווים" },
        { status: 400 }
      );
    }

    if (password.length < 4) {
      return NextResponse.json(
        { error: "הסיסמה צריכה להיות לפחות 4 תווים" },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({
      where: { username },
    });

    if (existing) {
      return NextResponse.json(
        { error: "שם המשתמש כבר תפוס" },
        { status: 409 }
      );
    }

    const hashedPassword = await hashPassword(password);
    const user = await prisma.user.create({
      data: { username, password: hashedPassword },
    });

    const token = await createToken({
      userId: user.id,
      username: user.username,
      isAdmin: false,
      isGuest: false,
    });

    const response = NextResponse.json({
      success: true,
      user: { id: user.id, username: user.username },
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
      { error: "שגיאה ביצירת החשבון" },
      { status: 500 }
    );
  }
}
