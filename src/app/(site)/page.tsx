import Image from "next/image";
import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { CarCard } from "@/components/car-card";
import { StoreMap } from "@/components/store-map";
import { buttonVariants } from "@/components/ui/button";
import { getCars, getCompany } from "@/lib/content";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [cars, company] = await Promise.all([getCars(), getCompany()]);
  const featured = cars.slice(0, 6);

  return (
    <>
      <section className="relative overflow-hidden bg-asphalt text-white">
        <div className="animate-rise relative z-20 px-4 py-10 text-center md:hidden">
          <BrandLogo height={56} priority className="mx-auto" />
          <p className="mt-3 font-display text-3xl tracking-wide">
            {company.name}
          </p>
          <p className="mt-2 text-sm text-white/75">{company.tagline}</p>
          <p className="mt-2 text-xs text-white/55">純目錄展示，不含線上購買。</p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <Link
              href="/cars"
              className={cn(
                buttonVariants({ size: "sm" }),
                "bg-signal text-signal-foreground hover:bg-signal/90",
              )}
            >
              瀏覽車盤
            </Link>
            {company.whatsappHref ? (
              <a
                href={company.whatsappHref}
                target="_blank"
                rel="noreferrer"
                className={cn(
                  buttonVariants({ size: "sm", variant: "outline" }),
                  "border-white/35 bg-white/5 text-white hover:bg-white/15 hover:text-white",
                )}
              >
                WhatsApp
              </a>
            ) : null}
          </div>
        </div>

        <div className="relative grid min-h-[70vh] grid-rows-2 md:min-h-[88vh] md:grid-rows-1 md:grid-cols-2">
          <Link
            href="/cars?brand=ZXMOTO"
            className="group relative flex min-h-[42vh] flex-col justify-end overflow-hidden md:min-h-[88vh]"
          >
            <Image
              src="https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1600&q=80"
              alt="ZXMOTO 車款目錄"
              fill
              priority
              className="animate-kenburns object-cover transition duration-700 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-asphalt via-asphalt/55 to-asphalt/25" />
            <div className="absolute inset-0 bg-asphalt/20 transition duration-500 group-hover:bg-asphalt/5" />
            <div className="relative z-10 px-6 pb-10 pt-16 sm:px-8 sm:pb-14 md:pb-20">
              <p className="animate-rise font-display text-4xl tracking-wide sm:text-5xl md:text-6xl">
                ZXMOTO
              </p>
              <span className="animate-rise-delay mt-5 inline-block text-sm text-white/80 underline-offset-4 group-hover:underline">
                進入 ZXMOTO →
              </span>
            </div>
          </Link>

          <Link
            href="/cars?brand=CFMOTO"
            className="group relative flex min-h-[42vh] flex-col justify-end overflow-hidden border-t border-white/10 md:min-h-[88vh] md:border-t-0 md:border-l"
          >
            <Image
              src="https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1600&q=80"
              alt="CFMOTO 車款目錄"
              fill
              priority
              className="animate-kenburns object-cover transition duration-700 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-asphalt via-asphalt/55 to-asphalt/25" />
            <div className="absolute inset-0 bg-asphalt/20 transition duration-500 group-hover:bg-asphalt/5" />
            <div className="relative z-10 px-6 pb-10 pt-16 sm:px-8 sm:pb-14 md:pb-20 md:text-right">
              <p className="animate-rise font-display text-4xl tracking-wide sm:text-5xl md:text-6xl">
                CFMOTO
              </p>
              <span className="animate-rise-delay mt-5 inline-block text-sm text-white/80 underline-offset-4 group-hover:underline">
                進入 CFMOTO →
              </span>
            </div>
          </Link>

          <div className="pointer-events-none absolute inset-x-0 top-[18%] z-20 hidden justify-center px-4 md:flex">
            <div className="pointer-events-auto animate-rise-delay-2 max-w-lg text-center [text-shadow:0_2px_24px_rgba(0,0,0,0.55)]">
              <BrandLogo height={64} priority className="mx-auto" />
              <p className="mt-3 font-display text-4xl tracking-wide md:text-5xl">
                {company.name}
              </p>
              <p className="mt-2 text-base text-white/80">{company.tagline}</p>
              <p className="mt-2 text-sm text-white/60">
                純目錄展示，不含線上購買。
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                <Link
                  href="/cars"
                  className={cn(
                    buttonVariants({ size: "sm" }),
                    "bg-signal text-signal-foreground hover:bg-signal/90",
                  )}
                >
                  瀏覽車盤
                </Link>
                {company.whatsappHref ? (
                  <a
                    href={company.whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className={cn(
                      buttonVariants({ size: "sm", variant: "outline" }),
                      "border-white/35 bg-white/5 text-white hover:bg-white/15 hover:text-white",
                    )}
                  >
                    WhatsApp
                  </a>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            href="/cars?condition=new"
            className="group relative overflow-hidden rounded-md border border-border/80 bg-primary px-6 py-10 text-primary-foreground transition duration-300 hover:brightness-110"
          >
            <p className="font-display text-3xl transition duration-300 group-hover:translate-x-0.5">
              新車品牌
            </p>
            <span className="mt-6 inline-block text-sm underline-offset-4 group-hover:underline">
              選擇品牌 →
            </span>
          </Link>
          <Link
            href="/cars?condition=used"
            className="group relative overflow-hidden rounded-md border border-border/80 bg-card/80 px-6 py-10 transition duration-300 hover:border-signal/40"
          >
            <p className="font-display text-3xl text-foreground transition duration-300 group-hover:translate-x-0.5">
              二手車品牌
            </p>
            <span className="mt-6 inline-block text-sm text-signal underline-offset-4 group-hover:underline">
              選擇品牌 →
            </span>
          </Link>
        </div>
      </section>

      <section className="border-y border-border/60 bg-card/40">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl">精選車盤</h2>
            </div>
            <Link
              href="/cars"
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              查看全部
            </Link>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((car) => (
              <CarCard
                key={car.id}
                car={car}
                whatsappHref={company.whatsappHref}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.05fr] lg:items-stretch">
          <div className="flex flex-col justify-center">
            <h2 className="font-display text-3xl sm:text-4xl">聯絡／來店</h2>
            <p className="mt-4 max-w-xl leading-relaxed text-muted-foreground">
              {company.about}
            </p>
            <ul className="mt-6 space-y-2 text-sm text-muted-foreground">
              {company.hours.map((item) => (
                <li
                  key={item.days}
                  className="flex max-w-sm justify-between gap-4 border-b border-border/50 py-2"
                >
                  <span>{item.days}</span>
                  <span className="text-foreground">{item.time}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-md border border-border/80 bg-asphalt p-6 text-white">
            <p className="text-sm text-white/60">電話諮詢</p>
            <a
              href={company.phoneHref}
              className="mt-2 block font-display text-3xl tracking-wide hover:text-white/90"
            >
              {company.phone}
            </a>
            {company.whatsappHref ? (
              <a
                href={company.whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-block text-sm text-[#25D366] hover:underline"
              >
                WhatsApp {company.whatsapp}
              </a>
            ) : null}
            <p className="mt-4 text-sm text-white/65">{company.address}</p>
            <div className="mt-5">
              <StoreMap
                lat={company.mapLat}
                lng={company.mapLng}
                title={company.name}
                mapUrl={company.mapUrl}
                heightClassName="h-44 sm:h-52"
              />
            </div>
            <Link
              href="/contact"
              className={cn(
                buttonVariants(),
                "mt-5 bg-signal text-signal-foreground hover:bg-signal/90",
              )}
            >
              查看完整聯絡資訊
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
