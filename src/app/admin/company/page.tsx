import { redirect } from "next/navigation";
import { CompanyForm } from "@/components/admin/company-form";
import { isAdminAuthenticated } from "@/lib/auth";
import { getCompany } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function AdminCompanyPage() {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const company = await getCompany();

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10">
      <div>
        <h1 className="font-display text-3xl">公司資料</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          更新電話、地址、營業時間等前台顯示資訊。
        </p>
      </div>
      <CompanyForm initial={company} />
    </div>
  );
}
