import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { requireAdmin } from "@/lib/auth";
import { extractTableFromAoA, mapSheetRows } from "@/lib/stock-import";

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
  const workbook = XLSX.read(buffer, { type: "buffer", cellDates: true });
  const sheetName = workbook.SheetNames[0];
  if (!sheetName) {
    return NextResponse.json({ error: "Excel 沒有工作表" }, { status: 400 });
  }

  const sheet = workbook.Sheets[sheetName];
  const aoa = XLSX.utils.sheet_to_json<(string | number | boolean | Date | null)[]>(
    sheet,
    {
      header: 1,
      defval: "",
      raw: false,
    },
  );

  if (!aoa.length) {
    return NextResponse.json({ error: "工作表沒有資料" }, { status: 400 });
  }

  const table = extractTableFromAoA(aoa as unknown[][]);
  if (table.rows.length === 0) {
    return NextResponse.json({ error: "工作表沒有資料列" }, { status: 400 });
  }

  const mapped = mapSheetRows(table.rows, table.headers, {
    headerRowNumber: table.headerRowNumber,
  });
  const valid = mapped.items.filter((item) => !item.skipped);
  const skipped = mapped.items.filter((item) => item.skipped);

  return NextResponse.json({
    sheetName,
    fileName: file.name,
    headerRowNumber: table.headerRowNumber,
    detectedHeaders: table.headers.filter((header) => !header.startsWith("__EMPTY")),
    totalRows: table.rows.length,
    validCount: valid.length,
    skippedCount: skipped.length,
    matchedColumns: mapped.matched,
    unmatchedColumns: mapped.unmatched,
    items: mapped.items,
  });
}
