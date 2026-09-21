"use client";

import { useMemo, useState } from "react";
import type { TodoItem } from "@/lib/todos";

type TodoListProps = {
  initial: TodoItem[];
};

export function TodoList({ initial }: TodoListProps) {
  const [todos, setTodos] = useState(initial);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const openCount = useMemo(
    () => todos.filter((item) => !item.done).length,
    [todos],
  );

  async function addItem(event: React.FormEvent) {
    event.preventDefault();
    const value = title.trim();
    if (!value) {
      setError("請輸入待辦內容");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/admin/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: value }),
      });
      const data = (await res.json()) as TodoItem & { error?: string };
      if (!res.ok) {
        setError(data.error || "新增失敗");
        return;
      }
      setTodos((prev) => [data, ...prev]);
      setTitle("");
    } catch {
      setError("新增失敗，請稍後再試");
    } finally {
      setSaving(false);
    }
  }

  async function toggleDone(item: TodoItem) {
    const res = await fetch(`/api/admin/todos/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ done: !item.done }),
    });
    if (!res.ok) return;
    const data = (await res.json()) as TodoItem;
    setTodos((prev) => prev.map((todo) => (todo.id === data.id ? data : todo)));
  }

  async function removeItem(id: string) {
    if (!window.confirm("確定刪除此待辦？")) return;
    const res = await fetch(`/api/admin/todos/${id}`, { method: "DELETE" });
    if (!res.ok) return;
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
  }

  return (
    <div className="space-y-6">
      <div className="rounded-md border bg-card p-4 text-sm text-muted-foreground">
        未完成 {openCount} 項／共 {todos.length} 項。可用來追蹤匯入庫存、補照片、上線前檢查等。
      </div>

      <form onSubmit={addItem} className="flex flex-col gap-3 sm:flex-row">
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="例如：補 CFMOTO 車款實車照片"
          className="h-10 flex-1 rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-[#333] focus:ring-2 focus:ring-[#333]/30"
        />
        <button
          type="submit"
          disabled={saving}
          className="h-10 rounded-md bg-signal px-4 text-sm font-medium text-signal-foreground hover:bg-signal/90 disabled:opacity-60"
        >
          {saving ? "新增中…" : "加入待辦"}
        </button>
      </form>

      {error ? (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <ul className="space-y-2">
        {todos.length === 0 ? (
          <li className="rounded-md border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
            目前沒有待辦，上方可新增。
          </li>
        ) : (
          todos.map((item) => (
            <li
              key={item.id}
              className="flex items-start gap-3 rounded-md border bg-card px-4 py-3"
            >
              <input
                type="checkbox"
                checked={item.done}
                onChange={() => void toggleDone(item)}
                className="mt-1 size-4 accent-[#e10600]"
                aria-label={`標記完成：${item.title}`}
              />
              <div className="min-w-0 flex-1">
                <p
                  className={
                    item.done
                      ? "text-muted-foreground line-through"
                      : "text-foreground"
                  }
                >
                  {item.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void removeItem(item.id)}
                className="shrink-0 text-xs text-muted-foreground hover:text-destructive"
              >
                刪除
              </button>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
