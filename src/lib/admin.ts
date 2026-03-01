import { cookies } from "next/headers";
import { verifyToken, COOKIE_NAME, type JWTPayload } from "./auth";
import { prisma } from "./db";

export async function getAuthenticatedUser(): Promise<JWTPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyToken(token);
}

export async function isUserAdmin(userId: string): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { isAdmin: true },
  });
  return user?.isAdmin ?? false;
}

export async function requireAdmin(): Promise<JWTPayload | null> {
  const user = await getAuthenticatedUser();
  if (!user) return null;
  if (!user.isAdmin) return null;
  const dbCheck = await isUserAdmin(user.userId);
  if (!dbCheck) return null;
  return user;
}
