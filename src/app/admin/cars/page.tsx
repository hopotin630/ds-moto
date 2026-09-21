import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { isAdminAuthenticated } from "@/lib/auth";
import { getCars } from "@/lib/content";
import { formatPrice, formatYear } from "@/lib/format";
import { shouldUnoptimizeImage } from "@/lib/image";
import type { Car } from "@/lib/types";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

function groupByBrand(cars: Car[]): Array<{ brand: string; cars: Car[] }> {
  const map = new Map<string, Car[]>();
  for (const car of cars) {
    const key = car.brand.trim() || "其他";
    const list = map.get(key) ?? [];
    list.push(car);
    map.set(key, list);
  }
  return [...map.entries()]
    .sort(([a], [b]) => a.localeCompare(b, "en", { sensitivity: "base" }))
    .map(([brand, list]) => ({
      brand,
      cars: list.sort((a, b) => a.model.localeCompare(b.model, "en")),
    }));
}

export default async function AdminCarsPage() {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const cars = await getCars();
  const grouped = groupByBrand(cars);
  const newCount = cars.filter((car) => car.condition === "new").length;

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl">車款管理</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            按品牌分類 · 共 {cars.length} 款
            {newCount ? `（新車 ${newCount}）` : ""} · {grouped.length} 個品牌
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
        <div className="space-y-8">
          {grouped.map((group) => (
            <section key={group.brand} className="space-y-3">
              <div className="flex items-baseline justify-between gap-3 border-b border-border/60 pb-2">
                <h2 className="font-display text-xl">{group.brand}</h2>
                <span className="text-xs text-muted-foreground">
                  {group.cars.length} 款
                </span>
              </div>
              <div className="space-y-3">
                {group.cars.map((car) => (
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
                      <p className="truncate font-medium">{car.model}</p>
                      <p className="text-sm text-signal">
                        {formatPrice(car.price)}
                        {car.color ? ` · ${car.color}` : ""}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
