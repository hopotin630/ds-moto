"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { StockImportRow } from "@/lib/stock-import";

type PreviewResponse = {
  sheetName: string;
  fileName: string;
  headerRowNumber?: number;
  detectedHeaders?: string[];
  totalRows: number;
  validCount: number;
  skippedCount: number;
  yearCount?: number;
  yearColumn?: string | null;
  yearDiscovered?: boolean;
  yearSamples?: string[];
  conditionColumn?: string | null;
  newCount?: number;
  usedSkippedCount?: number;
  soldSkippedCount?: number;
  rawValidCount?: number;
  duplicateMergedCount?: number;
  allSoldModelCount?: number;
  matchedColumns: string[];
  unmatchedColumns: string[];
  sheets?: Array<{
    sheetName: string;
    validCount: number;
    newCount: number;
    usedSkippedCount: number;
    soldSkippedCount: number;
  }>;
  skippedSheets?: string[];
  items: StockImportRow[];
  error?: string;
};

export function StockImportPanel() {
  const router = useRouter();
  const [preview, setPreview] = useState<PreviewResponse | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [mode, setMode] = useState<"merge" | "replace-new">("merge");

  const validItems = useMemo(
    () => (preview?.items ?? []).filter((item) => !item.skipped),
    [preview],
  );

  async function onFileChange(file: File | undefined) {
    if (!file) return;
    setLoading(true);
    setError("");
    setMessage("");
    setPreview(null);
    try {
      const body = new FormData();
      body.set("file", file);
      const res = await fetch("/api/admin/import/preview", {
        method: "POST",
        body,
      });
      const data = (await res.json()) as PreviewResponse;
      if (!res.ok) {
        setError(data.error || "讀取失敗");
        return;
      }
      setPreview(data);
    } catch {
      setError("讀取 Excel 失敗，請確認檔案格式。");
    } finally {
      setLoading(false);
    }
  }

  async function onImport() {
    if (!validItems.length) return;
    setImporting(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch("/api/admin/import/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: validItems, mode }),
      });
      const data = (await res.json()) as {
        error?: string;
        created?: number;
        updated?: number;
      };
      if (!res.ok) {
        setError(data.error || "匯入失敗");
        return;
      }
      setMessage(
        `匯入完成：新增 ${data.created ?? 0} 款，更新 ${data.updated ?? 0} 款。正在前往車款列表…`,
      );
      router.push("/admin/cars");
      router.refresh();
    } catch {
      setError("匯入失敗，請稍後再試。");
    } finally {
      setImporting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
        <p className="font-medium">Google 雲端硬碟直連目前不可用</p>
        <p className="mt-1 leading-relaxed">
          Google OAuth 授權失敗（非你的帳號問題）。請先從「我的雲端硬碟」下載
          <code className="mx-1 rounded bg-white px-1">Stock list.xlsx</code>
          ，再上傳到這裡。系統只讀取相關欄位，並匯入為<strong>新車</strong>。
        </p>
      </div>

      <div className="space-y-2 rounded-md border bg-card p-4">
        <label htmlFor="stockFile" className="text-sm font-medium">
          上傳 Stock list.xlsx
        </label>
        <input
          id="stockFile"
          type="file"
          accept=".xlsx,.xls,.csv"
          className="block w-full text-sm"
          onChange={(event) => void onFileChange(event.target.files?.[0])}
        />
        <p className="text-xs text-muted-foreground">
          讀取各年度「車資料」工作表（略過 Bike Selling Status 銷售表）。欄位：
          <code className="mx-1">USED/NEW</code>
          <code className="mx-1">Make</code>
          <code className="mx-1">Model</code>
          <code className="mx-1">Manufacture YEAR</code>
          <code className="mx-1">Colour</code>
          <code className="mx-1">cc</code>
          <code className="mx-1">Selling Price</code>
        </p>
        <p className="text-xs text-muted-foreground">
          目前只匯入 <strong>USED/NEW = new</strong>；
          <strong>同品牌＋車型只保留一款</strong>（顏色合併寫入顏色欄）。
          若該款 Status <strong>全部是 sold</strong> 則整款略過。
        </p>
        {loading ? <p className="text-sm text-muted-foreground">讀取中…</p> : null}
      </div>

      {preview ? (
        <div className="space-y-4">
          <div className="rounded-md border bg-card p-4 text-sm">
            <p>
              檔案：{preview.fileName}　工作表：{preview.sheetName}
              {preview.headerRowNumber
                ? `　表頭列：第 ${preview.headerRowNumber} 列`
                : ""}
            </p>
            <p className="mt-1">
              庫存列 {preview.rawValidCount ?? preview.totalRows}　合併後{" "}
              <strong>{preview.validCount} 款</strong>可匯入
              {typeof preview.duplicateMergedCount === "number" &&
              preview.duplicateMergedCount > 0
                ? `　同款合併 ${preview.duplicateMergedCount} 筆`
                : ""}
              {typeof preview.allSoldModelCount === "number" &&
              preview.allSoldModelCount > 0
                ? `　全部 sold 略過 ${preview.allSoldModelCount} 款`
                : ""}
              {typeof preview.usedSkippedCount === "number" &&
              preview.usedSkippedCount > 0
                ? `　非 new ${preview.usedSkippedCount}`
                : ""}
              {typeof preview.yearCount === "number"
                ? `　有年份 ${preview.yearCount}`
                : ""}
            </p>
            {preview.sheets?.length ? (
              <p className="mt-2 text-muted-foreground">
                已讀工作表：
                {preview.sheets
                  .map(
                    (sheet) =>
                      `${sheet.sheetName}（可匯入 ${sheet.validCount}）`,
                  )
                  .join("、")}
              </p>
            ) : null}
            {preview.skippedSheets?.length ? (
              <p className="mt-1 text-muted-foreground">
                略過工作表：{preview.skippedSheets.join("、")}
              </p>
            ) : null}
            {preview.conditionColumn ? (
              <p className="mt-1 text-muted-foreground">
                USED/NEW 欄：{preview.conditionColumn}（只匯入 new；同款全 sold 則略過）
              </p>
            ) : (
              <p className="mt-1 text-amber-800">
                找不到 USED/NEW 欄。請使用含該欄的「車資料」工作表。
              </p>
            )}
            {preview.yearColumn ? (
              <p className="mt-1 text-muted-foreground">
                年份欄：{String(preview.yearColumn).replace(/\s+/g, " ")}
              </p>
            ) : null}
            <p className="mt-2 text-muted-foreground">
              已對應欄位：{preview.matchedColumns.join("、") || "無"}
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium">匯入方式</p>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="mode"
                checked={mode === "merge"}
                onChange={() => setMode("merge")}
              />
              合併（同品牌＋車型則更新，其餘新增）
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="mode"
                checked={mode === "replace-new"}
                onChange={() => setMode("replace-new")}
              />
              取代全部新車（二手車保留）
            </label>
          </div>

          <div className="overflow-x-auto rounded-md border">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-muted/60">
                <tr>
                  <th className="px-3 py-2">工作表</th>
                  <th className="px-3 py-2">列</th>
                  <th className="px-3 py-2">USED/NEW</th>
                  <th className="px-3 py-2">Make</th>
                  <th className="px-3 py-2">Model</th>
                  <th className="px-3 py-2">Year</th>
                  <th className="px-3 py-2">Colour</th>
                  <th className="px-3 py-2">cc</th>
                  <th className="px-3 py-2">Selling Price</th>
                  <th className="px-3 py-2">狀態</th>
                </tr>
              </thead>
              <tbody>
                {preview.items
                  .filter((item) => !item.skipped)
                  .slice(0, 30)
                  .map((item) => (
                  <tr key={`${item.sheetName}-${item.rowNumber}-${item.model}`} className="border-t">
                    <td className="px-3 py-2 whitespace-nowrap">
                      {item.sheetName || "—"}
                    </td>
                    <td className="px-3 py-2">{item.rowNumber}</td>
                    <td className="px-3 py-2">
                      {item.stockCondition || "—"}
                    </td>
                    <td className="px-3 py-2">{item.brand || "—"}</td>
                    <td className="px-3 py-2">{item.model || "—"}</td>
                    <td className="px-3 py-2">
                      {item.year > 0 ? item.year : "—"}
                    </td>
                    <td className="px-3 py-2">{item.color || "—"}</td>
                    <td className="px-3 py-2">{item.displacement || "—"}</td>
                    <td className="px-3 py-2">
                      {item.price > 0
                        ? `$${item.price.toLocaleString("zh-HK")}`
                        : "—"}
                    </td>
                    <td className="px-3 py-2">
                      {item.skipped ? (
                        <span className="text-destructive">{item.skipped}</span>
                      ) : (
                        <span className="text-signal">可匯入</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {preview.items.length > 30 ? (
              <p className="border-t px-3 py-2 text-xs text-muted-foreground">
                僅預覽前 30 列，匯入時會處理全部可匯入資料。
              </p>
            ) : null}
          </div>

          <button
            type="button"
            disabled={importing || validItems.length === 0}
            onClick={() => void onImport()}
            className="h-10 rounded-md bg-signal px-4 text-sm font-medium text-signal-foreground hover:bg-signal/90 disabled:opacity-60"
          >
            {importing
              ? "匯入中…"
              : `確認匯入 ${validItems.length} 款新車`}
          </button>
        </div>
      ) : null}

      {error ? (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}
      {message ? (
        <p className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          {message}
        </p>
      ) : null}
    </div>
  );
}
