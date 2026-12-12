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
      <section className="relative min-h-[88vh] overflow-hidden bg-asphalt text-white">
        <Image
          src="https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=2000&q=80"
          alt="電單車展間氣氛"
          fill
          priority
          className="animate-kenburns object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-asphalt via-asphalt/80 to-asphalt/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-asphalt via-transparent to-asphalt/40" />

        <div className="relative mx-auto flex min-h-[88vh] max-w-6xl flex-col justify-end px-4 pb-16 pt-28 sm:px-6 sm:pb-20">
          <div className="animate-rise">
            <BrandLogo height={96} priority />
          </div>
          <p className="animate-rise mt-4 font-display text-4xl tracking-wide text-white sm:text-5xl md:text-6xl">
            {company.name}
          </p>
          <p
            className="animate-rise mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm tracking-[0.22em] text-white/75 uppercase sm:text-base"
            aria-label="目錄品牌 CFMOTO 與 ZXMOTO"
          >
            <span className="font-medium text-white">CFMOTO</span>
            <span className="text-white/35" aria-hidden>
              /
            </span>
            <span className="font-medium text-white">ZXMOTO</span>
          </p>
          <h1 className="animate-rise-delay mt-4 max-w-xl text-balance text-lg font-medium text-white/90 sm:text-xl">
            {company.tagline}
          </h1>
          <p className="animate-rise-delay mt-3 max-w-lg text-sm leading-relaxed text-white/65 sm:text-base">
            純目錄展示，不含線上購買。歡迎電話或來店諮詢車況與賞車時間。
          </p>
          <div className="animate-rise-delay-2 mt-8 flex flex-wrap gap-3">
            <Link
              href="/cars"
              className={cn(
                buttonVariants({ size: "lg" }),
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
                  buttonVariants({ size: "lg", variant: "outline" }),
                  "border-white/35 bg-white/5 text-white hover:bg-white/15 hover:text-white",
                )}
              >
                WhatsApp 查詢
              </a>
            ) : (
              <Link
                href="/contact"
                className={cn(
                  buttonVariants({ size: "lg", variant: "outline" }),
                  "border-white/35 bg-white/5 text-white hover:bg-white/15 hover:text-white",
                )}
              >
                聯絡我們
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl text-foreground sm:text-4xl">
            先選品牌，再看車款
          </h2>
          <p className="mt-3 text-muted-foreground">
            進入目錄後會先看到品牌，點選後才顯示車型。新車與二手分開瀏覽，方便對照。
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          <Link
            href="/cars?condition=new"
            className="group relative overflow-hidden rounded-md border border-border/80 bg-primary px-6 py-10 text-primary-foreground transition duration-300 hover:brightness-110"
          >
            <p className="text-xs tracking-[0.25em] uppercase opacity-70">
              目錄入口
            </p>
            <p className="mt-3 font-display text-3xl transition duration-300 group-hover:translate-x-0.5">
              新車品牌
            </p>
            <p className="mt-2 max-w-sm text-sm opacity-80">
              先選 Yamaha、Honda、CFMOTO 等品牌，再進入車款。
            </p>
            <span className="mt-6 inline-block text-sm underline-offset-4 group-hover:underline">
              選擇品牌 →
            </span>
          </Link>
          <Link
            href="/cars?condition=used"
            className="group relative overflow-hidden rounded-md border border-border/80 bg-card/80 px-6 py-10 transition duration-300 hover:border-signal/40"
          >
            <p className="text-xs tracking-[0.25em] text-muted-foreground uppercase">
              目錄入口
            </p>
            <p className="mt-3 font-display text-3xl text-foreground transition duration-300 group-hover:translate-x-0.5">
              二手車品牌
            </p>
            <p className="mt-2 max-w-sm text-sm text-muted-foreground">
              同樣先按品牌分類，再瀏覽該品牌二手車款。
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
              <p className="mt-2 text-muted-foreground">
                先掃幾台現貨，再進詳情或用 WhatsApp 帶車款名查詢。
              </p>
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
