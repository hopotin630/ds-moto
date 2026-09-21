import type { Metadata } from "next";
import { StoreMap } from "@/components/store-map";
import { buttonVariants } from "@/components/ui/button";
import { getCompany } from "@/lib/content";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const company = await getCompany();
  return {
    title: "聯絡我們",
    description: `聯絡${company.name}：電話、地址與來店資訊。`,
  };
}

export default async function ContactPage() {
  const company = await getCompany();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="max-w-2xl">
        <p className="text-xs tracking-[0.24em] text-muted-foreground uppercase">
          Contact
        </p>
        <h1 className="mt-2 font-display text-4xl sm:text-5xl">聯絡我們</h1>
        <p className="mt-3 text-muted-foreground">{company.about}</p>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-md border border-border/80 bg-card/70 p-6 sm:p-8">
          <div>
            <p className="text-sm text-muted-foreground">電話</p>
            <a
              href={company.phoneHref}
              className="mt-1 block font-display text-3xl text-signal hover:underline"
            >
              {company.phone}
            </a>
          </div>
          {company.whatsapp ? (
            <div>
              <p className="text-sm text-muted-foreground">WhatsApp</p>
              <a
                href={company.whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="mt-1 block font-display text-2xl text-[#128C7E] hover:underline"
              >
                {company.whatsapp}
              </a>
            </div>
          ) : null}
          <div>
            <p className="text-sm text-muted-foreground">地址</p>
            <a
              href={company.mapUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-1 block text-lg hover:underline"
            >
              {company.address}
            </a>
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href={company.phoneHref}
              className={cn(
                buttonVariants(),
                "bg-signal text-signal-foreground hover:bg-signal/90",
              )}
            >
              立即撥打
            </a>
            {company.whatsappHref ? (
              <a
                href={company.whatsappHref}
                target="_blank"
                rel="noreferrer"
                className={cn(
                  buttonVariants(),
                  "bg-[#25D366] text-white hover:bg-[#1ebe57]",
                )}
              >
                WhatsApp 查詢
              </a>
            ) : null}
            <a
              href={company.mapUrl}
              target="_blank"
              rel="noreferrer"
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              開啟地圖
            </a>
          </div>
        </div>

        <div className="rounded-md border border-border/80 bg-asphalt p-6 text-white sm:p-8">
          <h2 className="font-display text-2xl">營業時間</h2>
          <ul className="mt-5 space-y-4">
            {company.hours.map((item) => (
              <li
                key={item.days}
                className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-3"
              >
                <span className="text-white/65">{item.days}</span>
                <span className="text-right font-medium">{item.time}</span>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-sm leading-relaxed text-white/60">
            賞車建議事先來電預約。本網站為目錄用途，不提供線上結帳或下單。
          </p>
          {company.notes.length > 0 && (
            <ul className="mt-4 space-y-2 text-xs text-white/45">
              {company.notes.map((note) => (
                <li key={note}>· {note}</li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-md border border-border/80 bg-asphalt">
        <div className="border-b border-white/10 px-4 py-3 text-sm text-white/70 sm:px-6">
          店舖位置 · {company.address}
        </div>
        <StoreMap
          lat={company.mapLat}
          lng={company.mapLng}
          title={company.name}
          mapUrl={company.mapUrl}
          className="rounded-none border-0"
          heightClassName="h-64 sm:h-80"
        />
      </div>
    </div>
  );
}
