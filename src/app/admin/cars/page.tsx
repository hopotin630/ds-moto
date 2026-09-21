import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { isAdminAuthenticated } from "@/lib/auth";
import { getCars } from "@/lib/content";
import { formatPrice, formatYear } from "@/lib/format";
import { shouldUnoptimizeImage } from "@/lib/image";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminCarsPage() {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const cars = await getCars();

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl">車款管理</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            共 {cars.length} 款
            {cars.filter((car) => car.condition === "new").length
              ? `（新車 ${cars.filter((car) => car.condition === "new").length}）`
              : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/import"
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            匯入庫存表
          </Link>
          <Link
            href="/admin/cars/new"
            className={cn(
              buttonVariants(),
              "bg-signal text-signal-foreground hover:bg-signal/90",
            )}
          >
            新增車款
          </Link>
        </div>
      </div>

      {cars.length === 0 ? (
        <p className="rounded-md border border-dashed p-8 text-center text-sm text-muted-foreground">
          尚未有車款。請先{" "}
          <a href="/admin/import" className="text-signal underline">
            匯入 Stock list.xlsx
          </a>{" "}
          或手動新增。
        </p>
      ) : (
      <div className="space-y-3">
        {cars.map((car) => (
          <Link
            key={car.id}
            href={`/admin/cars/${car.id}`}
            className="flex gap-4 rounded-md border bg-card p-3 transition hover:border-signal/40"
          >
            <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded bg-mist">
              {car.image ? (
                <Image
                  src={car.image}
                  alt={car.imageAlt}
                  fill
                  className="object-cover"
                  sizes="112px"
                  unoptimized={shouldUnoptimizeImage(car.image)}
                />
              ) : null}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted-foreground">
                {car.condition === "new" ? "新車" : "二手車"} ·{" "}
                {formatYear(car.year)}
              </p>
              <p className="truncate font-medium">
                {car.brand} {car.model}
              </p>
              <p className="text-sm text-signal">{formatPrice(car.price)}</p>
            </div>
          </Link>
        ))}
      </div>
      )}
    </div>
  );
}
