import { Router, Request, Response } from "express";
import { addClient, removeClient, broadcast } from "../lib/sse";

const router = Router();

// GET /logs/stream — SSE endpoint for MCP log streaming
router.get("/stream", (req: Request, res: Response) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  addClient(res);
  broadcast("info", "Client connected to MCP log stream");

  req.on("close", () => {
    removeClient(res);
  });
});

export default router;
