import { Response } from "express";
import { Ollama } from "ollama";
import { tools } from "../lib/tools";
import { broadcast, sendEvent } from "../lib/sse";
import { executeTool } from "./backend";

const ollama = new Ollama();
const MODEL = "qwen2.5:3b";

interface Message {
  role: string;
  content: string;
}

export async function runAgentLoop(userMessage: string): Promise<string> {
  const messages: Message[] = [{ role: "user", content: userMessage }];

  while (true) {
    const response = await ollama.chat({
      model: MODEL,
      messages: messages as Parameters<typeof ollama.chat>[0]["messages"],
      tools,
    });

    const msg = response.message;
    messages.push({ role: msg.role, content: msg.content ?? "" });

    // No tool calls → final answer
    if (!msg.tool_calls || msg.tool_calls.length === 0) {
      return msg.content ?? "Done.";
    }

    // Execute each tool call and feed results back
    for (const call of msg.tool_calls) {
      const result = await executeTool(
        call.function.name,
        call.function.arguments as Record<string, unknown>
      );
      messages.push({
        role: "tool",
        content: JSON.stringify(result),
      });
    }
  }
}

export async function runAgentLoopWithStreaming(
  res: Response,
  userMessage: string
): Promise<void> {
  const messages: Message[] = [{ role: "user", content: userMessage }];

  broadcast("info", `New chat request: ${userMessage.slice(0, 50)}...`);
  sendEvent(res, "thinking", { message: "Processing your request..." });

  let iteration = 0;
  while (true) {
    iteration++;

    // Log request to Ollama
    broadcast(
      "request",
      `→ Ollama [${iteration}]: sending ${messages.length} messages`,
      messages.map((m) => ({
        role: m.role,
        content: m.content.slice(0, 100) + (m.content.length > 100 ? "..." : ""),
      }))
    );

    const response = await ollama.chat({
      model: MODEL,
      messages: messages as Parameters<typeof ollama.chat>[0]["messages"],
      tools,
    });

    const msg = response.message;

    // Log response from Ollama
    const toolCalls =
      msg.tool_calls?.map((tc) => ({
        name: tc.function.name,
        args: tc.function.arguments,
      })) || [];
    broadcast(
      "response",
      `← Ollama [${iteration}]: ${msg.tool_calls?.length || 0} tool calls`,
      {
        content:
          msg.content?.slice(0, 200) +
          ((msg.content?.length || 0) > 200 ? "..." : ""),
        tool_calls: toolCalls,
      }
    );

    messages.push({ role: msg.role, content: msg.content ?? "" });

    // No tool calls → final answer
    if (!msg.tool_calls || msg.tool_calls.length === 0) {
      broadcast("info", `Agent completed in ${iteration} iteration(s)`);
      sendEvent(res, "done", { reply: msg.content ?? "Done." });
      return;
    }

    // Execute each tool call and stream progress
    for (const call of msg.tool_calls) {
      const toolName = call.function.name;
      const toolArgs = call.function.arguments as Record<string, unknown>;

      broadcast("tool_call", `tool_call: ${toolName}`, toolArgs);
      sendEvent(res, "tool_call", { name: toolName, arguments: toolArgs });

      const result = await executeTool(toolName, toolArgs);

      broadcast("tool_result", `tool_result: ${toolName}`, result);
      sendEvent(res, "tool_result", { name: toolName, result });

      messages.push({
        role: "tool",
        content: JSON.stringify(result),
      });
    }
  }
}
