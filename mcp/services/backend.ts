import axios from "axios";
import { broadcast } from "../lib/sse";

const BACKEND_URL = "http://localhost:3000";

export async function executeTool(
  name: string,
  args: Record<string, unknown>
): Promise<unknown> {
  let method: string;
  let url: string;
  let body: unknown = undefined;

  switch (name) {
    case "list_todos":
      method = "GET";
      url = `${BACKEND_URL}/todos`;
      break;
    case "create_todo":
      method = "POST";
      url = `${BACKEND_URL}/todos`;
      body = { title: args.title };
      break;
    case "complete_todo":
      method = "PATCH";
      url = `${BACKEND_URL}/todos/${args.id}/done`;
      break;
    case "delete_todo":
      method = "DELETE";
      url = `${BACKEND_URL}/todos/${args.id}`;
      break;
    default:
      return { error: `Unknown tool: ${name}` };
  }

  // Log request to backend
  broadcast("request", `→ Backend: ${method} ${url}`, body);

  const res = await axios({ method, url, data: body });

  // Log response from backend
  broadcast("response", `← Backend: ${res.status}`, res.data);

  return name === "delete_todo" ? { success: true } : res.data;
}
