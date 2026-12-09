import express from "express";
import cors from "cors";
import eventRouter from "./routes/event-routes.js";
import authRouter from "./routes/auth-routes.js";

const app = express();

const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim().replace(/\/+$/, ""))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const cleanOrigin = origin.replace(/\/+$/, "");
      if (
        allowedOrigins.includes(cleanOrigin) ||
        /^https:\/\/emineergurr-frontend(-[a-z0-9-]+)?\.vercel\.app$/.test(cleanOrigin)
      ) {
        return callback(null, true);
      }
      return callback(new Error("CORS izin verilmedi"));
    },
  })
);

app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok", student: "2311012827" });
});

app.use("/auth", authRouter);
app.use("/events", eventRouter);

app.use((err, req, res, next) => {
  if (err.name === "ValidationError" || err.name === "CastError") {
    return res.status(400).json({ error: { message: err.message } });
  }
  res.status(500).json({ error: { message: "Internal server error" } });
});

export default app;