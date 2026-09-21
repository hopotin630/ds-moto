import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { deleteTodo, updateTodo } from "@/lib/todos";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await params;
  const body = (await request.json()) as { title?: string; done?: boolean };
  const item = await updateTodo(id, body);
  if (!item) {
    return NextResponse.json({ error: "找不到待辦" }, { status: 404 });
  }
  return NextResponse.json(item);
}

export async function DELETE(_request: Request, { params }: Params) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await params;
  const ok = await deleteTodo(id);
  if (!ok) {
    return NextResponse.json({ error: "找不到待辦" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
