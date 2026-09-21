import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { addTodo, getTodos } from "@/lib/todos";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  return NextResponse.json(await getTodos());
}

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const body = (await request.json()) as { title?: string };
  const title = body.title?.trim();
  if (!title) {
    return NextResponse.json({ error: "請輸入待辦內容" }, { status: 400 });
  }

  const item = await addTodo(title);
  return NextResponse.json(item, { status: 201 });
}
