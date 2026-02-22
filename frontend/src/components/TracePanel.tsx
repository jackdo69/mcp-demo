import { useState } from 'react';
import { TraceItem } from '../types';

interface TracePanelProps {
  items: TraceItem[];
}

export function TracePanel({ items }: TracePanelProps) {
  const [expanded, setExpanded] = useState(false);

  if (items.length === 0) return null;

  const getItemStyle = (type: TraceItem['type']) => {
    switch (type) {
      case 'thinking':
        return 'bg-gray-700 text-gray-300';
      case 'tool_call':
        return 'bg-blue-900/50 text-blue-300';
      case 'tool_result':
        return 'bg-green-900/50 text-green-300';
      case 'error':
        return 'bg-red-900/50 text-red-300';
      default:
        return 'bg-gray-700 text-gray-300';
    }
  };

  const getIcon = (type: TraceItem['type']) => {
    switch (type) {
      case 'thinking':
        return '💭';
      case 'tool_call':
        return '🔧';
      case 'tool_result':
        return '✓';
      case 'error':
        return '❌';
      default:
        return '•';
    }
  };

  return (
    <div className="mt-2 border border-gray-700 rounded-lg bg-gray-800/50 text-sm">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full px-3 py-2 flex items-center gap-2 text-gray-400 hover:bg-gray-700/50 rounded-t-lg"
      >
        <span
          className={`transform transition-transform ${expanded ? 'rotate-90' : ''}`}
        >
          ▶
        </span>
        <span>Agent Trace ({items.length} steps)</span>
      </button>
      {expanded && (
        <div className="px-3 py-2 border-t border-gray-700 space-y-1">
          {items.map((item, index) => (
            <div
              key={index}
              className={`px-2 py-1 rounded font-mono text-xs whitespace-pre-wrap break-words ${getItemStyle(item.type)}`}
            >
              {getIcon(item.type)} {item.text}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
