import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const outPath = path.join(rootDir, "data", "benchmarks.json");

const COUNTRY_CODES = [
  "CHN", "THA", "JPN", "MYS", "VNM", "IDN", "SGP",
  "GEO", "SRB", "TUR", "GRC", "PRT", "ESP", "DEU",
  "GBR", "USA", "CAN", "AUS", "NZL", "MEX"
];

async function fetchWorldBankCpi(iso3) {
  const url = `https://api.worldbank.org/v2/country/${iso3}/indicator/FP.CPI.TOTL.ZG?format=json&per_page=10`;
  const resp = await fetch(url, { signal: AbortSignal.timeout(10000) });
  if (!resp.ok) {
    throw new Error(`HTTP ${resp.status} for ${iso3}`);
  }
  const json = await resp.json();
  const rows = Array.isArray(json) && Array.isArray(json[1]) ? json[1] : [];
  const valid = rows
    .filter((r) => r && r.value !== null && Number.isFinite(Number(r.value)))
    .map((r) => ({ year: Number(r.date), pct: Number(r.value) }))
    .sort((a, b) => a.year - b.year);

  if (valid.length === 0) return null;
  const latest = valid[valid.length - 1];
  const afterBase = valid.filter((v) => v.year > 2025);
  let factorFrom2025 = 1.0;
  for (const item of afterBase) {
    factorFrom2025 *= 1 + item.pct / 100;
  }
  return {
    latestYear: latest.year,
    latestCpiPct: Number(latest.pct.toFixed(2)),
    factorFrom2025: Number(factorFrom2025.toFixed(4))
  };
}

async function main() {
  let existing = {};
  if (fs.existsSync(outPath)) {
    existing = JSON.parse(fs.readFileSync(outPath, "utf8"));
  }

  const countryCpi = { ...(existing.countryCpi || {}) };
  let successCount = 0;
  let maxYear = 2025;

  for (const code of COUNTRY_CODES) {
    try {
      const info = await fetchWorldBankCpi(code);
      if (info) {
        countryCpi[code] = info;
        successCount++;
        if (info.latestYear > maxYear) maxYear = info.latestYear;
      }
    } catch (err) {
      console.warn(`[warn] skip ${code}: ${err.message}`);
    }
  }

  if (successCount === 0) {
    console.warn("[warn] Could not reach World Bank API; keeping existing data/benchmarks.json untouched.");
    process.exit(0);
  }

  const today = new Date().toISOString().slice(0, 10);
  const yearLabel = maxYear >= 2026 ? `2025–${maxYear}` : "2025–2026";
  const next = {
    schemaVersion: 1,
    yearLabel,
    lastUpdated: today,
    baseYear: 2025,
    cpiAdjustmentFactor: countryCpi.CHN ? countryCpi.CHN.factorFrom2025 : 1.0,
    countryCpi,
    sourceSummary: "国家统计局及各地 2025–2026 统计公报 + 世界银行公开 CPI 指数 (FP.CPI.TOTL.ZG)",
    cityOverrides: existing.cityOverrides || {}
  };

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(next, null, 2) + "\n", "utf8");
  console.log(`Updated data/benchmarks.json (${successCount}/${COUNTRY_CODES.length} countries synced, latest year ${maxYear}, CHN factor=${next.cpiAdjustmentFactor})`);
}

main();
