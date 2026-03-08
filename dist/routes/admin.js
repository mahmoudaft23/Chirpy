import { Router } from "express";
import { config } from "../config.js";
import { deleteAllUsers } from "../db/queries/users.js";
const router = Router();
router.get("/admin/metrics", (req, res) => {
    res.set("Content-Type", "text/html; charset=utf-8");
    res.send(`<html>
  <body>
    <h1>Welcome, Chirpy Admin</h1>
    <p>Chirpy has been visited ${config.api.fileserverHits} times!</p>
  </body>
</html>`);
});
router.post("/admin/reset", async (req, res, next) => {
    try {
        if (config.api.platform !== "dev") {
            return res.status(403).json({ error: "Forbidden" });
        }
        config.api.fileserverHits = 0;
        await deleteAllUsers();
        return res.status(200).json({ status: "ok" });
    }
    catch (err) {
        return next(err);
    }
});
export default router;
