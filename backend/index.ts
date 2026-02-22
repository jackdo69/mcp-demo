import express from "express";
import cors from "cors";
import { loggerMiddleware } from "./middleware/logger";
import todosRouter from "./routes/todos";
import logsRouter from "./routes/logs";

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(loggerMiddleware);

// Routes
app.use("/todos", todosRouter);
app.use("/logs", logsRouter);

// Start server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
