import { db } from "../index.js";
import { refreshTokens } from "../schema.js";
import { eq } from "drizzle-orm";

export async function createRefreshToken(params: {
  token: string;
  userId: string;
  expiresAt: Date;
}) {
  const [result] = await db
    .insert(refreshTokens)
    .values({
      token: params.token,
      userId: params.userId,
      expiresAt: params.expiresAt,
     
    })
    .returning();

  return result;
}

export async function getRefreshToken(token: string) {
  const [result] = await db
    .select()
    .from(refreshTokens)
    .where(eq(refreshTokens.token, token))
    .limit(1);

  return result;
}

export async function revokeRefreshToken(token: string) {
  const now = new Date();
  const [result] = await db
    .update(refreshTokens)
    .set({
      revokedAt: now,
      updatedAt: now,
    })
    .where(eq(refreshTokens.token, token))
    .returning();

  return result;
}