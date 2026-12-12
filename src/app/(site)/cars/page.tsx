import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CarCard } from "@/components/car-card";
import { CarFilters } from "@/components/car-filters";
import { getBrands, getCars, getCompany } from "@/lib/content";
import { shouldUnoptimizeImage } from "@/lib/image";
import type { Car, CarCondition } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "車款目錄",
  description: "D'S MOTO 電單車新車與二手車目錄。",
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

function buildQuery(parts: {
  condition?: string;
  brand?: string;
  q?: string;
}): string {
  const params = new URLSearchParams();
  if (parts.condition) params.set("condition", parts.condition);
  if (parts.brand) params.set("brand", parts.brand);
  if (parts.q) params.set("q", parts.q);
  const text = params.toString();
  return text ? `?${text}` : "";
}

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

export default async function CarsPage({ searchParams }: CarsPageProps) {
  const params = await searchParams;
  const condition = isCondition(params.condition) ? params.condition : undefined;
  const brand = params.brand?.trim();
  const q = params.q?.trim().toLowerCase();
  const showAllModels = brand === "all";
  const hasBrand = Boolean(brand && brand !== "all");

  const [cars, brands, company] = await Promise.all([
    getCars(),
    getBrands(condition),
    getCompany(),
  ]);

  const scoped = cars.filter((car) => {
    if (condition && car.condition !== condition) return false;
    return true;
  });

  const title =
    condition === "new"
      ? "新車目錄"
      : condition === "used"
        ? "二手車目錄"
        : "車款目錄";

  // Brand index — until a brand,「全部車款」, or search is chosen
  if (!hasBrand && !showAllModels && !q) {
    const brandSummaries = groupBrandSummaries(scoped);

    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="max-w-2xl">
          <h1 className="font-display text-4xl sm:text-5xl">{title}</h1>
        </div>

        <div className="mt-8">
          <Suspense
            fallback={
              <div className="h-20 animate-pulse rounded-md border border-border/80 bg-card/50" />
            }
          >
            <CarFilters brands={brands} mode="brands" />
          </Suspense>
        </div>

        {brandSummaries.length === 0 ? (
          <div className="mt-12 rounded-md border border-dashed border-border bg-card/50 px-6 py-16 text-center">
            <p className="font-display text-2xl">目前沒有品牌資料</p>
          </div>
        ) : (
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Link
              href={`/cars${buildQuery({ condition, brand: "all" })}`}
              className="group overflow-hidden rounded-md border border-border/80 bg-asphalt transition hover:-translate-y-0.5 hover:border-signal/40"
            >
              <div className="relative flex aspect-[16/10] flex-col justify-end bg-asphalt p-4 text-white">
                <p className="font-display text-2xl">全部車款</p>
                <p className="mt-1 text-sm text-white/75">
                  {scoped.length} 款車型 →
                </p>
              </div>
            </Link>
            {brandSummaries.map((item) => (
              <Link
                key={item.brand}
                href={`/cars${buildQuery({ condition, brand: item.brand })}`}
                className="group overflow-hidden rounded-md border border-border/80 bg-card/80 transition hover:-translate-y-0.5 hover:border-signal/40"
              >
                <div className="relative aspect-[16/10] bg-mist">
                  {item.cover?.image ? (
                    <Image
                      src={item.cover.image}
                      alt={item.brand}
                      fill
                      className="object-cover transition duration-500 group-hover:scale-105"
                      sizes="(max-width: 768px) 100vw, 33vw"
                      unoptimized={shouldUnoptimizeImage(item.cover.image)}
                    />
                  ) : null}
                  <div className="absolute inset-0 bg-gradient-to-t from-asphalt/70 via-asphalt/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                    <p className="font-display text-2xl">{item.brand}</p>
                    <p className="mt-1 text-sm text-white/75">
                      {item.count} 款車型 →
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Models for one brand, all models, or search results
  const filtered = scoped.filter((car) => {
    if (hasBrand && car.brand !== brand) return false;
    if (q) {
      const haystack =
        `${car.brand} ${car.model} ${car.year} ${car.fuel} ${car.color}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  const models = [...filtered].sort((a, b) =>
    a.model.localeCompare(b.model, "en"),
  );

  const heading = hasBrand ? brand : showAllModels ? "全部車款" : title;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="max-w-2xl">
        <h1 className="font-display text-4xl sm:text-5xl">{heading}</h1>
        <p className="mt-3">
          <Link
            href={`/cars${buildQuery({ condition })}`}
            className="text-sm text-signal underline-offset-4 hover:underline"
          >
            ← 返回品牌列表
          </Link>
        </p>
      </div>

      <div className="mt-8">
        <Suspense
          fallback={
            <div className="h-20 animate-pulse rounded-md border border-border/80 bg-card/50" />
          }
        >
          <CarFilters brands={brands} mode="models" />
        </Suspense>
      </div>

      {models.length === 0 ? (
        <div className="mt-12 rounded-md border border-dashed border-border bg-card/50 px-6 py-16 text-center">
          <p className="font-display text-2xl">目前沒有車款</p>
          <p className="mt-2 text-sm text-muted-foreground">
            <Link
              href={`/cars${buildQuery({ condition })}`}
              className="text-signal underline"
            >
              返回品牌列表
            </Link>
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {models.map((car) => (
            <CarCard
              key={car.id}
              car={car}
              whatsappHref={company.whatsappHref}
            />
          ))}
        </div>
      )}
    </div>
  );
}
