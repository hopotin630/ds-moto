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

type AdminCarsPageProps = {
  searchParams: Promise<{ brand?: string }>;
};

function groupBrandSummaries(
  cars: Car[],
): Array<{ brand: string; count: number; cover?: Car }> {
  const map = new Map<string, { count: number; cover?: Car }>();
  for (const car of cars) {
    const key = car.brand.trim() || "其他";
    const current = map.get(key) ?? { count: 0 };
    current.count += 1;
    if (!current.cover) current.cover = car;
    map.set(key, current);
  }
  return [...map.entries()]
    .sort(([a], [b]) => a.localeCompare(b, "en", { sensitivity: "base" }))
    .map(([brand, info]) => ({ brand, ...info }));
}

export default async function AdminCarsPage({
  searchParams,
}: AdminCarsPageProps) {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const params = await searchParams;
  const brand = params.brand?.trim();
  const hasBrand = Boolean(brand && brand !== "all");

  const cars = await getCars();
  const newCount = cars.filter((car) => car.condition === "new").length;
  const brandSummaries = groupBrandSummaries(cars);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl">車款管理</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {hasBrand
              ? `${brand} · 共 ${cars.filter((car) => car.brand === brand).length} 款`
              : `先選品牌 · 共 ${cars.length} 款${newCount ? `（新車 ${newCount}）` : ""} · ${brandSummaries.length} 個品牌`}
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
      ) : !hasBrand ? (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Step 1：選擇品牌後再管理該品牌車款。
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {brandSummaries.map((item) => (
              <Link
                key={item.brand}
                href={`/admin/cars?brand=${encodeURIComponent(item.brand)}`}
                className="flex items-center gap-4 rounded-md border bg-card p-3 transition hover:border-signal/40"
              >
                <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded bg-mist">
                  {item.cover?.image ? (
                    <Image
                      src={item.cover.image}
                      alt={item.brand}
                      fill
                      className="object-cover"
                      sizes="96px"
                      unoptimized={shouldUnoptimizeImage(item.cover.image)}
                    />
                  ) : null}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-xl">{item.brand}</p>
                  <p className="text-sm text-muted-foreground">
                    {item.count} 款 →
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <p>
            <Link
              href="/admin/cars"
              className="text-sm text-signal underline-offset-4 hover:underline"
            >
              ← 返回品牌列表
            </Link>
          </p>
          <div className="space-y-3">
            {cars
              .filter((car) => car.brand === brand)
              .sort((a, b) => a.model.localeCompare(b.model, "en"))
              .map((car) => (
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
        </div>
      )}
    </div>
  );
}
