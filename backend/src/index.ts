/**
 * AutoApply AI — Backend API Gateway
 * Express.js server handling auth, profile, documents, agent proxy, and scholarships
 */

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { authRouter } from "./routes/auth";
import { profileRouter } from "./routes/profile";
import { agentRouter } from "./routes/agent";
import { scholarshipRouter } from "./routes/scholarships";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// ═══ MIDDLEWARE ═══
app.use(cors({
  origin: [
    "http://localhost:3000",
    "https://autoapply.ai",
    process.env.FRONTEND_URL || "http://localhost:3000",
  ],
  credentials: true,
}));

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// ═══ ROUTES ═══
app.use("/auth", authRouter);
app.use("/profile", profileRouter);
app.use("/agent", agentRouter);
app.use("/scholarships", scholarshipRouter);

// Health check
app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "autoapply-backend",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
  });
});

// 404
app.use((_req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Error handler
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("Server error:", err.message);
  res.status(500).json({ error: "Internal server error" });
});

// ═══ START ═══
app.listen(PORT, () => {
  console.log(`🚀 AutoApply AI Backend running on port ${PORT}`);
  console.log(`   Health: http://localhost:${PORT}/health`);
});

export default app;
