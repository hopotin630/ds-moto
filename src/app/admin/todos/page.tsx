import { redirect } from "next/navigation";
import { TodoList } from "@/components/admin/todo-list";
import { isAdminAuthenticated } from "@/lib/auth";
import { getTodos } from "@/lib/todos";

export const dynamic = "force-dynamic";

export default async function AdminTodosPage() {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const todos = await getTodos();

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10">
      <div>
        <h1 className="font-display text-3xl">To-do List</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          記下網站與店務待辦，完成後勾選即可。
        </p>
      </div>
      <TodoList initial={todos} />
    </div>
  );
}
