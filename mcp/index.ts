import express from "express";
import cors from "cors";
import chatRouter from "./routes/chat";
import logsRouter from "./routes/logs";

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/chat", chatRouter);
app.use("/logs", logsRouter);

// Start server
const PORT = 3001;
app.listen(PORT, () => {
  console.log(`MCP server running on http://localhost:${PORT}`);
});
