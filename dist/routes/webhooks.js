import { Router } from "express";
import { getAPIKey } from "../auth.js";
import { config } from "../config.js";
import { upgradeUserToChirpyRed } from "../db/queries/users.js";
const router = Router();
router.post("/api/polka/webhooks", async (req, res, next) => {
    try {
        let apiKey;
        try {
            apiKey = getAPIKey(req);
        }
        catch {
            return res.sendStatus(401);
        }
        if (apiKey !== config.api.polkaKey) {
            return res.sendStatus(401);
        }
        const event = req.body?.event;
        const userId = req.body?.data?.userId;
        if (event !== "user.upgraded") {
            return res.sendStatus(204);
        }
        const user = await upgradeUserToChirpyRed(userId);
        if (!user) {
            return res.sendStatus(404);
        }
        return res.sendStatus(204);
    }
    catch (err) {
        return next(err);
    }
});
export default router;
