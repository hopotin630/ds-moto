export function formatPrice(price: number): string {
  if (price <= 0) return "價格請查詢";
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

export function slugifyId(brand: string, model: string, year: number): string {
  const yearPart = year > 0 ? String(year) : "na";
  const base = `${brand}-${model}-${yearPart}`
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fff]+/gi, "-")
    .replace(/^-|-$/g, "");
  return `${base}-${Date.now().toString(36)}`;
}
