import express from "express";
import postgres from "postgres";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { drizzle } from "drizzle-orm/postgres-js";
import { config } from "./config.js";
import { middlewareMetricsInc } from "./middlewares/middlewareMetricsInc.js";
import { middlewareLogResponses } from "./middlewares/middlewareLogResponses.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import adminRoutes from "./routes/admin.js";
import chirpRoutes from "./routes/chirps.js";
import userRoutes from "./routes/users.js";
import authRoutes from "./routes/authRoutes.js";
import webhookRoutes from "./routes/webhooks.js";

const migrationClient = postgres(config.db.url, { max: 1 });
await migrate(drizzle(migrationClient), config.db.migrationConfig);
await migrationClient.end();

const app = express();
const PORT = 8080;

app.use(middlewareLogResponses);
app.use(express.json());

app.get("/api/healthz", (req, res) => {
  res.set("Content-Type", "text/plain; charset=utf-8");
  res.send("OK");
});

app.use(adminRoutes);
app.use(chirpRoutes);
app.use(userRoutes);
app.use(authRoutes);
app.use(webhookRoutes);

app.use(errorHandler);
app.use("/app", middlewareMetricsInc, express.static("./src/app"));

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});