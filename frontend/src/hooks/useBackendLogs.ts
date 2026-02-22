import { useState, useEffect, useRef } from 'react';
import { LogEntry } from '../types';

const BACKEND_URL = 'http://localhost:3000';

export function useBackendLogs() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const eventSourceRef = useRef<EventSource | null>(null);

  useEffect(() => {
    const eventSource = new EventSource(`${BACKEND_URL}/logs/stream`);
    eventSourceRef.current = eventSource;

    eventSource.onopen = () => {
      setIsConnected(true);
    };

    eventSource.addEventListener('log', (e) => {
      const data = JSON.parse(e.data);
      const logEntry: LogEntry = {
        id: crypto.randomUUID(),
        timestamp: data.timestamp || Date.now(),
        type: data.type || 'info',
        message: data.message,
        data: data.data,
      };
      setLogs((prev) => [...prev.slice(-99), logEntry]);
    });

    eventSource.onerror = () => {
      setIsConnected(false);
    };

    return () => {
      eventSource.close();
    };
  }, []);

  const clearLogs = () => setLogs([]);

  return { logs, isConnected, clearLogs };
}
