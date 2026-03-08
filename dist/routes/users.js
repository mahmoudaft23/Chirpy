import { Router } from "express";
import { createUser, updateUserByID } from "../db/queries/users.js";
import { hashPassword, getBearerToken, validateJWT } from "../auth.js";
import { config } from "../config.js";
import { BadRequestError } from "../error.js";
const router = Router();
router.post("/api/users", async (req, res, next) => {
    try {
        const email = req.body?.email;
        const password = req.body?.password;
        if (typeof email !== "string" || typeof password !== "string") {
            return res.status(400).json({ error: "Email and password are required and must be strings" });
        }
        const user = await createUser({
            email,
            hashedPassword: await hashPassword(password),
        });
        if (!user) {
            return res.status(400).json({ error: "Something went wrong" });
        }
        return res.status(201).json({
            id: user.id,
            email: user.email,
            createdAt: user.createdAt instanceof Date ? user.createdAt.toISOString() : user.createdAt,
            updatedAt: user.updatedAt instanceof Date ? user.updatedAt.toISOString() : user.updatedAt,
            isChirpyRed: user.isChirpyRed,
        });
    }
    catch (err) {
        return next(err);
    }
});
router.put("/api/users", async (req, res, next) => {
    try {
        let userId;
        try {
            const token = getBearerToken(req);
            userId = validateJWT(token, config.api.jwtSecret);
        }
        catch {
            return res.sendStatus(401);
        }
        const email = req.body?.email;
        const password = req.body?.password;
        if (typeof email !== "string" || typeof password !== "string") {
            throw new BadRequestError("Something went wrong");
        }
        const hashedPassword = await hashPassword(password);
        const user = await updateUserByID(userId, {
            email,
            hashedPassword,
        });
        if (!user) {
            return res.sendStatus(401);
        }
        return res.status(200).json({
            id: user.id,
            email: user.email,
            createdAt: user.createdAt instanceof Date ? user.createdAt.toISOString() : user.createdAt,
            updatedAt: user.updatedAt instanceof Date ? user.updatedAt.toISOString() : user.updatedAt,
            isChirpyRed: user.isChirpyRed,
        });
    }
    catch (err) {
        return next(err);
    }
});
export default router;
