import { useState, useCallback } from 'react';
import { ChatPanel } from './components/ChatPanel';
import { LogPanel } from './components/LogPanel';
import { LogEntry } from './types';

function App() {
  const [aiLogs, setAiLogs] = useState<LogEntry[]>([]);

  const handleAiLog = useCallback((log: LogEntry) => {
    setAiLogs((prev) => [...prev.slice(-99), log]);
  }, []);

  const clearAiLogs = useCallback(() => {
    setAiLogs([]);
  }, []);

  return (
    <div className="h-screen flex flex-col bg-gray-900">
      <header className="px-6 py-4 border-b border-gray-700 flex items-center justify-between">
        <h1 className="text-xl font-bold text-white">Todo Assistant</h1>
        <span className="text-xs text-gray-500">dark mode</span>
      </header>
      <main className="flex-1 flex overflow-hidden">
        <div className="w-1/2 border-r border-gray-700">
          <ChatPanel onAiLog={handleAiLog} />
        </div>
        <div className="w-1/2">
          <LogPanel aiLogs={aiLogs} onClearAiLogs={clearAiLogs} />
        </div>
      </main>
    </div>
  );
}

export default App;
