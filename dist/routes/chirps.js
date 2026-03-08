import { Router } from "express";
import { BadRequestError, UnauthorizedError, NotFoundError, } from "../error.js";
import { createChirp, getAllChirps, getChirp, deleteChirpByID, getChirpsByAuthorId, } from "../db/queries/chirps.js";
import { getBearerToken, validateJWT } from "../auth.js";
import { config } from "../config.js";
const router = Router();
router.post("/api/validate_chirp", async (req, res, next) => {
    try {
        const chirpBody = req.body?.body;
        if (typeof chirpBody !== "string") {
            return res.status(400).json({ error: "Something went wrong" });
        }
        if (chirpBody.length > 140) {
            throw new BadRequestError("Chirp is too long. Max length is 140");
        }
        const badWords = ["kerfuffle", "sharbert", "fornax"];
        const cleaned = chirpBody
            .split(" ")
            .map((word) => badWords.includes(word.toLowerCase()) ? "****" : word)
            .join(" ");
        const resp = { cleanedBody: cleaned };
        return res.status(200).json(resp);
    }
    catch (err) {
        return next(err);
    }
});
router.post("/api/chirps", async (req, res, next) => {
    try {
        const body = req.body?.body;
        let userId;
        try {
            const token = getBearerToken(req);
            userId = validateJWT(token, config.api.jwtSecret);
        }
        catch {
            throw new UnauthorizedError("Unauthorized");
        }
        if (typeof body !== "string") {
            throw new BadRequestError("Something went wrong");
        }
        if (body.length > 140) {
            throw new BadRequestError("Chirp is too long. Max length is 140");
        }
        const badWords = ["kerfuffle", "sharbert", "fornax"];
        const cleanedBody = body
            .split(" ")
            .map((word) => (badWords.includes(word.toLowerCase()) ? "****" : word))
            .join(" ");
        const chirp = await createChirp({ body: cleanedBody, userId });
        return res.status(201).json({
            id: chirp.id,
            createdAt: chirp.createdAt instanceof Date ? chirp.createdAt.toISOString() : chirp.createdAt,
            updatedAt: chirp.updatedAt instanceof Date ? chirp.updatedAt.toISOString() : chirp.updatedAt,
            body: chirp.body,
            userId: chirp.userId,
        });
    }
    catch (err) {
        return next(err);
    }
});
router.get("/api/chirps", async (req, res, next) => {
    try {
        let authorId = "";
        const authorIdQuery = req.query.authorId;
        if (typeof authorIdQuery === "string") {
            authorId = authorIdQuery;
        }
        let sort = "asc";
        const sortQuery = req.query.sort;
        if (typeof sortQuery === "string" && sortQuery === "desc") {
            sort = "desc";
        }
        const chirps = authorId
            ? await getChirpsByAuthorId(authorId)
            : await getAllChirps();
        chirps.sort((a, b) => {
            const aTime = a.createdAt instanceof Date
                ? a.createdAt.getTime()
                : new Date(a.createdAt).getTime();
            const bTime = b.createdAt instanceof Date
                ? b.createdAt.getTime()
                : new Date(b.createdAt).getTime();
            if (sort === "desc") {
                return bTime - aTime;
            }
            return aTime - bTime;
        });
        return res.status(200).json(chirps.map((chirp) => ({
            id: chirp.id,
            createdAt: chirp.createdAt instanceof Date
                ? chirp.createdAt.toISOString()
                : chirp.createdAt,
            updatedAt: chirp.updatedAt instanceof Date
                ? chirp.updatedAt.toISOString()
                : chirp.updatedAt,
            body: chirp.body,
            userId: chirp.userId,
        })));
    }
    catch (err) {
        return next(err);
    }
});
router.get("/api/chirps/:id", async (req, res, next) => {
    try {
        const chirps = await getChirp(req.params.id);
        if (!chirps) {
            throw new NotFoundError("Chirp not found");
        }
        return res.status(200).json({
            id: chirps.id,
            createdAt: chirps.createdAt instanceof Date ? chirps.createdAt.toISOString() : chirps.createdAt,
            updatedAt: chirps.updatedAt instanceof Date ? chirps.updatedAt.toISOString() : chirps.updatedAt,
            body: chirps.body,
            userId: chirps.userId,
        });
    }
    catch (err) {
        return next(err);
    }
});
router.delete("/api/chirps/:chirpId", async (req, res, next) => {
    try {
        let userId;
        try {
            const token = getBearerToken(req);
            userId = validateJWT(token, config.api.jwtSecret);
        }
        catch {
            return res.sendStatus(401);
        }
        const chirpId = req.params.chirpId;
        const chirp = await getChirp(chirpId);
        if (!chirp) {
            return res.sendStatus(404);
        }
        if (chirp.userId !== userId) {
            return res.sendStatus(403);
        }
        await deleteChirpByID(chirpId);
        return res.sendStatus(204);
    }
    catch (err) {
        return next(err);
    }
});
export default router;
