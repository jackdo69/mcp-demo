import { useEffect, useRef } from 'react';
import { Message } from '../types';
import { TracePanel } from './TracePanel';

interface MessageListProps {
  messages: Message[];
  isLoading: boolean;
}

export function MessageList({ messages, isLoading }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {messages.length === 0 && (
        <div className="text-gray-500 text-center py-8">
          <p>Try: "Show my todos", "Add a todo: Buy milk", "Mark todo 1 as done"</p>
        </div>
      )}
      {messages.map((message) => (
        <div key={message.id}>
          <div
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] px-4 py-2 rounded-lg ${
                message.role === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-700 text-gray-100'
              }`}
            >
              <span className="text-xs text-gray-400 block mb-1">
                {message.role === 'user' ? 'You' : 'AI'}
              </span>
              {message.content}
            </div>
          </div>
          {message.traceItems && <TracePanel items={message.traceItems} />}
        </div>
      ))}
      {isLoading && (
        <div className="flex justify-start">
          <div className="bg-gray-700 text-gray-300 px-4 py-2 rounded-lg italic">
            AI is thinking...
          </div>
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  );
}
