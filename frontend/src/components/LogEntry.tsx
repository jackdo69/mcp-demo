import { useState } from 'react';
import { LogEntry as LogEntryType } from '../types';

interface LogEntryProps {
  entry: LogEntryType;
}

export function LogEntry({ entry }: LogEntryProps) {
  const [expanded, setExpanded] = useState(false);

  const getStyle = () => {
    switch (entry.type) {
      case 'request':
        return 'text-blue-400';
      case 'response':
        return 'text-green-400';
      case 'tool_call':
        return 'text-yellow-400';
      case 'tool_result':
        return 'text-emerald-400';
      case 'thinking':
        return 'text-gray-400';
      case 'error':
        return 'text-red-400';
      default:
        return 'text-gray-300';
    }
  };

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const hasData = entry.data !== undefined;
  const dataStr = hasData ? JSON.stringify(entry.data, null, 2) : '';
  const isLong = dataStr.length > 80;

  return (
    <div className={`font-mono text-xs py-1 ${getStyle()}`}>
      <div
        className={hasData ? 'cursor-pointer hover:bg-gray-800 rounded px-1 -mx-1' : ''}
        onClick={() => hasData && setExpanded(!expanded)}
      >
        <span className="text-gray-500">[{formatTime(entry.timestamp)}]</span>{' '}
        <span>{entry.message}</span>
        {hasData && !expanded && (
          <span className="text-gray-500 ml-2">
            {dataStr.slice(0, 80).replace(/\n/g, ' ')}
            {isLong ? '...' : ''}
            {isLong && <span className="text-gray-600 ml-1">[click to expand]</span>}
          </span>
        )}
        {hasData && expanded && (
          <span className="text-gray-600 ml-2">[click to collapse]</span>
        )}
      </div>
      {hasData && expanded && (
        <pre className="mt-1 ml-4 p-2 bg-gray-800 rounded text-gray-300 overflow-x-auto whitespace-pre-wrap break-words">
          {dataStr}
        </pre>
      )}
    </div>
  );
}
