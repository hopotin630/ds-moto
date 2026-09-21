import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { requireAdmin } from "@/lib/auth";
import { mapSheetRows } from "@/lib/stock-import";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "請選擇 Excel 檔案" }, { status: 400 });
  }

  const name = file.name.toLowerCase();
  if (!name.endsWith(".xlsx") && !name.endsWith(".xls") && !name.endsWith(".csv")) {
    return NextResponse.json(
      { error: "請上傳 .xlsx / .xls / .csv 檔案" },
      { status: 400 },
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const workbook = XLSX.read(buffer, { type: "buffer" });
  const sheetName = workbook.SheetNames[0];
  if (!sheetName) {
    return NextResponse.json({ error: "Excel 沒有工作表" }, { status: 400 });
  }

  const sheet = workbook.Sheets[sheetName];
  const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: "",
    raw: false,
  });

  if (json.length === 0) {
    return NextResponse.json({ error: "工作表沒有資料列" }, { status: 400 });
  }

  const headers = Object.keys(json[0] ?? {});
  const mapped = mapSheetRows(json, headers);
  const valid = mapped.items.filter((item) => !item.skipped);
  const skipped = mapped.items.filter((item) => item.skipped);

  return NextResponse.json({
    sheetName,
    fileName: file.name,
    totalRows: json.length,
    validCount: valid.length,
    skippedCount: skipped.length,
    matchedColumns: mapped.matched,
    unmatchedColumns: mapped.unmatched,
    items: mapped.items,
  });
}
