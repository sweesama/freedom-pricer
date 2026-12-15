const SUMMARY_KEY = "v1:summary";
const RUNWAY_BOUNDS = [0.5, 1, 2, 3, 5, 8, 12, 18, 25, 35, 50, 75, 100, 150, 9999];
const TARGET_BOUNDS = [50, 100, 150, 200, 300, 450, 600, 800, 1000, 1500, 2000, 3000, 5000, 999999];
const ALLOWED_EVENTS = new Set(["calc", "open_poster", "save_poster", "share_link"]);
const POSTER_STYLES = new Set(["daily_paper", "trading_card", "blank_vertical"]);
const CORE_MODES = new Set(["target", "runway"]);

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

function getChinaDateKey() {
  return new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10);
}

function createDefaultSummary() {
  return {
    totalCalcs: 0,
    events: { calc: 0, open_poster: 0, save_poster: 0, share_link: 0 },
    cities: {},
    daily: {},
    posterStyles: { daily_paper: 0, trading_card: 0, blank_vertical: 0 },
    coreModes: { target: 0, runway: 0 },
    runwayHist: new Array(16).fill(0),
    targetHist: new Array(14).fill(0),
    updatedAt: null
  };
}

function normalizeSummary(raw) {
  const base = createDefaultSummary();
  if (!raw || typeof raw !== "object") return base;
  base.totalCalcs = Number.isFinite(Number(raw.totalCalcs)) ? Math.max(0, Math.round(raw.totalCalcs)) : 0;
  if (raw.events && typeof raw.events === "object") {
    for (const k of ALLOWED_EVENTS) {
      const val = Number(raw.events[k]);
      base.events[k] = Number.isFinite(val) ? Math.max(0, Math.round(val)) : 0;
    }
  }
  if (raw.cities && typeof raw.cities === "object") {
    base.cities = { ...raw.cities };
  }
  if (raw.daily && typeof raw.daily === "object") {
    const keys = Object.keys(raw.daily).filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k)).sort().slice(-30);
    for (const k of keys) {
      const row = raw.daily[k] || {};
      base.daily[k] = {
        calc: Math.max(0, Math.round(Number(row.calc) || 0)),
        open_poster: Math.max(0, Math.round(Number(row.open_poster) || 0)),
        save_poster: Math.max(0, Math.round(Number(row.save_poster) || 0)),
        share_link: Math.max(0, Math.round(Number(row.share_link) || 0))
      };
    }
  }
  if (raw.posterStyles && typeof raw.posterStyles === "object") {
    for (const k of POSTER_STYLES) {
      base.posterStyles[k] = Math.max(0, Math.round(Number(raw.posterStyles[k]) || 0));
    }
  }
  if (raw.coreModes && typeof raw.coreModes === "object") {
    for (const k of CORE_MODES) {
      base.coreModes[k] = Math.max(0, Math.round(Number(raw.coreModes[k]) || 0));
    }
  }
  if (Array.isArray(raw.runwayHist) && raw.runwayHist.length === 16) {
    base.runwayHist = raw.runwayHist.map((n) => (Number.isFinite(Number(n)) ? Math.max(0, Math.round(n)) : 0));
  }
  if (Array.isArray(raw.targetHist) && raw.targetHist.length === 14) {
    base.targetHist = raw.targetHist.map((n) => (Number.isFinite(Number(n)) ? Math.max(0, Math.round(n)) : 0));
  }
  base.updatedAt = typeof raw.updatedAt === "string" ? raw.updatedAt : null;
  return base;
}

function formatPublicSummary(summary) {
  const topCities = Object.entries(summary.cities || {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);
  return {
    totalCalcs: summary.totalCalcs,
    events: summary.events,
    topCities,
    daily: summary.daily,
    posterStyles: summary.posterStyles,
    coreModes: summary.coreModes,
    runwayHist: summary.runwayHist,
    targetHist: summary.targetHist,
    runwayBounds: RUNWAY_BOUNDS,
    targetBounds: TARGET_BOUNDS,
    updatedAt: summary.updatedAt
  };
}

function getBucketIndex(value, bounds) {
  const v = Number(value);
  if (!Number.isFinite(v) || v <= 0) return 0;
  for (let i = 0; i < bounds.length; i++) {
    if (v <= bounds[i]) return i;
  }
  return bounds.length - 1;
}

function jsonResponse(data, status = 200, cacheControl = "no-store") {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": cacheControl,
      ...CORS_HEADERS
    }
  });
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestGet({ env }) {
  try {
    if (!env || !env.STATS_KV) {
      return jsonResponse(formatPublicSummary(createDefaultSummary()), 200, "public, max-age=60");
    }
    const raw = await env.STATS_KV.get(SUMMARY_KEY, { type: "json" });
    const summary = normalizeSummary(raw);
    return jsonResponse(formatPublicSummary(summary), 200, "public, max-age=60");
  } catch (_) {
    return jsonResponse(formatPublicSummary(createDefaultSummary()), 200, "no-store");
  }
}

export async function onRequestPost({ request, env }) {
  let payload;
  try {
    payload = await request.json();
  } catch (_) {
    return jsonResponse({ ok: false, error: "Invalid JSON body" }, 400);
  }

  const type = payload && typeof payload.type === "string" ? payload.type : "";
  if (!ALLOWED_EVENTS.has(type)) {
    return jsonResponse({ ok: false, error: "Invalid event type" }, 400);
  }

  if (!env || !env.STATS_KV) {
    return jsonResponse({ ok: true, persisted: false });
  }

  try {
    const raw = await env.STATS_KV.get(SUMMARY_KEY, { type: "json" });
    const summary = normalizeSummary(raw);

    summary.events[type] = (summary.events[type] || 0) + 1;

    const todayKey = getChinaDateKey();
    if (!summary.daily[todayKey]) {
      summary.daily[todayKey] = { calc: 0, open_poster: 0, save_poster: 0, share_link: 0 };
    }
    summary.daily[todayKey][type] = (summary.daily[todayKey][type] || 0) + 1;
    const dayKeys = Object.keys(summary.daily).sort();
    if (dayKeys.length > 30) {
      for (let i = 0; i < dayKeys.length - 30; i++) {
        delete summary.daily[dayKeys[i]];
      }
    }

    if (type === "calc") {
      summary.totalCalcs += 1;
      const cityId = typeof payload.cityId === "string" ? payload.cityId.trim() : "";
      if (/^[a-z0-9_]{1,32}$/.test(cityId)) {
        if (Object.prototype.hasOwnProperty.call(summary.cities, cityId) || Object.keys(summary.cities).length < 150) {
          summary.cities[cityId] = (summary.cities[cityId] || 0) + 1;
        }
      }
      if (CORE_MODES.has(payload.coreMode)) {
        summary.coreModes[payload.coreMode] = (summary.coreModes[payload.coreMode] || 0) + 1;
      }
      const runwayIdx = payload.isPerpetual ? 15 : Math.min(14, getBucketIndex(payload.runwayYears, RUNWAY_BOUNDS));
      summary.runwayHist[runwayIdx] = (summary.runwayHist[runwayIdx] || 0) + 1;

      const targetIdx = Math.min(13, getBucketIndex(payload.targetWan, TARGET_BOUNDS));
      summary.targetHist[targetIdx] = (summary.targetHist[targetIdx] || 0) + 1;
    } else if ((type === "open_poster" || type === "save_poster") && POSTER_STYLES.has(payload.posterStyle)) {
      summary.posterStyles[payload.posterStyle] = (summary.posterStyles[payload.posterStyle] || 0) + 1;
    }

    summary.updatedAt = new Date().toISOString();
    await env.STATS_KV.put(SUMMARY_KEY, JSON.stringify(summary));
    return jsonResponse({ ok: true, summary: formatPublicSummary(summary) }, 200, "no-store");
  } catch (_) {
    return jsonResponse({ ok: false, error: "Storage update failed" }, 500);
  }
}
