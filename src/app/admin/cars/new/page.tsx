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
          可上傳照片，或貼上圖片網址。若有 Stock list.xlsx，也可到{" "}
          <a href="/admin/import" className="text-signal underline">
            匯入庫存表
          </a>{" "}
          一次匯入多台新車。
        </p>
      </div>
      <CarForm mode="create" />
    </div>
  );
}
