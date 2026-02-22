import { Router } from "express";
import { getAllTodos, createTodo, completeTodo, deleteTodo } from "../services/todoStore";

const router = Router();

// GET /todos — list all todos
router.get("/", (_req, res) => {
  res.json(getAllTodos());
});

// POST /todos — create a new todo
router.post("/", (req, res) => {
  const { title } = req.body;
  if (!title) {
    return res.status(400).json({ error: "title is required" });
  }
  const todo = createTodo(title);
  res.status(201).json(todo);
});

// PATCH /todos/:id/done — mark a todo as done
router.patch("/:id/done", (req, res) => {
  const todo = completeTodo(Number(req.params.id));
  if (!todo) {
    return res.status(404).json({ error: "not found" });
  }
  res.json(todo);
});

// DELETE /todos/:id — delete a todo
router.delete("/:id", (req, res) => {
  const deleted = deleteTodo(Number(req.params.id));
  if (!deleted) {
    return res.status(404).json({ error: "not found" });
  }
  res.json({ success: true });
});

export default router;
