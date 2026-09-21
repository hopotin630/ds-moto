import { promises as fs } from "fs";
import path from "path";

export type TodoItem = {
  id: string;
  title: string;
  done: boolean;
  createdAt: string;
};

const todosPath = path.join(process.cwd(), "content", "todos.json");

async function readTodos(): Promise<TodoItem[]> {
  const raw = await fs.readFile(todosPath, "utf8");
  return JSON.parse(raw) as TodoItem[];
}

async function writeTodos(todos: TodoItem[]): Promise<void> {
  await fs.writeFile(todosPath, `${JSON.stringify(todos, null, 2)}\n`, "utf8");
}

export async function getTodos(): Promise<TodoItem[]> {
  return readTodos();
}

export async function saveTodos(todos: TodoItem[]): Promise<void> {
  await writeTodos(todos);
}

export async function addTodo(title: string): Promise<TodoItem> {
  const todos = await readTodos();
  const item: TodoItem = {
    id: `todo-${Date.now().toString(36)}`,
    title: title.trim(),
    done: false,
    createdAt: new Date().toISOString(),
  };
  todos.unshift(item);
  await writeTodos(todos);
  return item;
}

export async function updateTodo(
  id: string,
  patch: Partial<Pick<TodoItem, "title" | "done">>,
): Promise<TodoItem | null> {
  const todos = await readTodos();
  const index = todos.findIndex((item) => item.id === id);
  if (index < 0) return null;
  todos[index] = {
    ...todos[index],
    ...patch,
    title: patch.title?.trim() || todos[index].title,
  };
  await writeTodos(todos);
  return todos[index];
}

export async function deleteTodo(id: string): Promise<boolean> {
  const todos = await readTodos();
  const next = todos.filter((item) => item.id !== id);
  if (next.length === todos.length) return false;
  await writeTodos(next);
  return true;
}
