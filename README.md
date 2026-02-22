# MCP Demo - Todo Assistant

An agentic AI demo where Ollama interprets natural language and automatically invokes tools to manage todos.

## Architecture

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

## Data Flow Example

When a user types "create a todo called buy milk":

```
1. Frontend sends SSE request to MCP
   GET /chat/stream?message=create%20a%20todo%20called%20buy%20milk

2. MCP sends to Ollama with tool definitions
   → Ollama returns: tool_call: create_todo({title: "buy milk"})
   → MCP broadcasts: SSE event "tool_call"

3. MCP executes tool against Backend
   POST /todos {title: "buy milk"}
   → Backend returns: {id: 1, title: "buy milk", done: false}
   → Backend broadcasts: SSE log event
   → MCP broadcasts: SSE event "tool_result"

4. MCP sends result back to Ollama
   → Ollama returns: "I've created a todo called 'buy milk'"
   → MCP broadcasts: SSE event "done"

5. Frontend displays response with collapsible trace
```

## Quick Start

```bash
# Install dependencies
pnpm install

# Start all services
pnpm dev

# Open http://localhost:5173
```

## Services

| Service  | Port | Description                          |
|----------|------|--------------------------------------|
| Frontend | 5173 | React + Vite + Tailwind (dark mode)  |
| MCP      | 3001 | Ollama agent with tool execution     |
| Backend  | 3000 | Express REST API for todos           |

## Scripts

```bash
pnpm dev        # Start all services in parallel
pnpm ollama:ps  # Show running Ollama models
```

## Requirements

- Node.js 18+
- pnpm
- Ollama with `qwen2.5:3b` model installed (`ollama pull qwen2.5:3b`)
