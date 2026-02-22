# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build & Run Commands

```bash
# Install dependencies (from root)
pnpm install

# Run all services in parallel (backend, mcp, frontend)
pnpm dev

# Run individual services
cd backend && pnpm dev    # Starts backend on port 3000
cd mcp && pnpm dev        # Starts MCP server on port 3001
cd frontend && pnpm dev   # Starts Vite dev server on port 5173

# Check running Ollama models
pnpm ollama:ps
```

## Architecture

This is a pnpm monorepo demonstrating an agentic pattern where Ollama AI (qwen2.5:3b) interprets natural language and automatically invokes tools.

```
Frontend (React :5173)
├── Chat Panel (left)
│   └── SSE → MCP /chat/stream
└── Log Panels (right, tabbed)
    ├── Backend Tab → SSE → Backend /logs/stream
    ├── MCP Tab → SSE → MCP /logs/stream
    └── AI Tab → (from chat SSE events)

MCP Server (:3001) → Backend API (:3000)
```

**Three components:**

1. **backend/** - Express REST API with in-memory Todo storage
   - Endpoints: `GET/POST /todos`, `PATCH /todos/:id/done`, `DELETE /todos/:id`
   - SSE endpoint: `GET /logs/stream` - streams all API requests/responses in real-time

2. **mcp/** - Ollama integration server implementing an agentic loop
   - Uses Ollama with `qwen2.5:3b` model
   - Defines tools (`list_todos`, `create_todo`, `complete_todo`, `delete_todo`)
   - SSE endpoints:
     - `GET /chat/stream?message=` - streams agent thinking, tool calls, and results
     - `GET /logs/stream` - streams MCP server events for debugging
   - Loops: sends messages to Ollama → executes requested tools → feeds results back → repeats until no more tool calls

3. **frontend/** - React + Vite + Tailwind (dark mode)
   - Split layout: Chat panel (left) + Log panels (right, tabbed)
   - Real-time SSE connections to all log streams
   - Collapsible trace panel showing agent reasoning steps

## Frontend Structure

```
frontend/src/
├── main.tsx & App.tsx       # Entry point and layout
├── types/index.ts           # TypeScript interfaces
├── hooks/
│   ├── useChat.ts           # Chat SSE connection
│   ├── useBackendLogs.ts    # Backend log SSE
│   └── useMcpLogs.ts        # MCP log SSE
└── components/
    ├── ChatPanel.tsx        # Chat container
    ├── MessageList.tsx      # Message display
    ├── ChatInput.tsx        # Input form
    ├── TracePanel.tsx       # Collapsible agent trace
    ├── LogPanel.tsx         # Tabbed log viewer
    └── LogEntry.tsx         # Color-coded log entry
```

## Key Patterns

**Agentic loop (mcp/index.ts):** The while-loop continues calling Ollama until no tool calls are returned. When Ollama requests tool use, the server executes each tool and appends results back to the conversation.

**SSE log broadcasting:** Both backend and MCP servers maintain a Set of connected SSE clients and broadcast events using `broadcastLog()` / `broadcastMcpLog()` functions.
