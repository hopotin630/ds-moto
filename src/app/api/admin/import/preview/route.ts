import { writeFile } from "fs/promises";
import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { requireAdmin } from "@/lib/auth";
import { dedupeStockModels, parseStockWorkbook } from "@/lib/stock-import";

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
  try {
    await writeFile("/tmp/last-stock-import.xlsx", buffer);
  } catch {
    // non-fatal
  }

  const workbook = XLSX.read(buffer, {
    type: "buffer",
    cellDates: true,
    cellNF: false,
    cellText: false,
  });

  if (!workbook.SheetNames.length) {
    return NextResponse.json({ error: "Excel 沒有工作表" }, { status: 400 });
  }

  const aoaBySheet = workbook.SheetNames.map((sheetName) => {
    const sheet = workbook.Sheets[sheetName];
    const aoa = XLSX.utils.sheet_to_json<
      (string | number | boolean | Date | null)[]
    >(sheet, {
      header: 1,
      defval: "",
      raw: true,
      dateNF: "yyyy",
    });
    return { sheetName, aoa: aoa as unknown[][] };
  });

  const parsed = parseStockWorkbook(aoaBySheet);
  if (parsed.sheets.length === 0) {
    return NextResponse.json(
      {
        error:
          "找不到含 USED/NEW 的庫存工作表（例如「2026車資料」）。已略過銷售表 Bike Selling Status。",
        skippedSheets: parsed.skippedSheets,
        sheetNames: workbook.SheetNames,
      },
      { status: 400 },
    );
  }

  const rawValid = parsed.items.filter((item) => !item.skipped);
  const { unique, duplicateCount, allSoldModelCount } =
    dedupeStockModels(rawValid);
  const withYear = unique.filter((item) => item.year > 0).length;
  const newCount = parsed.sheets.reduce((sum, sheet) => sum + sheet.newCount, 0);
  const usedSkippedCount = parsed.sheets.reduce(
    (sum, sheet) => sum + sheet.usedSkippedCount,
    0,
  );
  const soldSkippedCount = parsed.sheets.reduce(
    (sum, sheet) => sum + sheet.soldSkippedCount,
    0,
  );

  const primary = parsed.sheets[parsed.sheets.length - 1];

  return NextResponse.json({
    sheetName: parsed.sheets.map((sheet) => sheet.sheetName).join("、"),
    fileName: file.name,
    headerRowNumber: primary?.headerRowNumber,
    detectedHeaders: primary?.detectedHeaders ?? [],
    totalRows: parsed.sheets.reduce((sum, sheet) => sum + sheet.totalRows, 0),
    rawValidCount: rawValid.length,
    validCount: unique.length,
    skippedCount: parsed.items.length - rawValid.length,
    duplicateMergedCount: duplicateCount,
    allSoldModelCount,
    yearCount: withYear,
    yearColumn: primary?.yearColumn ?? null,
    yearDiscovered: false,
    yearSamples: [],
    conditionColumn: primary?.conditionColumn ?? "USED/NEW",
    newCount,
    usedSkippedCount,
    soldSkippedCount,
    matchedColumns: primary?.matchedColumns ?? [],
    unmatchedColumns: primary?.unmatchedColumns ?? [],
    sheets: parsed.sheets,
    skippedSheets: parsed.skippedSheets,
    // Importable unique models only (duplicates merged; all-sold models dropped).
    items: unique,
  });
}
