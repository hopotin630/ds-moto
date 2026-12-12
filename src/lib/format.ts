import type { Car } from "@/lib/types";

export function formatPrice(price: number): string {
  if (price <= 0) return "電洽";
  return new Intl.NumberFormat("zh-HK", {
    style: "currency",
    currency: "HKD",
    maximumFractionDigits: 0,
  }).format(price);
}

export function formatMileage(mileage: number): string {
  if (mileage === 0) return "全新／未掛牌";
  return `${mileage.toLocaleString("zh-HK")} 公里`;
}

export function formatYear(year: number): string {
  if (!year || year <= 0) return "年份待確認";
  return String(year);
}

export function formatDisplacement(displacement: string): string {
  const value = displacement.trim();
  return value || "—";
}

/** Prefill WhatsApp with an identifiable car name for catalogue enquiry. */
export function buildCarWhatsAppHref(
  baseHref: string,
  car: Pick<Car, "brand" | "model" | "year">,
): string {
  if (!baseHref) return "";
  const label = `${car.brand} ${car.model}（${formatYear(car.year)}）`;
  const text = `你好，我想查詢 D'S MOTO 的「${label}」車況與賞車時間。`;
  try {
    const url = new URL(baseHref);
    url.searchParams.set("text", text);
    return url.toString();
  } catch {
    const sep = baseHref.includes("?") ? "&" : "?";
    return `${baseHref}${sep}text=${encodeURIComponent(text)}`;
  }
}

export function slugifyId(brand: string, model: string, year: number): string {
  const yearPart = year > 0 ? String(year) : "na";
  const base = `${brand}-${model}-${yearPart}`
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fff]+/gi, "-")
    .replace(/^-|-$/g, "");
  return `${base}-${Date.now().toString(36)}`;
}
