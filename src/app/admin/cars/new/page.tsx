import { redirect } from "next/navigation";
import { CarForm } from "@/components/admin/car-form";
import { isAdminAuthenticated } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminNewCarPage() {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10">
      <div>
        <h1 className="font-display text-3xl">新增車款</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          這頁是手動新增單一車款。匯入 Stock list 後請到{" "}
          <a href="/admin/cars" className="text-signal underline">
            車款管理
          </a>{" "}
          或前台{" "}
          <a href="/cars?condition=new" className="text-signal underline">
            新車目錄
          </a>{" "}
          查看；也可再到{" "}
          <a href="/admin/import" className="text-signal underline">
            匯入庫存表
          </a>
          。
        </p>
      </div>
      <CarForm mode="create" />
    </div>
  );
}
