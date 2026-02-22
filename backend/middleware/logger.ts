import { Request, Response, NextFunction } from "express";
import { broadcast } from "../lib/sse";

export function loggerMiddleware(req: Request, res: Response, next: NextFunction): void {
  // Skip logging for the SSE endpoint itself
  if (req.path === "/logs/stream") {
    return next();
  }

  const startTime = Date.now();
  broadcast("request", `${req.method} ${req.path}`, req.body);

  const originalJson = res.json.bind(res);
  res.json = (body: unknown) => {
    const duration = Date.now() - startTime;
    broadcast("response", `${req.method} ${req.path} ${res.statusCode} ${duration}ms`, body);
    return originalJson(body);
  };

  next();
}
