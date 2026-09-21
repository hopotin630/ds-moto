import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getCars, saveCars } from "@/lib/content";
import {
  findExistingCarId,
  stockRowToCar,
  type StockImportRow,
} from "@/lib/stock-import";

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const body = (await request.json()) as {
    items?: StockImportRow[];
    mode?: "merge" | "replace-new";
  };

  const items = (body.items ?? []).filter((item) => !item.skipped);
  if (items.length === 0) {
    return NextResponse.json({ error: "沒有可匯入的列" }, { status: 400 });
  }

  const existing = await getCars();
  const mode = body.mode === "replace-new" ? "replace-new" : "merge";

  let next =
    mode === "replace-new"
      ? existing.filter((car) => car.condition !== "new")
      : [...existing];

  let created = 0;
  let updated = 0;

  for (const row of items) {
    if (!row.brand?.trim() || !row.model?.trim()) continue;
    const existingId = findExistingCarId(next, row);
    const car = stockRowToCar(row, existingId);
    if (existingId) {
      next = next.map((item) => (item.id === existingId ? car : item));
      updated += 1;
    } else {
      next.unshift(car);
      created += 1;
    }
  }

  await saveCars(next);
  return NextResponse.json({ ok: true, created, updated, total: next.length });
}
