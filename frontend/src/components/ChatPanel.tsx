import { LogEntry } from '../types';
import { useChat } from '../hooks/useChat';
import { MessageList } from './MessageList';
import { ChatInput } from './ChatInput';

interface ChatPanelProps {
  onAiLog: (log: LogEntry) => void;
}

export function ChatPanel({ onAiLog }: ChatPanelProps) {
  const { messages, isLoading, sendMessage } = useChat(onAiLog);

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b border-gray-700">
        <h2 className="text-lg font-semibold">Chat</h2>
      </div>
      <MessageList messages={messages} isLoading={isLoading} />
      <div className="p-4 border-t border-gray-700">
        <ChatInput onSend={sendMessage} disabled={isLoading} />
      </div>
    </div>
  );
}
