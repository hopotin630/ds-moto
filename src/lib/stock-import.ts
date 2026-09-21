import type { Car } from "@/lib/types";
import { slugifyId } from "@/lib/format";

export type StockImportRow = {
  rowNumber: number;
  brand: string;
  model: string;
  year: number;
  color: string;
  displacement: string;
  price: number;
  stockCondition?: string;
  saleStatus?: string;
  sheetName?: string;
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
    "man year",
    "man. year",
    "mfg year",
    "mfg. year",
    "mfr year",
    "model year",
    "modelyear",
    "prod year",
    "prod. year",
    "built year",
    "year of manufacture",
    "first reg",
    "first registration",
    "reg year",
    "registration year",
    "yom",
    "yr",
    "year",
    "年份",
    "年款",
    "製造年份",
    "出廠年份",
    "出廠年",
    "製造年",
    "年",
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
  price: [
    "selling price",
    "sellingprice",
    "sell price",
    "sale price",
    "list price",
    "售價",
    "賣價",
    "價錢",
    "價格",
  ],
  condition: [
    "used/new",
    "used new",
    "new/used",
    "new used",
    "used or new",
    "new or used",
    "condition",
    "stock condition",
    "vehicle condition",
    "車況",
    "新舊",
  ],
  saleStatus: ["status", "銷售狀態", "狀態", "stock status"],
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
      if (field === "brand" && /year|年份|yom|yr|used|new/.test(normalized)) {
        continue;
      }
      if (
        field === "year" &&
        /make|brand|model|colour|color|顏色|used|condition|車況/.test(normalized) &&
        !/year|年份|yom|yr|manuf|mfg/.test(normalized)
      ) {
        continue;
      }
      if (
        field === "condition" &&
        /year|年份|make|model|colour|color|cc|排氣|status|狀態/.test(normalized) &&
        !/used|new|condition|車況|新舊/.test(normalized)
      ) {
        continue;
      }
      if (
        field === "saleStatus" &&
        (/used\s*\/?\s*new|condition|車況|make|model|year|colour|color|cc/.test(
          normalized,
        ) ||
          normalized === "狀態")
      ) {
        // Prefer exact "status"; avoid Chinese 狀態 alone (too generic in UI).
        if (normalized !== "status" && normalized !== "stock status" && normalized !== "銷售狀態") {
          continue;
        }
      }
      if (
        field === "price" &&
        /arrival|cost|tax|profit|deposit|rate|mic|option|receivable|payment/.test(
          normalized,
        ) &&
        !/sell|sale|售|賣/.test(normalized)
      ) {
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

function pickRawField(
  row: Record<string, unknown>,
  fieldToHeader: Partial<Record<ImportField, string>>,
  field: ImportField,
): unknown {
  const key = fieldToHeader[field];
  if (!key) return "";
  return row[key];
}

function excelSerialToDate(serial: number): Date {
  const utcDays = Math.floor(serial - 25569);
  return new Date(utcDays * 86400 * 1000);
}

/** Parse a cell into a manufacture year. Avoid treating mileage as Excel serials. */
export function cellToYear(
  value: unknown,
  options?: { allowSerial?: boolean },
): number {
  if (value == null || value === "") return 0;

  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    const y = value.getUTCFullYear();
    return y >= 1980 && y <= 2100 ? y : 0;
  }

  if (typeof value === "number" && Number.isFinite(value)) {
    if (value >= 1980 && value <= 2100) return Math.round(value);
    // Two-digit year in numeric form (e.g. 16 → 2016)
    if (value >= 80 && value <= 99) return 1900 + Math.round(value);
    if (value >= 0 && value <= 30) return 2000 + Math.round(value);
    if (options?.allowSerial && value >= 30000 && value < 60000) {
      const y = excelSerialToDate(value).getUTCFullYear();
      if (y >= 1980 && y <= 2100) return y;
    }
    return 0;
  }

  if (typeof value === "boolean") return 0;

  const trimmed = String(value).trim();
  if (!trimmed || trimmed === "-" || trimmed === "—" || trimmed === "N/A") {
    return 0;
  }

  // Pure number string / Excel serial as text
  if (/^\d+(\.0+)?$/.test(trimmed)) {
    return cellToYear(Number(trimmed), options);
  }

  // ISO / locale dates: 2016-01-01, 1/1/2016, 01-01-16
  const iso = trimmed.match(/(?:^|[^\d])((?:19|20)\d{2})(?:[^\d]|$)/);
  if (iso) {
    const y = Number(iso[1]);
    if (y >= 1980 && y <= 2100) return y;
  }

  // Compact 2-digit year only when clearly a year token
  const twoDigit = trimmed.match(/^(?:['’]?|yr\s*|year\s*)(\d{2})$/i);
  if (twoDigit) {
    const n = Number(twoDigit[1]);
    return n >= 80 ? 1900 + n : 2000 + n;
  }

  return 0;
}

function formatCc(value: string): string {
  if (!value) return "";
  const trimmed = value.trim();
  if (!trimmed || trimmed === "0" || trimmed === "-") return "";
  if (/cc$/i.test(trimmed)) return trimmed;
  const n = Number(String(trimmed).replace(/[^0-9.]/g, ""));
  return n > 0 ? `${Math.round(n)}cc` : "";
}

export function parsePrice(value: unknown): number {
  if (value == null || value === "") return 0;
  if (typeof value === "number" && Number.isFinite(value)) {
    return value > 0 ? Math.round(value) : 0;
  }
  const cleaned = String(value)
    .replace(/hkd|hk\$|港幣|\$|,|\s/gi, "")
    .trim();
  if (!cleaned || cleaned === "-" || cleaned === "—") return 0;
  const n = Number(cleaned.replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) && n > 0 ? Math.round(n) : 0;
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

/** Only "new" rows are imported for now. */
export function isNewStockCondition(value: unknown): boolean {
  const raw = String(value ?? "").trim().toLowerCase();
  if (!raw) return false;
  if (raw === "new" || raw === "n" || raw === "新" || raw === "新車") return true;
  // e.g. "NEW ", "New stock" — but not "USED/NEW" as a cell value
  if (/^new\b/.test(raw) && !/\bused\b/.test(raw)) return true;
  return false;
}

/** Sold units should not appear in the public catalog. */
export function isSoldStatus(value: unknown): boolean {
  const raw = String(value ?? "").trim().toLowerCase();
  if (!raw) return false;
  return /\bsold\b|已售|售出/.test(raw);
}

/** Inventory year sheets, not the sales ledger. */
export function isInventorySheetName(name: string): boolean {
  const n = name.trim();
  if (/selling\s*status|sales|ledger/i.test(n)) return false;
  if (/車資料/.test(n)) return true;
  if (/stock|inventory|庫存/i.test(n)) return true;
  return false;
}

const YEAR_DATE_HEADER_BLOCK =
  /^(d\/s|ds|arrival date|sold date|sell date|deposit date|examination date|registration date|total payment date|payment date|shipped|check list)$/i;

function isBlockedYearHeader(header: string): boolean {
  const n = normalizeHeader(header);
  if (YEAR_DATE_HEADER_BLOCK.test(n)) return true;
  if (/date|日期|sold|arrival|deposit|examination|registration|payment/.test(n) && !/manufacture|year|年份|年款|yom/.test(n)) {
    return true;
  }
  return false;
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
 * Also merges a following sub-header row (e.g. Manufacture + YEAR).
 */
export function extractTableFromAoA(aoa: unknown[][]): {
  headers: string[];
  rows: Record<string, unknown>[];
  headerRowNumber: number;
} {
  const maxScan = Math.min(aoa.length, 20);
  let headerIndex = 0;
  let bestScore = -1;

  for (let i = 0; i < maxScan; i++) {
    const row = (aoa[i] ?? []).map((cell) => String(cell ?? ""));
    const fields = row.map((cell) => findFieldForHeader(cell));
    const unique = new Set(fields.filter(Boolean));
    let score = unique.size;
    if (unique.has("model")) score += 2;
    if (unique.has("brand") || unique.has("year") || unique.has("color")) {
      score += 1;
    }
    if (unique.has("condition")) score += 2;
    // Bonus if next row looks like sub-headers completing "YEAR"
    const next = (aoa[i + 1] ?? []).map((cell) => String(cell ?? "").trim());
    if (next.some((cell) => /^(year|年份|yom|yr)$/i.test(cell))) {
      score += 2;
    }
    if (score > bestScore) {
      bestScore = score;
      headerIndex = i;
    }
  }

  const primary = (aoa[headerIndex] ?? []).map((cell) =>
    String(cell ?? "").trim(),
  );
  const secondary = (aoa[headerIndex + 1] ?? []).map((cell) =>
    String(cell ?? "").trim(),
  );

  // Merge two-row headers when the next row is mostly short field fragments.
  let dataStartIndex = headerIndex + 1;
  const secondaryFieldHits = secondary.filter((cell) =>
    Boolean(findFieldForHeader(cell) || /^(year|年份|yom|yr)$/i.test(cell)),
  ).length;
  const secondaryNonEmpty = secondary.filter(Boolean).length;
  const shouldMerge =
    secondaryNonEmpty > 0 &&
    secondaryFieldHits >= 1 &&
    secondaryNonEmpty <= Math.max(3, Math.ceil(primary.filter(Boolean).length / 2));

  const width = Math.max(primary.length, secondary.length);
  const headerCells: string[] = [];
  for (let i = 0; i < width; i++) {
    const a = primary[i] ?? "";
    const b = shouldMerge ? (secondary[i] ?? "") : "";
    const merged = [a, b].filter(Boolean).join(" ").trim();
    headerCells.push(merged);
  }
  if (shouldMerge) dataStartIndex = headerIndex + 2;

  // Ensure unique header keys for sheet objects
  const seen = new Map<string, number>();
  const headers = headerCells.map((header, index) => {
    if (!header) return `__EMPTY_${index}`;
    const count = seen.get(header) ?? 0;
    seen.set(header, count + 1);
    return count === 0 ? header : `${header}__${count + 1}`;
  });

  const rows: Record<string, unknown>[] = [];
  for (let i = dataStartIndex; i < aoa.length; i++) {
    const cells = aoa[i] ?? [];
    const allEmpty = cells.every((cell) => {
      if (cell == null) return true;
      if (typeof cell === "number") return false;
      if (cell instanceof Date) return Number.isNaN(cell.getTime());
      return String(cell).trim() === "";
    });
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

/**
 * If the mapped year column is empty, pick another column whose values
 * look like manufacture years (1980–2100). Prefer year-like headers.
 */
function resolveYearHeader(
  rows: Record<string, unknown>[],
  headers: string[],
  fieldToHeader: Partial<Record<ImportField, string>>,
): { header?: string; discovered: boolean; samples: string[] } {
  const samplesFor = (header: string) =>
    rows
      .slice(0, 5)
      .map((row) => {
        const v = row[header];
        if (v instanceof Date) return v.toISOString();
        return String(v ?? "");
      })
      .filter((v) => v !== "");

  const scoreColumn = (header: string) => {
    if (isBlockedYearHeader(header)) {
      return { hits: 0, headerLooksYear: false };
    }
    let hits = 0;
    for (const row of rows) {
      if (cellToYear(row[header], { allowSerial: false }) > 0) hits += 1;
    }
    const headerLooksYear = Boolean(
      findFieldForHeader(header) === "year" ||
        /year|年份|年款|yom|yr|manuf|mfg|出廠|製造/i.test(header),
    );
    // Need enough year-like values; ignore sparse noise.
    const minHits = Math.max(2, Math.ceil(rows.length * 0.25));
    if (hits < minHits && !(headerLooksYear && hits >= 1)) {
      return { hits: 0, headerLooksYear };
    }
    return { hits: hits + (headerLooksYear ? rows.length : 0), headerLooksYear };
  };

  const mapped = fieldToHeader.year;
  if (mapped && !isBlockedYearHeader(mapped)) {
    const mappedHits = rows.filter(
      (row) => cellToYear(row[mapped], { allowSerial: true }) > 0,
    ).length;
    if (mappedHits > 0) {
      return {
        header: mapped,
        discovered: false,
        samples: samplesFor(mapped),
      };
    }
  } else if (mapped && isBlockedYearHeader(mapped)) {
    delete fieldToHeader.year;
  }

  let best: { header: string; hits: number } | null = null;
  for (const header of headers) {
    if (header.startsWith("__EMPTY")) continue;
    // Don't steal Model / Colour / Make / cc columns.
    const field = findFieldForHeader(header);
    if (field && field !== "year") continue;
    const { hits } = scoreColumn(header);
    if (hits > 0 && (!best || hits > best.hits)) {
      best = { header, hits };
    }
  }

  // Last resort: scan every numeric-looking column not already mapped.
  if (!best) {
    for (const header of headers) {
      if (header.startsWith("__EMPTY")) continue;
      if (
        fieldToHeader.brand === header ||
        fieldToHeader.model === header ||
        fieldToHeader.color === header ||
        fieldToHeader.displacement === header
      ) {
        continue;
      }
      const { hits } = scoreColumn(header);
      if (hits > 0 && (!best || hits > best.hits)) {
        best = { header, hits };
      }
    }
  }

  if (!best) {
    return {
      header: mapped,
      discovered: false,
      samples: mapped ? samplesFor(mapped) : [],
    };
  }

  return {
    header: best.header,
    discovered: best.header !== mapped,
    samples: samplesFor(best.header),
  };
}

export function mapSheetRows(
  rows: Record<string, unknown>[],
  headers: string[],
  options?: { headerRowNumber?: number; sheetName?: string },
): {
  items: StockImportRow[];
  matched: string[];
  unmatched: string[];
  yearColumn?: string;
  yearDiscovered?: boolean;
  yearSamples?: string[];
  conditionColumn?: string;
  statusColumn?: string;
  newCount?: number;
  usedSkippedCount?: number;
  soldSkippedCount?: number;
} {
  const { fieldToHeader, matched, unmatched } = buildHeaderMap(headers);
  const yearResolved = resolveYearHeader(rows, headers, fieldToHeader);
  if (yearResolved.header) {
    fieldToHeader.year = yearResolved.header;
    if (yearResolved.discovered) {
      matched.push(`${yearResolved.header} → year（依內容自動偵測）`);
    }
  }

  const conditionHeader = fieldToHeader.condition;
  const statusHeader = fieldToHeader.saleStatus;
  const items: StockImportRow[] = [];
  const dataStart = options?.headerRowNumber ?? 1;
  const sheetName = options?.sheetName;
  let newCount = 0;
  let usedSkippedCount = 0;
  let soldSkippedCount = 0;

  rows.forEach((row, index) => {
    const rowNumber = dataStart + index + 1;
    let brand = normalizeBrandName(pickField(row, fieldToHeader, "brand"));
    const model = pickField(row, fieldToHeader, "model");
    let year = cellToYear(pickRawField(row, fieldToHeader, "year"), {
      allowSerial: true,
    });
    let color = normalizeColor(pickField(row, fieldToHeader, "color"));
    let displacement = formatCc(pickField(row, fieldToHeader, "displacement"));
    const price = parsePrice(pickRawField(row, fieldToHeader, "price"));
    const stockCondition = conditionHeader
      ? String(pickRawField(row, fieldToHeader, "condition") ?? "").trim()
      : "";
    const saleStatus = statusHeader
      ? String(pickRawField(row, fieldToHeader, "saleStatus") ?? "").trim()
      : "";

    // Skip blank spacer rows
    if (!brand && !model && !stockCondition) return;

    // Stock list often leaves Make / Year / cc blank — infer from Model.
    if (!brand && model) brand = inferBrandFromModel(model);
    if (!displacement && model) displacement = inferCcFromModel(model);
    if (!year || year < 1980 || year > 2100) year = 0;

    const base = {
      rowNumber,
      brand: brand || "未知品牌",
      model: model || "未知車型",
      year,
      color,
      displacement,
      price,
      stockCondition: stockCondition || undefined,
      sheetName,
    };

    if (!conditionHeader) {
      items.push({
        ...base,
        skipped: "缺少 USED/NEW 欄（暫只匯入 new）",
      });
      return;
    }

    if (!isNewStockCondition(stockCondition)) {
      usedSkippedCount += 1;
      items.push({
        ...base,
        stockCondition: stockCondition || "空白",
        saleStatus,
        skipped: `USED/NEW=${stockCondition || "空白"}（暫只匯入 new）`,
      });
      return;
    }

    if (!brand && !model) {
      items.push({
        ...base,
        brand: "",
        model: "",
        year: 0,
        color: "",
        displacement: "",
        price: 0,
        stockCondition,
        saleStatus,
        skipped: "缺少 Make / Model",
      });
      return;
    }

    // Keep sold NEW rows for model-level Status check (skip only if ALL sold).
    if (isSoldStatus(saleStatus)) {
      soldSkippedCount += 1;
    } else {
      newCount += 1;
    }

    items.push({
      ...base,
      brand: brand || "未知品牌",
      model: model || "未知車型",
      stockCondition: stockCondition || "new",
      saleStatus,
    });
  });

  return {
    items,
    matched,
    unmatched,
    yearColumn: yearResolved.header,
    yearDiscovered: yearResolved.discovered,
    yearSamples: yearResolved.samples,
    conditionColumn: conditionHeader,
    statusColumn: statusHeader,
    newCount,
    usedSkippedCount,
    soldSkippedCount,
  };
}

export type WorkbookImportResult = {
  items: StockImportRow[];
  sheets: Array<{
    sheetName: string;
    headerRowNumber: number;
    detectedHeaders: string[];
    totalRows: number;
    validCount: number;
    skippedCount: number;
    newCount: number;
    usedSkippedCount: number;
    soldSkippedCount: number;
    yearColumn?: string;
    conditionColumn?: string;
    matchedColumns: string[];
    unmatchedColumns: string[];
  }>;
  skippedSheets: string[];
};

/**
 * Parse Stock list.xlsx: inventory year sheets with USED/NEW,
 * skipping the sales ledger (Bike Selling Status).
 */
export function parseStockWorkbook(aoaBySheet: Array<{
  sheetName: string;
  aoa: unknown[][];
}>): WorkbookImportResult {
  const items: StockImportRow[] = [];
  const sheets: WorkbookImportResult["sheets"] = [];
  const skippedSheets: string[] = [];

  for (const { sheetName, aoa } of aoaBySheet) {
    if (!aoa.length) {
      skippedSheets.push(`${sheetName}（空白）`);
      continue;
    }

    const table = extractTableFromAoA(aoa);
    const hasConditionHeader = table.headers.some(
      (header) => findFieldForHeader(header) === "condition",
    );
    const inventoryLike =
      isInventorySheetName(sheetName) || hasConditionHeader;

    if (!inventoryLike) {
      skippedSheets.push(`${sheetName}（非庫存表）`);
      continue;
    }

    if (!hasConditionHeader) {
      skippedSheets.push(`${sheetName}（無 USED/NEW）`);
      continue;
    }

    if (table.rows.length === 0) {
      skippedSheets.push(`${sheetName}（無資料列）`);
      continue;
    }

    const mapped = mapSheetRows(table.rows, table.headers, {
      headerRowNumber: table.headerRowNumber,
      sheetName,
    });
    const valid = mapped.items.filter((item) => !item.skipped);
    const skipped = mapped.items.filter((item) => item.skipped);

    sheets.push({
      sheetName,
      headerRowNumber: table.headerRowNumber,
      detectedHeaders: table.headers.filter(
        (header) => !header.startsWith("__EMPTY"),
      ),
      totalRows: table.rows.length,
      validCount: valid.length,
      skippedCount: skipped.length,
      newCount: mapped.newCount ?? 0,
      usedSkippedCount: mapped.usedSkippedCount ?? 0,
      soldSkippedCount: mapped.soldSkippedCount ?? 0,
      yearColumn: mapped.yearColumn,
      conditionColumn: mapped.conditionColumn,
      matchedColumns: mapped.matched,
      unmatchedColumns: mapped.unmatched,
    });

    items.push(...mapped.items);
  }

  return { items, sheets, skippedSheets };
}

function normalizeModelKey(brand: string, model: string): string {
  return `${brand.trim().toLowerCase()}::${model.trim().toLowerCase()}`;
}

function mergeColorValues(colors: string[]): string {
  const seen = new Set<string>();
  const ordered: string[] = [];
  for (const raw of colors) {
    const parts = raw
      .split(/[/|,、]| and /i)
      .map((part) => part.trim())
      .filter(Boolean);
    for (const part of parts.length ? parts : [raw.trim()]) {
      if (!part || part === "0" || part === "-") continue;
      const key = part.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      ordered.push(part);
    }
  }
  return ordered.join(" / ");
}

/**
 * One catalog entry per Make+Model.
 * - If every NEW unit of that model is Status=sold → skip the model.
 * - Otherwise keep one entry; colours from available units merge into colour field.
 */
export function dedupeStockModels(items: StockImportRow[]): {
  unique: StockImportRow[];
  duplicateCount: number;
  allSoldModelCount: number;
} {
  const groups = new Map<string, StockImportRow[]>();
  for (const item of items) {
    if (item.skipped) continue;
    if (!isNewStockCondition(item.stockCondition || "new")) continue;
    const key = normalizeModelKey(item.brand, item.model);
    const list = groups.get(key) ?? [];
    list.push(item);
    groups.set(key, list);
  }

  const unique: StockImportRow[] = [];
  let duplicateCount = 0;
  let allSoldModelCount = 0;

  for (const group of groups.values()) {
    const available = group.filter((row) => !isSoldStatus(row.saleStatus));
    if (available.length === 0) {
      allSoldModelCount += 1;
      continue;
    }

    duplicateCount += Math.max(0, available.length - 1);
    const sorted = [...available].sort((a, b) => {
      if (a.year !== b.year) return b.year - a.year;
      return (b.sheetName || "").localeCompare(a.sheetName || "");
    });
    const primary = sorted[0];
    const colors = mergeColorValues(sorted.map((row) => row.color || ""));
    const displacement =
      sorted.find((row) => row.displacement)?.displacement || "";
    const year = Math.max(0, ...sorted.map((row) => row.year || 0));
    const priced = sorted.filter((row) => row.price > 0);
    const price =
      priced.length > 0
        ? Math.max(...priced.map((row) => row.price))
        : 0;

    unique.push({
      ...primary,
      year,
      color: colors,
      displacement,
      price,
      stockCondition: primary.stockCondition || "new",
      saleStatus: primary.saleStatus || "",
    });
  }

  unique.sort((a, b) => {
    const brand = a.brand.localeCompare(b.brand, "en");
    if (brand !== 0) return brand;
    return a.model.localeCompare(b.model, "en");
  });

  return { unique, duplicateCount, allSoldModelCount };
}

const PLACEHOLDER_IMAGE =
  "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1600&q=80";

export function stockRowToCar(row: StockImportRow, existingId?: string): Car {
  const yearLabel = row.year > 0 ? String(row.year) : "";
  const bits = [yearLabel, row.displacement || ""].filter(Boolean);

  return {
    id: existingId || slugifyId(row.brand, row.model, row.year),
    condition: "new",
    brand: row.brand,
    model: row.model,
    // Keep 0 when Manufacture YEAR is blank — do not invent current year.
    year: row.year > 0 ? row.year : 0,
    price: row.price > 0 ? row.price : 0,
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
    return car.model.toLowerCase() === row.model.toLowerCase();
  });
  return hit?.id;
}
