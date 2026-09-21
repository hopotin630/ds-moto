import type { Car } from "@/lib/types";
import { slugifyId } from "@/lib/format";

export type StockImportRow = {
  rowNumber: number;
  brand: string;
  model: string;
  year: number;
  price: number;
  mileage: number;
  fuel: string;
  transmission: string;
  color: string;
  seats: number;
  displacement: string;
  highlights: string[];
  description: string;
  image: string;
  skipped?: string;
};

const FIELD_ALIASES: Record<keyof Omit<StockImportRow, "rowNumber" | "skipped" | "highlights"> | "highlights", string[]> = {
  brand: ["brand", "品牌", "廠牌", "make", "manufacturer", "marque"],
  model: ["model", "車型", "型號", "車款", "name", "product", "product name"],
  year: ["year", "年份", "年款", "yr", "model year"],
  price: ["price", "價格", "售價", "價錢", "hkd", "amount", "selling price"],
  mileage: ["mileage", "里程", "公里", "km", "odo", "odometer"],
  fuel: ["fuel", "動力", "燃料", "能源", "engine type"],
  transmission: ["transmission", "變速箱", "波箱", "gearbox", "gear"],
  color: ["color", "colour", "顏色", "色"],
  seats: ["seats", "座位", "座位數"],
  displacement: ["displacement", "排氣", "排氣量", "cc", "規格", "engine", "capacity"],
  highlights: ["highlights", "重點", "特點", "配備", "features", "options"],
  description: ["description", "說明", "備註", "remarks", "notes", "note", "comment"],
  image: ["image", "圖片", "照片", "photo", "picture", "url", "image url", "img"],
};

function normalizeHeader(value: unknown): string {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function pickField(
  row: Record<string, unknown>,
  headerMap: Record<string, string>,
  field: keyof typeof FIELD_ALIASES,
): string {
  const aliases = FIELD_ALIASES[field];
  for (const alias of aliases) {
    const key = headerMap[alias];
    if (key && row[key] != null && String(row[key]).trim() !== "") {
      return String(row[key]).trim();
    }
  }
  return "";
}

function parseNumber(value: string): number {
  if (!value) return 0;
  const cleaned = value.replace(/[^0-9.-]/g, "");
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
}

function parseHighlights(value: string): string[] {
  if (!value) return [];
  return value
    .split(/[,，、;；|/]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

/** Build header alias → actual sheet column name */
export function buildHeaderMap(headers: string[]): {
  headerMap: Record<string, string>;
  matched: string[];
  unmatched: string[];
} {
  const headerMap: Record<string, string> = {};
  const matched: string[] = [];
  const unmatched: string[] = [];

  for (const header of headers) {
    const normalized = normalizeHeader(header);
    if (!normalized) continue;
    let found = false;
    for (const [field, aliases] of Object.entries(FIELD_ALIASES)) {
      if (aliases.includes(normalized)) {
        headerMap[normalized] = header;
        // also index by all aliases pointing to same column for pickField
        for (const alias of aliases) {
          if (!headerMap[alias]) headerMap[alias] = header;
        }
        matched.push(`${header} → ${field}`);
        found = true;
        break;
      }
    }
    if (!found) unmatched.push(header);
  }

  return { headerMap, matched, unmatched };
}

export function mapSheetRows(
  rows: Record<string, unknown>[],
  headers: string[],
): {
  items: StockImportRow[];
  matched: string[];
  unmatched: string[];
} {
  const { headerMap, matched, unmatched } = buildHeaderMap(headers);
  const items: StockImportRow[] = [];

  rows.forEach((row, index) => {
    const brand = pickField(row, headerMap, "brand");
    const model = pickField(row, headerMap, "model");
    const yearRaw = pickField(row, headerMap, "year");
    const year = parseNumber(yearRaw) || new Date().getFullYear();

    if (!brand && !model) {
      items.push({
        rowNumber: index + 2,
        brand: "",
        model: "",
        year,
        price: 0,
        mileage: 0,
        fuel: "汽油",
        transmission: "",
        color: "",
        seats: 2,
        displacement: "",
        highlights: [],
        description: "",
        image: "",
        skipped: "缺少品牌與車型",
      });
      return;
    }

    items.push({
      rowNumber: index + 2,
      brand: brand || "未知品牌",
      model: model || "未知車型",
      year,
      price: parseNumber(pickField(row, headerMap, "price")),
      mileage: parseNumber(pickField(row, headerMap, "mileage")),
      fuel: pickField(row, headerMap, "fuel") || "汽油",
      transmission: pickField(row, headerMap, "transmission"),
      color: pickField(row, headerMap, "color"),
      seats: parseNumber(pickField(row, headerMap, "seats")) || 2,
      displacement: pickField(row, headerMap, "displacement"),
      highlights: parseHighlights(pickField(row, headerMap, "highlights")),
      description: pickField(row, headerMap, "description"),
      image: pickField(row, headerMap, "image"),
    });
  });

  return { items, matched, unmatched };
}

const PLACEHOLDER_IMAGE =
  "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1600&q=80";

export function stockRowToCar(row: StockImportRow, existingId?: string): Car {
  return {
    id: existingId || slugifyId(row.brand, row.model, row.year),
    condition: "new",
    brand: row.brand,
    model: row.model,
    year: row.year,
    price: row.price,
    mileage: row.mileage,
    fuel: row.fuel,
    transmission: row.transmission,
    color: row.color,
    seats: row.seats,
    displacement: row.displacement,
    highlights: row.highlights.length
      ? row.highlights
      : ["新車", "庫存表匯入"],
    description:
      row.description ||
      `${row.brand} ${row.model}（${row.year}）。資料來自庫存表匯入，詳情請向店舖查詢。`,
    image: row.image || PLACEHOLDER_IMAGE,
    imageAlt: `${row.brand} ${row.model}`,
  };
}

export function findExistingCarId(
  cars: Car[],
  row: StockImportRow,
): string | undefined {
  const hit = cars.find(
    (car) =>
      car.condition === "new" &&
      car.brand.toLowerCase() === row.brand.toLowerCase() &&
      car.model.toLowerCase() === row.model.toLowerCase() &&
      car.year === row.year,
  );
  return hit?.id;
}
