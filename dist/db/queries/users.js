import { db } from "../index.js";
import { users } from "../schema.js";
import { eq } from "drizzle-orm";
export async function createUser(user) {
    const [result] = await db
        .insert(users)
        .values(user)
        .onConflictDoNothing()
        .returning();
    return result;
}
export async function deleteAllUsers() {
    await db.delete(users);
}
export async function getUserByEmail(email) {
    const [result] = await db
        .select()
        .from(users)
        .where(eq(users.email, email))
        .limit(1);
    return result;
}
export async function updateUserByID(userId, params) {
    const [result] = await db
        .update(users)
        .set({
        email: params.email,
        hashedPassword: params.hashedPassword,
        updatedAt: new Date(),
    })
        .where(eq(users.id, userId))
        .returning();
    return result;
}
export async function upgradeUserToChirpyRed(userId) {
    const [result] = await db
        .update(users)
        .set({
        isChirpyRed: true,
        updatedAt: new Date(),
    })
        .where(eq(users.id, userId))
        .returning();
    return result;
}
