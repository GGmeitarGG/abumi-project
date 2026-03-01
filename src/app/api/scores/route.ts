import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { verifyToken, COOKIE_NAME } from "@/lib/auth";
import { GAME_CONFIGS } from "@/data/gameConfig";

async function getUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyToken(token);
}

export async function POST(request: Request) {
  try {
    const user = await getUser();
    if (!user) {
      return NextResponse.json({ error: "לא מחובר" }, { status: 401 });
    }

    const { gameId, score } = await request.json();

    if (!gameId || score === undefined || score === null) {
      return NextResponse.json({ error: "חסרים נתונים" }, { status: 400 });
    }

    await prisma.score.create({
      data: {
        userId: user.userId,
        gameId,
        score: Number(score),
      },
    });

    const config = GAME_CONFIGS[gameId];
    const direction = config?.direction || "higher";
    const orderDir = direction === "higher" ? "desc" : "asc";

    const personalBestRecord = await prisma.score.findFirst({
      where: { userId: user.userId, gameId },
      orderBy: { score: orderDir as "asc" | "desc" },
    });

    return NextResponse.json({
      success: true,
      personalBest: personalBestRecord?.score ?? null,
    });
  } catch {
    return NextResponse.json({ error: "שגיאה בשמירת הניקוד" }, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    const user = await getUser();
    if (!user) {
      return NextResponse.json({ error: "לא מחובר" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const gameId = searchParams.get("gameId");

    if (!gameId) {
      return NextResponse.json({ error: "חסר gameId" }, { status: 400 });
    }

    const config = GAME_CONFIGS[gameId];
    const direction = config?.direction || "higher";
    const orderDir = direction === "higher" ? "desc" : "asc";

    const personalBestRecord = await prisma.score.findFirst({
      where: { userId: user.userId, gameId },
      orderBy: { score: orderDir as "asc" | "desc" },
    });

    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const dayOfWeek = now.getDay();
    const weekStart = new Date(todayStart);
    weekStart.setDate(weekStart.getDate() - ((dayOfWeek + 6) % 7));

    const [todayScores, weekScores, allTimeScores] = await Promise.all([
      getBestPerUser(gameId, orderDir, todayStart),
      getBestPerUser(gameId, orderDir, weekStart),
      getBestPerUser(gameId, orderDir, null),
    ]);

    return NextResponse.json({
      personalBest: personalBestRecord?.score ?? null,
      leaderboard: {
        today: todayScores,
        week: weekScores,
        allTime: allTimeScores,
      },
    });
  } catch {
    return NextResponse.json({ error: "שגיאה בטעינת הנתונים" }, { status: 500 });
  }
}

async function getBestPerUser(
  gameId: string,
  orderDir: string,
  since: Date | null
) {
  const where: Record<string, unknown> = { gameId };
  if (since) {
    where.createdAt = { gte: since };
  }

  const scores = await prisma.score.findMany({
    where,
    include: { user: { select: { username: true, isGuest: true, guestName: true } } },
    orderBy: { score: orderDir as "asc" | "desc" },
    take: 100,
  });

  const bestByUser = new Map<
    string,
    { username: string; score: number }
  >();

  for (const s of scores) {
    if (!bestByUser.has(s.userId)) {
      bestByUser.set(s.userId, {
        username: s.user.isGuest && s.user.guestName ? s.user.guestName : s.user.username,
        score: s.score,
      });
    }
  }

  return Array.from(bestByUser.values())
    .slice(0, 10)
    .map((entry, i) => ({ rank: i + 1, ...entry }));
}
