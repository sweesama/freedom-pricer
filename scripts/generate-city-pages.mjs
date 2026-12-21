import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const distDir = path.join(rootDir, "dist");
const SITE_ORIGIN = "https://ziyouce.com";
const LASTMOD = "2026-12-21";

export const TOP_CITY_IDS = [
  "shanghai",
  "beijing",
  "shenzhen",
  "guangzhou",
  "chengdu",
  "hangzhou",
  "chongqing",
  "nanjing",
  "suzhou",
  "wuhan",
  "xian",
  "changsha",
  "dali",
  "weihai",
  "hegang",
  "xiamen",
  "qingdao",
  "kunming",
  "chiangmai",
  "tokyo"
];

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function loadCalculator() {
  const win = {};
  const ctx = vm.createContext({ window: win, console, Math, Number, Array, Object, Set, Map, JSON });
  vm.runInContext(fs.readFileSync(path.join(rootDir, "js/data.js"), "utf8"), ctx, { filename: "js/data.js" });
  vm.runInContext(fs.readFileSync(path.join(rootDir, "js/calculator.js"), "utf8"), ctx, { filename: "js/calculator.js" });
  return { DATA: win.FREEDOM_DATA, CALC: win.FreedomCalculator };
}

function formatRunway(rw) {
  if (!rw) return "0 年";
  if (rw.isPerpetual) return "永久躺平";
  if (rw.isLifeCovered) return "覆盖余生";
  return `${Number(rw.investYears).toFixed(1)} 年`;
}

function buildCityHtml(city, group, metrics, otherCities) {
  const displayName = city.name.replace(/\s*·\s*/g, "");
  const shortName = displayName.replace(/^泰国|^日本|^云南|^山东|^黑龙江|^福建/, "");
  const canonicalUrl = `${SITE_ORIGIN}/city/${city.id}/`;
  const title = `2026在${displayName}财富自由需要多少钱？100万能在${shortName}躺平多少年 · 自由标价器`;
  const description = `基于${city.yearbookTitle || "最新统计公报基准"}：在${displayName}按1人标准租房永续自由约需 ${metrics.rentPerpWan} 万元（85岁花光约 ${metrics.rentDwzWan} 万元），买房永续约需 ${metrics.buyPerpWan} 万元；手头 100 万约可躺平 ${metrics.runway100Text}。`;

  const compareHref =
    city.id === "shanghai"
      ? `${SITE_ORIGIN}/?preset=dali&tab=compare`
      : `${SITE_ORIGIN}/?preset=${city.id}&tab=compare`;
  const compareLabel = city.id === "shanghai" ? "把上海与大理做 A/B 对比" : `把${shortName}与上海做 A/B 对比`;

  const faqItems = [
    {
      q: `在${displayName}实现财富自由需要多少钱？`,
      a: `按自由标价器默认 1 人标准（月日常开销 ¥${city.monthlyExpense.toLocaleString()}、医疗备用金 ${city.medicalReserveWan} 万、35 岁测算至 85 岁）：若选择长期租房（参考月租 ¥${city.monthlyRent.toLocaleString()}），480 倍本金永续约需 ${metrics.rentPerpWan} 万元；若采用 85 岁花光本金模式，门槛可降至 ${metrics.rentDwzWan} 万元；若计划全款购置参考住宅（约 ${city.housePriceWan} 万元），永续自由标价约 ${metrics.buyPerpWan} 万元。`
    },
    {
      q: `手头 100 万存款，在${displayName}能躺平多少年？`,
      a: `按 1 人舒适月支 ¥${city.monthlyExpense.toLocaleString()} 叠加参考月租 ¥${city.monthlyRent.toLocaleString()}、稳健理财抗通胀净收益测算，100 万存款在${displayName}约可支撑 ${metrics.runway100Text}（若持有 50 万约 ${metrics.runway50Text}，300 万约 ${metrics.runway300Text}）。`
    },
    {
      q: `${displayName}的物价与房价参考数据来自哪里？`,
      a: `本页采用${city.yearbookTitle || city.sourceNote || "公开统计公报基准"}：参考人均消费约 ¥${Number(city.statPerCapita || 0).toLocaleString()}/月，舒适生活月支参考 ¥${city.monthlyExpense.toLocaleString()}/月，养育子女至大学参考 ${city.childCostWan} 万/孩。点击下方按钮进入计算器可自由改写每一项预算。`
    }
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "自由标价器", item: `${SITE_ORIGIN}/` },
          { "@type": "ListItem", position: 2, name: `${displayName}财富自由测算`, item: canonicalUrl }
        ]
      },
      {
        "@type": "FAQPage",
        mainEntity: faqItems.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.a
          }
        }))
      }
    ]
  };

  const otherLinksHtml = otherCities
    .map((c) => `<a class="city-pill" href="/city/${c.id}/">${escapeHtml(c.name.replace(/\s*·\s*/g, ""))}</a>`)
    .join("\n        ");

  const safeOfficialUrl =
    city.officialUrl && /^https?:\/\//.test(city.officialUrl) ? city.officialUrl : "";

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}" />
  <meta name="theme-color" content="#FAF9F6" />
  <link rel="canonical" href="${canonicalUrl}" />
  <meta property="og:type" content="article" />
  <meta property="og:locale" content="zh_CN" />
  <meta property="og:site_name" content="自由标价器" />
  <meta property="og:url" content="${canonicalUrl}" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta property="og:image" content="${SITE_ORIGIN}/assets/og-cover.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(title)}" />
  <meta name="twitter:description" content="${escapeHtml(description)}" />
  <meta name="twitter:image" content="${SITE_ORIGIN}/assets/og-cover.png" />
  <link rel="icon" href="/favicon.ico?v=20261216v23" sizes="any" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg?v=20261216v23" />
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-BSD4F03SQ2"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-BSD4F03SQ2', { page_location: ${JSON.stringify(canonicalUrl)}, page_referrer: '' });
  </script>
  <style>
    :root {
      --bg: #FAF9F6;
      --card: #FFFFFF;
      --subtle: #F3F1EC;
      --ink: #181715;
      --ink-2: #57534C;
      --ink-3: #837D73;
      --line: #E6E2DA;
      --vermilion: #C8432B;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: "Inter", -apple-system, BlinkMacSystemFont, "PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif;
      background: var(--bg);
      color: var(--ink);
      line-height: 1.65;
    }
    .wrap {
      max-width: 820px;
      margin: 0 auto;
      padding: 28px 18px 56px;
    }
    .topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding-bottom: 18px;
      border-bottom: 1px solid var(--line);
    }
    .brand {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      text-decoration: none;
      color: var(--ink);
      font-weight: 700;
      font-size: 16px;
    }
    .brand img {
      width: 28px;
      height: 28px;
      border-radius: 7px;
    }
    .nav-back {
      font-size: 13px;
      font-weight: 600;
      color: var(--ink-2);
      text-decoration: none;
      border: 1px solid var(--line);
      background: var(--card);
      padding: 6px 13px;
      border-radius: 999px;
    }
    .nav-back:hover { border-color: var(--ink); color: var(--ink); }
    .hero {
      margin-top: 26px;
      background: var(--card);
      border: 1px solid var(--line);
      border-radius: 20px;
      padding: 26px 24px;
    }
    .eyebrow {
      display: inline-block;
      font-size: 12px;
      font-weight: 600;
      color: var(--vermilion);
      background: #FFF6F3;
      border: 1px solid rgba(200, 67, 43, 0.28);
      border-radius: 999px;
      padding: 3px 10px;
    }
    h1 {
      font-size: clamp(24px, 4.4vw, 34px);
      line-height: 1.25;
      margin: 12px 0 8px;
      letter-spacing: -0.02em;
    }
    .hero-tag {
      font-size: 14px;
      color: var(--ink-2);
      margin: 0 0 20px;
    }
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 12px;
      font-variant-numeric: tabular-nums;
    }
    .kpi-card {
      background: var(--subtle);
      border: 1px solid var(--line);
      border-radius: 14px;
      padding: 14px;
    }
    .kpi-label {
      font-size: 12px;
      color: var(--ink-2);
    }
    .kpi-val {
      margin-top: 4px;
      font-size: 24px;
      font-weight: 800;
      letter-spacing: -0.02em;
    }
    .kpi-val.accent { color: var(--vermilion); }
    .kpi-sub {
      margin-top: 2px;
      font-size: 11.5px;
      color: var(--ink-3);
    }
    .cta-row {
      margin-top: 20px;
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      height: 44px;
      padding: 0 20px;
      border-radius: 999px;
      font-size: 14px;
      font-weight: 700;
      text-decoration: none;
      border: 1px solid var(--ink);
    }
    .btn-dark { background: var(--ink); color: #FFFFFF; }
    .btn-dark:hover { background: var(--vermilion); border-color: var(--vermilion); }
    .btn-light { background: var(--card); color: var(--ink); border-color: var(--line); }
    .btn-light:hover { border-color: var(--ink); }
    section.block {
      margin-top: 18px;
      background: var(--card);
      border: 1px solid var(--line);
      border-radius: 18px;
      padding: 22px 24px;
    }
    h2 {
      font-size: 18px;
      margin: 0 0 14px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13.5px;
      font-variant-numeric: tabular-nums;
    }
    th, td {
      text-align: left;
      padding: 10px 8px;
      border-bottom: 1px solid var(--line);
    }
    th { color: var(--ink-2); font-weight: 600; width: 44%; }
    td { font-weight: 600; }
    tr:last-child th, tr:last-child td { border-bottom: none; }
    .runway-strip {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 10px;
      font-variant-numeric: tabular-nums;
    }
    .runway-item {
      border: 1px solid var(--line);
      border-radius: 12px;
      padding: 12px 14px;
      background: var(--bg);
    }
    .faq-item { padding: 12px 0; border-bottom: 1px solid var(--line); }
    .faq-item:last-child { border-bottom: none; padding-bottom: 0; }
    .faq-q { font-weight: 700; font-size: 14.5px; margin-bottom: 4px; }
    .faq-a { font-size: 13.5px; color: var(--ink-2); margin: 0; }
    .source-note {
      margin-top: 12px;
      font-size: 12px;
      color: var(--ink-3);
    }
    .source-note a { color: var(--ink-2); }
    .city-pills {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .city-pill {
      display: inline-block;
      padding: 5px 12px;
      border-radius: 999px;
      border: 1px solid var(--line);
      background: var(--bg);
      color: var(--ink-2);
      text-decoration: none;
      font-size: 12.5px;
      font-weight: 500;
    }
    .city-pill:hover { border-color: var(--vermilion); color: var(--vermilion); }
    footer {
      margin-top: 24px;
      font-size: 12px;
      color: var(--ink-3);
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    @media (max-width: 640px) {
      .kpi-grid, .runway-strip { grid-template-columns: 1fr; }
      .hero, section.block { padding: 18px 16px; }
      .btn { width: 100%; }
    }
  </style>
</head>
<body>
  <div class="wrap">
    <header class="topbar">
      <a class="brand" href="/">
        <img src="/assets/3d/coin.png" alt="自由标价器" />
        <span>自由标价器</span>
      </a>
      <a class="nav-back" href="/?preset=${city.id}&auto=1">打开完整计算器</a>
    </header>

    <main>
      <article class="hero">
        <span class="eyebrow">${escapeHtml(group.name)} · 2025–2026 统计公报基准</span>
        <h1>2026 在${escapeHtml(displayName)}财富自由需要多少钱？</h1>
        <p class="hero-tag">${escapeHtml(city.tag || "结合当地消费、房租与购房参考价测算，支持一键带入计算器微调。")}</p>

        <div class="kpi-grid">
          <div class="kpi-card">
            <div class="kpi-label">租房永续自由标价（1人）</div>
            <div class="kpi-val accent">${metrics.rentPerpWan} 万</div>
            <div class="kpi-sub">480 倍只花利息 · 本金永续</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">85 岁花光本金（1人租房）</div>
            <div class="kpi-val">${metrics.rentDwzWan} 万</div>
            <div class="kpi-sub">35 → 85 岁连本带息用完</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">买房永续自由标价（1人）</div>
            <div class="kpi-val">${metrics.buyPerpWan} 万</div>
            <div class="kpi-sub">含参考购房 ${city.housePriceWan} 万</div>
          </div>
        </div>

        <div class="cta-row">
          <a class="btn btn-dark" href="/?preset=${city.id}&auto=1">用${escapeHtml(shortName)}物价一键测算 →</a>
          <a class="btn btn-light" href="${compareHref}">${escapeHtml(compareLabel)} →</a>
        </div>
      </article>

      <section class="block">
        <h2>手头存款在${escapeHtml(displayName)}能躺平多少年？（1人租房基准）</h2>
        <div class="runway-strip">
          <div class="runway-item">
            <div class="kpi-label">现有存款 50 万</div>
            <div class="kpi-val">${metrics.runway50Text}</div>
          </div>
          <div class="runway-item">
            <div class="kpi-label">现有存款 100 万</div>
            <div class="kpi-val accent">${metrics.runway100Text}</div>
          </div>
          <div class="runway-item">
            <div class="kpi-label">现有存款 300 万</div>
            <div class="kpi-val">${metrics.runway300Text}</div>
          </div>
        </div>
      </section>

      <section class="block">
        <h2>${escapeHtml(displayName)}生活成本与统计基准表</h2>
        <table>
          <tr><th>统计局人均消费参考</th><td>¥${Number(city.statPerCapita || 0).toLocaleString()} / 月</td></tr>
          <tr><th>舒适日常开销参考（1人）</th><td>¥${city.monthlyExpense.toLocaleString()} / 月</td></tr>
          <tr><th>参考长租月租</th><td>¥${city.monthlyRent.toLocaleString()} / 月</td></tr>
          <tr><th>参考购房预算</th><td>${city.housePriceWan} 万元</td></tr>
          <tr><th>单孩教育预算参考（至大学）</th><td>${city.childCostWan} 万元 / 孩</td></tr>
          <tr><th>医疗与养老备用金建议</th><td>${city.medicalReserveWan} 万元</td></tr>
        </table>
        <p class="source-note">
          参考来源：${escapeHtml(city.yearbookTitle || city.sourceNote || "2025–2026 公开统计公报")}
          ${safeOfficialUrl ? ` · <a href="${escapeHtml(safeOfficialUrl)}" target="_blank" rel="noopener noreferrer">官方统计入口</a>` : ""}
        </p>
      </section>

      <section class="block">
        <h2>常见问题解答</h2>
        ${faqItems
          .map(
            (f) => `<div class="faq-item">
          <div class="faq-q">${escapeHtml(f.q)}</div>
          <p class="faq-a">${escapeHtml(f.a)}</p>
        </div>`
          )
          .join("\n        ")}
      </section>

      <section class="block">
        <h2>其他热门城市财富自由测算</h2>
        <div class="city-pills">
          <a class="city-pill" href="/">返回首页（112 城）</a>
          ${otherLinksHtml}
        </div>
      </section>
    </main>

    <footer>
      <span>自由标价器 · 统计公报与世界银行 CPI 参考（${LASTMOD}）</span>
      <span>免责声明：测算结果基于静态复利与公开基准，仅供个人财务规划参考，不构成任何投资建议。</span>
    </footer>
  </div>
</body>
</html>
`;
}

export function generateCityPages() {
  const { DATA, CALC } = loadCalculator();
  const cityLookup = new Map();
  for (const g of DATA.locationGroups) {
    for (const c of g.cities) {
      cityLookup.set(c.id, { city: c, group: g });
    }
  }

  const selected = [];
  for (const id of TOP_CITY_IDS) {
    const entry = cityLookup.get(id);
    if (!entry) {
      throw new Error(`Top city id not found in js/data.js: ${id}`);
    }
    selected.push(entry);
  }

  const cityRoot = path.join(distDir, "city");
  fs.rmSync(cityRoot, { recursive: true, force: true });
  fs.mkdirSync(cityRoot, { recursive: true });

  for (const { city, group } of selected) {
    const baseCfg = {
      groupId: group.id,
      cityId: city.id,
      householdType: "solo",
      monthlyExpense: city.monthlyExpense,
      monthlyRent: city.monthlyRent,
      housePriceWan: city.housePriceWan,
      rentCalcMode: "invest",
      childCount: 0,
      childCostWan: city.childCostWan,
      childMarriageWan: 0,
      medicalReserveWan: city.medicalReserveWan,
      currentAge: 35,
      lifeExpectancy: 85
    };

    const rentPerp = CALC.compute({ ...baseCfg, housingMode: "rent", formulaMode: "xiaolin_480", currentSavingsWan: 100 });
    const rentDwz = CALC.compute({ ...baseCfg, housingMode: "rent", formulaMode: "die_with_zero", currentSavingsWan: 100 });
    const buyPerp = CALC.compute({ ...baseCfg, housingMode: "buy", formulaMode: "xiaolin_480", currentSavingsWan: 100 });
    const runway50 = CALC.compute({ ...baseCfg, housingMode: "rent", formulaMode: "xiaolin_480", currentSavingsWan: 50 });
    const runway300 = CALC.compute({ ...baseCfg, housingMode: "rent", formulaMode: "xiaolin_480", currentSavingsWan: 300 });

    const metrics = {
      rentPerpWan: Math.round(rentPerp.totalWan).toLocaleString(),
      rentDwzWan: Math.round(rentDwz.totalWan).toLocaleString(),
      buyPerpWan: Math.round(buyPerp.totalWan).toLocaleString(),
      runway50Text: formatRunway(runway50.runway),
      runway100Text: formatRunway(rentPerp.runway),
      runway300Text: formatRunway(runway300.runway)
    };

    const otherCities = selected.filter((item) => item.city.id !== city.id).map((item) => item.city);
    const html = buildCityHtml(city, group, metrics, otherCities);
    const outDir = path.join(cityRoot, city.id);
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, "index.html"), html, "utf8");
  }

  const urls = [
    `  <url>\n    <loc>${SITE_ORIGIN}/</loc>\n    <lastmod>${LASTMOD}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>`,
    ...TOP_CITY_IDS.map(
      (id) =>
        `  <url>\n    <loc>${SITE_ORIGIN}/city/${id}/</loc>\n    <lastmod>${LASTMOD}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>`
    )
  ];
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
  fs.writeFileSync(path.join(rootDir, "sitemap.xml"), sitemapXml, "utf8");
  fs.writeFileSync(path.join(distDir, "sitemap.xml"), sitemapXml, "utf8");

  console.log(`Generated ${selected.length} SEO city pages under dist/city/ and updated sitemap.xml (${selected.length + 1} URLs).`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  generateCityPages();
}
