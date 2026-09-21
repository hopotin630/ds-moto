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
const FIELD_ALIASES: Record<string, string[]> = {
  brand: [
    "make",
    "maker",
    "brand",
    "品牌",
    "廠牌",
    "車廠",
    "manufacturer brand",
  ],
  model: ["model", "車型", "型號", "車款", "model name"],
  year: [
    "manufacture year",
    "manufactureyear",
    "manuf year",
    "manuf. year",
    "mfg year",
    "mfg. year",
    "mfr year",
    "year of manufacture",
    "yom",
    "yr",
    "year",
    "年份",
    "製造年份",
    "出廠年份",
    "manufacture",
  ],
  color: ["colour", "color", "顏色", "色"],
  displacement: [
    "cc",
    "c.c.",
    "c.c",
    "c c",
    "排氣",
    "排氣量",
    "capacity",
    "engine cc",
    "engine capacity",
  ],
};

type ImportField = keyof typeof FIELD_ALIASES;

export function normalizeHeader(value: unknown): string {
  return String(value ?? "")
    .replace(/^\uFEFF/, "")
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/\u00a0/g, " ")
    .trim()
    .toLowerCase()
    .replace(/[._/\\]+/g, " ")
    .replace(/\s+/g, " ");
}

function compactHeader(value: string): string {
  return normalizeHeader(value).replace(/[^a-z0-9\u4e00-\u9fff]+/g, "");
}

function findFieldForHeader(rawHeader: string): ImportField | null {
  const normalized = normalizeHeader(rawHeader);
  const compact = compactHeader(rawHeader);
  if (!normalized) return null;

  let best: { field: ImportField; score: number } | null = null;

  for (const [field, aliases] of Object.entries(FIELD_ALIASES) as [
    ImportField,
    string[],
  ][]) {
    for (const alias of aliases) {
      const aliasNorm = normalizeHeader(alias);
      const aliasCompact = compactHeader(alias);
      let score = 0;
      if (normalized === aliasNorm) score = 100 + aliasNorm.length;
      else if (compact === aliasCompact) score = 90 + aliasCompact.length;
      else if (
        aliasNorm.length >= 3 &&
        (normalized.includes(aliasNorm) || aliasNorm.includes(normalized))
      ) {
        score = 50 + aliasNorm.length;
      }

      // Avoid mapping "manufacture year" style headers to brand.
      if (field === "brand" && /year|年份|yom|yr/.test(normalized)) {
        continue;
      }
      if (field === "year" && /make|brand|model|colour|color|顏色/.test(normalized) && !/year|年份|yom|yr|manuf|mfg/.test(normalized)) {
        continue;
      }

      if (score > 0 && (!best || score > best.score)) {
        best = { field, score };
      }
    }
  }

  return best?.field ?? null;
}

function pickField(
  row: Record<string, unknown>,
  fieldToHeader: Partial<Record<ImportField, string>>,
  field: ImportField,
): string {
  const key = fieldToHeader[field];
  if (!key) return "";
  const value = row[key];
  if (value == null) return "";
  return String(value).trim();
}

function parseYear(value: string): number {
  if (!value) return 0;
  const trimmed = value.trim();

  // Excel serial date (approx 1900–2100)
  if (/^\d{4,5}(\.0+)?$/.test(trimmed)) {
    const n = Number(trimmed);
    if (n >= 1900 && n <= 2100) return Math.round(n);
    // Excel serial: days since 1899-12-30
    if (n > 20000 && n < 60000) {
      const date = excelSerialToDate(n);
      const y = date.getUTCFullYear();
      if (y >= 1980 && y <= 2100) return y;
    }
  }

  const match = trimmed.match(/(19|20)\d{2}/);
  if (match) return Number(match[0]);
  return 0;
}

function excelSerialToDate(serial: number): Date {
  const utcDays = Math.floor(serial - 25569);
  return new Date(utcDays * 86400 * 1000);
}

function formatCc(value: string): string {
  if (!value) return "";
  const trimmed = value.trim();
  if (!trimmed || trimmed === "0" || trimmed === "-") return "";
  if (/cc$/i.test(trimmed)) return trimmed;
  const n = Number(String(trimmed).replace(/[^0-9.]/g, ""));
  return n > 0 ? `${Math.round(n)}cc` : "";
}

const KNOWN_BRANDS: Record<string, string> = {
  honda: "Honda",
  yamaha: "Yamaha",
  kawasaki: "Kawasaki",
  suzuki: "Suzuki",
  ktm: "KTM",
  ducati: "Ducati",
  benelli: "Benelli",
  bmw: "BMW",
  triumph: "Triumph",
  harley: "Harley-Davidson",
  "harley-davidson": "Harley-Davidson",
  harleydavidson: "Harley-Davidson",
  cfmoto: "CFMOTO",
  zxmoto: "ZXMOTO",
  aprilia: "Aprilia",
  vespa: "Vespa",
  piaggio: "Piaggio",
  royalenfield: "Royal Enfield",
  "royal enfield": "Royal Enfield",
};

function normalizeBrandName(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  const key = trimmed.toLowerCase().replace(/\s+/g, " ");
  const compact = key.replace(/[^a-z0-9]+/g, "");
  return (
    KNOWN_BRANDS[key] ||
    KNOWN_BRANDS[compact] ||
    trimmed.replace(/\w+/g, (word) =>
      word.length <= 3 && word === word.toUpperCase()
        ? word
        : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase(),
    )
  );
}

function inferBrandFromModel(model: string): string {
  const m = model.toUpperCase().replace(/\s+/g, "");
  const rules: Array<[RegExp, string]> = [
    [/^(ZRX|ZX|NINJA|Z\d|VULCAN|KLR|KLX|VERSYS|W\d)/, "Kawasaki"],
    [
      /^(CB|CBR|CRF|NC\d|FORZA|PCX|ADV|AFRICA|VFR|VT|REBEL|MSX|GROM|PS\d|GOLDWING|SHADOW)/,
      "Honda",
    ],
    [
      /^(MT-?\d|MT\d|YZF|YZ|WR|SR|XT|XSR|TRACER|NMAX|MAJESTY|FJR|TMAX|R[1367]|BOLT)/,
      "Yamaha",
    ],
    [/^(GSX|VSTROM|V-STROM|HAYABUSA|BURGMAN|ADDRESS|SV|DL)/, "Suzuki"],
    [/^(DUKE|RC\d|ADVENTURE|SUPERDUKE|1290)/, "KTM"],
    [/^(MONSTER|MULTISTRADA|PANIGALE|SCRAMBLER|DIAVEL)/, "Ducati"],
    [/^(BN|TNT|TRK|LEONCINO|502)/, "Benelli"],
    [/^(CFMOTO|CF\d|800MT|450SS|675)/, "CFMOTO"],
    [/^(ZXMOTO|820)/, "ZXMOTO"],
  ];
  for (const [re, brand] of rules) {
    if (re.test(m)) return brand;
  }
  return "";
}

/** Common models whose name does not embed a clear 3–4 digit cc. */
const KNOWN_CC: Array<[RegExp, string]> = [
  [/MT-?07/i, "689cc"],
  [/MT-?09/i, "890cc"],
  [/MT-?03/i, "321cc"],
  [/YZF\s*R3|R3\b/i, "321cc"],
  [/YZF\s*R1\b/i, "998cc"],
  [/YZF\s*R6\b/i, "599cc"],
  [/YZF\s*R7\b/i, "689cc"],
];

function inferCcFromModel(model: string): string {
  for (const [re, cc] of KNOWN_CC) {
    if (re.test(model)) return cc;
  }
  const match = model.match(/(?<!\d)(\d{3,4})(?!\d)/);
  if (!match) return "";
  const n = Number(match[1]);
  if (n >= 50 && n <= 2300) return `${n}cc`;
  return "";
}

function normalizeColor(value: string): string {
  const trimmed = value.trim();
  if (!trimmed || trimmed === "0" || trimmed === "-" || trimmed === "N/A") {
    return "";
  }
  return trimmed;
}

export function buildHeaderMap(headers: string[]): {
  fieldToHeader: Partial<Record<ImportField, string>>;
  matched: string[];
  unmatched: string[];
} {
  const fieldToHeader: Partial<Record<ImportField, string>> = {};
  const matched: string[] = [];
  const unmatched: string[] = [];

  for (const header of headers) {
    const field = findFieldForHeader(header);
    if (!field) {
      if (normalizeHeader(header)) unmatched.push(header);
      continue;
    }
    // Keep first strong mapping; allow overwrite only if empty
    if (!fieldToHeader[field]) {
      fieldToHeader[field] = header;
      matched.push(`${header} → ${field}`);
    } else {
      matched.push(`${header} → ${field}（已有欄位，略過）`);
    }
  }

  return { fieldToHeader, matched, unmatched };
}

/**
 * Find the header row by looking for Model + Colour/Make nearby,
 * so title rows above the real table are skipped.
 */
export function extractTableFromAoA(aoa: unknown[][]): {
  headers: string[];
  rows: Record<string, unknown>[];
  headerRowNumber: number;
} {
  const maxScan = Math.min(aoa.length, 15);
  let headerIndex = 0;
  let bestScore = -1;

  for (let i = 0; i < maxScan; i++) {
    const row = (aoa[i] ?? []).map((cell) => String(cell ?? ""));
    const fields = row.map((cell) => findFieldForHeader(cell));
    const unique = new Set(fields.filter(Boolean));
    let score = unique.size;
    if (unique.has("model")) score += 2;
    if (unique.has("brand") || unique.has("year") || unique.has("color")) score += 1;
    if (score > bestScore) {
      bestScore = score;
      headerIndex = i;
    }
  }

  const headerCells = (aoa[headerIndex] ?? []).map((cell) =>
    String(cell ?? "").trim(),
  );
  // Ensure unique header keys for sheet objects
  const headers = headerCells.map((header, index) => {
    if (header) return header;
    return `__EMPTY_${index}`;
  });

  const rows: Record<string, unknown>[] = [];
  for (let i = headerIndex + 1; i < aoa.length; i++) {
    const cells = aoa[i] ?? [];
    const allEmpty = cells.every(
      (cell) => String(cell ?? "").trim() === "",
    );
    if (allEmpty) continue;
    const obj: Record<string, unknown> = {};
    headers.forEach((header, index) => {
      obj[header] = cells[index] ?? "";
    });
    rows.push(obj);
  }

  return {
    headers,
    rows,
    headerRowNumber: headerIndex + 1,
  };
}

export function mapSheetRows(
  rows: Record<string, unknown>[],
  headers: string[],
  options?: { headerRowNumber?: number },
): {
  items: StockImportRow[];
  matched: string[];
  unmatched: string[];
} {
  const { fieldToHeader, matched, unmatched } = buildHeaderMap(headers);
  const items: StockImportRow[] = [];
  const dataStart = options?.headerRowNumber ?? 1;

  rows.forEach((row, index) => {
    let brand = normalizeBrandName(pickField(row, fieldToHeader, "brand"));
    const model = pickField(row, fieldToHeader, "model");
    const yearRaw = pickField(row, fieldToHeader, "year");
    let year = parseYear(yearRaw);
    let color = normalizeColor(pickField(row, fieldToHeader, "color"));
    let displacement = formatCc(pickField(row, fieldToHeader, "displacement"));

    // Stock list often leaves Make / Year / cc blank — infer from Model.
    if (!brand && model) brand = inferBrandFromModel(model);
    if (!displacement && model) displacement = inferCcFromModel(model);
    if (!year || year < 1980 || year > 2100) year = 0;

    if (!brand && !model) {
      items.push({
        rowNumber: dataStart + index + 1,
        brand: "",
        model: "",
        year: 0,
        color: "",
        displacement: "",
        skipped: "缺少 Make / Model",
      });
      return;
    }

    items.push({
      rowNumber: dataStart + index + 1,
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
  const yearLabel = row.year > 0 ? String(row.year) : "";
  const bits = [yearLabel, row.color || "", row.displacement || ""].filter(
    Boolean,
  );

  return {
    id: existingId || slugifyId(row.brand, row.model, row.year),
    condition: "new",
    brand: row.brand,
    model: row.model,
    // Keep 0 when Manufacture YEAR is blank — do not invent current year.
    year: row.year > 0 ? row.year : 0,
    price: 0,
    mileage: 0,
    fuel: "汽油",
    transmission: "",
    color: row.color,
    seats: 2,
    displacement: row.displacement,
    highlights: ["庫存表匯入"],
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
  const hit = cars.find((car) => {
    if (car.condition !== "new") return false;
    if (car.brand.toLowerCase() !== row.brand.toLowerCase()) return false;
    if (car.model.toLowerCase() !== row.model.toLowerCase()) return false;
    if (row.year > 0) return car.year === row.year;
    // Unknown year: prefer an existing row that also has no year.
    return car.year <= 0;
  });
  return hit?.id;
}
