import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { getCompany } from "@/lib/content";

export async function SiteFooter() {
  const company = await getCompany();

  return (
    <footer className="mt-auto border-t border-border/70 bg-asphalt text-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <BrandLogo height={48} />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/70">
            {company.tagline}
          </p>
        </div>

        <div>
          <p className="text-sm font-medium tracking-wide text-white/90">
            營業資訊
          </p>
          <ul className="mt-3 space-y-2 text-sm text-white/65">
            {company.hours.map((item) => (
              <li key={item.days} className="flex justify-between gap-4">
                <span>{item.days}</span>
                <span className="text-white/85">{item.time}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-sm font-medium tracking-wide text-white/90">
            聯絡方式
          </p>
          <ul className="mt-3 space-y-2 text-sm text-white/65">
            <li>
              <a className="hover:text-white" href={company.phoneHref}>
                電話 {company.phone}
              </a>
            </li>
            {company.whatsappHref ? (
              <li>
                <a
                  className="hover:text-white"
                  href={company.whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                >
                  WhatsApp {company.whatsapp}
                </a>
              </li>
            ) : null}
            <li>
              <a
                className="hover:text-white"
                href={company.mapUrl}
                target="_blank"
                rel="noreferrer"
              >
                {company.address}
              </a>
            </li>
          </ul>
          <div className="mt-4 flex gap-4 text-sm">
            <Link href="/cars" className="text-white/80 hover:text-white">
              瀏覽車款
            </Link>
            <Link href="/contact" className="text-white/80 hover:text-white">
              聯絡我們
            </Link>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-white/40">
        © {new Date().getFullYear()} {company.name}　僅供車款目錄與諮詢，不含線上購買
      </div>
    </footer>
  );
}
