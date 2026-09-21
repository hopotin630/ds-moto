import type { Car } from "@/lib/types";
import { slugifyId } from "@/lib/format";

export type StockImportRow = {
  rowNumber: number;
  brand: string;
  model: string;
  year: number;
  color: string;
  displacement: string;
  skipped?: string;
};

/** Only these Stock list columns are read. */
const FIELD_ALIASES = {
  brand: ["make", "品牌", "廠牌"],
  model: ["model", "車型", "型號"],
  year: [
    "manufacture year",
    "manufactureyear",
    "manufacture_year",
    "manufacture",
    "year",
    "年份",
    "製造年份",
  ],
  color: ["colour", "color", "顏色"],
  displacement: ["cc", "排氣", "排氣量"],
} as const;

type ImportField = keyof typeof FIELD_ALIASES;

function normalizeHeader(value: unknown): string {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ");
}

function pickField(
  row: Record<string, unknown>,
  headerMap: Record<string, string>,
  field: ImportField,
): string {
  for (const alias of FIELD_ALIASES[field]) {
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

function formatCc(value: string): string {
  if (!value) return "";
  const trimmed = value.trim();
  if (/cc$/i.test(trimmed)) return trimmed;
  const n = parseNumber(trimmed);
  return n > 0 ? `${n}cc` : trimmed;
}

/** Prefer longer aliases first so "Manufacture YEAR" wins over "YEAR". */
function findFieldForHeader(normalized: string): ImportField | null {
  const entries = Object.entries(FIELD_ALIASES) as [ImportField, readonly string[]][];
  let best: { field: ImportField; aliasLen: number } | null = null;
  for (const [field, aliases] of entries) {
    for (const alias of aliases) {
      if (normalized === alias && (!best || alias.length > best.aliasLen)) {
        best = { field, aliasLen: alias.length };
      }
    }
  }
  return best?.field ?? null;
}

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
    const field = findFieldForHeader(normalized);
    if (!field) {
      unmatched.push(header);
      continue;
    }
    for (const alias of FIELD_ALIASES[field]) {
      if (!headerMap[alias]) headerMap[alias] = header;
    }
    // Always let this header win for its exact normalized alias
    headerMap[normalized] = header;
    matched.push(`${header} → ${field}`);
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
    const year = parseNumber(pickField(row, headerMap, "year")) || new Date().getFullYear();
    const color = pickField(row, headerMap, "color");
    const displacement = formatCc(pickField(row, headerMap, "displacement"));

    if (!brand && !model) {
      items.push({
        rowNumber: index + 2,
        brand: "",
        model: "",
        year,
        color: "",
        displacement: "",
        skipped: "缺少 Make / Model",
      });
      return;
    }

    items.push({
      rowNumber: index + 2,
      brand: brand || "未知品牌",
      model: model || "未知車型",
      year,
      color,
      displacement,
    });
  });

  return { items, matched, unmatched };
}

const PLACEHOLDER_IMAGE =
  "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1600&q=80";

export function stockRowToCar(row: StockImportRow, existingId?: string): Car {
  const bits = [
    row.year ? `${row.year}` : "",
    row.color || "",
    row.displacement || "",
  ].filter(Boolean);

  return {
    id: existingId || slugifyId(row.brand, row.model, row.year),
    condition: "new",
    brand: row.brand,
    model: row.model,
    year: row.year,
    price: 0,
    mileage: 0,
    fuel: "汽油",
    transmission: "",
    color: row.color,
    seats: 2,
    displacement: row.displacement,
    highlights: ["新車", "庫存表匯入"],
    description: bits.length
      ? `${row.brand} ${row.model}（${bits.join(" · ")}）。資料來自庫存表匯入，詳情請向店舖查詢。`
      : `${row.brand} ${row.model}。資料來自庫存表匯入，詳情請向店舖查詢。`,
    image: PLACEHOLDER_IMAGE,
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
