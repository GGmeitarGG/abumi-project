import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuthenticatedUser } from "@/lib/admin";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ gameType: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "לא מחובר" }, { status: 401 });
  }

  try {
    const { gameType } = await params;

    const [questions, config] = await Promise.all([
      prisma.question.findMany({ where: { gameType } }),
      prisma.gameConfig.findUnique({ where: { gameType } }),
    ]);

    const questionCount = config?.questionCount ?? 15;

    const parsed = questions.map((q) => ({
      id: q.id,
      ...JSON.parse(q.data),
    }));

    for (let i = parsed.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [parsed[i], parsed[j]] = [parsed[j], parsed[i]];
    }

    const selected = parsed.slice(0, questionCount);

    return NextResponse.json({
      questions: selected,
      total: questions.length,
      questionCount,
    });
  } catch {
    return NextResponse.json(
      { error: "שגיאה בטעינת השאלות" },
      { status: 500 }
    );
  }
}
