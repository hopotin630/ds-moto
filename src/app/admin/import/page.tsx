import { redirect } from "next/navigation";
import { StockImportPanel } from "@/components/admin/stock-import-panel";
import { isAdminAuthenticated } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminImportPage() {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-10">
      <div>
        <h1 className="font-display text-3xl">匯入新車庫存表</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          對應 Google 雲端硬碟的 Stock list.xlsx：下載後上傳，只讀取相關欄位並匯入為新車。
        </p>
      </div>
      <StockImportPanel />
    </div>
  );
}
