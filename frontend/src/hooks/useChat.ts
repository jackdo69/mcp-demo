import { useState, useCallback, useRef } from 'react';
import { Message, TraceItem, LogEntry } from '../types';

const MCP_URL = 'http://localhost:3001';

export function useChat(onAiLog: (log: LogEntry) => void) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const eventSourceRef = useRef<EventSource | null>(null);

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || isLoading) return;

      const userMessage: Message = {
        id: crypto.randomUUID(),
        role: 'user',
        content: content.trim(),
      };

      setMessages((prev) => [...prev, userMessage]);
      setIsLoading(true);

      const traceItems: TraceItem[] = [];

      const eventSource = new EventSource(
        `${MCP_URL}/chat/stream?message=${encodeURIComponent(content.trim())}`
      );
      eventSourceRef.current = eventSource;

      eventSource.addEventListener('thinking', (e) => {
        const data = JSON.parse(e.data);
        const item: TraceItem = {
          type: 'thinking',
          text: data.message,
          timestamp: Date.now(),
        };
        traceItems.push(item);
        onAiLog({
          id: crypto.randomUUID(),
          timestamp: Date.now(),
          type: 'thinking',
          message: data.message,
        });
      });

      eventSource.addEventListener('tool_call', (e) => {
        const data = JSON.parse(e.data);
        const item: TraceItem = {
          type: 'tool_call',
          text: `Calling ${data.name}(${JSON.stringify(data.arguments)})`,
          timestamp: Date.now(),
        };
        traceItems.push(item);
        onAiLog({
          id: crypto.randomUUID(),
          timestamp: Date.now(),
          type: 'tool_call',
          message: `tool_call: ${data.name}`,
          data: data.arguments,
        });
      });

      eventSource.addEventListener('tool_result', (e) => {
        const data = JSON.parse(e.data);
        const item: TraceItem = {
          type: 'tool_result',
          text: `${data.name} → ${JSON.stringify(data.result)}`,
          timestamp: Date.now(),
        };
        traceItems.push(item);
        onAiLog({
          id: crypto.randomUUID(),
          timestamp: Date.now(),
          type: 'tool_result',
          message: `tool_result: ${data.name}`,
          data: data.result,
        });
      });

      eventSource.addEventListener('done', (e) => {
        const data = JSON.parse(e.data);
        const assistantMessage: Message = {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: data.reply,
          traceItems: traceItems.length > 0 ? [...traceItems] : undefined,
        };
        setMessages((prev) => [...prev, assistantMessage]);
        setIsLoading(false);
        eventSource.close();
        eventSourceRef.current = null;
      });

      eventSource.addEventListener('error', (e) => {
        let errorMessage = 'Connection error';
        if ((e as MessageEvent).data) {
          try {
            const data = JSON.parse((e as MessageEvent).data);
            errorMessage = data.message || errorMessage;
          } catch {
            // ignore parse errors
          }
        }
        const item: TraceItem = {
          type: 'error',
          text: errorMessage,
          timestamp: Date.now(),
        };
        traceItems.push(item);
        onAiLog({
          id: crypto.randomUUID(),
          timestamp: Date.now(),
          type: 'error',
          message: errorMessage,
        });

        const assistantMessage: Message = {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: 'An error occurred.',
          traceItems: [...traceItems],
        };
        setMessages((prev) => [...prev, assistantMessage]);
        setIsLoading(false);
        eventSource.close();
        eventSourceRef.current = null;
      });
    },
    [isLoading, onAiLog]
  );

  return { messages, isLoading, sendMessage };
}
