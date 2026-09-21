import Link from "next/link";
import { redirect } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { isAdminAuthenticated } from "@/lib/auth";
import { getCars, getCompany } from "@/lib/content";
import { getTodos } from "@/lib/todos";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin/login");
  }

  const [cars, company, todos] = await Promise.all([
    getCars(),
    getCompany(),
    getTodos(),
  ]);
  const newCount = cars.filter((car) => car.condition === "new").length;
  const usedCount = cars.filter((car) => car.condition === "used").length;
  const openTodos = todos.filter((item) => !item.done).length;

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10">
      <div>
        <h1 className="font-display text-3xl">後台總覽</h1>
        <p className="mt-2 text-muted-foreground">
          在這裡上傳車款與照片、更新公司聯絡資料。儲存後前台會立刻反映。
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-md border bg-card p-5">
          <p className="text-sm text-muted-foreground">全部車款</p>
          <p className="mt-2 font-display text-3xl">{cars.length}</p>
        </div>
        <div className="rounded-md border bg-card p-5">
          <p className="text-sm text-muted-foreground">新車</p>
          <p className="mt-2 font-display text-3xl">{newCount}</p>
        </div>
        <div className="rounded-md border bg-card p-5">
          <p className="text-sm text-muted-foreground">二手車</p>
          <p className="mt-2 font-display text-3xl">{usedCount}</p>
        </div>
        <Link
          href="/admin/todos"
          className="rounded-md border bg-card p-5 transition hover:border-signal/40"
        >
          <p className="text-sm text-muted-foreground">未完成 To-do</p>
          <p className="mt-2 font-display text-3xl text-signal">{openTodos}</p>
        </Link>
      </div>

      <div className="rounded-md border bg-card p-5">
        <p className="text-sm text-muted-foreground">目前店名</p>
        <p className="mt-1 font-display text-2xl">{company.name}</p>
        <p className="mt-2 text-sm text-muted-foreground">{company.address}</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/admin/todos"
          className={cn(
            buttonVariants(),
            "bg-signal text-signal-foreground hover:bg-signal/90",
          )}
        >
          開啟 To-do List
        </Link>
        <Link
          href="/admin/cars/new"
          className={cn(buttonVariants({ variant: "outline" }))}
        >
          新增車款
        </Link>
        <Link
          href="/admin/import"
          className={cn(buttonVariants({ variant: "outline" }))}
        >
          匯入 Stock list.xlsx
        </Link>
        <Link
          href="/admin/cars"
          className={cn(buttonVariants({ variant: "outline" }))}
        >
          管理車款
        </Link>
        <Link
          href="/admin/company"
          className={cn(buttonVariants({ variant: "outline" }))}
        >
          編輯公司資料
        </Link>
      </div>

      <p className="text-xs text-muted-foreground">
        資料存在本機 <code>content/</code> 與 <code>public/uploads/</code>
        。適合先試用；正式上雲後若要多人同時編輯，再改成資料庫即可。
      </p>
    </div>
  );
}
