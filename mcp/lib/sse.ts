import { Response } from "express";

const clients: Set<Response> = new Set();

export function addClient(res: Response): void {
  clients.add(res);
}

export function removeClient(res: Response): void {
  clients.delete(res);
}

export function broadcast(type: string, message: string, data?: unknown): void {
  const event = JSON.stringify({
    timestamp: Date.now(),
    type,
    message,
    data,
  });
  for (const client of clients) {
    client.write(`event: log\ndata: ${event}\n\n`);
  }
}

export function sendEvent(res: Response, event: string, data: unknown): void {
  res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}
