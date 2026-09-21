import { Suspense } from "react";
import type { Metadata } from "next";
import { CarCard } from "@/components/car-card";
import { CarFilters } from "@/components/car-filters";
import { getBrands, getCars } from "@/lib/content";
import type { CarCondition } from "@/lib/types";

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

  const title =
    condition === "new"
      ? "新車目錄"
      : condition === "used"
        ? "二手車目錄"
        : "全部車款";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="max-w-2xl">
        <p className="text-xs tracking-[0.24em] text-muted-foreground uppercase">
          Catalog
        </p>
        <h1 className="mt-2 font-display text-4xl sm:text-5xl">{title}</h1>
        <p className="mt-3 text-muted-foreground">
          共 {filtered.length} 台符合條件。點選車款可看詳細規格與說明。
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

      {filtered.length === 0 ? (
        <div className="mt-12 rounded-md border border-dashed border-border bg-card/50 px-6 py-16 text-center">
          <p className="font-display text-2xl">目前沒有符合的車款</p>
          <p className="mt-2 text-sm text-muted-foreground">
            請調整篩選條件，或改為查看全部車款。
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((car) => (
            <CarCard key={car.id} car={car} />
          ))}
        </div>
      )}
    </div>
  );
}
