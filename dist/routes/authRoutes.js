import { Router } from "express";
import { getUserByEmail } from "../db/queries/users.js";
import { checkPasswordHash, makeJWT, getBearerToken, makeRefreshToken, } from "../auth.js";
import { config } from "../config.js";
import { createRefreshToken, getRefreshToken, revokeRefreshToken, } from "../db/queries/refresh_tokens.js";
const router = Router();
router.post("/api/login", async (req, res, next) => {
    try {
        const email = req.body?.email;
        const password = req.body?.password;
        if (typeof email !== "string" || typeof password !== "string") {
            return res.status(401).json({ error: "incorrect email or password" });
        }
        const user = await getUserByEmail(email);
        if (!user) {
            return res.status(401).json({ error: "incorrect email or password" });
        }
        const ok = await checkPasswordHash(password, user.hashedPassword);
        if (!ok) {
            return res.status(401).json({ error: "incorrect email or password" });
        }
        const token = makeJWT(user.id, 60 * 60, config.api.jwtSecret);
        const refreshToken = makeRefreshToken();
        const expiresAt = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000);
        await createRefreshToken({
            token: refreshToken,
            userId: user.id,
            expiresAt,
        });
        return res.status(200).json({
            id: user.id,
            email: user.email,
            createdAt: user.createdAt instanceof Date ? user.createdAt.toISOString() : user.createdAt,
            updatedAt: user.updatedAt instanceof Date ? user.updatedAt.toISOString() : user.updatedAt,
            token,
            refreshToken,
            isChirpyRed: user.isChirpyRed,
        });
    }
    catch (err) {
        return res.status(401).json({ error: "incorrect email or password" });
    }
});
router.post("/api/refresh", async (req, res, next) => {
    try {
        let tokenString;
        try {
            tokenString = getBearerToken(req);
        }
        catch {
            return res.sendStatus(401);
        }
        const record = await getRefreshToken(tokenString);
        if (!record)
            return res.sendStatus(401);
        if (record.revokedAt)
            return res.sendStatus(401);
        const expiresAt = record.expiresAt instanceof Date
            ? record.expiresAt
            : new Date(record.expiresAt);
        if (expiresAt.getTime() <= Date.now())
            return res.sendStatus(401);
        const newAccessToken = makeJWT(record.userId, 60 * 60, config.api.jwtSecret);
        return res.status(200).json({ token: newAccessToken });
    }
    catch (err) {
        return next(err);
    }
});
router.post("/api/revoke", async (req, res, next) => {
    try {
        let tokenString;
        try {
            tokenString = getBearerToken(req);
        }
        catch {
            return res.sendStatus(401);
        }
        const record = await getRefreshToken(tokenString);
        if (!record)
            return res.sendStatus(401);
        await revokeRefreshToken(tokenString);
        return res.sendStatus(204);
    }
    catch (err) {
        return next(err);
    }
});
export default router;
