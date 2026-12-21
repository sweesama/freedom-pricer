/**
 * 自由标价器 · 中英双语与币种口径适配模块 (ZH / EN · CNY / USD)
 */
(function () {
  const STORAGE_KEY = "freedom_pricer_lang_v1";
  const FX_RATE = 7.2; // 1 USD ≈ 7.2 CNY（仅用于英文模式等效美元展示，底层算力保持人民币统一）

  const GROUP_EN = {
    cn_tier1: "China Tier-1 & HK/MO/TW",
    cn_new_tier1: "New Tier-1 & Provincial Capitals",
    cn_tier2_cozy: "Tier-2 & Tier-3 Cities",
    cn_retire_town: "China Slow-Living Towns",
    asia_nomad: "Asia Digital Nomad Hubs",
    europe_med: "Europe & Caucasus",
    americas_global: "Americas, ANZ & Africa",
    cn_tier_fallback: "General County & City Tiers"
  };

  const CITY_EN = {
    shanghai: "Shanghai",
    beijing: "Beijing",
    shenzhen: "Shenzhen",
    guangzhou: "Guangzhou",
    hongkong: "Hong Kong",
    macau: "Macau",
    taipei: "Taipei",
    chengdu: "Chengdu",
    hangzhou: "Hangzhou",
    changsha: "Changsha",
    suzhou: "Suzhou",
    nanjing: "Nanjing",
    wuhan: "Wuhan",
    chongqing: "Chongqing",
    xian: "Xi'an",
    qingdao: "Qingdao",
    tianjin: "Tianjin",
    zhengzhou: "Zhengzhou",
    hefei: "Hefei",
    fuzhou: "Fuzhou",
    jinan: "Jinan",
    shenyang: "Shenyang",
    dalian: "Dalian",
    shijiazhuang: "Shijiazhuang",
    taiyuan: "Taiyuan",
    changchun: "Changchun",
    nanchang: "Nanchang",
    lanzhou: "Lanzhou",
    urumqi: "Urumqi",
    hohhot: "Hohhot",
    yinchuan: "Yinchuan",
    xining: "Xining",
    lhasa: "Lhasa",
    xiamen: "Xiamen",
    wuxi: "Wuxi",
    ningbo: "Ningbo",
    foshan: "Foshan",
    dongguan: "Dongguan",
    changzhou: "Changzhou",
    nantong: "Nantong",
    jiaxing: "Jiaxing",
    shaoxing: "Shaoxing",
    wenzhou: "Wenzhou",
    quanzhou: "Quanzhou",
    yantai: "Yantai",
    yangzhou: "Yangzhou",
    huizhou: "Huizhou",
    zhongshan: "Zhongshan",
    harbin: "Harbin",
    guiyang: "Guiyang",
    nanning: "Nanning",
    haikou: "Haikou",
    xuzhou: "Xuzhou",
    luoyang: "Luoyang",
    mianyang: "Mianyang",
    baoding: "Baoding",
    tangshan: "Tangshan",
    weifang: "Weifang",
    jinhua: "Jinhua",
    wuhu: "Wuhu",
    dali: "Dali",
    weihai: "Weihai",
    zhuhai: "Zhuhai",
    beihai: "Beihai",
    hegang: "Hegang",
    kunming: "Kunming",
    sanya: "Sanya / Lingshui",
    leshan: "Leshan / Meishan",
    panzhihua: "Panzhihua / Xichang",
    xishuangbanna: "Xishuangbanna",
    yangjiang: "Yangjiang / Zhanjiang",
    anji: "Anji / Moganshan",
    guilin: "Guilin",
    jingdezhen: "Jingdezhen",
    huangshan: "Huangshan",
    yanji: "Yanji",
    chiangmai: "Chiang Mai, Thailand",
    danang: "Da Nang / Nha Trang",
    luangprabang: "Luang Prabang, Laos",
    pokhara: "Pokhara, Nepal",
    galle: "Galle / Colombo",
    almaty: "Almaty, Kazakhstan",
    bangkok: "Bangkok / Phuket",
    penang: "Penang / Kuala Lumpur",
    bali: "Bali, Indonesia",
    osaka: "Osaka / Fukuoka",
    okinawa: "Okinawa / Sapporo",
    tokyo: "Tokyo, Japan",
    singapore: "Singapore",
    tbilisi: "Tbilisi / Batumi",
    belgrade: "Belgrade, Serbia",
    antalya: "Antalya / Istanbul",
    budapest: "Budapest, Hungary",
    athens: "Athens / Crete",
    valletta: "Valletta, Malta",
    cyprus: "Cyprus",
    lisbon: "Lisbon / Valencia",
    berlin: "Berlin / Munich",
    london: "London, UK",
    merida: "Merida / Mexico City",
    costarica: "San Jose, Costa Rica",
    buenosaires: "Buenos Aires",
    morocco_mauritius: "Casablanca / Mauritius",
    vancouver: "Vancouver / Toronto",
    melbourne: "Melbourne / Sydney",
    auckland: "Auckland / Queenstown",
    us_texas: "Austin / Florida, US",
    us_suburb: "Bay Area / NYC Metro, US",
    tier_strong_23: "China Strong Tier-2/3 Average",
    tier_normal_34: "China Tier-3/4 Average",
    tier_county_cn: "China County / Top-100 County",
    tier_town_rural: "China Low-Cost Hometown"
  };

  const DICT = {
    zh: {
      page_title: "财富自由需要多少钱？自由标价器 · 存款能躺平多少年与全球旅居计算器",
      brand_title: "自由标价器",
      brand_sub: "财富自由需要多少钱 / 现有存款能躺平多少年",
      tab_calc: "核心计算",
      tab_compare: "方案对比",
      tab_optimize: "段位与减负",
      tab_reports: "权威报告库",
      btn_reset: "重置默认",
      btn_glossary: "图解词典",
      mode_target: "财富自由需要多少钱",
      mode_runway: "现有存款能躺平多少年",
      intro_guide_uncalc: "按顺序确认下方 01–06 项，填完点击底部「开始计算」立即揭晓结果",
      intro_guide_calc: "已为你算清下方各项本金与自由度；修改下方 01–06 项可随时重新计算",
      quick_try_label: "3 秒试算：",
      qt_current: "用当前方案立即算",
      qt_dali: "大理租房躺平",
      qt_runway100: "100 万能躺几年",
      savings_label: "你现在手头有多少存款",
      savings_slot: "现有存款本金",
      city_ref_prefix: "参考城市：",
      city_caret_open: "换城市 / 搜县城",
      city_caret_close: "收起",
      persona_prefix: "懒得自己填？",
      persona_caret_open: "选个现成模板",
      persona_caret_close: "收起",
      city_drawer_title: "城市物价参考",
      city_optional_badge: "仅供参考 · 可跳过自己填",
      city_drawer_sub: "收录 112 个代表样本与县城通用档；搜不到可直接输老家名字按同级城市代入",
      btn_skip_city_on: "展开城市参考",
      btn_skip_city_off: "不用参考，自己填",
      city_search_ph: "搜任意城市或县城，如：绵阳、保定、老家县城、清迈...",
      persona_drawer_title: "选一个接近你的生活样本一键试算",
      persona_drawer_sub: "已标明 1人 / 2人 / 家庭口径，点击卡片直接填入并立刻算出结果",
      s01_title: "日常开销",
      s01_scope_q: "此月支预算按几人生活口径算？",
      hh_solo: "1人标准",
      hh_couple: "2人/家庭合算",
      s02_title: "居住方式",
      hm_own: "自有住房",
      hm_buy: "计划买房",
      hm_rent: "长期租房",
      s02_buy_label: "购房或还清房贷预算（可填更高金额）",
      rm_months: "按余生月数实算",
      rm_invest: "理财折现交租",
      s03_title: "子女教育与成家",
      cs_18: "算至 18 岁成人",
      cs_22: "算至 22 岁大学毕业",
      s03_edu_label: "单孩抚养教育预算",
      s03_mar_hint: "按当前城市参考比例一键填入，也可设为 0",
      s04_title: "医疗与养老储备",
      s04_sub: "应对重疾特药与晚年护工（最高 1,000 万+）",
      s05_title: "当前年龄与预期寿命",
      s05_sub: "支持 12~85 岁，预期寿命最高 130 岁",
      s05_cur_age_q: "你现在多少岁？（12 ~ 85岁）",
      s05_life_q: "预期活到多少岁？（可仅隔1岁）",
      s06_title: "收益与本金传承标准",
      btn_inline_glossary: "看不懂 480倍 / 花光？3 秒图解",
      fm_480: "480倍永续",
      fm_300: "300倍法则",
      s06_nom_label: "预期年化理财收益率",
      s06_inf_label: "预期长期年均通胀率",
      calc_bar_title: "已选好上方 01–06 项配置：",
      btn_bar_reset: "重置",
      btn_calc_initial: "我选好了，开始计算并揭晓",
      btn_calc_dirty: "参数已修改 · 重新计算看变化",
      btn_calc_recalc: "重新计算",
      res_target_title: "你的财富自由目标本金",
      res_runway_eyebrow: "按上方设定的生活计划，边稳健理财边花可躺平",
      unit_wan: "万元",
      unit_year: "年",
      unit_cny_month: "元/月",
      unit_wan_child: "万/孩",
      fb_title: "觉得算多了还是算少了？点一下试试看变化",
      fb_undo: "撤销上一步",
      btn_save_snapshot: "存为进度快照",
      btn_jump_ab: "A/B 人生对比 →",
      btn_jump_cities: "对比全国 112 城能躺几年 →",
      fb_high_main: "觉得多了 · 试着减负",
      fb_high_sub: "试算精简开销 / 租房 / 活到预期寿命花光",
      fb_low_main: "觉得少了 · 加点预算",
      fb_low_sub: "加码旅行爱好金 / 医疗金 / 本金永续",
      poster_cta_title: "数字核对满意了？印一张专属「自由段位海报」",
      poster_cta_sub: "内置自由日报、典藏集换卡、留白朱印签三套平面版式，支持自选显隐与扫码分享",
      btn_open_poster: "生成我的「自由段位海报」",
      ab_title: "A / B 人生方案同屏对比",
      ab_sub: "把「一线买房成家」和「二线旅居 / 预期寿命花光」摆在同一屏，看清两种选择到底差多少钱、差几年自由",
      ab_preset_sh_dali: "上海买房 vs 大理租房",
      ab_preset_dwz: "本金永续 vs 85岁花光",
      ab_preset_nomad: "一线拼搏 vs 清迈旅居",
      ab_preset_sync_a: "把主计算器带入方案 A",
      ab_plan_a: "方案 A · 当前或常规路径",
      ab_plan_b: "方案 B · 换种活法对照",
      ab_lbl_city: "参考城市",
      ab_lbl_exp: "月日常开销 (元/月)",
      ab_lbl_housing: "居住安排",
      ab_lbl_child: "养育子女数",
      ab_lbl_formula: "收益传承标准",
      ab_btn_apply_a: "套用方案 A 到主计算器",
      ab_btn_apply_b: "套用方案 B 到主计算器",
      snap_title: "我的自由进度快照档案",
      snap_sub: "纯本地浏览器存档，记录你的生活方案演变与目标距离变化，回访自动追踪进展",
      btn_record_snapshot: "记录当前方案快照",
      opt_cities_title: "同样的存款，在不同城市能躺平多少年？",
      opt_ladder_title: "七大躺平实力段位天梯",
      opt_ladder_btn: "生成段位海报",
      opt_lever_title: "一键减负方案",
      rep_title: "2025–2026 官方统计公报与权威研究报告库",
      btn_dl_poster: "保存高清海报图 (PNG)",
      btn_copy_tool: "复制工具链接",
      btn_share_calc: "分享这份测算",
      btn_share_calc_detail: "分享这份测算（自定义公开字段）"
    },
    en: {
      page_title: "Freedom Pricer · FIRE Number & Savings Runway Calculator (112 Global Cities)",
      brand_title: "Freedom Pricer",
      brand_sub: "Your FIRE Target Capital & Years Your Savings Can Last",
      tab_calc: "Calculator",
      tab_compare: "A/B Compare",
      tab_optimize: "Tiers & Levers",
      tab_reports: "Benchmarks",
      btn_reset: "Reset",
      btn_glossary: "Guide",
      mode_target: "FIRE Target Capital",
      mode_runway: "Savings Runway Years",
      intro_guide_uncalc: "Review items 01–06 below, then click Calculate at the bottom to reveal your number.",
      intro_guide_calc: "All items calculated below. Tweak any parameter in 01–06 to recalculate.",
      quick_try_label: "3-sec try:",
      qt_current: "Calculate Current Plan",
      qt_dali: "Dali Rent Mode",
      qt_runway100: "1M CNY Runway",
      savings_label: "Current Liquid Savings",
      savings_slot: "Investable Capital",
      city_ref_prefix: "City Benchmark: ",
      city_caret_open: "Switch / Search City",
      city_caret_close: "Collapse",
      persona_prefix: "Quick Start:",
      persona_caret_open: "Pick a Preset",
      persona_caret_close: "Collapse",
      city_drawer_title: "City Cost-of-Living Reference",
      city_optional_badge: "Optional Benchmark · Skip Anytime",
      city_drawer_sub: "Covers 112 global & Chinese cities. Can't find yours? Enter any custom name using a tier baseline.",
      btn_skip_city_on: "Show City Benchmarks",
      btn_skip_city_off: "Skip Benchmark",
      city_search_ph: "Search 112 cities, e.g., Shanghai, Chiang Mai, Lisbon, Dallas...",
      persona_drawer_title: "Pick a Lifestyle Preset for Instant Simulation",
      persona_drawer_sub: "Includes solo & couple baselines. Click any card to populate and calculate.",
      s01_title: "Monthly Living Expenses",
      s01_scope_q: "Household size for this budget?",
      hh_solo: "Solo (1 Person)",
      hh_couple: "Couple / Household",
      s02_title: "Housing Plan",
      hm_own: "Own (Paid Off)",
      hm_buy: "Plan to Buy",
      hm_rent: "Long-Term Rent",
      s02_buy_label: "Home Purchase / Mortgage Payoff Budget",
      rm_months: "Exact Remaining Months",
      rm_invest: "Discounted with Yield",
      s03_title: "Children & Family Support",
      cs_18: "Through Age 18",
      cs_22: "Through College (22)",
      s03_edu_label: "Education Budget per Child",
      s03_mar_hint: "Optional down-payment / wedding support per child (can set 0)",
      s04_title: "Healthcare & Longevity Reserve",
      s04_sub: "Emergency medical & late-life care buffer (up to 10M+ CNY eq.)",
      s05_title: "Current Age & Life Expectancy",
      s05_sub: "Supports ages 12–85 and life expectancy up to 130",
      s05_cur_age_q: "Current Age (12–85)",
      s05_life_q: "Target Life Expectancy",
      s06_title: "Return Rate & Legacy Standard",
      btn_inline_glossary: "480x vs Die With Zero? 3-sec visual guide",
      fm_480: "480x Perpetual",
      fm_300: "300x (4% Rule)",
      s06_nom_label: "Expected Annual Nominal Return",
      s06_inf_label: "Expected Annual Inflation",
      calc_bar_title: "Ready with items 01–06:",
      btn_bar_reset: "Reset",
      btn_calc_initial: "Calculate & Reveal My Number",
      btn_calc_dirty: "Inputs Changed · Recalculate",
      btn_calc_recalc: "Recalculate",
      res_target_title: "Your FIRE Target Capital",
      res_runway_eyebrow: "Estimated Runway With Compound Yield",
      unit_wan: "10k CNY (~USD)",
      unit_year: "yrs",
      unit_cny_month: "CNY/mo",
      unit_wan_child: "10k CNY/child",
      fb_title: "Too high or too low? Test instant adjustments:",
      fb_undo: "Undo",
      btn_save_snapshot: "Save Snapshot",
      btn_jump_ab: "A/B Compare →",
      btn_jump_cities: "Compare 112 Cities →",
      fb_high_main: "Too High · Trim Budget",
      fb_high_sub: "Try lower spend / renting / Die With Zero",
      fb_low_main: "Too Conservative · Upgrade",
      fb_low_sub: "Add travel / healthcare buffer / perpetual principal",
      poster_cta_title: "Ready to Share? Print Your Freedom Tier Poster",
      poster_cta_sub: "3 editorial 3:4 templates with custom metrics & scannable QR share link",
      btn_open_poster: "Generate Freedom Poster",
      ab_title: "Plan A vs Plan B Side-by-Side Comparison",
      ab_sub: "Compare Tier-1 homeownership against slow-living cities or Die With Zero to see exact capital & years saved",
      ab_preset_sh_dali: "Shanghai Buy vs Dali Rent",
      ab_preset_dwz: "Perpetual vs Die at 85",
      ab_preset_nomad: "Tier-1 vs Chiang Mai",
      ab_preset_sync_a: "Load Main Calc into A",
      ab_plan_a: "Plan A · Baseline Path",
      ab_plan_b: "Plan B · Alternative Path",
      ab_lbl_city: "Benchmark City",
      ab_lbl_exp: "Monthly Spend (CNY/mo)",
      ab_lbl_housing: "Housing",
      ab_lbl_child: "Children",
      ab_lbl_formula: "Legacy / Yield Model",
      ab_btn_apply_a: "Apply Plan A to Calculator",
      ab_btn_apply_b: "Apply Plan B to Calculator",
      snap_title: "Freedom Progress Snapshots",
      snap_sub: "Stored locally in your browser to track capital growth and target changes over time",
      btn_record_snapshot: "Save Current Snapshot",
      opt_cities_title: "How Long Would Your Savings Last Across 112 Cities?",
      opt_ladder_title: "7 Freedom Runway Tiers",
      opt_ladder_btn: "Generate Poster",
      opt_lever_title: "One-Click Cost-Reduction Levers",
      rep_title: "2025–2026 Official Statistical Bulletins & World Bank CPI Sources",
      btn_dl_poster: "Save HD Poster (PNG)",
      btn_copy_tool: "Copy Clean Tool Link",
      btn_share_calc: "Share This Estimate",
      btn_share_calc_detail: "Share This Estimate (Choose Visible Fields)"
    }
  };

  function detectInitialLang() {
    try {
      if (typeof window !== "undefined" && window.location && window.location.search) {
        const ql = new URLSearchParams(window.location.search).get("lang");
        if (ql === "en" || ql === "zh") {
          try {
            localStorage.setItem(STORAGE_KEY, ql);
          } catch (_) {}
          return ql;
        }
      }
      if (typeof localStorage !== "undefined") {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved === "en" || saved === "zh") return saved;
      }
    } catch (_) {}
    return "zh";
  }

  let currentLang = detectInitialLang();

  function isEn() {
    return currentLang === "en";
  }

  function getLang() {
    return currentLang;
  }

  function setLang(lang) {
    currentLang = lang === "en" ? "en" : "zh";
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(STORAGE_KEY, currentLang);
      }
    } catch (_) {}
    applyStaticTranslations();
    return currentLang;
  }

  function toggleLang() {
    return setLang(currentLang === "zh" ? "en" : "zh");
  }

  function t(key) {
    const table = DICT[currentLang] || DICT.zh;
    if (Object.prototype.hasOwnProperty.call(table, key)) return table[key];
    return DICT.zh[key] || key;
  }

  function getGroupName(group) {
    if (!group) return "";
    if (!isEn()) return group.name;
    return GROUP_EN[group.id] || group.name;
  }

  function getCityName(city) {
    if (!city) return "";
    if (!isEn()) return city.name;
    if (CITY_EN[city.id]) return CITY_EN[city.id];
    return String(city.id || city.name)
      .replace(/_/g, " ")
      .replace(/\b[a-z]/g, (ch) => ch.toUpperCase());
  }

  function formatUsdShort(cnyAmount) {
    const usd = cnyAmount / FX_RATE;
    if (Math.abs(usd) >= 1e6) return `$${(usd / 1e6).toFixed(2)}M`;
    if (Math.abs(usd) >= 1000) return `$${Math.round(usd / 1000)}k`;
    return `$${Math.round(usd).toLocaleString()}`;
  }

  function formatWan(wan) {
    const n = Number(wan) || 0;
    if (!isEn()) return `¥${n.toFixed(1)} 万`;
    return `${formatUsdShort(n * 10000)} (¥${Math.round(n)}w)`;
  }

  function formatMonthly(cny) {
    const n = Math.round(Number(cny) || 0);
    if (!isEn()) return `¥${n.toLocaleString()}/月`;
    return `$${Math.round(n / FX_RATE).toLocaleString()}/mo`;
  }

  function applyStaticTranslations() {
    if (typeof document === "undefined") return;
    document.documentElement.lang = isEn() ? "en" : "zh-CN";
    document.title = t("page_title");
    const langBtn = document.getElementById("btn-lang-toggle");
    if (langBtn) {
      langBtn.textContent = isEn() ? "中文" : "EN";
      langBtn.setAttribute("aria-label", isEn() ? "Switch to Chinese" : "Switch to English");
    }
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.getAttribute("data-i18n");
      if (k) el.textContent = t(k);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const k = el.getAttribute("data-i18n-placeholder");
      if (k) el.setAttribute("placeholder", t(k));
    });
  }

  window.FREEDOM_I18N = {
    FX_RATE,
    isEn,
    getLang,
    setLang,
    toggleLang,
    t,
    getGroupName,
    getCityName,
    formatUsdShort,
    formatWan,
    formatMonthly,
    applyStaticTranslations
  };
})();
