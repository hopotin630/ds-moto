import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { buttonVariants } from "@/components/ui/button";
import { getBrands, getCompany } from "@/lib/content";
import { cn } from "@/lib/utils";

export async function SiteHeader() {
  const [company, brands] = await Promise.all([getCompany(), getBrands("new")]);
  const brandLinks = brands.slice(0, 6).map((brand) => ({
    href: `/cars?condition=new&brand=${encodeURIComponent(brand)}`,
    label: brand,
  }));

  const links = [
    { href: "/cars?condition=new", label: "新車" },
    { href: "/cars?condition=used", label: "二手車" },
    ...brandLinks,
    { href: "/cars", label: "全部品牌" },
    { href: "/contact", label: "聯絡我們" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-asphalt/95 text-white backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
        <Link href="/" className="group flex min-w-0 shrink-0 items-center gap-3">
          <BrandLogo height={44} priority />
          <span className="hidden min-w-0 flex-col leading-tight md:flex">
            <span className="truncate font-display text-lg tracking-wide">
              {company.name}
            </span>
            <span className="truncate text-[10px] tracking-[0.28em] text-white/55 uppercase transition group-hover:text-white/80">
              電單車目錄
            </span>
          </span>
        </Link>

        <nav
          className="hidden items-center gap-4 xl:gap-5 lg:flex"
          aria-label="主要選單"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm tracking-wide text-white/75 transition hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={company.phoneHref}
            className={cn(
              buttonVariants({ size: "sm" }),
              "bg-signal text-signal-foreground hover:bg-signal/90",
            )}
          >
            {company.phone}
          </a>
        </div>
      </div>

      <nav
        className="flex gap-1 overflow-x-auto border-t border-white/10 px-4 py-2 lg:hidden"
        aria-label="行動選單"
      >
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="shrink-0 px-3 py-1.5 text-xs text-white/75 transition hover:text-white"
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
