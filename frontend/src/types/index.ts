export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  traceItems?: TraceItem[];
}

export interface TraceItem {
  type: 'thinking' | 'tool_call' | 'tool_result' | 'error';
  text: string;
  timestamp: number;
}

export interface LogEntry {
  id: string;
  timestamp: number;
  type: 'request' | 'response' | 'tool_call' | 'tool_result' | 'thinking' | 'error' | 'info';
  message: string;
  data?: unknown;
}

export type LogTab = 'backend' | 'mcp' | 'ai';
