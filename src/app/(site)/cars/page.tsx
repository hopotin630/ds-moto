import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { CarCard } from "@/components/car-card";
import { CarFilters } from "@/components/car-filters";
import { getBrands, getCars } from "@/lib/content";
import type { Car, CarCondition } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "車款目錄",
  description: "瀏覽 D'S MOTO 電單車新車與二手車展示目錄。",
};

type CarsPageProps = {
  searchParams: Promise<{
    condition?: string;
    brand?: string;
    q?: string;
  }>;
};

function isCondition(value?: string): value is CarCondition {
  return value === "new" || value === "used";
}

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

export default async function CarsPage({ searchParams }: CarsPageProps) {
  const params = await searchParams;
  const condition = isCondition(params.condition) ? params.condition : undefined;
  const brand = params.brand?.trim();
  const q = params.q?.trim().toLowerCase();

  const [cars, brands] = await Promise.all([
    getCars(),
    getBrands(condition),
  ]);

  const filtered = cars.filter((car) => {
    if (condition && car.condition !== condition) return false;
    if (brand && brand !== "all" && car.brand !== brand) return false;
    if (q) {
      const haystack =
        `${car.brand} ${car.model} ${car.year} ${car.fuel} ${car.color}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  const grouped = groupByBrand(filtered);
  const showBrandNav = !brand || brand === "all";

  const title =
    condition === "new"
      ? "新車目錄"
      : condition === "used"
        ? "二手車目錄"
        : "全部車款";

  const conditionQuery = condition ? `condition=${condition}&` : "";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="max-w-2xl">
        <p className="text-xs tracking-[0.24em] text-muted-foreground uppercase">
          Catalog
        </p>
        <h1 className="mt-2 font-display text-4xl sm:text-5xl">{title}</h1>
        <p className="mt-3 text-muted-foreground">
          先按品牌分類，共 {filtered.length} 款、{grouped.length} 個品牌。
        </p>
      </div>

      <div className="mt-8">
        <Suspense
          fallback={
            <div className="h-28 animate-pulse rounded-md border border-border/80 bg-card/50" />
          }
        >
          <CarFilters brands={brands} />
        </Suspense>
      </div>

      {showBrandNav && brands.length > 0 ? (
        <nav
          aria-label="品牌分類"
          className="mt-6 flex flex-wrap gap-2 border-b border-border/70 pb-5"
        >
          {grouped.map((group) => (
            <a
              key={group.brand}
              href={`#brand-${encodeURIComponent(group.brand)}`}
              className="rounded-md border border-border/80 bg-card/70 px-3 py-1.5 text-sm text-foreground transition hover:border-signal/50 hover:text-signal"
            >
              {group.brand}
              <span className="ml-1.5 text-xs text-muted-foreground">
                {group.cars.length}
              </span>
            </a>
          ))}
        </nav>
      ) : null}

      {filtered.length === 0 ? (
        <div className="mt-12 rounded-md border border-dashed border-border bg-card/50 px-6 py-16 text-center">
          <p className="font-display text-2xl">目前沒有符合的車款</p>
          <p className="mt-2 text-sm text-muted-foreground">
            請調整篩選條件，或改為查看全部車款。
          </p>
        </div>
      ) : (
        <div className="mt-10 space-y-14">
          {grouped.map((group) => (
            <section
              key={group.brand}
              id={`brand-${encodeURIComponent(group.brand)}`}
              className="scroll-mt-28"
            >
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-border/60 pb-3">
                <div>
                  <p className="text-xs tracking-[0.2em] text-muted-foreground uppercase">
                    Brand
                  </p>
                  <h2 className="mt-1 font-display text-3xl">{group.brand}</h2>
                </div>
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <span>{group.cars.length} 款</span>
                  {showBrandNav ? (
                    <Link
                      href={`/cars?${conditionQuery}brand=${encodeURIComponent(group.brand)}`}
                      className="text-signal underline-offset-4 hover:underline"
                    >
                      只看此品牌
                    </Link>
                  ) : (
                    <Link
                      href={`/cars${condition ? `?condition=${condition}` : ""}`}
                      className="text-signal underline-offset-4 hover:underline"
                    >
                      看全部品牌
                    </Link>
                  )}
                </div>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {group.cars.map((car) => (
                  <CarCard key={car.id} car={car} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
