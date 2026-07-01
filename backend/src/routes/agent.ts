/**
 * AutoApply AI — Agent Proxy Routes
 * Proxies requests to the Python FastAPI agent service
 */

import { Router, Request, Response } from "express";

export const agentRouter = Router();

const AGENT_URL = process.env.AGENT_URL || "http://localhost:8000";

// ─── Start Agent Session ───
agentRouter.post("/start", async (req: Request, res: Response) => {
  try {
    const response = await fetch(`${AGENT_URL}/agent/start`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req.body),
    });

    const data = await response.json();
    return res.json(data);
  } catch (error) {
    console.error("Agent proxy error:", error);
    return res.status(502).json({
      error: "Agent service unavailable",
      message: "The AI agent service is not running. Start it with: cd agent && uvicorn main:app --port 8000",
    });
  }
});

// ─── Get Agent Status ───
agentRouter.get("/status/:sessionId", async (req: Request, res: Response) => {
  try {
    const response = await fetch(`${AGENT_URL}/agent/status/${req.params.sessionId}`);
    const data = await response.json();
    return res.json(data);
  } catch {
    return res.status(502).json({ error: "Agent service unavailable" });
  }
});

// ─── Photo Resize ───
agentRouter.post("/resize-photo", async (req: Request, res: Response) => {
  try {
    const response = await fetch(`${AGENT_URL}/agent/resize-photo`, {
      method: "POST",
      headers: { "Content-Type": req.headers["content-type"] || "application/json" },
      body: JSON.stringify(req.body),
    });
    const data = await response.json();
    return res.json(data);
  } catch {
    return res.status(502).json({ error: "Agent service unavailable" });
  }
});

// ─── Agent Health ───
agentRouter.get("/health", async (_req: Request, res: Response) => {
  try {
    const response = await fetch(`${AGENT_URL}/health`);
    const data = await response.json() as Record<string, unknown>;
    return res.json({ ...data, proxy: true });
  } catch {
    return res.json({ status: "agent_offline", proxy: true });
  }
});
