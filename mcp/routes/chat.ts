import { Router, Request, Response } from "express";
import { broadcast, sendEvent } from "../lib/sse";
import { runAgentLoop, runAgentLoopWithStreaming } from "../services/agent";

const router = Router();

// POST /chat — Simple chat endpoint (no streaming)
router.post("/", async (req: Request, res: Response) => {
  const { message } = req.body;

  try {
    const reply = await runAgentLoop(message);
    res.json({ reply });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ error: errorMessage });
  }
});

// GET /chat/stream — SSE streaming endpoint for real-time agent visibility
router.get("/stream", async (req: Request, res: Response) => {
  const message = req.query.message as string;
  if (!message) {
    res.status(400).json({ error: "message query parameter is required" });
    return;
  }

  // Set SSE headers
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  try {
    await runAgentLoopWithStreaming(res, message);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    broadcast("error", errorMessage);
    sendEvent(res, "error", { message: errorMessage });
  }

  res.end();
});

export default router;
