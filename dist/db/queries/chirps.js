import { db } from "../index.js";
import { chirps } from "../schema.js";
import { asc, eq } from "drizzle-orm";
export async function createChirp(chirp) {
    const [result] = await db.insert(chirps).values(chirp).returning();
    return result;
}
export async function getAllChirps() {
    const result = await db
        .select()
        .from(chirps)
        .orderBy(asc(chirps.createdAt));
    return result;
}
export async function getChirp(id) {
    const [result] = await db
        .select()
        .from(chirps)
        .where(eq(chirps.id, id))
        .limit(1);
    return result;
}
export async function deleteChirpByID(chirpId) {
    const [result] = await db
        .delete(chirps)
        .where(eq(chirps.id, chirpId))
        .returning();
    return result;
}
export async function getChirpsByAuthorId(authorId) {
    const results = await db
        .select()
        .from(chirps)
        .where(eq(chirps.userId, authorId))
        .orderBy(chirps.createdAt);
    return results;
}
