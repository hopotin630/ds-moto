import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { getCarById, getCars, getCompany } from "@/lib/content";
import {
  buildCarWhatsAppHref,
  formatMileage,
  formatPrice,
  formatYear,
} from "@/lib/format";
import { shouldUnoptimizeImage } from "@/lib/image";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

type CarDetailPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateStaticParams() {
  const cars = await getCars();
  return cars.map((car) => ({ id: car.id }));
}

export async function generateMetadata({
  params,
}: CarDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const car = await getCarById(id);
  if (!car) return { title: "找不到車款" };
  return {
    title: `${car.brand} ${car.model}`,
    description: car.description,
  };
}

export default async function CarDetailPage({ params }: CarDetailPageProps) {
  const { id } = await params;
  const [car, company] = await Promise.all([getCarById(id), getCompany()]);
  if (!car) notFound();

  const specs = [
    { label: "年份", value: formatYear(car.year) },
    { label: "里程", value: formatMileage(car.mileage) },
    { label: "動力", value: car.fuel },
    { label: "變速箱", value: car.transmission },
    { label: "顏色", value: car.color },
    { label: "座位", value: `${car.seats} 人` },
    { label: "排氣／動力", value: car.displacement },
    {
      label: "車況",
      value: car.condition === "new" ? "新車" : "二手車",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-6 text-sm text-muted-foreground">
        <Link href="/cars" className="hover:text-foreground">
          車款目錄
        </Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">
          {car.brand} {car.model}
        </span>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.35fr_0.65fr]">
        <div>
          <div className="relative aspect-[16/10] overflow-hidden rounded-md border border-border/80 bg-mist">
            <Image
              src={car.image}
              alt={car.imageAlt}
              fill
              priority
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 65vw"
              unoptimized={shouldUnoptimizeImage(car.image)}
            />
          </div>

          <div className="mt-8">
            <div className="flex flex-wrap items-center gap-3">
              <Badge className="border-0 bg-asphalt text-white">
                {car.condition === "new" ? "新車" : "二手車"}
              </Badge>
              <p className="text-xs tracking-[0.2em] text-muted-foreground uppercase">
                {car.brand}
              </p>
            </div>
            <h1 className="mt-3 font-display text-4xl sm:text-5xl">
              {car.model}
            </h1>
            <p className="mt-2 text-2xl font-medium text-signal">
              {formatPrice(car.price)}
            </p>
            <p className="mt-5 max-w-2xl leading-relaxed text-muted-foreground">
              {car.description}
            </p>

            <ul className="mt-6 flex flex-wrap gap-2">
              {car.highlights.map((item) => (
                <li
                  key={item}
                  className="rounded-md border border-border/80 bg-card/80 px-3 py-1.5 text-sm"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <Separator className="my-8" />

          <div>
            <h2 className="font-display text-2xl">車輛規格</h2>
            <dl className="mt-4 grid gap-3 sm:grid-cols-2">
              {specs.map((spec) => (
                <div
                  key={spec.label}
                  className="flex items-baseline justify-between gap-4 border-b border-border/60 py-2"
                >
                  <dt className="text-sm text-muted-foreground">{spec.label}</dt>
                  <dd className="text-sm font-medium">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <aside className="h-fit rounded-md border border-border/80 bg-asphalt p-6 text-white lg:sticky lg:top-24">
          <p className="text-sm text-white/60">對這台車有興趣？</p>
          <p className="mt-2 font-display text-2xl">來電或來店諮詢</p>
          <p className="mt-3 text-sm leading-relaxed text-white/65">
            本站僅供目錄參考，不提供線上購買。價格與車況以現場確認為準。
          </p>
          <div className="mt-6 space-y-3">
            <a
              href={company.phoneHref}
              className={cn(
                buttonVariants(),
                "w-full bg-signal text-signal-foreground hover:bg-signal/90",
              )}
            >
              撥打 {company.phone}
            </a>
            {company.whatsappHref ? (
              <a
                href={buildCarWhatsAppHref(company.whatsappHref, car)}
                target="_blank"
                rel="noreferrer"
                className={cn(
                  buttonVariants(),
                  "w-full bg-[#25D366] text-white hover:bg-[#1ebe57]",
                )}
              >
                WhatsApp 查詢此車
              </a>
            ) : null}
            <a
              href={company.mapUrl}
              target="_blank"
              rel="noreferrer"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "w-full border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white",
              )}
            >
              開啟地圖導航
            </a>
            <Link
              href="/contact"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "w-full border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white",
              )}
            >
              查看營業時間與地址
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
