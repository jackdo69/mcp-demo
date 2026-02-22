import { useEffect, useRef, useState } from 'react';
import { LogEntry as LogEntryType, LogTab } from '../types';
import { LogEntry } from './LogEntry';
import { useBackendLogs } from '../hooks/useBackendLogs';
import { useMcpLogs } from '../hooks/useMcpLogs';

interface LogPanelProps {
  aiLogs: LogEntryType[];
  onClearAiLogs: () => void;
}

export function LogPanel({ aiLogs, onClearAiLogs }: LogPanelProps) {
  const [activeTab, setActiveTab] = useState<LogTab>('backend');
  const bottomRef = useRef<HTMLDivElement>(null);

  const { logs: backendLogs, isConnected: backendConnected, clearLogs: clearBackendLogs } = useBackendLogs();
  const { logs: mcpLogs, isConnected: mcpConnected, clearLogs: clearMcpLogs } = useMcpLogs();

  const getCurrentLogs = () => {
    switch (activeTab) {
      case 'backend':
        return backendLogs;
      case 'mcp':
        return mcpLogs;
      case 'ai':
        return aiLogs;
    }
  };

  const handleClear = () => {
    switch (activeTab) {
      case 'backend':
        clearBackendLogs();
        break;
      case 'mcp':
        clearMcpLogs();
        break;
      case 'ai':
        onClearAiLogs();
        break;
    }
  };

  const getConnectionStatus = () => {
    switch (activeTab) {
      case 'backend':
        return backendConnected;
      case 'mcp':
        return mcpConnected;
      case 'ai':
        return true;
    }
  };

  const logs = getCurrentLogs();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const tabs: { id: LogTab; label: string }[] = [
    { id: 'backend', label: 'Backend' },
    { id: 'mcp', label: 'MCP' },
    { id: 'ai', label: 'AI' },
  ];

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b border-gray-700 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h2 className="text-lg font-semibold">Logs</h2>
          <div className="flex gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1 text-sm rounded transition-colors ${
                  activeTab === tab.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span
            className={`w-2 h-2 rounded-full ${
              getConnectionStatus() ? 'bg-green-500' : 'bg-red-500'
            }`}
            title={getConnectionStatus() ? 'Connected' : 'Disconnected'}
          />
          <button
            onClick={handleClear}
            className="text-xs text-gray-400 hover:text-gray-200"
          >
            Clear
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-4 bg-gray-950">
        {logs.length === 0 ? (
          <div className="text-gray-500 text-center py-8 text-sm">
            No logs yet...
          </div>
        ) : (
          logs.map((log) => <LogEntry key={log.id} entry={log} />)
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
