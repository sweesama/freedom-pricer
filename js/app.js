/**
 * 自由标价器 · 交互、测算与三套专业平面海报引擎
 * 1. 温润纸墨 + 单一朱砂语义色体系（告别红绿撞色与 AI 模板装饰）
 * 2. 签名物件「人生自由刻度尺」与「先说人话，再给数」排印层级
 * 3. Step 00 可选城市参考（支持一键跳过） + Step 01~06 精装账本设置区
 * 4. 长期租房按「余生剩余租住月数」直观计算（支持切换理财折现）
 * 5. 子女教育支持「18岁成人 / 22岁大学毕业」+ 婚嫁/买房/彩礼/嫁妆可选项（可设为0）
 * 6. 医疗上限 1000 万；年龄 12~85 岁，预期寿命 13~130 岁（支持仅差 1 岁）
 * 7. 三套 3:4 平面海报（自由日报 / 典藏集换卡 / 留白朱印签）：支持自选显隐项、换一句、真竖排导出 & 扫码引流
 */

window.FREEDOM_SHARE_CONFIG = {
  brandName: "自由标价器",
  searchKeyword: "自由标价器",
  productionUrl: "https://ziyouce.com/", // 主域名：导出海报二维码与工具分享链接永久指向正式站
  miniProgramAppId: "", // 预留微信小程序 AppID 接口口子
  miniProgramPath: "/pages/index/index",
  appUniversalLink: "", // 预留 App Universal Link 接口口子
  getBaseUrl() {
    if (this.productionUrl && this.productionUrl.trim()) {
      return this.productionUrl.trim();
    }
    return window.location.origin + window.location.pathname;
  },
  getToolUrl() {
    return this.getBaseUrl();
  },
  getDefaultCalcShareSelection(state) {
    const opts = (state && state.posterOptions) || {};
    return {
      includePlan: opts.showTarget !== false,
      includeMeta: opts.showMeta !== false,
      includeSavings: Boolean(opts.showSavings)
    };
  },
  analyzeCalcShareSelection(state, selection) {
    const s = state || {};
    const sel = selection || this.getDefaultCalcShareSelection(s);
    const includePlan = Boolean(sel.includePlan);
    const includeMeta = Boolean(sel.includeMeta);
    const includeSavings = Boolean(sel.includeSavings);

    const housingMode = s.housingMode || "buy";
    const formulaMode = s.formulaMode || "xiaolin_480";
    const requiresMetaForTarget = housingMode === "rent" || formulaMode === "die_with_zero";
    const canReproduceTarget = includePlan && (includeMeta || !requiresMetaForTarget);
    const canReproduceRunway = includePlan && includeSavings && (includeMeta || !requiresMetaForTarget);
    const canShare = canReproduceTarget;

    let cityLabel = "跳过城市（仅自定义金额）";
    if (s.customCityName && s.customCityName.trim()) {
      cityLabel = s.customCityName.trim();
    } else if (!s.isCitySkipped) {
      if (window.FreedomCalculator && typeof window.FreedomCalculator.findCity === "function") {
        cityLabel = window.FreedomCalculator.findCity(s.groupId, s.cityId).city.name;
      } else {
        cityLabel = s.cityId || "chengdu";
      }
    }

    let housingDesc = "自有已付清住房";
    if (housingMode === "buy") {
      housingDesc = `购房/还清 ${Number(s.housePriceWan ?? 0)} 万`;
    } else if (housingMode === "rent") {
      housingDesc = `长期租房 ¥${Number(s.monthlyRent ?? 0).toLocaleString()}/月`;
    }
    const hhLabel = s.householdType === "couple" ? "2人/家庭" : "1人";
    const childCount = Number(s.childCount ?? 0);
    const childDesc =
      childCount > 0
        ? `${childCount}个孩子（教育 ${Number(s.childCostWan ?? 0)}万${Number(s.childMarriageWan ?? 0) > 0 ? `+婚嫁${Number(s.childMarriageWan)}万` : ""}）`
        : "0个孩子";
    const formulaDesc =
      formulaMode === "die_with_zero"
        ? "花光本金模式"
        : formulaMode === "rule_300"
        ? "300倍4%法则"
        : formulaMode === "custom"
        ? `自定义(${Number(s.customNominalReturn ?? 4.5)}%-${Number(s.customInflation ?? 2.0)}%)`
        : "480倍永续";

    const planSummary = `${hhLabel} · 月支 ¥${Number(s.monthlyExpense ?? 0).toLocaleString()} · ${housingDesc} · ${childDesc} · 医疗 ${Number(s.medicalReserveWan ?? 40)} 万 · ${formulaDesc}`;
    const ageVal = Number(s.currentAge ?? 35);
    const lifeVal = Number(s.lifeExpectancy ?? 85);
    const metaSummary = `${cityLabel} · ${ageVal} 岁 → 预期 ${lifeVal} 岁`;
    const savingsSummary = `当前存款 ¥${Number(s.currentSavingsWan ?? 0)} 万`;

    const visibleFields = [];
    const excludedFields = [];
    if (includePlan) visibleFields.push(`生活开支与账本方案（${planSummary}）`);
    else excludedFields.push("生活开支与账本方案（月支出、住房、子女、医疗、收益模式）");

    if (includeMeta) visibleFields.push(`城市与年龄预期（${metaSummary}）`);
    else excludedFields.push("城市名称、当前年龄与预期寿命");

    if (includeSavings) visibleFields.push(`当前存款本金（${savingsSummary}）`);
    else excludedFields.push("当前存款本金（具体存款额）");

    let statusLevel = "full";
    let statusTitle = "可完整复现当前测算";
    let statusDesc = "对方打开链接后可还原目标本金与可躺平年数。";

    if (!includePlan) {
      statusLevel = "blocked";
      statusTitle = "无法复现测算：缺少生活开支与账本方案";
      statusDesc = "你隐藏或取消了核心账本参数，接收方无法算出目标金额。我们不会悄悄补填隐藏字段；请勾选上方「生活开支与账本方案」，或改用「复制工具链接」。";
    } else if (!includeMeta && requiresMetaForTarget) {
      statusLevel = "blocked";
      statusTitle = "无法完整复现当前测算：缺少当前年龄与预期寿命";
      statusDesc = `你当前使用「${housingMode === "rent" ? "长期租房按余生月数计算" : "预期寿命花光本金模式"}」，目标金额依赖年龄与寿命跨度。因你隐藏了城市与年龄字段，系统不会悄悄写入链接；请勾选「城市与年龄预期」，或改用干净工具链接。`;
    } else if (!includeSavings && !includeMeta) {
      statusLevel = "partial";
      statusTitle = "部分复现：可算自由标价，不暴露你的城市、年龄与存款";
      statusDesc = "接收方仅看到生活开支基准与总标价（页面城市按跳过显示），看不到你的存款与年龄，可自己填写存款测能躺平几年。";
    } else if (!includeSavings) {
      statusLevel = "partial";
      statusTitle = "仅复现「自由标价」与生活方案（不带入你的存款）";
      statusDesc = "因你的存款字段处于隐藏/未勾选状态，接收方打开后存款显示为 0 需自行填写，无法看到你的存款额与真实可躺平年数。";
    } else if (!includeMeta) {
      statusLevel = "partial";
      statusTitle = "可复现目标与可躺平年数（已脱敏城市与年龄）";
      statusDesc = "链接不会携带你的城市与年龄，接收方将基于脱敏坐标查看方案与本金可躺平年数。";
    }

    return {
      includePlan,
      includeMeta,
      includeSavings,
      requiresMetaForTarget,
      canShare,
      canReproduceTarget,
      canReproduceRunway,
      planSummary,
      metaSummary,
      savingsSummary,
      visibleFields,
      excludedFields,
      statusLevel,
      statusTitle,
      statusDesc
    };
  },
  buildCalcShareUrl(state, selection) {
    const analysis = this.analyzeCalcShareSelection(state, selection);
    if (!analysis.canShare) return "";

    const base = this.getBaseUrl();
    const params = new URLSearchParams();
    params.set("v", "2");

    if (analysis.includeMeta) {
      if (state.customCityName && state.customCityName.trim()) {
        params.set("cn", state.customCityName.trim());
        if (state.cityId) params.set("c", state.cityId);
      } else if (state.isCitySkipped) {
        params.set("skip", "1");
      } else if (state.cityId) {
        params.set("c", state.cityId);
      }
      params.set("age", state.currentAge ?? 35);
      params.set("life", state.lifeExpectancy ?? 85);
    }

    if (state.householdType === "couple") params.set("hh", "couple");
    const allowRunwayMode = analysis.includeSavings && state.coreMode === "runway";
    if (allowRunwayMode) params.set("m", "runway");

    if (state.formulaMode && state.formulaMode !== "xiaolin_480") {
      params.set("fm", state.formulaMode);
      if (state.formulaMode === "custom") {
        params.set("nom", state.customNominalReturn ?? 4.5);
        params.set("inf", state.customInflation ?? 2.0);
      }
    }
    params.set("exp", state.monthlyExpense ?? 8000);
    params.set("hm", state.housingMode || "buy");
    if ((state.housingMode || "buy") === "buy") params.set("hp", state.housePriceWan ?? 0);
    if (state.housingMode === "rent") {
      params.set("rt", state.monthlyRent ?? 0);
      if (state.rentCalcMode === "invest") params.set("rm", "invest");
    }
    params.set("cc", state.childCount ?? 0);
    if ((state.childCount ?? 0) > 0) {
      if (state.childEduStage === "age18") params.set("cs", "age18");
      params.set("ce", state.childCostWan ?? 0);
      if ((state.childMarriageWan ?? 0) > 0) params.set("cm", state.childMarriageWan);
    }
    if ((state.medicalReserveWan ?? 40) !== 40) {
      params.set("med", state.medicalReserveWan ?? 0);
    }

    if (analysis.includeSavings) {
      params.set("sav", state.currentSavingsWan ?? 0);
    }

    return `${base}#share=${params.toString()}`;
  }
};

(function () {
  const DATA = window.FREEDOM_DATA;
  const CALC = window.FreedomCalculator;
  const STORAGE_KEY = "freedom_pricer_state_v11";

  const DEFAULT_STATE = {
    isCalculated: false,
    coreMode: "target", // "target" | "runway"
    householdType: "solo", // "solo" | "couple"
    activePersona: "",
    groupId: "cn_new_tier1",
    cityId: "chengdu",
    customCityName: "",
    isCitySkipped: false,
    monthlyExpense: 8000,
    housingMode: "buy",
    housePriceWan: 200,
    monthlyRent: 3000,
    rentCalcMode: "months", // "months" | "invest"
    childCount: 1,
    childEduStage: "age22", // "age18" | "age22"
    childCostWan: 62,
    childMarriageWan: 0,
    marriagePanelOpen: false,
    medicalReserveWan: 40,
    currentAge: 35,
    lifeExpectancy: 85,
    formulaMode: "xiaolin_480",
    customNominalReturn: 4.5,
    customInflation: 2.0,
    currentSavingsWan: 80,
    roastIdx: 0,
    posterStyle: "daily_paper", // "daily_paper" | "trading_card" | "blank_vertical"
    compareRegionId: "cn_retire_town",
    compareCitySpecs: [
      { groupId: "cn_tier1", cityId: "shanghai" },
      { groupId: "cn_new_tier1", cityId: "chengdu" },
      { groupId: "cn_retire_town", cityId: "dali" },
      { groupId: "asia_nomad", cityId: "chiangmai" },
      { groupId: "cn_retire_town", cityId: "hegang" }
    ],
    posterOptions: {
      showRunway: true,
      showTarget: true,
      showBeat: true,
      showMeta: true,
      showSavings: false
    }
  };

  let state = JSON.parse(JSON.stringify(DEFAULT_STATE));
  let lastResult = null;
  let toastTimer = null;
  let calcAnimRaf = null;
  let calcTickerTimers = [];
  let prevStateSnapshot = null;
  let feedbackMode = ""; // "" | "cut" | "upgrade"
  let prevFeedbackMode = "";
  let activeDrawer = ""; // "" | "city" | "persona"
  const TAB_ORDER = ["calc", "compare", "optimize", "reports"];
  let currentTab = "calc";
  let posterQrMode = "tool"; // "tool" | "calc"
  let posterCustomQrUrl = "";
  let shareCalcSelection = null;
  let generatedCalcShareUrl = "";
  const SNAPSHOT_KEY = "freedom_pricer_snapshots_v1";
  let snapshots = [];
  let abState = {
    a: { groupId: "cn_tier1", cityId: "shanghai", monthlyExpense: 12000, housingMode: "buy", childCount: 1, formulaMode: "xiaolin_480" },
    b: { groupId: "cn_retire_town", cityId: "dali", monthlyExpense: 4800, housingMode: "rent", childCount: 0, formulaMode: "die_with_zero" }
  };
  const I18N = window.FREEDOM_I18N || {
    isEn: () => false,
    t: (k) => k,
    getGroupName: (g) => (g ? g.name : ""),
    getCityName: (c) => (c ? c.name : ""),
    formatWan: (w) => `¥${Number(w || 0).toFixed(1)} 万`,
    formatMonthly: (m) => `¥${Math.round(Number(m || 0)).toLocaleString()}/月`,
    applyStaticTranslations: () => {},
    toggleLang: () => "zh"
  };
  let isDirty = false;
  let isMotionInitialized = false;
  let lastRevealedTargetWan = 0;
  let lastRevealedRunwayYears = 0;
  let communityStats = null;
  let lastTrackedCalcSig = "";

  const CANVAS_SERIF = "'Noto Serif SC', 'Source Han Serif SC', 'Songti SC', 'STZhongsong', 'STSong', Georgia, serif";
  const CANVAS_DISPLAY_NUM = "'Playfair Display', 'Georgia', serif";
  const CANVAS_SANS = "'Inter', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Noto Sans SC', sans-serif";
  const POSTER_PLATE_CACHE = new Map();

  function loadPosterPlateImage(src) {
    if (POSTER_PLATE_CACHE.has(src)) return POSTER_PLATE_CACHE.get(src);
    const p = new Promise((resolve) => {
      try {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
      } catch (_) {
        resolve(null);
      }
    });
    POSTER_PLATE_CACHE.set(src, p);
    return p;
  }

  function drawGuillocheWaves(ctx, x, y, w, h, strokeStyle = "rgba(214, 184, 118, 0.14)") {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = 0.85;
    for (let i = 0; i < 16; i++) {
      ctx.beginPath();
      const baseY = y + h * 0.25 + i * 16;
      for (let px = x - 10; px <= x + w + 10; px += 12) {
        const t = (px - x) / w;
        const wy =
          baseY +
          Math.sin(t * Math.PI * 2.2 + i * 0.34) * 34 +
          Math.cos(t * Math.PI * 4.4 - i * 0.2) * 14;
        if (px === x - 10) ctx.moveTo(px, wy);
        else ctx.lineTo(px, wy);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function updateCaretLabel(caretEl, text, isOpen) {
    if (!caretEl) return;
    const textNode = caretEl.querySelector(".caret-text");
    if (textNode) {
      textNode.textContent = text;
    } else {
      caretEl.textContent = text;
    }
    caretEl.classList.toggle("is-open", Boolean(isOpen));
  }

  function resetPosterQrToTool(silent = true) {
    const wasCalc = posterQrMode === "calc";
    posterQrMode = "tool";
    posterCustomQrUrl = "";
    if (!silent && wasCalc) {
      showToast("海报显隐项已变更，海报二维码已自动切回「仅分享工具」");
    }
  }

  function getActivePosterQrUrl() {
    if (posterQrMode === "calc" && posterCustomQrUrl) {
      return posterCustomQrUrl;
    }
    return window.FREEDOM_SHARE_CONFIG.getToolUrl();
  }

  function markDirtyIfCalculated() {
    resetPosterQrToTool(true);
    generatedCalcShareUrl = "";
    if (state.isCalculated) {
      isDirty = true;
    }
  }

  function showToast(message) {
    if (window.MotionUI && typeof window.MotionUI.showToast === "function") {
      window.MotionUI.showToast(message);
      return;
    }
    const el = document.getElementById("toast-banner");
    if (!el) return;
    el.textContent = message;
    el.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove("show");
    }, 2400);
  }

  function setDisclosure(el, isOpen, opts = {}) {
    if (!el) return;
    if (window.MotionUI && typeof window.MotionUI.setDisclosure === "function") {
      window.MotionUI.setDisclosure(el, isOpen, opts);
      return;
    }
    el.style.display = isOpen ? opts.display || "block" : "none";
  }

  function setMetricDisplay(el, value, opts = {}) {
    if (!el) return;
    if (opts.isText) {
      if (window.MotionUI && typeof window.MotionUI.setPlainMetric === "function") {
        window.MotionUI.setPlainMetric(el, String(value));
      } else {
        el.textContent = String(value);
      }
      return;
    }
    if (window.MotionUI && typeof window.MotionUI.setFlowMetric === "function") {
      window.MotionUI.setFlowMetric(el, value, opts);
      return;
    }
    const decimals = Number.isInteger(opts.decimals) ? opts.decimals : 1;
    el.textContent = Number(value).toFixed(decimals);
  }

  function openModalSafe(modal) {
    if (!modal) return;
    if (window.MotionUI && typeof window.MotionUI.openModal === "function") {
      window.MotionUI.openModal(modal);
    } else {
      modal.classList.add("open");
    }
  }

  function closeModalSafe(modal) {
    if (!modal) return;
    if (window.MotionUI && typeof window.MotionUI.closeModal === "function") {
      window.MotionUI.closeModal(modal);
    } else {
      modal.classList.remove("open");
    }
  }

  function clearCalcAnimation() {
    if (calcAnimRaf) {
      cancelAnimationFrame(calcAnimRaf);
      calcAnimRaf = null;
    }
    calcTickerTimers.forEach((t) => clearTimeout(t));
    calcTickerTimers = [];
    const ticker = document.getElementById("hero-calc-ticker");
    if (ticker) ticker.style.display = "none";
  }

  function saveStateToStorage() {
    try {
      if (typeof localStorage === "undefined") return;
      const toSave = { ...state };
      delete toSave.roastIdx;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch (_) {
      // ignore storage quota/private mode errors
    }
  }

  function loadStateFromStorage() {
    try {
      if (typeof localStorage === "undefined") return;
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return;
      Object.assign(state, parsed);
      state.isCalculated = Boolean(parsed.isCalculated);
      state.householdType = parsed.householdType === "couple" ? "couple" : "solo";
      state.customCityName = typeof parsed.customCityName === "string" ? parsed.customCityName : "";
      state.currentAge = Math.max(12, Math.min(85, Number(state.currentAge) || 35));
      state.lifeExpectancy = Math.max(
        state.currentAge + 1,
        Math.min(130, Number(state.lifeExpectancy) || 85)
      );
      if (parsed.posterOptions && typeof parsed.posterOptions === "object") {
        state.posterOptions = { ...DEFAULT_STATE.posterOptions, ...parsed.posterOptions };
      }
      if (state.cityId) {
        const found = CALC.findCity(state.groupId, state.cityId);
        state.groupId = found.group.id;
        state.cityId = found.city.id;
      }
    } catch (_) {
      // ignore corrupted localStorage
    }
  }

  function resetStateToDefault() {
    clearCalcAnimation();
    resetPosterQrToTool(true);
    generatedCalcShareUrl = "";
    prevStateSnapshot = null;
    feedbackMode = "";
    prevFeedbackMode = "";
    activeDrawer = "";
    isDirty = false;
    lastRevealedTargetWan = 0;
    lastRevealedRunwayYears = 0;
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.removeItem(STORAGE_KEY);
      }
      if (window.location.search && window.history && window.history.replaceState) {
        window.history.replaceState(null, "", window.location.pathname);
      }
    } catch (_) {
      // ignore
    }
    state = JSON.parse(JSON.stringify(DEFAULT_STATE));
    const searchInput = document.getElementById("city-search-input");
    const clearBtn = document.getElementById("btn-clear-city-search");
    const searchRes = document.getElementById("city-search-results");
    if (searchInput) searchInput.value = "";
    if (clearBtn) clearBtn.style.display = "none";
    if (searchRes) searchRes.style.display = "none";
    syncInputsFromState();
    updateAll();
    window.scrollTo({ top: 0, behavior: "smooth" });
    showToast("已恢复默认悬念状态");
  }

  function refreshDataFreshnessLabels() {
    const meta = DATA.dataMeta || { yearLabel: "2025–2026", lastUpdated: "2026-12-14" };
    const reportsEl = document.getElementById("reports-data-freshness");
    const footerEl = document.getElementById("footer-data-freshness");
    if (reportsEl) {
      reportsEl.textContent = `基准版本：${meta.yearLabel}（最近更新 ${meta.lastUpdated}）· 支持每年自动同步世界银行 CPI`;
    }
    if (footerEl) {
      const countTxt =
        communityStats && Number(communityStats.totalCalcs) > 0
          ? ` · 已累计 ${Number(communityStats.totalCalcs).toLocaleString()} 次匿名测算`
          : "";
      footerEl.textContent = `自由标价器 · 参考数据源自国家统计局及各地 ${meta.yearLabel} 统计公报与世界银行 CPI（${meta.lastUpdated}）${countTxt}`;
    }
  }

  function computeEmpiricalPercentile(value, hist, bounds, isTopBucket = false) {
    if (!Array.isArray(hist) || !Array.isArray(bounds) || hist.length === 0) return null;
    const total = hist.reduce((s, n) => s + (Number(n) || 0), 0);
    if (total <= 0) return null;
    if (isTopBucket) {
      return Number(Math.min(99.6, Math.max(50, ((total - (Number(hist[hist.length - 1]) || 0) * 0.5) / total) * 100)).toFixed(1));
    }
    let idx = 0;
    const maxNumericIdx = Math.min(bounds.length - 1, hist.length - 1);
    for (let i = 0; i <= maxNumericIdx; i++) {
      idx = i;
      if (value <= bounds[i]) break;
    }
    let below = 0;
    for (let i = 0; i < idx; i++) {
      below += Number(hist[i]) || 0;
    }
    const bucketCount = Number(hist[idx]) || 0;
    const prevBound = idx === 0 ? 0 : bounds[idx - 1];
    const currBound = bounds[idx];
    const frac = currBound > prevBound ? Math.max(0, Math.min(1, (value - prevBound) / (currBound - prevBound))) : 0.5;
    const pct = ((below + bucketCount * frac) / total) * 100;
    return Number(Math.min(99.5, Math.max(4.5, pct)).toFixed(1));
  }

  function applyCommunityPercentile(res) {
    if (!res || !res.rankInfo || !communityStats || Number(communityStats.totalCalcs) < 50) return;
    const n = Number(communityStats.totalCalcs);
    const weight = Math.min(1, (n - 50) / 150);
    const prevRunwayPct = res.rankInfo.beatRunwayPct;
    const prevAmbitionPct = res.rankInfo.beatAmbitionPct;

    const empRunway = computeEmpiricalPercentile(
      res.runway.investYears,
      communityStats.runwayHist,
      communityStats.runwayBounds,
      Boolean(res.runway.isPerpetual)
    );
    if (empRunway !== null) {
      res.rankInfo.beatRunwayPct = Number(
        (res.rankInfo.beatRunwayPct * (1 - weight) + empRunway * weight).toFixed(1)
      );
    }

    const empTarget = computeEmpiricalPercentile(
      res.totalWan,
      communityStats.targetHist,
      communityStats.targetBounds,
      false
    );
    if (empTarget !== null) {
      res.rankInfo.beatAmbitionPct = Number(
        (res.rankInfo.beatAmbitionPct * (1 - weight) + empTarget * weight).toFixed(1)
      );
    }

    // 同步金句文案内的击败率数字，杜绝「卡片 78.2% vs 正文 89.3%」前后矛盾
    if (Array.isArray(res.rankInfo.roasts)) {
      const oldR = `${prevRunwayPct}%`;
      const newR = `${res.rankInfo.beatRunwayPct}%`;
      const oldA = `${prevAmbitionPct}%`;
      const newA = `${res.rankInfo.beatAmbitionPct}%`;
      res.rankInfo.roasts = res.rankInfo.roasts.map((q) => {
        if (!q || typeof q !== "object") return q;
        let hl = String(q.headline || "");
        let tx = String(q.text || "");
        if (oldR !== newR) {
          hl = hl.split(oldR).join(newR);
          tx = tx.split(oldR).join(newR);
        }
        if (oldA !== newA) {
          hl = hl.split(oldA).join(newA);
          tx = tx.split(oldA).join(newA);
        }
        return { ...q, headline: hl, text: tx };
      });
    }

    res.rankInfo.liveSampleCount = n;
  }

  async function loadCommunityStats() {
    try {
      if (typeof fetch !== "function" || (window.location.protocol !== "http:" && window.location.protocol !== "https:")) {
        return;
      }
      const resp = await fetch("/api/stats", { cache: "no-cache" });
      if (!resp.ok) return;
      const data = await resp.json();
      if (!data || typeof data.totalCalcs !== "number") return;
      communityStats = data;
      refreshDataFreshnessLabels();
      if (state.isCalculated) {
        updateAll({ suppressHeroNumberSync: true });
      }
    } catch (_) {
      // ignore offline/network errors cleanly
    }
  }

  const GA_SAFE_KEYS = new Set(["coreMode", "posterStyle", "shareMode", "isPerpetual"]);

  function trackTelemetryEvent(type, extra = {}) {
    try {
      if (typeof window.gtag === "function") {
        const gaExtra = {};
        Object.keys(extra || {}).forEach((k) => {
          if (GA_SAFE_KEYS.has(k) && extra[k] !== undefined && extra[k] !== null) {
            gaExtra[k] = extra[k];
          }
        });
        window.gtag("event", `fp_${type}`, gaExtra);
      }
      if (typeof fetch !== "function" || (window.location.protocol !== "http:" && window.location.protocol !== "https:")) {
        return;
      }
      fetch("/api/stats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, ...extra }),
        keepalive: true
      })
        .then((r) => (r && r.ok ? r.json() : null))
        .then((json) => {
          if (json && json.summary && typeof json.summary.totalCalcs === "number") {
            communityStats = json.summary;
            refreshDataFreshnessLabels();
          }
        })
        .catch(() => {});
    } catch (_) {
      // never interrupt user flow
    }
  }

  function registerServiceWorkerSafe() {
    try {
      if (
        typeof navigator !== "undefined" &&
        "serviceWorker" in navigator &&
        (window.location.protocol === "https:" || window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")
      ) {
        window.addEventListener("load", () => {
          navigator.serviceWorker.register("sw.js").catch(() => {});
        });
      }
    } catch (_) {
      // ignore
    }
  }

  async function loadRemoteBenchmarks() {
    try {
      if (typeof fetch !== "function" || window.location.protocol === "file:") return;
      const resp = await fetch("data/benchmarks.json", { cache: "no-cache" });
      if (!resp.ok) return;
      const bm = await resp.json();
      if (!bm || typeof bm !== "object") return;
      const factor = Number(bm.cpiAdjustmentFactor) || 1.0;
      const overrides = bm.cityOverrides && typeof bm.cityOverrides === "object" ? bm.cityOverrides : {};
      const shouldScale = factor > 0.7 && factor < 2.5 && Math.abs(factor - 1.0) >= 0.005;

      DATA.dataMeta = {
        yearLabel: bm.yearLabel || "2025–2026",
        lastUpdated: bm.lastUpdated || "2026-12-14",
        cpiAdjustmentFactor: factor
      };

      if (!DATA._cpiApplied && (shouldScale || Object.keys(overrides).length > 0)) {
        DATA._cpiApplied = true;
        DATA.locationGroups.forEach((g) => {
          g.cities.forEach((c) => {
            if (shouldScale) {
              if (Number.isFinite(c.monthlyExpense)) {
                c.monthlyExpense = Math.round((c.monthlyExpense * factor) / 50) * 50;
              }
              if (Number.isFinite(c.monthlyRent)) {
                c.monthlyRent = Math.round((c.monthlyRent * factor) / 50) * 50;
              }
              if (Number.isFinite(c.statPerCapita)) {
                c.statPerCapita = Math.round((c.statPerCapita * factor) / 50) * 50;
              }
              if (Number.isFinite(c.housePriceWan) && c.housePriceWan > 0) {
                c.housePriceWan = Math.round(c.housePriceWan * factor);
              }
              if (Number.isFinite(c.childCostWan) && c.childCostWan > 0) {
                c.childCostWan = Math.round(c.childCostWan * factor);
              }
              if (Number.isFinite(c.medicalReserveWan) && c.medicalReserveWan > 0) {
                c.medicalReserveWan = Math.round(c.medicalReserveWan * factor);
              }
            }
            if (overrides[c.id] && typeof overrides[c.id] === "object") {
              Object.assign(c, overrides[c.id]);
            }
          });
        });
        renderCityDropdowns();
        renderPersonas();
        updateAll();
      }

      refreshDataFreshnessLabels();
    } catch (_) {
      // ignore offline or fetch errors gracefully
    }
  }

  function init() {
    loadStateFromStorage();
    const shareInfo = loadStateFromUrlParams();
    const loadedFromShare = Boolean(shareInfo && shareInfo.loaded);
    renderPersonas();
    renderCityDropdowns();
    renderCompareCitySelect();
    renderAllCitiesRunwayGroupSelect();
    renderSavingsPresets();
    renderExpensePresets();
    renderHousePresets();
    renderRentPresets();
    renderChildCostPresets();
    renderMarriagePresets();
    renderMedicalPresets();
    renderAuthoritativeReports();
    populateABCitySelects();
    syncABInputs();
    loadSnapshots();
    I18N.applyStaticTranslations();
    refreshDataFreshnessLabels();
    bindEvents();
    syncInputsFromState();
    updateAll();
    renderABCompare();
    renderSnapshots();
    if (window.MotionUI && typeof window.MotionUI.init === "function") {
      window.MotionUI.init();
    }
    isMotionInitialized = true;
    loadRemoteBenchmarks();
    loadCommunityStats();
    registerServiceWorkerSafe();
    if (loadedFromShare) {
      lastRevealedTargetWan = lastResult ? lastResult.totalWan : 0;
      lastRevealedRunwayYears = lastResult ? lastResult.runway.investYears : 0;
      showToast(
        shareInfo.hasSavings
          ? "已载入分享方案，下方可直接查看结果与微调"
          : "已载入分享的生活方案（未附带对方存款，填写自己的存款即可测算可躺平年数）"
      );
      setTimeout(() => {
        document.getElementById("result-stage")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 160);
    } else if (!loadedFromShare && window.__FP_PUBLIC_PRESET__) {
      const pubPreset = window.__FP_PUBLIC_PRESET__;
      window.__FP_PUBLIC_PRESET__ = null;
      const found = CALC.findCity("", pubPreset.cityId);
      if (found && found.city) {
        state.groupId = found.group.id;
        state.cityId = found.city.id;
        state.customCityName = "";
        state.isCitySkipped = false;
        state.monthlyExpense = found.city.monthlyExpense;
        state.housePriceWan = found.city.housePriceWan;
        state.monthlyRent = found.city.monthlyRent;
        state.childCostWan = found.city.childCostWan;
        state.medicalReserveWan = found.city.medicalReserveWan;
        syncInputsFromState();
        updateAll();
        if (pubPreset.tab === "compare") {
          abState.b.groupId = found.group.id;
          abState.b.cityId = found.city.id;
          abState.b.monthlyExpense = found.city.monthlyExpense;
          abState.b.housingMode = "rent";
          abState.b.childCount = 0;
          abState.b.formulaMode = "die_with_zero";
          syncABInputs();
          switchMainTab("compare");
          renderABCompare();
        } else if (pubPreset.tab === "optimize") {
          switchMainTab("optimize");
        } else if (pubPreset.auto === "1") {
          runCalculateAnimation({ noScroll: true });
          showToast(`已载入「${found.city.name}」统计公报基准并完成测算`);
        }
      }
    } else if (state.isCalculated && lastResult) {
      lastRevealedTargetWan = lastResult.totalWan;
      lastRevealedRunwayYears = lastResult.runway.investYears;
    }
  }

  // 解析分享链接参数还原配置（优先读取 head 剥离前的缓存或 #share=，优先级高于 localStorage，且绝不伪造未分享的隐私字段）
  function loadStateFromUrlParams() {
    try {
      let rawParamStr = "";
      if (window.__FP_INCOMING_SHARE__ && typeof window.__FP_INCOMING_SHARE__.raw === "string") {
        rawParamStr = window.__FP_INCOMING_SHARE__.raw;
        window.__FP_INCOMING_SHARE__ = null;
      } else if (window.location.hash && window.location.hash.startsWith("#share=") && window.location.hash.length > 7) {
        rawParamStr = window.location.hash.slice(7);
      } else if (window.location.search) {
        rawParamStr = window.location.search.replace(/^\?/, "");
      }

      if (!rawParamStr) return { loaded: false };

      const sp = new URLSearchParams(rawParamStr);
      if (!sp.has("exp") && !sp.has("sav") && !sp.has("c") && !sp.has("skip") && !sp.has("cn") && !sp.has("v")) {
        return { loaded: false };
      }

      try {
        const lang = new URLSearchParams(window.location.search).get("lang");
        const cleanSearch = lang === "en" || lang === "zh" ? `?lang=${lang}` : "";
        const cleanRel = `${window.location.pathname || "/"}${cleanSearch}`;
        if (window.history && window.history.replaceState && (window.location.hash || (window.location.search && window.location.search !== cleanSearch))) {
          window.history.replaceState(null, "", cleanRel);
        }
      } catch (_) {}

      state = JSON.parse(JSON.stringify(DEFAULT_STATE));
      state.isCalculated = true;
      const parseNum = (v, fallback) =>
        v !== null && v !== "" && Number.isFinite(Number(v)) ? Number(v) : fallback;

      const hasMeta = sp.has("c") || sp.has("cn") || sp.has("age") || sp.has("life") || sp.has("skip");
      if (sp.get("cn")) {
        state.customCityName = sp.get("cn").slice(0, 24);
      }

      if (sp.get("skip") === "1" || (!sp.has("c") && !sp.has("cn"))) {
        state.isCitySkipped = true;
        if (!sp.get("cn")) state.customCityName = "";
      } else if (sp.get("c")) {
        const found = CALC.findCity(sp.get("g") || "", sp.get("c"));
        state.groupId = found.group.id;
        state.cityId = found.city.id;
        state.isCitySkipped = false;
      }

      if (sp.get("hh") === "couple") {
        state.householdType = "couple";
      }

      const fmode = sp.get("fm");
      if (["xiaolin_480", "rule_300", "die_with_zero", "custom"].includes(fmode)) {
        state.formulaMode = fmode;
      }
      if (sp.has("nom")) {
        state.customNominalReturn = Math.max(1.5, Math.min(12.0, parseNum(sp.get("nom"), 4.5)));
      }
      if (sp.has("inf")) {
        state.customInflation = Math.max(0.0, Math.min(8.0, parseNum(sp.get("inf"), 2.0)));
      }

      if (sp.has("exp")) state.monthlyExpense = Math.max(0, parseNum(sp.get("exp"), 8000));

      const hm = sp.get("hm");
      if (hm === "buy" || hm === "rent" || hm === "own_paid") state.housingMode = hm;
      else if (hm === "owned") state.housingMode = "own_paid";
      if (sp.has("hp")) state.housePriceWan = Math.max(0, parseNum(sp.get("hp"), 0));
      if (sp.has("rt")) state.monthlyRent = Math.max(0, parseNum(sp.get("rt"), 0));

      const rm = sp.get("rm");
      if (rm === "months" || rm === "invest") state.rentCalcMode = rm;

      if (sp.has("cc")) {
        state.childCount = Math.max(0, Math.min(20, Math.round(parseNum(sp.get("cc"), 0))));
      }
      const cs = sp.get("cs");
      if (cs === "age18" || cs === "age22") state.childEduStage = cs;
      if (sp.has("ce")) state.childCostWan = Math.max(0, parseNum(sp.get("ce"), 0));
      if (sp.has("cm")) {
        state.childMarriageWan = Math.max(0, parseNum(sp.get("cm"), 0));
        if (state.childMarriageWan > 0) state.marriagePanelOpen = true;
      }
      if (sp.has("med")) state.medicalReserveWan = Math.max(0, parseNum(sp.get("med"), 40));

      if (sp.has("age")) {
        state.currentAge = Math.max(12, Math.min(85, Math.round(parseNum(sp.get("age"), 35))));
      }
      if (sp.has("life")) {
        state.lifeExpectancy = Math.max(
          state.currentAge + 1,
          Math.min(130, Math.round(parseNum(sp.get("life"), 85)))
        );
      } else if (state.lifeExpectancy <= state.currentAge) {
        state.lifeExpectancy = Math.min(130, state.currentAge + 1);
      }

      const hasSavings = sp.has("sav");
      if (hasSavings) {
        state.currentSavingsWan = Math.max(0, parseNum(sp.get("sav"), 0));
        const mode = sp.get("m");
        if (mode === "target" || mode === "runway") state.coreMode = mode;
      } else {
        state.currentSavingsWan = 0;
        state.coreMode = "target";
      }

      state.activePersona = "";
      return { loaded: true, hasSavings, hasMeta };
    } catch (_) {
      return { loaded: false };
    }
  }

  function renderPersonas() {
    const container = document.getElementById("persona-grid");
    container.innerHTML = DATA.personas
      .map((p) => {
        const computedTotal = Math.round(CALC.compute(p.config).totalWan);
        return `
        <button type="button" class="grid-tile-btn persona-tile-btn ${state.activePersona === p.id ? "active" : ""}" data-persona="${p.id}">
          <div class="tile-head-row">
            <span class="tile-title">${p.name}</span>
            <span class="tile-people-badge">${p.peopleLabel}</span>
          </div>
          <span class="tile-scene">${p.sceneDesc}</span>
          <span class="tile-sub tabular-nums">约 ${computedTotal.toLocaleString()}万</span>
        </button>`;
      })
      .join("");
  }

  function renderCityDropdowns() {
    const groupSelect = document.getElementById("group-select");
    const citySelect = document.getElementById("city-select");

    groupSelect.innerHTML = DATA.locationGroups
      .map((g) => {
        const gName = I18N.getGroupName(g);
        const unitLabel = I18N.isEn()
          ? `${g.cities.length} cities`
          : g.id === "cn_tier_fallback"
          ? `${g.cities.length}档`
          : `代表样本 ${g.cities.length} 城`;
        return `<option value="${g.id}" ${state.groupId === g.id ? "selected" : ""}>${gName} (${unitLabel})</option>`;
      })
      .join("");

    const activeGroup =
      DATA.locationGroups.find((g) => g.id === state.groupId) || DATA.locationGroups[1];

    citySelect.innerHTML = activeGroup.cities
      .map((c) => {
        const isSelected = state.cityId === c.id;
        const cName = I18N.getCityName(c);
        const desc = I18N.isEn()
          ? `${cName} — Spend ${I18N.formatMonthly(c.monthlyExpense)} · Home ${I18N.formatWan(c.housePriceWan)} · Rent ${I18N.formatMonthly(c.monthlyRent)}`
          : `${cName} — 参考月支 ¥${c.monthlyExpense.toLocaleString()} · 购房 ${c.housePriceWan}万 · 月租 ¥${c.monthlyRent.toLocaleString()}`;
        return `<option value="${c.id}" ${isSelected ? "selected" : ""}>${desc}</option>`;
      })
      .join("");
  }

  function renderCompareCitySelect() {
    const selectEl = document.getElementById("compare-city-select");
    if (!selectEl) return;
    selectEl.innerHTML =
      `<option value="">+ 选择任意城市加入对比</option>` +
      DATA.locationGroups
        .map((g) => {
          const opts = g.cities
            .map(
              (c) =>
                `<option value="${g.id}::${c.id}">${c.name}（月支 ¥${c.monthlyExpense.toLocaleString()}）</option>`
            )
            .join("");
          return `<optgroup label="${g.name}">${opts}</optgroup>`;
        })
        .join("");
  }

  function renderAllCitiesRunwayGroupSelect() {
    const selectEl = document.getElementById("all-cities-runway-group");
    if (!selectEl) return;
    selectEl.innerHTML = DATA.locationGroups
      .map(
        (g) => `
      <option value="${g.id}" ${state.compareRegionId === g.id ? "selected" : ""}>
        查看：${g.name}（共 ${g.cities.length} 座城市）
      </option>
    `
      )
      .join("");
  }

  function renderPresetPills(containerId, list, dataAttr) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = list
      .map(
        (p) => `
      <button type="button" class="p-pill tabular-nums" ${dataAttr}="${p.value}">
        ${p.label}
      </button>
    `
      )
      .join("");
  }

  function renderSavingsPresets() {
    renderPresetPills("savings-presets", DATA.savingsPresets, "data-sav-val");
  }

  function renderExpensePresets() {
    renderPresetPills("expense-presets", DATA.expensePresets, "data-exp-val");
  }

  function renderHousePresets() {
    renderPresetPills("house-presets", DATA.housePresets, "data-house-val");
  }

  function renderRentPresets() {
    renderPresetPills("rent-presets", DATA.rentPresets, "data-rent-val");
  }

  function renderChildCostPresets() {
    renderPresetPills("child-cost-presets", DATA.childCostPresets, "data-childcost-val");
  }

  function renderMarriagePresets() {
    const container = document.getElementById("marriage-presets");
    if (!container) return;
    const { city } = CALC.findCity(state.groupId, state.cityId);
    const defs = CALC.getCityMarriageDefaults(city);
    const presets = [
      { label: "0万 暂不准备", value: 0 },
      { label: `${defs.dowry}万 女孩嫁妆参考`, value: defs.dowry },
      { label: `${defs.bride_down}万 彩礼+首付参考`, value: defs.bride_down },
      { label: `${defs.bride_full}万 彩礼+全款房`, value: defs.bride_full },
      { label: "300万 优渥成家基金", value: 300 }
    ];

    container.innerHTML = presets
      .map(
        (p) => `
      <button type="button" class="p-pill tabular-nums ${Number(state.childMarriageWan) === Number(p.value) ? "active" : ""}" data-marriage-val="${p.value}">
        ${p.label}
      </button>
    `
      )
      .join("");
  }

  function renderMedicalPresets() {
    renderPresetPills("medical-presets", DATA.medicalPresets, "data-med-val");
  }

  function renderAuthoritativeReports() {
    const container = document.getElementById("reports-list-container");
    container.innerHTML = DATA.authoritativeReports
      .map((rep) => {
        const tableHtml =
          rep.tableHeaders && rep.tableRows
            ? `
          <div class="doc-table-wrap tabular-nums">
            <table class="doc-table">
              <thead>
                <tr>
                  ${rep.tableHeaders.map((h) => `<th>${h}</th>`).join("")}
                </tr>
              </thead>
              <tbody>
                ${rep.tableRows
                  .map(
                    (row) => `
                  <tr>
                    ${row.map((cell) => `<td>${cell}</td>`).join("")}
                  </tr>
                `
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        `
            : "";

        return `
      <div class="report-card">
        <div class="report-top">
          <div>
            <div style="font-size:11.5px;font-weight:600;color:var(--ink-secondary);">${rep.institution} · ${rep.year}</div>
            <div style="font-size:14.5px;font-weight:600;color:var(--ink-primary);margin-top:2px;">${rep.reportTitle}</div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="source-doc-btn" data-open-report="${rep.id}">
              查看原表与下载数据
            </button>
            <a href="${rep.officialUrl}" target="_blank" rel="noopener noreferrer" class="source-doc-btn">
              访问官网
            </a>
          </div>
        </div>

        <div class="report-metrics-grid tabular-nums">
          ${rep.coreMetrics
            .map(
              (m) => `
            <div class="metric-box">
              <span class="metric-box-label">${m.label}</span>
              <span class="metric-box-val">${m.val}</span>
            </div>
          `
            )
            .join("")}
        </div>

        <div style="font-size:12px;color:var(--ink-secondary);margin-bottom:6px;">
          ${rep.summary}
        </div>

        ${tableHtml}
      </div>
    `;
      })
      .join("");
  }

  // 深炭墨纯色滑杆填充（暖纸石轨道 #E4E0D8）
  function updateAllSliderFills() {
    document.querySelectorAll(".clean-slider").forEach((slider) => {
      const min = parseFloat(slider.min) || 0;
      const max = parseFloat(slider.max) || 100;
      const val = parseFloat(slider.value) || 0;
      const pct = Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100));
      const fill = "#181715";
      const trackBg = "#E4E0D8";
      slider.style.background = `linear-gradient(90deg, ${fill} 0%, ${fill} ${pct}%, ${trackBg} ${pct}%, ${trackBg} 100%)`;
    });
  }

  function syncHelperDrawers(immediateMotion = false) {
    const cityDrawer = document.getElementById("city-drawer");
    const personaDrawer = document.getElementById("persona-drawer");
    const btnCityDrawer = document.getElementById("btn-toggle-city-drawer");
    const btnPersonaDrawer = document.getElementById("btn-toggle-persona-drawer");
    const cityCaret = document.getElementById("city-drawer-caret");
    const personaCaret = document.getElementById("persona-drawer-caret");
    const helperCityName = document.getElementById("helper-city-name");

    setDisclosure(cityDrawer, activeDrawer === "city", { immediate: immediateMotion });
    setDisclosure(personaDrawer, activeDrawer === "persona", { immediate: immediateMotion });
    if (btnCityDrawer) {
      btnCityDrawer.classList.toggle("active", activeDrawer === "city");
      btnCityDrawer.setAttribute("aria-expanded", String(activeDrawer === "city"));
    }
    if (btnPersonaDrawer) {
      btnPersonaDrawer.classList.toggle("active", activeDrawer === "persona");
      btnPersonaDrawer.setAttribute("aria-expanded", String(activeDrawer === "persona"));
    }
    updateCaretLabel(cityCaret, activeDrawer === "city" ? "收起" : "换城市 / 搜县城", activeDrawer === "city");
    updateCaretLabel(personaCaret, activeDrawer === "persona" ? "收起" : "选个现成模板", activeDrawer === "persona");
    if (helperCityName) {
      const { city } = CALC.findCity(state.groupId, state.cityId);
      helperCityName.textContent = state.customCityName
        ? state.customCityName
        : state.isCitySkipped
        ? "自己填 / 不参考"
        : city.name;
    }
  }

  function syncInputsFromState() {
    document.querySelectorAll("#core-mode-switch .core-mode-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.cmode === state.coreMode);
    });
    document.getElementById("hero-pane-target").style.display =
      state.coreMode === "target" ? "block" : "none";
    document.getElementById("hero-pane-runway").style.display =
      state.coreMode === "runway" ? "block" : "none";

    const immediateMotion = !isMotionInitialized;

    const introTarget = document.getElementById("intro-target-line");
    const introRunway = document.getElementById("intro-runway-line");
    const runwaySavBox = document.getElementById("runway-savings-box");
    if (introTarget) introTarget.style.display = state.coreMode === "target" ? "block" : "none";
    if (introRunway) introRunway.style.display = state.coreMode === "runway" ? "block" : "none";
    setDisclosure(runwaySavBox, state.coreMode === "runway", { immediate: immediateMotion });

    // 同步收起式辅助抽屉状态
    syncHelperDrawers(immediateMotion);

    document.querySelectorAll("#persona-grid .grid-tile-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.persona === state.activePersona);
    });

    const cityRefBody = document.getElementById("city-reference-body");
    const skipBtn = document.getElementById("btn-skip-city");
    if (cityRefBody && skipBtn) {
      cityRefBody.style.display = state.isCitySkipped ? "none" : "block";
      skipBtn.textContent = state.isCitySkipped ? "展开城市参考" : "不用参考，自己填";
      skipBtn.classList.toggle("dark", state.isCitySkipped);
    }

    renderCityDropdowns();

    // 01. 日常开销与人数口径
    document.querySelectorAll("#household-mode-group .seg-opt").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.hhtype === state.householdType);
    });
    document.getElementById("slider-expense").value = Math.min(100000, state.monthlyExpense);
    document.getElementById("input-expense").value = state.monthlyExpense;
    document.querySelectorAll("#expense-presets .p-pill").forEach((chip) => {
      chip.classList.toggle("active", Number(chip.dataset.expVal) === Number(state.monthlyExpense));
    });

    // 02. 居住方式
    document.querySelectorAll("#housing-mode-group .seg-opt").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.hmode === state.housingMode);
    });
    setDisclosure(document.getElementById("panel-housing-buy"), state.housingMode === "buy", {
      immediate: immediateMotion
    });
    setDisclosure(document.getElementById("panel-housing-rent"), state.housingMode === "rent", {
      immediate: immediateMotion
    });

    document.querySelectorAll("#rent-calc-mode-group .seg-opt").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.rcmode === state.rentCalcMode);
    });

    document.getElementById("slider-house-price").value = Math.min(5000, state.housePriceWan);
    document.getElementById("input-house-price").value = state.housePriceWan;
    document.querySelectorAll("#house-presets .p-pill").forEach((chip) => {
      chip.classList.toggle("active", Number(chip.dataset.houseVal) === Number(state.housePriceWan));
    });

    document.getElementById("slider-rent").value = Math.min(50000, state.monthlyRent);
    document.getElementById("input-rent").value = state.monthlyRent;
    document.querySelectorAll("#rent-presets .p-pill").forEach((chip) => {
      chip.classList.toggle("active", Number(chip.dataset.rentVal) === Number(state.monthlyRent));
    });

    // 03. 子女教育与成家婚嫁
    document.querySelectorAll("#child-count-grid .seg-opt").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.count) === Number(state.childCount));
    });
    document.getElementById("input-child-count").value = state.childCount;
    setDisclosure(document.getElementById("panel-child-cost"), state.childCount > 0, {
      immediate: immediateMotion
    });

    document.querySelectorAll("#child-stage-group .seg-opt").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.cstage === state.childEduStage);
    });

    document.getElementById("slider-child-cost").value = Math.min(500, state.childCostWan);
    document.getElementById("input-child-cost").value = state.childCostWan;
    document.querySelectorAll("#child-cost-presets .p-pill").forEach((chip) => {
      chip.classList.toggle("active", Number(chip.dataset.childcostVal) === Number(state.childCostWan));
    });

    document.getElementById("slider-child-marriage").value = Math.min(1000, state.childMarriageWan);
    document.getElementById("input-child-marriage").value = state.childMarriageWan;
    const isMarriageOpen = Boolean(state.marriagePanelOpen) || Number(state.childMarriageWan) > 0;
    const marriageBody = document.getElementById("marriage-ext-body");
    const toggleBtn = document.getElementById("btn-toggle-marriage-box");
    const toggleLbl = document.getElementById("marriage-toggle-label");
    const toggleArr = document.getElementById("marriage-toggle-arrow");
    setDisclosure(marriageBody, isMarriageOpen, { immediate: immediateMotion });
    if (toggleBtn) toggleBtn.setAttribute("aria-expanded", String(isMarriageOpen));
    if (toggleLbl) {
      toggleLbl.textContent =
        Number(state.childMarriageWan) > 0
          ? `+ 子女买房 / 彩礼 / 嫁妆支持（已选 +${state.childMarriageWan} 万/孩）`
          : `+ 选配子女买房 / 彩礼 / 嫁妆支持（可选，当前 0 万）`;
    }
    updateCaretLabel(toggleArr, isMarriageOpen ? "收起" : "展开", isMarriageOpen);
    renderMarriagePresets();

    // 04. 医疗储备
    document.getElementById("slider-medical").value = Math.min(1000, state.medicalReserveWan);
    document.getElementById("input-medical").value = state.medicalReserveWan;
    document.querySelectorAll("#medical-presets .p-pill").forEach((chip) => {
      chip.classList.toggle("active", Number(chip.dataset.medVal) === Number(state.medicalReserveWan));
    });

    // 05. 当前年龄与预期寿命
    document.getElementById("slider-current-age").value = state.currentAge;
    document.getElementById("lbl-current-age").textContent = `${state.currentAge} 岁`;
    document.getElementById("slider-life-exp").value = state.lifeExpectancy;
    document.getElementById("lbl-life-exp").textContent = `${state.lifeExpectancy} 岁`;

    // 06. 计算标准
    document.querySelectorAll("#engine-grid .seg-opt").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.fmode === state.formulaMode);
    });
    setDisclosure(document.getElementById("subpanel-custom"), state.formulaMode === "custom", {
      immediate: immediateMotion
    });

    document.getElementById("slider-custom-nom").value = state.customNominalReturn;
    document.getElementById("lbl-custom-nom").textContent = `${Number(state.customNominalReturn).toFixed(1)}%`;
    document.getElementById("slider-custom-inf").value = state.customInflation;
    document.getElementById("lbl-custom-inf").textContent = `${Number(state.customInflation).toFixed(1)}%`;

    // 存款输入与档位
    document.getElementById("slider-savings").value = Math.min(2000, state.currentSavingsWan);
    document.getElementById("input-savings").value = state.currentSavingsWan;
    document.querySelectorAll("#savings-presets .p-pill").forEach((chip) => {
      chip.classList.toggle("active", Number(chip.dataset.savVal) === Number(state.currentSavingsWan));
    });

    updateAllSliderFills();
    if (window.MotionUI && typeof window.MotionUI.syncAllSegmentedThumbs === "function") {
      window.MotionUI.syncAllSegmentedThumbs(immediateMotion);
    }
  }

  function updateActionBarAndStages(res) {
    const isCalc = Boolean(state.isCalculated);
    const introCard = document.getElementById("intro-card");
    const resultStage = document.getElementById("result-stage");
    const ageRangeEl = document.getElementById("intro-age-range");
    const savValEl = document.getElementById("intro-sav-val");
    const prevWanEl = document.getElementById("intro-preview-wan");
    const prevYearsEl = document.getElementById("intro-preview-years");
    const guideSubEl = document.getElementById("intro-guide-sub");

    if (introCard) introCard.classList.toggle("is-mystery", !isCalc);
    if (resultStage) resultStage.style.display = isCalc ? "block" : "none";
    if (ageRangeEl) ageRangeEl.textContent = `${res.currentAge} 岁到 ${res.lifeExpectancy} 岁`;
    if (savValEl) savValEl.textContent = `${res.runway.savingsWan} 万`;
    if (prevWanEl) {
      prevWanEl.textContent = isCalc ? `¥ ${res.totalWan.toFixed(1)} 万` : "¥ ? ? ? 万";
    }
    if (prevYearsEl) {
      prevYearsEl.textContent = !isCalc
        ? "? ? 年"
        : res.runway.isPerpetual
        ? "永久躺平"
        : `${res.runway.investYears.toFixed(1)} 年`;
    }
    if (guideSubEl) {
      guideSubEl.textContent = isCalc
        ? "已为你算清下方各项本金与自由度；修改下方 01–06 项可随时重新计算"
        : "按顺序确认下方 01–06 项，填完点击底部「开始计算」立即揭晓结果";
    }

    const barSummary = document.getElementById("calc-bar-summary");
    const btnReveal = document.getElementById("btn-calc-reveal");
    const statusDot = document.getElementById("calc-status-dot");
    if (statusDot) {
      statusDot.classList.toggle("is-synced", isCalc && !isDirty);
    }
    if (barSummary) {
      barSummary.textContent = res.oneLineSummary.replace("参考坐标：", "");
    }
    if (btnReveal) {
      let nextBtnText = "我选好了，开始计算并揭晓";
      if (!isCalc) {
        btnReveal.classList.remove("is-synced");
      } else if (isDirty) {
        nextBtnText = "参数已修改 · 重新计算看变化";
        btnReveal.classList.remove("is-synced");
      } else {
        nextBtnText = "重新计算";
        btnReveal.classList.add("is-synced");
      }
      if (btnReveal.textContent.trim() !== nextBtnText) {
        btnReveal.textContent = nextBtnText;
        if (isMotionInitialized) {
          window.MotionUI?.crossfadeElement(btnReveal);
        }
      }
    }
  }

  function renderFeedbackPanel(res) {
    const dock = document.getElementById("result-feedback-dock");
    const body = document.getElementById("feedback-panel-body");
    const undoBtn = document.getElementById("btn-undo-tune");
    const btnHigh = document.getElementById("btn-fb-too-high");
    const btnLow = document.getElementById("btn-fb-too-low");
    if (!dock || !body) return;

    dock.style.display = state.isCalculated ? "block" : "none";
    if (!state.isCalculated) return;

    if (undoBtn) {
      undoBtn.style.display = prevStateSnapshot ? "inline-block" : "none";
    }
    if (btnHigh) btnHigh.classList.toggle("active", feedbackMode === "cut");
    if (btnLow) btnLow.classList.toggle("active", feedbackMode === "upgrade");

    if (!feedbackMode) {
      prevFeedbackMode = "";
      setDisclosure(body, false, { display: "flex", immediate: !isMotionInitialized });
      return;
    }

    const modeChanged = feedbackMode !== prevFeedbackMode;
    prevFeedbackMode = feedbackMode;

    if (feedbackMode === "cut") {
      const cuts = res.levers || [];
      if (cuts.length === 0) {
        body.innerHTML = `<div style="font-size:12.5px;color:var(--ink-secondary);padding:6px;">当前预算已经很克制了；如需继续压缩门槛，试试顶部切换更低物价的城市或减少租房面积。</div>`;
        setDisclosure(body, true, { display: "flex", immediate: !isMotionInitialized });
        return;
      }
      body.innerHTML = cuts
        .slice(0, 4)
        .map(
          (lv, idx) => `
          <div class="feedback-action-card">
            <div class="feedback-action-info">
              <div class="feedback-action-title">${lv.title}</div>
              <div class="feedback-action-desc">${lv.desc}</div>
            </div>
            <button type="button" class="feedback-apply-btn" data-fb-kind="cut" data-fb-idx="${idx}">
              砍掉 -¥${lv.savedWan.toFixed(0)}万
            </button>
          </div>
        `
        )
        .join("");
    } else {
      const ups = res.upgradeLevers || [];
      body.innerHTML = ups
        .slice(0, 4)
        .map(
          (up, idx) => `
          <div class="feedback-action-card">
            <div class="feedback-action-info">
              <div class="feedback-action-title">${up.title}</div>
              <div class="feedback-action-desc">${up.desc}</div>
            </div>
            <button type="button" class="feedback-apply-btn" data-fb-kind="upgrade" data-fb-idx="${idx}">
              加上 +¥${up.addedWan.toFixed(0)}万
            </button>
          </div>
        `
        )
        .join("");
    }
    setDisclosure(body, true, { display: "flex", immediate: !isMotionInitialized });
    if (modeChanged && isMotionInitialized) {
      window.MotionUI?.animateStaggerList(body, ".feedback-action-card", 4);
    }
  }

  function applyQuickTune(kind, idx) {
    if (!lastResult) return;
    const list = kind === "cut" ? lastResult.levers : lastResult.upgradeLevers;
    const item = list && list[idx];
    if (!item || !item.actionPayload) return;

    const oldTargetWan = lastResult.totalWan;
    const oldRunwayYears = lastResult.runway.investYears;
    prevStateSnapshot = JSON.parse(JSON.stringify(state));

    state.activePersona = "";
    Object.assign(state, item.actionPayload);
    syncInputsFromState();
    runCalculateAnimation({ fromTargetWan: oldTargetWan, fromRunwayYears: oldRunwayYears });
    showToast(
      kind === "cut"
        ? `已试着精简该项目，省下约 ¥${item.savedWan.toFixed(0)} 万`
        : `已试着加厚该项品质预算，增配约 ¥${item.addedWan.toFixed(0)} 万`
    );
  }

  function runCalculateAnimation(options = {}) {
    clearCalcAnimation();
    const isFirstReveal = !state.isCalculated;
    state.isCalculated = true;
    isDirty = false;
    const fromTargetWan = Number.isFinite(options.fromTargetWan) ? options.fromTargetWan : 0;
    const fromRunwayYears = Number.isFinite(options.fromRunwayYears) ? options.fromRunwayYears : 0;
    const showDelta = fromTargetWan > 0 || fromRunwayYears > 0;

    updateAll({ suppressHeroNumberSync: true });
    const res = lastResult;
    if (!res) return;

    const calcSig = [
      state.cityId,
      Math.round(res.totalWan),
      Number(res.runway.investYears.toFixed(1)),
      res.runway.isPerpetual ? 1 : 0
    ].join("|");
    if (calcSig !== lastTrackedCalcSig) {
      lastTrackedCalcSig = calcSig;
      trackTelemetryEvent("calc", {
        cityId: state.cityId,
        coreMode: state.coreMode,
        targetWan: Math.round(res.totalWan),
        runwayYears: Number(res.runway.investYears.toFixed(1)),
        isPerpetual: Boolean(res.runway.isPerpetual)
      });
    }

    const resultStage = document.getElementById("result-stage");
    if (resultStage) {
      if (window.MotionUI && typeof window.MotionUI.choreographResultStage === "function") {
        window.MotionUI.choreographResultStage(resultStage, state.coreMode, isFirstReveal);
      }
      if (!options.noScroll) {
        resultStage.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }

    const ticker = document.getElementById("hero-calc-ticker");
    const targetAmtEl = document.getElementById("res-total-wan");
    const runwayAmtEl = document.getElementById("runway-years-num");
    const deltaHeroEl = document.getElementById("hero-delta-badge");
    const deltaRunwayEl = document.getElementById("runway-delta-badge");

    if (deltaHeroEl) deltaHeroEl.style.display = "none";
    if (deltaRunwayEl) deltaRunwayEl.style.display = "none";

    if (ticker) {
      const stages = [
        "正在汇总 01 日常开销（" + (state.householdType === "couple" ? "2人/家庭口径" : "1人口径") + "）…",
        "正在汇总 02 居住成本（" + res.breakdown[1].detail + "）…",
        "正在汇总 03 子女与成家 + 04 医疗养老安全垫…",
        "汇总完成：已揭晓你的自由标价与段位"
      ];
      ticker.style.display = "flex";
      ticker.innerHTML = `<span>${stages[0]}</span><span class="tabular-nums">Step 1/4</span>`;
      stages.forEach((msg, i) => {
        if (i === 0) return;
        const t = setTimeout(() => {
          if (ticker) {
            ticker.innerHTML = `<span>${msg}</span><span class="tabular-nums">Step ${i + 1}/4</span>`;
          }
        }, i * 165);
        calcTickerTimers.push(t);
      });
      const endT = setTimeout(() => {
        if (ticker) ticker.style.display = "none";
      }, 760);
      calcTickerTimers.push(endT);
    }

    const toTargetWan = res.totalWan;
    const toRunwayYears = res.runway.isPerpetual ? res.remainingLifeYears : res.runway.investYears;
    lastRevealedTargetWan = toTargetWan;
    lastRevealedRunwayYears = toRunwayYears;

    const finalizeBadgesAndRank = () => {
      document.querySelectorAll(".hero-rank-pill").forEach((pill) => {
        pill.classList.remove("reveal-pop");
        void pill.offsetWidth;
        pill.classList.add("reveal-pop");
      });

      if (showDelta) {
        const diffWan = toTargetWan - fromTargetWan;
        if (Math.abs(diffWan) >= 0.5 && deltaHeroEl) {
          deltaHeroEl.textContent = `${diffWan < 0 ? "" : "+"}${diffWan.toFixed(1)} 万`;
          deltaHeroEl.className = `hero-delta-badge ${diffWan < 0 ? "is-down" : "is-up"}`;
          deltaHeroEl.style.display = "inline-flex";
          window.MotionUI?.popDeltaBadge(deltaHeroEl);
        }
        const diffYears = toRunwayYears - fromRunwayYears;
        if (!res.runway.isPerpetual && Math.abs(diffYears) >= 0.1 && deltaRunwayEl) {
          deltaRunwayEl.textContent = `${diffYears > 0 ? "+" : ""}${diffYears.toFixed(1)} 年`;
          deltaRunwayEl.className = `hero-delta-badge ${diffYears > 0 ? "is-down" : "is-up"}`;
          deltaRunwayEl.style.display = "inline-flex";
          window.MotionUI?.popDeltaBadge(deltaRunwayEl);
        }
      }
    };

    if (window.MotionUI && typeof window.MotionUI.hasNumberFlow === "function" && window.MotionUI.hasNumberFlow()) {
      if (state.coreMode === "target") {
        setMetricDisplay(targetAmtEl, toTargetWan, {
          decimals: 1,
          fromValue: isFirstReveal ? 0 : fromTargetWan,
          animate: true
        });
        if (res.runway.isPerpetual) {
          setMetricDisplay(runwayAmtEl, "永久躺平", { isText: true });
        } else {
          setMetricDisplay(runwayAmtEl, toRunwayYears, { decimals: 1, animate: false });
        }
      } else {
        setMetricDisplay(targetAmtEl, toTargetWan, { decimals: 1, animate: false });
        if (res.runway.isPerpetual) {
          setMetricDisplay(runwayAmtEl, "永久躺平", { isText: true });
        } else {
          setMetricDisplay(runwayAmtEl, toRunwayYears, {
            decimals: 1,
            fromValue: isFirstReveal ? 0 : fromRunwayYears,
            animate: true
          });
        }
      }

      const badgeT = setTimeout(finalizeBadgesAndRank, 480);
      calcTickerTimers.push(badgeT);
      return;
    }

    const duration = 740;
    const startTs = performance.now();

    const stepFrame = (now) => {
      const progress = Math.min(1, (now - startTs) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);

      if (targetAmtEl && state.coreMode === "target") {
        const cur = fromTargetWan + (toTargetWan - fromTargetWan) * eased;
        setMetricDisplay(targetAmtEl, cur, { decimals: 1, animate: false });
      }
      if (runwayAmtEl && state.coreMode === "runway" && !res.runway.isPerpetual) {
        const curY = fromRunwayYears + (toRunwayYears - fromRunwayYears) * eased;
        setMetricDisplay(runwayAmtEl, curY, { decimals: 1, animate: false });
      }

      if (progress < 1) {
        calcAnimRaf = requestAnimationFrame(stepFrame);
      } else {
        calcAnimRaf = null;
        setMetricDisplay(targetAmtEl, toTargetWan, { decimals: 1, animate: false });
        if (res.runway.isPerpetual) {
          setMetricDisplay(runwayAmtEl, "永久躺平", { isText: true });
        } else {
          setMetricDisplay(runwayAmtEl, toRunwayYears, { decimals: 1, animate: false });
        }
        finalizeBadgesAndRank();
      }
    };
    calcAnimRaf = requestAnimationFrame(stepFrame);
  }

  function renderCitySearchResults(rawQuery) {
    const resBox = document.getElementById("city-search-results");
    const clearBtn = document.getElementById("btn-clear-city-search");
    if (!resBox) return;

    const q = (rawQuery || "").trim();
    if (clearBtn) clearBtn.style.display = q ? "inline-flex" : "none";
    if (!q) {
      resBox.style.display = "none";
      resBox.innerHTML = "";
      return;
    }

    const qLower = q.toLowerCase();
    const matches = [];
    DATA.locationGroups.forEach((g) => {
      g.cities.forEach((c) => {
        const hay = `${c.name} ${c.tag} ${g.name}`.toLowerCase();
        if (hay.includes(qLower)) {
          matches.push({ group: g, city: c });
        }
      });
    });

    const hasExactMatch = matches.some((m) => m.city.name === q);
    const matchHtml = matches
      .slice(0, 8)
      .map(
        (m) => `
      <button type="button" class="city-search-item" data-search-group="${m.group.id}" data-search-city="${m.city.id}">
        <span class="city-search-item-main">${m.city.name} <span style="font-weight:500;font-size:11.5px;color:var(--ink-muted);">· ${m.group.name}</span></span>
        <span class="city-search-item-sub">月支¥${m.city.monthlyExpense.toLocaleString()} · 购房${m.city.housePriceWan}万</span>
      </button>`
      )
      .join("");

    let fallbackHtml = "";
    if (!hasExactMatch) {
      const tierGroup = DATA.locationGroups.find((g) => g.id === "cn_tier_fallback");
      if (tierGroup) {
        const headerNote =
          matches.length === 0
            ? `<div style="font-size:11.5px;color:var(--ink-secondary);padding:6px 10px 4px;">未直接收录「${q}」，选一个最接近的城市能级自动代入：</div>`
            : `<div style="font-size:11.5px;color:var(--ink-secondary);padding:8px 10px 4px;border-top:1px solid var(--border-light);margin-top:4px;">或直接将「${q}」按以下全国通用能级代入：</div>`;
        fallbackHtml =
          headerNote +
          tierGroup.cities
            .map(
              (c) => `
          <button type="button" class="city-search-item" data-search-group="${tierGroup.id}" data-search-city="${c.id}" data-custom-city="${q.replace(/"/g, "&quot;")}">
            <span class="city-search-item-main">按「${q}」代入 · ${c.name}</span>
            <span class="city-search-item-sub">月支¥${c.monthlyExpense.toLocaleString()} · 购房${c.housePriceWan}万</span>
          </button>`
            )
            .join("");
      }
    }

    resBox.innerHTML = matchHtml + fallbackHtml;
    if (window.MotionUI && typeof window.MotionUI.animatePopover === "function") {
      window.MotionUI.animatePopover(resBox, Boolean(resBox.innerHTML));
    } else {
      resBox.style.display = resBox.innerHTML ? "block" : "none";
    }
  }

  function updateAll(opts = {}) {
    const res = CALC.compute(state);
    applyCommunityPercentile(res);
    lastResult = res;
    const isCalc = Boolean(state.isCalculated);
    const suppressHeroNumberSync = Boolean(opts.suppressHeroNumberSync);

    document.getElementById("tag-dwz-mult").textContent = `${res.dwzMult}倍花光`;

    const customPreview = CALC.calculateMultiplier({
      ...state,
      formulaMode: "custom"
    });
    document.getElementById("tag-custom-mult").textContent =
      state.formulaMode === "custom" ? `${customPreview.multiplier}倍` : "自定义";

    document.getElementById("badge-current-mult").textContent = res.multInfo.shortDesc;

    // 00：精简一行参考条
    const c = res.city;
    const customCityNote = state.customCityName
      ? ` · 已按「${state.customCityName}」套用该能级基准`
      : "";
    document.getElementById("city-snapshot-bar").innerHTML = `
      <div>
        <strong>${c.name}参考基准：</strong>
        统计局人均 ¥${(c.statPerCapita || Math.round(c.monthlyExpense * 0.65)).toLocaleString()}/月 ·
        舒适月支 ¥${c.monthlyExpense.toLocaleString()}/月 ·
        购房 ${c.housePriceWan}万 ·
        长租 ¥${c.monthlyRent.toLocaleString()}/月${customCityNote}
        <span style="opacity:0.75;">（${c.yearbookTitle || c.sourceNote}）</span>
      </div>
      <button type="button" class="source-doc-btn" id="btn-view-city-yearbook">
        查看统计公报原表
      </button>
    `;

    // =========================================
    // 渲染模式 A：财富自由需要多少钱（未点计算前保持悬念问号）
    // =========================================
    document.getElementById("res-mode-badge").textContent = res.multInfo.modeLabel;
    document.getElementById("res-summary-line").textContent = isCalc
      ? res.oneLineSummary
      : `当前已选：${res.oneLineSummary.replace("参考坐标：", "")}（选完点击计算揭晓）`;

    const paletteColors = ["#181715", "#C8432B", "#78736B", "#C5C0B6"];
    if (!isCalc) {
      document.getElementById("hero-human-verdict").textContent =
        "选好下方生活账本后点击「开始计算」，揭晓你的真实自由标价";
      setMetricDisplay(document.getElementById("res-total-wan"), "? ? ?", { isText: true });
      document.getElementById("hero-target-rank-lvl").textContent = "段位";
      document.getElementById("hero-target-rank-text").textContent = "待揭晓 · 点击计算解锁段位";
      const deltaHeroEl = document.getElementById("hero-delta-badge");
      if (deltaHeroEl) deltaHeroEl.style.display = "none";

      document.getElementById("res-prop-bar").innerHTML = paletteColors
        .map((clr) => `<div class="prop-seg" style="width:25%;background:${clr};opacity:0.25;"></div>`)
        .join("");

      document.getElementById("res-prop-legend").innerHTML = res.breakdown
        .map(
          (item, idx) => `
        <div class="legend-cell">
          <div class="legend-left">
            <span class="dot" style="background:${paletteColors[idx]};"></span>
            <span>${item.name}</span>
          </div>
          <span class="legend-val tabular-nums">待计算</span>
        </div>
      `
        )
        .join("");
    } else {
      document.getElementById("hero-human-verdict").textContent = res.rankInfo.humanTargetVerdict;
      if (!suppressHeroNumberSync) {
        setMetricDisplay(document.getElementById("res-total-wan"), res.totalWan, {
          decimals: 1,
          animate: isMotionInitialized
        });
      }
      document.getElementById("hero-target-rank-lvl").textContent = "目标段位";
      document.getElementById("hero-target-rank-text").textContent = res.rankInfo.ambitionRank.title;

      document.getElementById("res-prop-bar").innerHTML = res.breakdown
        .map(
          (item, idx) => `
        <div class="prop-seg" data-seg-idx="${idx}" style="width:${Math.max(item.amountWan > 0 ? 3 : 0, item.pct)}%;background:${paletteColors[idx]};"></div>
      `
        )
        .join("");

      document.getElementById("res-prop-legend").innerHTML = res.breakdown
        .map(
          (item, idx) => `
        <div class="legend-cell" data-seg-idx="${idx}">
          <div class="legend-left">
            <span class="dot" style="background:${paletteColors[idx]};"></span>
            <span>${item.name}</span>
          </div>
          <span class="legend-val tabular-nums">${item.amountWan.toFixed(0)}万</span>
        </div>
      `
        )
        .join("");
    }

    // =========================================
    // 渲染模式 B：现有存款能躺平多少年 + 签名「人生自由刻度尺」
    // =========================================
    const rw = res.runway;
    const rRank = res.rankInfo.runwayRank;

    if (!isCalc) {
      document.getElementById("runway-end-badge").textContent = "待计算揭晓";
      document.getElementById("runway-human-verdict").textContent =
        "填写手头存款与下方开销后点击「开始计算」，测测你能体面躺多久";
      document.getElementById("hero-runway-rank-lvl").textContent = "Lv.?";
      document.getElementById("hero-runway-rank-text").textContent = "待揭晓 · 点击计算解锁段位";
      setMetricDisplay(document.getElementById("runway-years-num"), "? ?", { isText: true });
      document.getElementById("runway-years-unit").textContent = "年";
      document.getElementById("runway-summary-line").textContent =
        `当前存款 ${rw.savingsWan} 万 · 预计每月总开销 ¥${rw.monthlyBurn.toLocaleString()}，点选下方「开始计算」揭晓天数与全国击败率`;
      const deltaRunwayEl = document.getElementById("runway-delta-badge");
      if (deltaRunwayEl) deltaRunwayEl.style.display = "none";
    } else {
      document.getElementById("runway-end-badge").textContent = rw.endDateText;
      document.getElementById("runway-human-verdict").textContent = res.rankInfo.humanRunwayVerdict;
      document.getElementById("hero-runway-rank-lvl").textContent = rRank.level;
      document.getElementById("hero-runway-rank-text").textContent = rRank.title;

      if (rw.isPerpetual) {
        setMetricDisplay(document.getElementById("runway-years-num"), "永久躺平", { isText: true });
        document.getElementById("runway-years-unit").textContent = "本金永不枯竭";
        document.getElementById("runway-summary-line").textContent =
          `现有 ${rw.savingsWan} 万每月产生 ¥${rw.firstMonthInterest.toLocaleString()} 净利息，已完全覆盖你的月开销（¥${rw.monthlyBurn.toLocaleString()}）· 击败全国 ${res.rankInfo.beatRunwayPct}% 同龄人`;
      } else {
        if (!suppressHeroNumberSync) {
          setMetricDisplay(document.getElementById("runway-years-num"), rw.investYears, {
            decimals: 1,
            animate: isMotionInitialized
          });
        }
        document.getElementById("runway-years-unit").textContent = "年";
        document.getElementById("runway-summary-line").textContent =
          `精确折合 ${rw.yearsText} · 相比不理财干花多撑 ${rw.bonusYears} 年（${rw.bonusDays.toLocaleString()}天）· 躺平实力击败全国 ${res.rankInfo.beatRunwayPct}% 同龄人`;
      }
    }

    const scopeNoteEl = document.getElementById("runway-scope-note");
    if (scopeNoteEl) {
      const hasBigOneTime =
        (state.housingMode === "buy" && Number(state.housePriceWan) > 0) ||
        Number(state.childCount) > 0 ||
        Number(state.medicalReserveWan) > 0;
      if (isCalc && hasBigOneTime) {
        scopeNoteEl.textContent =
          "口径说明：此躺平年数按当前月度日常与租房支出滚动测算，未扣除一次性购房、子女教育或医疗储备大额支出。";
        scopeNoteEl.style.display = "block";
      } else {
        scopeNoteEl.style.display = "none";
      }
    }

    // 渲染签名物件「人生自由刻度尺」
    const pastPctRuler = Math.max(4, Math.min(88, Math.round((res.currentAge / res.lifeExpectancy) * 100)));
    const runwaySpanYears = rw.isPerpetual
      ? res.remainingLifeYears
      : Math.min(res.remainingLifeYears, rw.investYears);
    const runwayPctRuler = !isCalc
      ? 0
      : rw.isPerpetual
      ? Math.max(0, 100 - pastPctRuler)
      : Math.max(0, Math.min(100 - pastPctRuler, Math.round((runwaySpanYears / res.lifeExpectancy) * 100)));
    const rulerStatusText = !isCalc
      ? "待计算揭晓可躺平跨度"
      : rw.isPerpetual
      ? `利息全覆盖 · 直通 ${res.lifeExpectancy} 岁+`
      : rw.isLifeCovered
      ? `100% 覆盖余生至 ${res.lifeExpectancy} 岁`
      : `覆盖余生 ${rw.lifeCoveragePct}% · 躺至 ${rw.layFlatUntilAge} 岁`;

    document.getElementById("hero-life-ruler").innerHTML = `
      <div class="freedom-ruler-head">
        <span>人生自由刻度尺（0岁 至 预期寿命 ${res.lifeExpectancy} 岁）</span>
        <span class="freedom-ruler-badge">${rulerStatusText}</span>
      </div>
      <div class="ruler-track-wrap">
        <div class="ruler-seg-past" style="width:${pastPctRuler}%;" title="已走过 ${res.currentAge} 年"></div>
        <div class="ruler-seg-runway ${isCalc && (rw.isPerpetual || rw.isLifeCovered) ? "full-cover" : ""}" style="width:${runwayPctRuler}%;" title="可躺平时间段">
          ${isCalc && rw.savingsWan > 0 && !rw.isPerpetual && !rw.isLifeCovered ? `<span class="ruler-end-pin" title="存款耗尽岁数"></span>` : ""}
        </div>
      </div>
      <div class="ruler-ticks" aria-hidden="true"></div>
      <div class="ruler-axis-labels">
        <span>0 岁起点</span>
        <span>当前 <strong>${res.currentAge} 岁</strong></span>
        <span style="color:var(--accent-vermilion);font-weight:700;">
          ${isCalc ? `可躺至 ${rw.isPerpetual ? `${res.lifeExpectancy} 岁+` : `${rw.layFlatUntilAge} 岁`}` : "计算后标出终点"}
        </span>
        <span>预期 ${res.lifeExpectancy} 岁</span>
      </div>
    `;

    document.getElementById("runway-metrics-grid").innerHTML = `
      <div class="legend-cell">
        <span class="legend-left">每月总支出</span>
        <span class="legend-val tabular-nums">¥${rw.monthlyBurn.toLocaleString()}</span>
      </div>
      <div class="legend-cell">
        <span class="legend-left">首月理财补贴</span>
        <span class="legend-val tabular-nums">${isCalc ? `+¥${rw.firstMonthInterest.toLocaleString()}` : "待计算"}</span>
      </div>
      <div class="legend-cell">
        <span class="legend-left">可躺到几岁</span>
        <span class="legend-val tabular-nums">${!isCalc ? "待计算" : rw.isPerpetual ? `${res.lifeExpectancy}岁+` : `${rw.layFlatUntilAge} 岁`}</span>
      </div>
      <div class="legend-cell">
        <span class="legend-left">不理财硬花</span>
        <span class="legend-val tabular-nums">${isCalc ? `${rw.rawYears} 年` : "待计算"}</span>
      </div>
    `;

    document.getElementById("runway-city-compare").innerHTML = rw.cityRunwayList
      .map((item) => {
        const isCurrent = !state.isCitySkipped && state.cityId === item.cityId;
        return `
        <button type="button" class="grid-tile-btn ${isCurrent ? "active" : ""}" data-jump-group="${item.groupId}" data-jump-city="${item.cityId}">
          <span class="tile-title">${item.name}</span>
          <span class="tile-sub tabular-nums">${isCalc ? item.label : "点计算后对比"}</span>
        </button>
      `;
      })
      .join("");

    // =========================================
    // 更新下方 01~05 账本小计与时间轴（未计算时显示「待计算」）
    // =========================================
    const [bDaily, bHousing, bChild, bMed] = res.breakdown;
    const dailyPerDay = Math.round(state.monthlyExpense / 30);
    const dailyAmount = dailyPerDay.toLocaleString();
    const renting = state.housingMode === "rent";
    document.getElementById("hint-daily").textContent = I18N.isEn()
      ? `¥${dailyAmount}/day · ${renting ? "Exclude rent. Enter it under Housing." : "Includes food, utilities and building fees."}`
      : `${res.householdScope} · 日均 ¥${dailyAmount} · ${renting ? "不含房租，请在住房栏单独填写" : "含餐饮、物业和水电"}`;
    document.getElementById("subtotal-daily").textContent = isCalc
      ? `本金 ${bDaily.amountWan.toFixed(0)}万`
      : "待计算";

    if (state.housingMode === "own_paid") {
      document.getElementById("hint-housing").textContent = "已有无贷住房（物业水电已算在第 01 项）";
    } else if (state.housingMode === "buy") {
      document.getElementById("hint-housing").textContent = "一次性购房或还清房贷预算";
      document.getElementById("subtotal-housing-buy").textContent = isCalc
        ? `计入本金 ${bHousing.amountWan.toFixed(0)}万`
        : "待计算";
    } else {
      const mUsed = res.rentMonthsUsed;
      document.getElementById("hint-housing").textContent =
        state.rentCalcMode === "invest"
          ? `从 ${res.currentAge} 岁租到 ${res.lifeExpectancy} 岁（理财折现 ${mUsed} 个月）`
          : `从 ${res.currentAge} 岁租到 ${res.lifeExpectancy} 岁（共 ${res.remainingLifeYears} 年 / ${res.remainingLifeMonths} 个月）`;
      document.getElementById("rent-formula-label").textContent =
        state.rentCalcMode === "invest"
          ? `边理财边付租折算：月租 ¥${Number(state.monthlyRent).toLocaleString()} × ${mUsed}个月`
          : `从 ${res.currentAge} 岁住到 ${res.lifeExpectancy} 岁（共 ${res.remainingLifeYears} 年 / ${res.remainingLifeMonths} 个月）`;
      document.getElementById("subtotal-housing-rent").textContent = isCalc
        ? `${mUsed}个月共 ${bHousing.amountWan.toFixed(1)}万`
        : "待计算";
    }

    if (state.childCount === 0) {
      document.getElementById("hint-child").textContent = "无子女支出（+0万）";
    } else {
      const stageTxt = state.childEduStage === "age18" ? "至18岁" : "至22岁毕业";
      const marTxt = state.childMarriageWan > 0 ? ` + 成家 ${state.childMarriageWan}万/孩` : "";
      document.getElementById("hint-child").textContent = isCalc
        ? `共 ${state.childCount} 孩(${stageTxt}) ${state.childCostWan}万/孩${marTxt}，共 ${bChild.amountWan.toFixed(0)}万`
        : `共 ${state.childCount} 孩(${stageTxt}) ${state.childCostWan}万/孩${marTxt}`;
      document.getElementById("subtotal-child").textContent = isCalc
        ? `教育 ${state.childCostWan}万/孩`
        : "待计算";
      document.getElementById("subtotal-child-marriage").textContent = isCalc
        ? state.childMarriageWan > 0
          ? `成家 +${state.childMarriageWan}万/孩`
          : "当前 +0万/孩"
        : "待计算";
    }

    document.getElementById("subtotal-medical").textContent = isCalc
      ? bMed.amountWan > 0
        ? `备用 ${bMed.amountWan.toFixed(0)}万`
        : "未单列"
      : "待计算";

    document.getElementById("subtotal-lifespan").textContent =
      `现年 ${res.currentAge} 岁 → 预期 ${res.lifeExpectancy} 岁（余生 ${res.remainingLifeYears} 年）`;

    const gapPct = Math.max(0, 100 - pastPctRuler - runwayPctRuler);
    const dwzCalloutHtml = !isCalc
      ? ""
      : state.formulaMode === "die_with_zero"
      ? `
      <div class="dwz-Banner">
        <div style="font-size:12.5px;color:var(--ink-primary);">
          当前已开启 <strong>「活到 ${res.lifeExpectancy} 岁本金刚好花光」</strong> 模式（日常乘数 ${res.dwzMult} 倍），相比 480 倍永续模式已省下 <strong>¥${res.savedByDwzWan.toFixed(1)} 万元</strong>。
        </div>
      </div>
    `
      : res.savedByDwzWan >= 5
      ? `
      <div class="dwz-Banner">
        <div style="font-size:12.5px;color:var(--ink-primary);">
          <strong>寿命精算提示：</strong>如果不要求“本金永流传”，而是设定在 <strong>${res.lifeExpectancy} 岁时刚好把钱花光</strong>，你的自由目标可从 <strong>${res.totalWan.toFixed(1)} 万</strong> 降至 <strong>${res.dwzTotalWan.toFixed(1)} 万</strong>（少奋斗 <strong>¥${res.savedByDwzWan.toFixed(1)} 万</strong>）。
        </div>
        <button type="button" class="source-doc-btn" id="btn-quick-switch-dwz">
          切换为 ${res.lifeExpectancy} 岁花光模式
        </button>
      </div>
    `
      : "";

    const lifeTimelineBox = document.getElementById("life-timeline-box");
    if (lifeTimelineBox) {
      lifeTimelineBox.style.display = isCalc ? "block" : "none";
      if (isCalc) {
        lifeTimelineBox.innerHTML = `
          <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--ink-secondary);flex-wrap:wrap;gap:6px;">
            <span>0岁 — 已走过 <strong>${res.currentAge} 年</strong></span>
            <span style="color:var(--ink-primary);font-weight:600;">
              现有 ${rw.savingsWan} 万存款可躺平 <strong>${rw.isPerpetual ? `${res.remainingLifeYears} 年+（直达${res.lifeExpectancy}岁）` : `${rw.investYears} 年（躺到 ${rw.layFlatUntilAge} 岁）`}</strong>
            </span>
            <span>预期终点 <strong>${res.lifeExpectancy} 岁（余生 ${res.remainingLifeYears} 年）</strong></span>
          </div>
          <div class="life-bar-track">
            <div class="life-seg-past" style="width:${pastPctRuler}%;" title="已走过 ${res.currentAge} 年"></div>
            <div class="life-seg-runway" style="width:${runwayPctRuler}%;" title="现有存款可覆盖 ${runwaySpanYears.toFixed(1)} 年"></div>
            <div class="life-seg-gap" style="width:${gapPct}%;" title="剩余人生待覆盖跨度"></div>
          </div>
          ${dwzCalloutHtml}
        `;
      }
    }

    renderFeedbackPanel(res);
    updateActionBarAndStages(res);
    renderAllCitiesRunwayGrid(res);
    renderRankLadder(res.rankInfo.runwayRank);
    renderLevers(res.levers);
    renderRuler(res.totalWan);
    updateAllSliderFills();
    saveStateToStorage();
  }

  function renderAllCitiesRunwayGrid(res) {
    const grid = document.getElementById("all-cities-runway-grid");
    const savLabel = document.getElementById("opt-savings-label");
    if (!grid) return;
    if (savLabel) savLabel.textContent = state.currentSavingsWan;

    const grp =
      DATA.locationGroups.find((g) => g.id === state.compareRegionId) || DATA.locationGroups[3];
    const savingsYuan = Math.max(0, Number(state.currentSavingsWan) || 0) * 10000;
    const rMonthly = (res.multInfo.realReturnPct / 100) / 12;

    grid.innerHTML = grp.cities
      .map((c) => {
        const item = CALC.calcSingleCityRunway(c, grp.id, savingsYuan, rMonthly, state.housingMode);
        const isCurrent = !state.isCitySkipped && state.cityId === c.id;
        return `
        <button type="button" class="grid-tile-btn ${isCurrent ? "active" : ""}" data-jump-group="${grp.id}" data-jump-city="${c.id}">
          <span class="tile-title">${c.name}</span>
          <span class="tile-sub tabular-nums">${item.label}</span>
        </button>
      `;
      })
      .join("");
  }

  function renderRankLadder(currentRunwayRank) {
    const container = document.getElementById("rank-ladder-list");
    container.innerHTML = DATA.runwayRanks
      .slice()
      .reverse()
      .map((rk) => {
        const isCurrent = rk.level === currentRunwayRank.level;
        return `
        <div class="benchmark-row rank-ladder-row ${isCurrent ? "active-user" : ""}">
          <div>
            <div class="rank-ladder-head">
              <span class="rank-lvl-badge">${rk.level}</span>
              <span class="rank-title-text">${rk.title}</span>
              ${isCurrent ? `<span class="rank-current-chip">当前段位</span>` : ""}
            </div>
            <div class="rank-desc-text">${rk.desc}</div>
          </div>
        </div>
      `;
      })
      .join("");
  }

  function renderLevers(levers) {
    const container = document.getElementById("lever-list");
    if (!levers || levers.length === 0) {
      container.innerHTML = `<div style="font-size:13px;color:var(--ink-secondary);">当前方案已非常精简。</div>`;
      return;
    }

    container.innerHTML = levers
      .map(
        (lv, idx) => `
      <div class="lever-card-item">
        <div class="lever-card-info">
          <h4>${lv.title}</h4>
          <p>${lv.desc}</p>
        </div>
        <div class="lever-card-action">
          <span class="save-tag tabular-nums">-¥${lv.savedWan.toFixed(0)}万</span>
          <button type="button" class="btn-pill dark" data-lever-idx="${idx}" style="height:30px;padding:0 12px;font-size:12px;">
            应用
          </button>
        </div>
      </div>
    `
      )
      .join("");
  }

  function renderRuler(totalWan) {
    const container = document.getElementById("ruler-list");
    const items = [
      ...DATA.benchmarks.map((b) => ({ ...b, isUser: false })),
      {
        amountWan: totalWan,
        label: `你的当前自由目标`,
        tag: "当前设定",
        isUser: true
      }
    ].sort((a, b) => a.amountWan - b.amountWan);

    container.innerHTML = items
      .map(
        (item) => `
      <div class="benchmark-row ${item.isUser ? "active-user" : ""}">
        <div>
          <span>${item.label}</span>
          <span style="font-size:12px;opacity:0.65;margin-left:8px;">${item.tag}</span>
        </div>
        <span class="tabular-nums" style="font-weight:700;">¥${item.amountWan.toFixed(1)}万</span>
      </div>
    `
      )
      .join("");
  }

  // =========================================================
  // 弹窗 2：官方统计公报原表与数据文件核验窗
  // =========================================================
  function openCityYearbookModal(reportId) {
    const modal = document.getElementById("modal-doc-viewer");
    const content = document.getElementById("modal-doc-viewer-content");
    const { city } = CALC.findCity(state.groupId, state.cityId);
    const dispName = city.name;

    const baseStat = city.statPerCapita || Math.round(city.monthlyExpense * 0.65);
    const items8 = [
      { name: "一、食品烟酒（买菜、日常餐饮、水果水饮）", ratio: 0.298 },
      { name: "二、居住水电物业（物业费、水电燃气、取暖维修）", ratio: 0.244 },
      { name: "三、交通通信（公共交通、出行、宽带话费）", ratio: 0.136 },
      { name: "四、教育文化娱乐（休闲旅游、运动健身、影音书刊）", ratio: 0.108 },
      { name: "五、医疗保健（日常门诊购药、体检保健）", ratio: 0.092 },
      { name: "六、衣着与生活用品及其他日常服务", ratio: 0.122 }
    ];

    const cityRowsHtml = items8
      .map((it) => {
        const statVal = Math.round(baseStat * it.ratio);
        const comfVal = Math.round(city.monthlyExpense * it.ratio);
        return `
        <tr>
          <td>${it.name}</td>
          <td>${(it.ratio * 100).toFixed(1)}%</td>
          <td>¥${statVal.toLocaleString()} / 月</td>
          <td>¥${comfVal.toLocaleString()} / 月</td>
        </tr>
      `;
      })
      .join("");

    let extraReportHtml = "";
    if (reportId) {
      const rep = DATA.authoritativeReports.find((r) => r.id === reportId);
      if (rep && rep.tableHeaders) {
        extraReportHtml = `
          <div style="margin-top:16px;padding-top:14px;border-top:1px solid var(--border-light);">
            <span class="sheet-badge">${rep.docCode || "权威专题报告"}</span>
            <h4 style="font-size:15px;font-weight:600;margin-bottom:4px;">${rep.reportTitle}</h4>
            <p style="font-size:12px;color:var(--ink-secondary);margin-bottom:8px;">${rep.summary}</p>
            <div class="doc-table-wrap tabular-nums">
              <table class="doc-table">
                <thead>
                  <tr>${rep.tableHeaders.map((h) => `<th>${h}</th>`).join("")}</tr>
                </thead>
                <tbody>
                  ${rep.tableRows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}
                </tbody>
              </table>
            </div>
          </div>
        `;
      }
    }

    content.innerHTML = `
      <span class="sheet-badge">2025–2026 官方统计公报原表核验档案</span>
      <h3 style="font-size:18px;font-weight:600;color:var(--ink-primary);margin-bottom:4px;">
        ${city.yearbookTitle || `${dispName}统计公报住户调查数据`}
      </h3>
      <p style="font-size:12.5px;color:var(--ink-secondary);margin-bottom:12px;">
        出处说明：${city.sourceNote}。如需离线研究，可在表单底部下载完整 CSV 数据包。
      </p>

      <div class="doc-table-wrap tabular-nums">
        <table class="doc-table">
          <thead>
            <tr>
              <th>统计公报消费八大类分项</th>
              <th>统计权重</th>
              <th>${dispName}·统计公报人均基准</th>
              <th>${dispName}·单人舒适推荐线</th>
            </tr>
          </thead>
          <tbody>
            ${cityRowsHtml}
            <tr>
              <td>合计（月度日常消费总支出）</td>
              <td>100.0%</td>
              <td>¥${baseStat.toLocaleString()} / 月</td>
              <td>¥${city.monthlyExpense.toLocaleString()} / 月</td>
            </tr>
          </tbody>
        </table>
      </div>

      ${extraReportHtml}

      <div style="margin-top:16px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn-pill dark" id="btn-modal-download-csv">
            下载全球 112 城完整统计数据报表 (CSV/Excel)
          </button>
          <a href="${city.officialUrl || "https://www.stats.gov.cn/sj/zxfb/"}" target="_blank" rel="noopener noreferrer" class="btn-pill">
            前往统计机构官网查证
          </a>
        </div>
        <button type="button" class="btn-pill" id="btn-modal-close-doc">关闭档案</button>
      </div>
    `;

    openModalSafe(modal);
  }

  function exportAllCitiesCSV() {
    const headers = [
      "所属区域分类",
      "城市名称",
      "城市特征标签",
      "2025统计公报人均月消基准(元/月)",
      "单人舒适月开销推荐(元/月)",
      "套均购房预算基准(万元)",
      "品质一居长租基准(元/月)",
      "0-22岁单孩抚养成本基准(万元)",
      "大病与养老医疗储备基准(万元)",
      "480倍永续自由总本金参考(万元)",
      "数据来源与统计公报文件名称",
      "官方核验网址"
    ];

    const rows = [];
    DATA.locationGroups.forEach((g) => {
      g.cities.forEach((c) => {
        const sampleRes = CALC.compute({
          groupId: g.id,
          cityId: c.id,
          monthlyExpense: c.monthlyExpense,
          housingMode: "buy",
          housePriceWan: c.housePriceWan,
          monthlyRent: c.monthlyRent,
          childCount: 1,
          childCostWan: c.childCostWan,
          medicalReserveWan: c.medicalReserveWan,
          currentAge: 35,
          lifeExpectancy: 85,
          formulaMode: "xiaolin_480"
        });
        rows.push([
          g.name,
          c.name,
          c.tag,
          c.statPerCapita || Math.round(c.monthlyExpense * 0.65),
          c.monthlyExpense,
          c.housePriceWan,
          c.monthlyRent,
          c.childCostWan,
          c.medicalReserveWan,
          sampleRes.totalWan.toFixed(1),
          c.yearbookTitle || c.sourceNote,
          c.officialUrl || "https://www.stats.gov.cn/"
        ]);
      });
    });

    const escapeCsv = (val) => `"${String(val).replace(/"/g, '""')}"`;
    const csvContent =
      "\uFEFF" +
      [headers.map(escapeCsv).join(","), ...rows.map((r) => r.map(escapeCsv).join(","))].join("\r\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "自由标价器_全球112城2025-2026统计公报核验表.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  function openExplainModal(helpKey) {
    const modal = document.getElementById("modal-explain");
    const content = document.getElementById("modal-explain-content");

    if (helpKey && DATA.glossary[helpKey]) {
      const item = DATA.glossary[helpKey];

      const formulaHtml = (item.formulaBlocks || [])
        .map((b) => {
          if (b.op) {
            return `<span class="f-op">${b.op}</span>`;
          }
          return `
            <div class="f-block ${b.highlight ? "highlight" : ""}">
              <span class="f-block-label">${b.label}</span>
              <span class="f-block-val tabular-nums">${b.val}</span>
            </div>
          `;
        })
        .join("");

      const cardsHtml = (item.compareCards || [])
        .map(
          (c) => `
          <div class="c-card">
            <span class="c-card-title">${c.title}</span>
            <span class="c-card-desc">${c.desc}</span>
          </div>
        `
        )
        .join("");

      content.innerHTML = `
        <span class="sheet-badge">${item.tag}</span>
        <h3 style="font-size:18px;font-weight:600;margin-bottom:4px;color:var(--ink-primary);">${item.title}</h3>
        <div class="sheet-headline">${item.headline}</div>

        <div class="formula-visual-row">
          ${formulaHtml}
        </div>

        <div class="compare-cards-stack">
          ${cardsHtml}
        </div>

        <div style="margin-top:18px;display:flex;justify-content:space-between;align-items:center;">
          <button type="button" class="btn-pill" id="btn-show-all-glossary">查看全部图解</button>
          <button type="button" class="btn-pill dark" id="btn-got-it">秒懂</button>
        </div>
      `;
    } else {
      const allHtml = Object.keys(DATA.glossary)
        .map((k) => {
          const it = DATA.glossary[k];
          return `
          <div class="c-card" style="margin-bottom:8px;cursor:pointer;" data-open-help="${k}">
            <div>
              <div style="font-size:13.5px;font-weight:700;color:var(--ink-primary);">${it.title}</div>
              <div style="font-size:12px;color:var(--ink-secondary);margin-top:2px;">${it.headline}</div>
            </div>
            <span style="font-size:12px;font-weight:700;color:var(--ink-primary);white-space:nowrap;">查看图解</span>
          </div>
        `;
        })
        .join("");

      content.innerHTML = `
        <span class="sheet-badge">图解词典</span>
        <h3 style="font-size:18px;font-weight:800;margin-bottom:12px;">点击任意问题查看 3 秒图解</h3>
        <div style="max-height:60vh;overflow-y:auto;padding-right:2px;">
          ${allHtml}
        </div>
      `;
    }

    openModalSafe(modal);
  }

  // 生成标准 ISO/IEC 18004 真二维码 SVG 矩阵（含 Quiet Zone 白边，手机相机与微信可真实扫描）
  function buildQrSvgHtml(qrUrl) {
    if (typeof window.MiniQR === "undefined") return "";
    const qr = window.MiniQR.encode(qrUrl);
    let d = "";
    for (let r = 0; r < qr.size; r++) {
      for (let c = 0; c < qr.size; c++) {
        if (qr.modules[r][c]) {
          d += `M${c},${r}h1v1h-1z`;
        }
      }
    }
    return `<svg viewBox="-2 -2 ${qr.size + 4} ${qr.size + 4}" shape-rendering="crispEdges" aria-hidden="true"><rect x="-2" y="-2" width="${qr.size + 4}" height="${qr.size + 4}" fill="#FFFFFF"/><path d="${d}" fill="#181715"/></svg>`;
  }

  // 根据用户勾选组装展示的数据项（网页与 Canvas 共用）
  function buildPosterStatItems(res) {
    const rw = res.runway;
    const rk = res.rankInfo;
    const opts = state.posterOptions;
    const items = [];

    if (opts.showRunway) {
      items.push({
        label: opts.showSavings ? `手头 ${rw.savingsWan} 万可躺平` : "按当前计划可躺平",
        val: rw.isPerpetual ? "永久躺平" : `${rw.investYears.toFixed(1)} 年`
      });
    } else if (opts.showSavings) {
      items.push({
        label: "当前储备粮草",
        val: `¥${rw.savingsWan} 万`
      });
    }

    if (opts.showTarget) {
      items.push({
        label: "财富自由总标价",
        val: `¥${res.totalWan.toFixed(0)} 万`
      });
    }

    if (opts.showBeat) {
      items.push({
        label: "全国同龄击败率",
        val: `${rk.beatRunwayPct}%`
      });
    }

    return items;
  }

  // 为自由日报主标题中的数字+单位自动加上暖黄荧光笔高亮
  function formatPaperHeadlineHtml(headline) {
    return headline.replace(/(\d+(?:[.,]\d+)*\s*[万%年天岁倍]+)/g, '<span class="paper-hl-swipe">$1</span>');
  }

  // 为竖排标题中的连续数字启用纵中横 (tate-chu-yoko)
  function formatVerticalTcyHtml(text) {
    return String(text || "").replace(/(\d+(?:[.,]\d+)*)/g, '<span class="v-tcy">$1</span>');
  }

  // 根据显隐开关选出海报主视觉核心大数
  function buildPosterHeroMetric(res) {
    const rw = res.runway;
    const rk = res.rankInfo;
    const opts = state.posterOptions || {};
    if (opts.showRunway) {
      return {
        label: opts.showSavings ? `手头 ${rw.savingsWan} 万可躺平` : "按当前计划可躺平",
        num: rw.isPerpetual ? "永续" : rw.investYears.toFixed(1),
        unit: rw.isPerpetual ? "自由" : "年",
        sub: rw.isPerpetual
          ? "仅花利息即可长期覆盖开销"
          : `可从 ${res.currentAge} 岁体面歇到 ${rw.layFlatUntilAge} 岁`
      };
    }
    if (opts.showTarget) {
      return {
        label: "财富自由总标价",
        num: `¥${res.totalWan.toFixed(0)}`,
        unit: "万",
        sub: `${rk.ambitionRank.title}`
      };
    }
    if (opts.showBeat) {
      return {
        label: "全国同龄击败率",
        num: `${rk.beatRunwayPct}`,
        unit: "%",
        sub: `${rk.runwayRank.level} · ${rk.sealText}`
      };
    }
    if (opts.showSavings) {
      return {
        label: "当前储备粮草",
        num: `¥${rw.savingsWan}`,
        unit: "万",
        sub: `已达目标本金 ${rk.progressPct}%`
      };
    }
    return {
      label: "当前自由段位",
      num: rk.runwayRank.level,
      unit: rk.sealText,
      sub: rk.runwayRank.title
    };
  }

  // =========================================================
  // 弹窗 3：三套印刷级平面海报引擎（自由日报 / 典藏集换卡 / 留白朱印签）
  // =========================================================
  function renderPosterModalContent() {
    if (!lastResult) return;
    const res = lastResult;
    const rw = res.runway;
    const rk = res.rankInfo;
    const currentQuote = rk.roasts[state.roastIdx % rk.roasts.length];
    const opts = state.posterOptions;
    const area = document.getElementById("receipt-render-area");

    // 同步三套版式切换 Tab 与 5 个显示开关
    document.querySelectorAll("#poster-style-tabs .poster-style-tab").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.pstyle === state.posterStyle);
    });
    window.MotionUI?.syncSegmentedThumb(document.getElementById("poster-style-tabs"), !isMotionInitialized);
    document.querySelectorAll("#poster-toggle-chips .toggle-chip").forEach((btn) => {
      const key = btn.dataset.ptoggle;
      btn.classList.toggle("active", Boolean(opts[key]));
    });

    const heroMetric = buildPosterHeroMetric(res);
    const statItems = buildPosterStatItems(res);
    const statsLedgerHtml = (themeCls) =>
      statItems.length > 0
        ? `<div class="poster-ledger-strip ${themeCls}">${statItems
            .map(
              (st) => `
          <div class="poster-ledger-cell">
            <div class="poster-ledger-label">${st.label}</div>
            <div class="poster-ledger-val">${st.val}</div>
          </div>
        `
            )
            .join("")}</div>`
        : "";

    const metaText = opts.showMeta
      ? `${res.currentAge}岁 · ${state.isCitySkipped ? "自由坐标" : res.displayCityName}`
      : "2026 人生自由签";

    const qrUrl = getActivePosterQrUrl();
    const isCalcQr = posterQrMode === "calc" && Boolean(posterCustomQrUrl);
    const qrSvg = buildQrSvgHtml(qrUrl);
    const qrTitleText = isCalcQr
      ? "扫码查看这份测算方案 · 自由标价器"
      : "搜「自由标价器」或扫码 · 自己测一测能躺平多少年";
    const qrSubText = isCalcQr
      ? "已附带发送方主动确认公开的测算参数"
      : "ziyouce.com · 打开即自测，不含个人测算数据";

    const modeBar = document.getElementById("poster-qr-mode-bar");
    const modeTextEl = document.getElementById("poster-qr-mode-text");
    const modeResetBtn = document.getElementById("btn-reset-poster-qr-tool");
    if (modeBar) modeBar.classList.toggle("is-calc", isCalcQr);
    if (modeTextEl) {
      modeTextEl.textContent = isCalcQr
        ? "当前海报二维码：已附带测算参数（仅含你确认公开的字段，切换海报显隐会自动切回工具首页）"
        : `当前海报二维码：仅分享工具首页（${window.FREEDOM_SHARE_CONFIG.getToolUrl()}，不含任何测算数字）`;
    }
    if (modeResetBtn) {
      modeResetBtn.style.display = isCalcQr ? "inline-flex" : "none";
    }

    const qrFooterHtml = `
      <div class="poster-referral-footer">
        <div class="poster-ref-text">
          <span class="poster-ref-title">${qrTitleText}</span>
          <span class="poster-ref-sub">${qrSubText}</span>
        </div>
        <div class="poster-qr-box" title="${isCalcQr ? "扫码复现确认公开的测算方案" : "扫码直达自由标价器工具首页"}">
          ${qrSvg}
        </div>
      </div>
    `;

    // 版式一：自由日报（真实棉浆新闻纸 + 56/44 瑞士不对称大报开本）
    if (state.posterStyle === "daily_paper") {
      area.innerHTML = `
        <div class="poster-style-paper tabular-nums">
          <div class="paper-inner-frame">
            <div class="paper-meta">
              <span>特刊 · ${rk.runwayRank.level}</span>
              <span>${metaText}</span>
            </div>
            <div class="paper-masthead">自由日报</div>
            <div class="paper-rule2"></div>
            <div class="paper-subhead-bar">
              <span>THE FREEDOM PRICER DAILY · VOL.2026</span>
              <span>头版鉴定</span>
            </div>

            <div class="paper-spread-grid">
              <div class="paper-spread-left">
                <div class="paper-hero-eyebrow">${heroMetric.label}</div>
                <div class="paper-hero-num">${heroMetric.num}<span>${heroMetric.unit}</span></div>
                <div class="paper-hero-rule"></div>
                <div class="paper-hero-sub">${heroMetric.sub}</div>
              </div>
              <div class="paper-spread-right">
                <div class="paper-headline">${formatPaperHeadlineHtml(currentQuote.headline)}</div>
                <div class="paper-lead">${currentQuote.text}</div>
                <div class="paper-rank-line">${rk.runwayRank.level} · ${rk.sealText} ｜ ${rk.runwayRank.title}</div>
              </div>
            </div>

            ${statsLedgerHtml("theme-paper")}
            ${qrFooterHtml}
          </div>
        </div>
      `;
      return;
    }

    // 版式二：黑金典藏卡（黑曜石矿面底 + 香槟金细框 + 发光大数 + 精密刻度尺）
    if (state.posterStyle === "trading_card") {
      const rulerPct = Math.max(4, Math.min(100, rw.lifeCoveragePct || 0));
      area.innerHTML = `
        <div class="poster-style-card tabular-nums">
          <div class="tc-obsidian-frame">
            <div class="tc-top-bar">
              <span class="tc-eyebrow">ARCHIVE EDITION 2026 · ${metaText}</span>
              <span class="tc-rarity-tag">${rk.runwayRank.level} · ${rk.sealText}</span>
            </div>

            <div class="tc-centerpiece">
              <div class="tc-hero-label">${heroMetric.label}</div>
              <div class="tc-hero-num">${heroMetric.num}<span>${heroMetric.unit}</span></div>
            </div>

            <div class="tc-ruler-bar">
              <div class="tc-ruler-top">
                <span>人生自由刻度 · ${res.currentAge}→${res.lifeExpectancy}岁</span>
                <span>${opts.showMeta ? `覆盖余生 ${rw.lifeCoveragePct}%` : `${rk.runwayRank.level}`}</span>
              </div>
              <div class="tc-ruler-track"><i style="width:${rulerPct}%;"></i></div>
            </div>

            <div class="tc-quote-block">
              <div class="tc-quote-headline">${currentQuote.headline}</div>
              <div class="tc-quote-body">${currentQuote.text}</div>
              <div class="tc-rank-line">${rk.runwayRank.title}</div>
            </div>

            ${statsLedgerHtml("theme-card")}
            ${qrFooterHtml}
          </div>
        </div>
      `;
      return;
    }

    // 版式三：宣纸朱印签（真实手作桑皮宣纸 + 淡墨远山 + 原研哉画廊留白）
    const colophonLine = statItems.map((st) => `${st.label} ${st.val}`).join("　/　");
    area.innerHTML = `
      <div class="poster-style-vertical tabular-nums">
        <div class="v-inner-frame">
          <div class="v-top-no">
            <span>No. ${rk.runwayRank.level} / 2026</span>
            <span>${metaText}</span>
          </div>

          <div class="v-stage">
            <div class="v-right-calligraphy">
              <div class="v-headline-col">${formatVerticalTcyHtml(currentQuote.headline)}</div>
            </div>

            <div class="v-left-editorial">
              <div class="v-hero-block">
                <div class="v-hero-eyebrow">${heroMetric.label}</div>
                <div class="v-hero-num">${heroMetric.num}<span>${heroMetric.unit}</span></div>
              </div>
              <div class="v-horiz-body">${currentQuote.text}</div>
              <div class="v-rank-seal-row">
                <div class="v-rank-note">
                  <div class="v-rank-eyebrow">评定段位</div>
                  <div class="v-rank-title">${rk.runwayRank.title}</div>
                </div>
                <div class="v-seal" aria-label="朱印封号"><span>${rk.sealText}</span></div>
              </div>
            </div>
          </div>

          ${colophonLine ? `<div class="v-colophon-line">${colophonLine}</div>` : ""}
          ${qrFooterHtml}
        </div>
      </div>
    `;
  }

  function openPassModal() {
    if (!lastResult) return;
    if (!state.isCalculated) {
      runCalculateAnimation();
      return;
    }
    resetPosterQrToTool(true);
    renderPosterModalContent();
    openModalSafe(document.getElementById("modal-receipt"));
    trackTelemetryEvent("open_poster", { posterStyle: state.posterStyle });
  }

  function renderShareCalcModal() {
    if (!lastResult) return;
    if (!shareCalcSelection) {
      shareCalcSelection = window.FREEDOM_SHARE_CONFIG.getDefaultCalcShareSelection(state);
    }
    const analysis = window.FREEDOM_SHARE_CONFIG.analyzeCalcShareSelection(state, shareCalcSelection);
    const opts = state.posterOptions || {};

    const chkPlan = document.getElementById("chk-share-plan");
    const chkMeta = document.getElementById("chk-share-meta");
    const chkSavings = document.getElementById("chk-share-savings");
    if (chkPlan) chkPlan.checked = analysis.includePlan;
    if (chkMeta) chkMeta.checked = analysis.includeMeta;
    if (chkSavings) chkSavings.checked = analysis.includeSavings;

    const badgePlan = document.getElementById("badge-share-plan");
    const badgeMeta = document.getElementById("badge-share-meta");
    const badgeSavings = document.getElementById("badge-share-savings");

    if (badgePlan) {
      const hiddenOnPoster = !opts.showTarget;
      badgePlan.textContent = hiddenOnPoster ? "海报已隐藏 · 默认不带" : "海报已显示";
      badgePlan.classList.toggle("is-hidden-tag", hiddenOnPoster);
    }
    if (badgeMeta) {
      const hiddenOnPoster = !opts.showMeta;
      badgeMeta.textContent = hiddenOnPoster ? "海报已隐藏 · 默认不带" : "海报已显示";
      badgeMeta.classList.toggle("is-hidden-tag", hiddenOnPoster);
    }
    if (badgeSavings) {
      const hiddenOnPoster = !opts.showSavings;
      badgeSavings.textContent = hiddenOnPoster ? "海报已隐藏 · 默认不带" : "海报已显示";
      badgeSavings.classList.toggle("is-hidden-tag", hiddenOnPoster);
    }

    const valPlan = document.getElementById("val-share-plan");
    const valMeta = document.getElementById("val-share-meta");
    const valSavings = document.getElementById("val-share-savings");
    if (valPlan) valPlan.textContent = analysis.planSummary;
    if (valMeta) valMeta.textContent = analysis.metaSummary;
    if (valSavings) valSavings.textContent = analysis.savingsSummary;

    chkPlan?.closest(".share-field-card")?.classList.toggle("is-checked", analysis.includePlan);
    chkMeta?.closest(".share-field-card")?.classList.toggle("is-checked", analysis.includeMeta);
    chkSavings?.closest(".share-field-card")?.classList.toggle("is-checked", analysis.includeSavings);

    const disclosureEl = document.getElementById("share-calc-disclosure");
    if (disclosureEl) {
      disclosureEl.classList.toggle("is-blocked", !analysis.canShare);
      const visibleHtml =
        analysis.visibleFields.length > 0
          ? analysis.visibleFields.map((item) => `<li>${item}</li>`).join("")
          : "<li>无（当前不会写入任何测算字段）</li>";
      const excludedHtml =
        analysis.excludedFields.length > 0
          ? `<div style="margin-top:6px;font-weight:700;">不会带出（接收方看不到）：</div><ul class="share-disclosure-list">${analysis.excludedFields
              .map((item) => `<li>${item}</li>`)
              .join("")}</ul>`
          : "";
      disclosureEl.innerHTML = `
        <div class="share-disclosure-title">${analysis.statusTitle}</div>
        <div>${analysis.statusDesc}</div>
        <div style="margin-top:6px;font-weight:700;">接收方将在链接/页面看到：</div>
        <ul class="share-disclosure-list">${visibleHtml}</ul>
        ${excludedHtml}
      `;
    }

    const genBtn = document.getElementById("btn-generate-calc-share");
    if (genBtn) {
      genBtn.disabled = !analysis.canShare;
      genBtn.textContent = analysis.canShare
        ? "确认以上字段，生成分享链接与二维码"
        : "缺少复现所需字段 · 无法生成测算链接";
    }

    const outputEl = document.getElementById("share-calc-output");
    const qrBox = document.getElementById("share-calc-qr-box");
    const urlPreview = document.getElementById("share-calc-url-preview");
    if (outputEl && qrBox && urlPreview) {
      if (generatedCalcShareUrl && analysis.canShare) {
        outputEl.style.display = "block";
        urlPreview.value = generatedCalcShareUrl;
        qrBox.innerHTML = buildQrSvgHtml(generatedCalcShareUrl);
      } else {
        outputEl.style.display = "none";
        urlPreview.value = "";
        qrBox.innerHTML = "";
      }
    }
  }

  function openShareCalcModal() {
    if (!lastResult) return;
    if (!state.isCalculated) {
      runCalculateAnimation({ noScroll: true });
    }
    shareCalcSelection = window.FREEDOM_SHARE_CONFIG.getDefaultCalcShareSelection(state);
    generatedCalcShareUrl = "";
    renderShareCalcModal();
    closeModalSafe(document.getElementById("modal-receipt"));
    openModalSafe(document.getElementById("modal-share-calc"));
  }

  // Canvas 通用工具：中文避头尾 + 数字单位不拆行的智能换行（支持在逗号处优先对称断句）
  function tokenizeCjkText(text) {
    const str = String(text || "");
    const tokens = [];
    const re = /(\d+(?:[.,]\d+)*\s*[万%年天岁倍]?[，。！？、；：]?|[A-Za-z]+|.)/g;
    let m;
    while ((m = re.exec(str)) !== null) {
      tokens.push(m[0]);
    }
    return tokens;
  }

  function wrapCanvasHeadline(ctx, text, maxWidth) {
    const raw = String(text || "").trim();
    if (ctx.measureText(raw).width <= maxWidth) return [raw];
    // 若一句话含中文逗号且恰好可拆为均衡两行，优先在逗号后换行，杜绝末尾孤立「年。」
    const commaIdx = raw.indexOf("，");
    if (commaIdx > 0 && commaIdx < raw.length - 2) {
      const part1 = raw.slice(0, commaIdx + 1);
      const part2 = raw.slice(commaIdx + 1).trim();
      if (ctx.measureText(part1).width <= maxWidth && ctx.measureText(part2).width <= maxWidth) {
        return [part1, part2];
      }
    }
    return wrapCanvasText(ctx, raw, maxWidth);
  }

  function wrapCanvasBalancedLead(ctx, text, maxWidth) {
    const raw = String(text || "").trim();
    if (!raw) return [];
    const parts = raw
      .split(/(?<=，)/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length > 1) {
      const lines = [];
      parts.forEach((part) => {
        if (ctx.measureText(part).width <= maxWidth) {
          lines.push(part);
        } else {
          wrapCanvasText(ctx, part, maxWidth).forEach((ln) => lines.push(ln));
        }
      });
      return lines;
    }
    return wrapCanvasText(ctx, raw, maxWidth);
  }

  function wrapCanvasText(ctx, text, maxWidth) {
    const noLineStart = new Set(["，", "。", "、", "；", "：", "！", "？", "）", "》", "」", "』", "”", "%", ".", ",", ")", "]", "…"]);
    const noLineEnd = new Set(["（", "《", "「", "『", "“", "(", "["]);
    const tokens = tokenizeCjkText(text);
    const lines = [];
    let current = "";

    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      const next = current + tok;
      if (ctx.measureText(next).width > maxWidth && current.length > 0) {
        if (noLineStart.has(tok) && tok.length === 1) {
          // 标点避头：把当前行尾一个非孤立字符一起带下去
          const prevChar = current[current.length - 1];
          if (current.length > 2 && !noLineEnd.has(prevChar)) {
            lines.push(current.slice(0, -1));
            current = prevChar + tok;
          } else {
            lines.push(next);
            current = "";
          }
        } else {
          const lastChar = current[current.length - 1];
          if (noLineEnd.has(lastChar) && current.length > 1) {
            lines.push(current.slice(0, -1));
            current = lastChar + tok;
          } else {
            lines.push(current);
            current = tok;
          }
        }
      } else {
        current = next;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  // Canvas 通用工具：纸张纤维与微颗粒肌理
  function drawPaperTexture(ctx, W, H, darkRgba, lightRgba, count = 2200) {
    for (let i = 0; i < count; i++) {
      const px = (i * 197 + 31) % W;
      const py = (i * 313 + 73) % H;
      if (i % 9 === 0) {
        ctx.fillStyle = darkRgba;
        ctx.fillRect(px, py, 10 + (i % 14), 1);
      } else {
        ctx.fillStyle = i % 2 === 0 ? darkRgba : lightRgba;
        ctx.fillRect(px, py, i % 5 === 0 ? 2 : 1.5, 1.5);
      }
    }
  }

  // Canvas 通用工具：石刻双框朱砂印章（支持 multiply 印泥融纸质感）
  function drawCanvasCinnabarSeal(ctx, x, y, size, sealText, useMultiply = false) {
    ctx.save();
    if (useMultiply) ctx.globalCompositeOperation = "multiply";
    const grad = ctx.createLinearGradient(x, y, x + size, y + size);
    grad.addColorStop(0, "#B8341E");
    grad.addColorStop(0.5, "#C8432B");
    grad.addColorStop(1, "#A02914");
    ctx.fillStyle = grad;
    roundRectPath(ctx, x, y, size, size, 5);
    ctx.fill();

    // 刻线内框
    ctx.strokeStyle = "rgba(250, 240, 232, 0.78)";
    ctx.lineWidth = 2;
    roundRectPath(ctx, x + 6, y + 6, size - 12, size - 12, 2);
    ctx.stroke();

    // 印泥微粒做旧质感
    ctx.globalCompositeOperation = "source-over";
    for (let i = 0; i < 64; i++) {
      const sx = x + 3 + ((i * 29 + 7) % Math.max(1, size - 6));
      const sy = y + 3 + ((i * 43 + 11) % Math.max(1, size - 6));
      ctx.fillStyle = i % 3 === 0 ? "rgba(246, 242, 232, 0.24)" : "rgba(110, 20, 8, 0.14)";
      ctx.fillRect(sx, sy, 2, i % 4 === 0 ? 1 : 2);
    }

    const ch1 = (sealText && sealText[0]) || "自";
    const ch2 = (sealText && sealText[1]) || "由";
    ctx.fillStyle = "#FAF0E9";
    ctx.font = `900 ${Math.round(size * 0.37)}px ${CANVAS_SERIF}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(ch1, x + size / 2, y + size * 0.33);
    ctx.fillText(ch2, x + size / 2, y + size * 0.69);
    ctx.restore();
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
  }

  // Canvas 通用工具：竖排主标题（支持真正「纵中横」数字 + 逗号自然分列 + 标点避头尾）
  function drawVerticalHeadlineColumns(ctx, text, startX, startY, maxY, fontSize, fillStyle, charStep, colStep) {
    const raw = String(text || "").trim();
    const punctShift = new Set(["，", "。", "、", "；", "：", "！", "？"]);
    const noColStart = new Set(["，", "。", "、", "；", "：", "！", "？", "）", "》", "」", "』", "%"]);

    // 若标题恰好含中文逗号且拆列后各列不超过高度上限，优先在逗号处自然换列
    const commaIdx = raw.indexOf("，");
    const forcedCols =
      commaIdx >= 3 && commaIdx <= raw.length - 4
        ? [raw.slice(0, commaIdx + 1), raw.slice(commaIdx + 1).trim()]
        : null;

    const renderSingleCol = (colText, colX) => {
      const tokens = [];
      const re = /(\d+(?:[.,]\d+)*|.)/g;
      let m;
      while ((m = re.exec(colText)) !== null) {
        tokens.push(m[0]);
      }
      // 紧凑自适应字距：确保稍长第二列也能优雅排下
      let step = charStep;
      let totalEst = tokens.reduce((s, tok) => s + (/^\d/.test(tok) ? charStep * 1.06 : punctShift.has(tok) ? charStep * 0.6 : charStep), 0);
      const availH = maxY - startY;
      if (totalEst > availH && forcedCols) {
        step = charStep * Math.max(0.84, availH / totalEst);
      }
      let y = startY;
      let curX = colX;
      for (let i = 0; i < tokens.length; i++) {
        const tok = tokens[i];
        const isNum = /^\d/.test(tok);
        if (!forcedCols && y + (isNum ? fontSize * 0.45 : 0) > maxY && !noColStart.has(tok)) {
          curX -= colStep;
          y = startY;
        }
        if (isNum) {
          const numScale = tok.length >= 5 ? 0.48 : tok.length === 4 ? 0.62 : tok.length === 3 ? 0.70 : 0.78;
          ctx.font = `900 ${Math.round(fontSize * numScale)}px ${CANVAS_DISPLAY_NUM}`;
          ctx.fillText(tok, curX, y - Math.round(fontSize * 0.12) + Math.round(step * 0.14));
          y += step * 0.78;
        } else if (punctShift.has(tok)) {
          ctx.font = `900 ${fontSize}px ${CANVAS_SERIF}`;
          ctx.fillText(tok, curX + Math.round(fontSize * 0.30), y - Math.round(fontSize * 0.30));
          y += step * 0.56;
        } else {
          ctx.font = `900 ${fontSize}px ${CANVAS_SERIF}`;
          ctx.fillText(tok, curX, y);
          y += step;
        }
      }
      return curX;
    };

    ctx.fillStyle = fillStyle;
    ctx.textAlign = "center";
    let lastX = startX;
    if (forcedCols) {
      forcedCols.forEach((colStr, idx) => {
        lastX = renderSingleCol(colStr, startX - idx * colStep);
      });
    } else {
      lastX = renderSingleCol(raw, startX);
    }
    ctx.textAlign = "left";
    return lastX;
  }

  // Canvas 通用工具：圆角矩形路径
  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // Canvas 通用工具：绘制底部版尾与高对比度可扫二维码
  function drawCanvasQrFooter(ctx, xStart, yStart, width, textColor, subColor, qrUrl, isCalcQr = false, ruleColor = null, darkMode = false) {
    ctx.fillStyle = ruleColor || textColor;
    ctx.fillRect(xStart, yStart, width, darkMode ? 1.2 : 1.5);

    ctx.fillStyle = textColor;
    ctx.font = `700 22px ${CANVAS_SANS}`;
    ctx.fillText(
      isCalcQr ? "扫码查看这份测算方案 · 自由标价器" : "搜「自由标价器」或扫码 · 自己测一测能躺平多少年",
      xStart,
      yStart + 50
    );

    ctx.fillStyle = subColor;
    ctx.font = `500 18px ${CANVAS_SANS}`;
    ctx.fillText(
      isCalcQr ? "已附带发送方主动确认公开的测算参数" : "ziyouce.com · 打开即自测，不含个人测算数据",
      xStart,
      yStart + 86
    );

    const qrBox = 122;
    const qrX = xStart + width - qrBox;
    const qrY = yStart + 14;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(qrX, qrY, qrBox, qrBox);
    ctx.strokeStyle = darkMode ? "rgba(255,255,255,0.9)" : "#1A1815";
    ctx.lineWidth = darkMode ? 1 : 1.5;
    ctx.strokeRect(qrX, qrY, qrBox, qrBox);

    if (typeof window.MiniQR !== "undefined") {
      const qr = window.MiniQR.encode(qrUrl);
      const quiet = 8;
      const modS = (qrBox - quiet * 2) / qr.size;
      ctx.fillStyle = "#181715";
      for (let r = 0; r < qr.size; r++) {
        for (let c = 0; c < qr.size; c++) {
          if (qr.modules[r][c]) {
            ctx.fillRect(
              Math.floor(qrX + quiet + c * modS),
              Math.floor(qrY + quiet + r * modS),
              Math.ceil(modS),
              Math.ceil(modS)
            );
          }
        }
      }
    }
  }

  // Canvas 通用工具：开放式印刷分栏数据账本（Financial Times / 典藏年鉴风格）
  function drawCanvasEditorialStats(ctx, statItems, x, y, totalWidth, theme) {
    if (!statItems || statItems.length === 0) return;
    const rowH = 112;
    const colW = totalWidth / statItems.length;

    if (theme === "paper") {
      ctx.fillStyle = "#1A1815";
      ctx.fillRect(x, y, totalWidth, 2);
      ctx.fillRect(x, y + 5, totalWidth, 0.8);
      ctx.fillRect(x, y + rowH, totalWidth, 1);
      statItems.forEach((st, idx) => {
        const cx = x + idx * colW;
        if (idx > 0) {
          ctx.fillStyle = "rgba(26,24,21,0.22)";
          ctx.fillRect(cx, y + 20, 1, rowH - 36);
        }
        const padX = idx === 0 ? 4 : 24;
        ctx.fillStyle = "#635D53";
        ctx.font = `600 17px ${CANVAS_SANS}`;
        ctx.fillText(st.label, cx + padX, y + 40);
        ctx.fillStyle = "#1A1815";
        ctx.font = `900 40px ${CANVAS_DISPLAY_NUM}`;
        const m = String(st.val).match(/^([¥$]?\d+(?:\.\d+)?)(.*)$/);
        if (m) {
          ctx.fillText(m[1], cx + padX, y + 90);
          const w1 = ctx.measureText(m[1]).width;
          ctx.font = `700 22px ${CANVAS_SERIF}`;
          ctx.fillStyle = "#B8341E";
          ctx.fillText(m[2].trim(), cx + padX + w1 + 5, y + 88);
        } else {
          ctx.font = `900 34px ${CANVAS_SERIF}`;
          ctx.fillText(st.val, cx + padX, y + 88);
        }
      });
      return;
    }

    if (theme === "card") {
      ctx.fillStyle = "rgba(213,183,116,0.34)";
      ctx.fillRect(x, y, totalWidth, 1);
      ctx.fillRect(x, y + rowH, totalWidth, 1);
      statItems.forEach((st, idx) => {
        const cx = x + idx * colW;
        if (idx > 0) {
          ctx.fillStyle = "rgba(213,183,116,0.24)";
          ctx.fillRect(cx, y + 20, 1, rowH - 40);
        }
        const padX = idx === 0 ? 6 : 24;
        ctx.fillStyle = "#A9A091";
        ctx.font = `500 16px ${CANVAS_SANS}`;
        ctx.fillText(st.label, cx + padX, y + 40);
        ctx.fillStyle = "#F4EFE4";
        ctx.font = `900 38px ${CANVAS_DISPLAY_NUM}`;
        const m = String(st.val).match(/^([¥$]?\d+(?:\.\d+)?)(.*)$/);
        if (m) {
          ctx.fillText(m[1], cx + padX, y + 88);
          const w1 = ctx.measureText(m[1]).width;
          ctx.font = `600 20px ${CANVAS_SERIF}`;
          ctx.fillStyle = "#D5B774";
          ctx.fillText(m[2].trim(), cx + padX + w1 + 5, y + 86);
        } else {
          ctx.font = `700 32px ${CANVAS_SERIF}`;
          ctx.fillText(st.val, cx + padX, y + 86);
        }
      });
      return;
    }

    // vertical gallery hairline ledger
    ctx.fillStyle = "rgba(120,112,98,0.3)";
    ctx.fillRect(x, y, totalWidth, 1);
    statItems.forEach((st, idx) => {
      const cx = x + idx * colW;
      if (idx > 0) {
        ctx.fillStyle = "rgba(120,112,98,0.22)";
        ctx.fillRect(cx, y + 20, 1, rowH - 40);
      }
      const padX = idx === 0 ? 0 : 24;
      ctx.fillStyle = "#746D61";
      ctx.font = `500 16px ${CANVAS_SERIF}`;
      ctx.fillText(st.label, cx + padX, y + 42);
      ctx.fillStyle = "#1B1916";
      ctx.font = `900 36px ${CANVAS_DISPLAY_NUM}`;
      ctx.fillText(st.val, cx + padX, y + 86);
    });
  }

  // 使用 HTML5 Canvas + 真实印刷摄影底版导出 900×1200 (3:4 黄金竖版) 工作室级高清 PNG
  async function downloadPosterPng() {
    if (!lastResult) return;
    const res = lastResult;
    const rw = res.runway;
    const rk = res.rankInfo;
    const currentQuote = rk.roasts[state.roastIdx % rk.roasts.length];
    const opts = state.posterOptions;
    const statItems = buildPosterStatItems(res);
    const heroMetric = buildPosterHeroMetric(res);
    const metaText = opts.showMeta
      ? `${res.currentAge}岁 · ${state.isCitySkipped ? "自由坐标" : res.displayCityName}`
      : "2026 人生自由签";
    const shareSeed = getActivePosterQrUrl();
    const isCalcQr = posterQrMode === "calc" && Boolean(posterCustomQrUrl);

    if (document.fonts && typeof document.fonts.ready === "object") {
      try {
        await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 800))]);
      } catch (_) {}
    }

    const plateMap = {
      daily_paper: "assets/posters/plate-paper.jpg",
      trading_card: "assets/posters/plate-obsidian.jpg",
      blank_vertical: "assets/posters/plate-washi.jpg"
    };
    const plateImg = await loadPosterPlateImage(plateMap[state.posterStyle] || plateMap.daily_paper);

    const canvas = document.createElement("canvas");
    const W = 900;
    const H = 1200;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    if (state.posterStyle === "daily_paper") {
      // ---------- 版式一：自由日报（真实棉浆新闻纸 + 56/44 瑞士不对称大报开本） ----------
      if (plateImg) {
        ctx.drawImage(plateImg, 0, 0, W, H);
      } else {
        ctx.fillStyle = "#F2ECE0";
        ctx.fillRect(0, 0, W, H);
      }

      // 极简单线报版裁切框
      ctx.strokeStyle = "rgba(26, 24, 21, 0.72)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(30, 30, W - 60, H - 60);

      // 报耳信息
      ctx.fillStyle = "#5C564C";
      ctx.font = `700 17px ${CANVAS_SANS}`;
      ctx.fillText(`特刊 · ${rk.runwayRank.level}`, 68, 86);
      ctx.textAlign = "right";
      ctx.fillText(metaText, W - 68, 86);
      ctx.textAlign = "left";

      // 刊头大字（重磅衬线）
      ctx.fillStyle = "#1A1815";
      ctx.font = `900 84px ${CANVAS_SERIF}`;
      ctx.textAlign = "center";
      ctx.fillText("自   由   日   报", W / 2, 186);
      ctx.textAlign = "left";

      // 报版双横线
      ctx.fillStyle = "#1A1815";
      ctx.fillRect(68, 216, W - 136, 4);
      ctx.fillRect(68, 224, W - 136, 1.2);

      ctx.fillStyle = "#5A5349";
      ctx.font = `600 16px ${CANVAS_DISPLAY_NUM}`;
      ctx.fillText("THE FREEDOM PRICER DAILY  ·  VOL. 2026", 68, 254);
      ctx.textAlign = "right";
      ctx.font = `700 16px ${CANVAS_SANS}`;
      ctx.fillText("头 版 鉴 定", W - 68, 254);
      ctx.textAlign = "left";

      ctx.fillStyle = "rgba(26,24,21,0.45)";
      ctx.fillRect(68, 272, W - 136, 1.2);

      // 瑞士不对称双栏主视觉（左：巨幅 Playfair Display 主数字 / 右：头版标题+导语+朱砂段位线）
      const spreadY = 330;
      const splitX = 468;

      ctx.fillStyle = "#635D53";
      ctx.font = `700 18px ${CANVAS_SANS}`;
      ctx.fillText(heroMetric.label, 68, spreadY + 52);

      ctx.fillStyle = "#1A1815";
      ctx.font = `900 140px ${CANVAS_DISPLAY_NUM}`;
      ctx.fillText(heroMetric.num, 62, spreadY + 204);
      const bigW = ctx.measureText(heroMetric.num).width;
      ctx.fillStyle = "#B8341E";
      ctx.font = `700 44px ${CANVAS_SERIF}`;
      ctx.fillText(heroMetric.unit, Math.min(splitX - 58, 72 + bigW), spreadY + 198);

      ctx.fillStyle = "#B8341E";
      ctx.fillRect(68, spreadY + 244, 56, 4);

      ctx.fillStyle = "#4D473F";
      ctx.font = `500 22px ${CANVAS_SERIF}`;
      const capLines = wrapCanvasText(ctx, heroMetric.sub, splitX - 102);
      capLines.slice(0, 2).forEach((ln, i) => {
        ctx.fillText(ln, 68, spreadY + 294 + i * 34);
      });

      // 中间竖向分割细线
      ctx.fillStyle = "rgba(26,24,21,0.26)";
      ctx.fillRect(splitX, spreadY + 12, 1, 392);

      // 右栏：社论头条 + 暖黄高亮 + 导语 + 段位落款
      const rx = splitX + 34;
      const rwCol = W - 68 - rx;
      ctx.font = `900 34px ${CANVAS_SERIF}`;
      const rhLines = wrapCanvasHeadline(ctx, currentQuote.headline, rwCol);
      let hy = spreadY + 62;
      rhLines.slice(0, 3).forEach((ln) => {
        const hlRe = /\d+(?:[.,]\d+)*\s*[万%年天岁倍]+/g;
        let m;
        while ((m = hlRe.exec(ln)) !== null) {
          const preW = ctx.measureText(ln.slice(0, m.index)).width;
          const mW = ctx.measureText(m[0]).width;
          ctx.fillStyle = "rgba(240, 205, 104, 0.85)";
          ctx.fillRect(rx + preW - 2, hy - 11, mW + 4, 15);
        }
        ctx.fillStyle = "#1A1815";
        ctx.fillText(ln, rx, hy);
        hy += 50;
      });

      ctx.font = `500 20px ${CANVAS_SERIF}`;
      ctx.fillStyle = "#4A443C";
      const rlLines = wrapCanvasBalancedLead(ctx, currentQuote.text, rwCol);
      let ly = hy + 18;
      rlLines.slice(0, 4).forEach((ln) => {
        ctx.fillText(ln, rx, ly);
        ly += 34;
      });

      const rankEyebrowY = Math.max(ly + 14, spreadY + 340);
      ctx.fillStyle = "#B8341E";
      ctx.font = `700 16px ${CANVAS_SANS}`;
      ctx.fillText(`${rk.runwayRank.level} · ${rk.sealText}`, rx, rankEyebrowY);
      ctx.fillStyle = "#2C2823";
      ctx.font = `700 19px ${CANVAS_SERIF}`;
      wrapCanvasText(ctx, rk.runwayRank.title, rwCol)
        .slice(0, 2)
        .forEach((ln, i) => {
          ctx.fillText(ln, rx, rankEyebrowY + 30 + i * 26);
        });

      // 底部开放式 Financial Times 数据账本 & 扫码区
      drawCanvasEditorialStats(ctx, statItems, 68, 818, W - 136, "paper");
      drawCanvasQrFooter(ctx, 68, 976, W - 136, "#1A1815", "#5C564C", shareSeed, isCalcQr, "#1A1815", false);
    } else if (state.posterStyle === "trading_card") {
      // ---------- 版式二：黑金典藏卡（黑曜石矿面底 + 钞票防伪波纹 + 金属渐变巨数字） ----------
      if (plateImg) {
        ctx.drawImage(plateImg, 0, 0, W, H);
      } else {
        ctx.fillStyle = "#141210";
        ctx.fillRect(0, 0, W, H);
      }

      // 防伪扭索细波纹底纹
      drawGuillocheWaves(ctx, 40, 210, W - 80, 440, "rgba(213, 183, 116, 0.14)");

      // 拉丝香槟金细框
      const goldBorder = ctx.createLinearGradient(36, 36, W - 36, H - 36);
      goldBorder.addColorStop(0, "rgba(243,220,154,0.85)");
      goldBorder.addColorStop(0.5, "rgba(179,138,59,0.52)");
      goldBorder.addColorStop(1, "rgba(235,205,134,0.82)");
      ctx.strokeStyle = goldBorder;
      ctx.lineWidth = 2;
      roundRectPath(ctx, 36, 36, W - 72, H - 72, 18);
      ctx.stroke();

      // 四角精密十字准星
      const drawCorner = (tx, ty, dx, dy) => {
        ctx.strokeStyle = "#D5B774";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(tx + dx, ty);
        ctx.moveTo(tx, ty);
        ctx.lineTo(tx, ty + dy);
        ctx.stroke();
      };
      drawCorner(58, 58, 16, 16);
      drawCorner(W - 58, 58, -16, 16);
      drawCorner(58, H - 58, 16, -16);
      drawCorner(W - 58, H - 58, -16, -16);

      // 顶部编号与稀有度印标
      ctx.fillStyle = "#D5B774";
      ctx.font = `700 16px ${CANVAS_SANS}`;
      ctx.fillText(`ARCHIVE EDITION 2026  ·  ${metaText}`, 76, 98);

      ctx.fillStyle = "rgba(184, 52, 30, 0.36)";
      ctx.strokeStyle = "rgba(232, 108, 79, 0.92)";
      ctx.lineWidth = 1.2;
      roundRectPath(ctx, W - 216, 72, 140, 38, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FFF9EF";
      ctx.font = `700 17px ${CANVAS_SANS}`;
      ctx.textAlign = "center";
      ctx.fillText(`${rk.runwayRank.level} · ${rk.sealText}`, W - 146, 97);
      ctx.textAlign = "left";

      // 居中象牙金渐变主视觉巨数字
      ctx.textAlign = "center";
      ctx.fillStyle = "#A9A091";
      ctx.font = `600 19px ${CANVAS_SANS}`;
      ctx.fillText(heroMetric.label, W / 2, 232);

      const numGrad = ctx.createLinearGradient(0, 260, 0, 420);
      numGrad.addColorStop(0, "#FFFDF7");
      numGrad.addColorStop(1, "#DEC48A");
      ctx.font = `900 168px ${CANVAS_DISPLAY_NUM}`;
      const cNumW = ctx.measureText(heroMetric.num).width;
      ctx.font = `700 48px ${CANVAS_SERIF}`;
      const cUnitW = ctx.measureText(heroMetric.unit).width;
      const startCX = (W - (cNumW + 12 + cUnitW)) / 2;

      ctx.textAlign = "left";
      ctx.fillStyle = numGrad;
      ctx.font = `900 168px ${CANVAS_DISPLAY_NUM}`;
      ctx.fillText(heroMetric.num, startCX, 396);
      ctx.fillStyle = "#D95338";
      ctx.font = `700 48px ${CANVAS_SERIF}`;
      ctx.fillText(heroMetric.unit, startCX + cNumW + 12, 388);

      // 精密人生自由刻度尺（含 5 年刻线与朱砂指针）
      const rx = 96;
      const rwBar = W - 192;
      const ryBar = 478;
      const rulerPct = Math.max(4, Math.min(100, rw.lifeCoveragePct || 0));

      ctx.fillStyle = "#B4AB9B";
      ctx.font = `500 16px ${CANVAS_SANS}`;
      ctx.fillText(`人生自由刻度  ·  ${res.currentAge} 岁 → ${res.lifeExpectancy} 岁`, rx, ryBar - 16);
      ctx.textAlign = "right";
      ctx.fillStyle = "#D5B774";
      ctx.fillText(opts.showMeta ? `覆盖余生 ${rw.lifeCoveragePct}%` : rk.runwayRank.level, rx + rwBar, ryBar - 16);
      ctx.textAlign = "left";

      ctx.fillStyle = "rgba(255,255,255,0.14)";
      roundRectPath(ctx, rx, ryBar, rwBar, 8, 4);
      ctx.fill();
      const fillGrad = ctx.createLinearGradient(rx, 0, rx + rwBar, 0);
      fillGrad.addColorStop(0, "#9C7D3D");
      fillGrad.addColorStop(1, "#F2DC9B");
      ctx.fillStyle = fillGrad;
      const activeW = Math.max(12, (rwBar * rulerPct) / 100);
      roundRectPath(ctx, rx, ryBar, activeW, 8, 4);
      ctx.fill();

      // 刻度小竖线
      for (let i = 0; i <= 10; i++) {
        const tx = rx + (rwBar * i) / 10;
        ctx.fillStyle = "rgba(255,255,255,0.22)";
        ctx.fillRect(tx, ryBar + 16, 1, i % 5 === 0 ? 10 : 6);
      }
      // 朱砂针标
      ctx.fillStyle = "#D95338";
      ctx.fillRect(rx + activeW - 2, ryBar - 8, 4, 24);

      // 居中象牙衬线引言与段位称号
      ctx.textAlign = "center";
      ctx.fillStyle = "#F4EFE4";
      ctx.font = `900 32px ${CANVAS_SERIF}`;
      const qLines = wrapCanvasHeadline(ctx, currentQuote.headline, W - 180);
      let qy = 588;
      qLines.slice(0, 2).forEach((ln) => {
        ctx.fillText(ln, W / 2, qy);
        qy += 46;
      });

      ctx.fillStyle = "#B6ADA0";
      ctx.font = `500 20px ${CANVAS_SERIF}`;
      const qbLines = wrapCanvasBalancedLead(ctx, currentQuote.text, W - 170);
      qbLines.slice(0, 3).forEach((ln) => {
        ctx.fillText(ln, W / 2, qy + 8);
        qy += 34;
      });

      ctx.fillStyle = "#D5B774";
      ctx.font = `700 18px ${CANVAS_SANS}`;
      ctx.fillText(`—  ${rk.runwayRank.title}  —`, W / 2, 762);
      ctx.textAlign = "left";

      drawCanvasEditorialStats(ctx, statItems, 76, 804, W - 152, "card");
      drawCanvasQrFooter(ctx, 76, 970, W - 152, "#F4EFE4", "#B4AB9B", shareSeed, isCalcQr, "rgba(213,183,116,0.45)", true);
    } else {
      // ---------- 版式三：宣纸朱印签（真实手作宣纸淡墨远山 + 原研哉画廊留白） ----------
      if (plateImg) {
        ctx.drawImage(plateImg, 0, 0, W, H);
      } else {
        ctx.fillStyle = "#F6F2E8";
        ctx.fillRect(0, 0, W, H);
      }

      // 极简画廊页眉（无繁重外框，尽显宣纸呼吸感）
      ctx.fillStyle = "#746D61";
      ctx.font = `600 18px ${CANVAS_DISPLAY_NUM}`;
      ctx.fillText(`No. ${rk.runwayRank.level} / 2026`, 72, 92);
      ctx.textAlign = "right";
      ctx.font = `500 18px ${CANVAS_SERIF}`;
      ctx.fillText(metaText, W - 72, 92);
      ctx.textAlign = "left";
      ctx.fillStyle = "rgba(120,112,98,0.28)";
      ctx.fillRect(72, 114, W - 144, 1);

      // 右侧留白竖排主标题（逗号自然分列 + 纵中横 Playfair Display 数字）
      ctx.fillStyle = "rgba(145,136,120,0.28)";
      ctx.fillRect(628, 174, 1, 560);

      drawVerticalHeadlineColumns(
        ctx,
        currentQuote.headline,
        782,
        214,
        708,
        46,
        "#1B1916",
        58,
        74
      );

      // 左侧雕塑感大数 + 横排清爽正文 + 石刻朱砂印（multiply 融纸）
      ctx.fillStyle = "#746D61";
      ctx.font = `600 18px ${CANVAS_SANS}`;
      ctx.fillText(heroMetric.label, 72, 224);

      ctx.fillStyle = "#1B1916";
      ctx.font = `900 128px ${CANVAS_DISPLAY_NUM}`;
      ctx.fillText(heroMetric.num, 66, 358);
      const vBigW = ctx.measureText(heroMetric.num).width;
      ctx.fillStyle = "#B8341E";
      ctx.font = `700 40px ${CANVAS_SERIF}`;
      ctx.fillText(heroMetric.unit, 78 + vBigW, 352);

      ctx.fillStyle = "#B8341E";
      ctx.fillRect(72, 392, 50, 3);

      ctx.font = `500 22px ${CANVAS_SERIF}`;
      ctx.fillStyle = "#46413A";
      const leftLines = wrapCanvasBalancedLead(ctx, currentQuote.text, 516);
      let by = 450;
      leftLines.slice(0, 4).forEach((ln) => {
        ctx.fillText(ln, 72, by);
        by += 42;
      });

      // 段位 + 融纸石刻朱砂印
      ctx.fillStyle = "#847C70";
      ctx.font = `600 15px ${CANVAS_SANS}`;
      ctx.fillText("评定段位", 72, 670);
      ctx.fillStyle = "#1B1916";
      ctx.font = `900 26px ${CANVAS_SERIF}`;
      const rkLines = wrapCanvasText(ctx, rk.runwayRank.title, 336);
      rkLines.slice(0, 2).forEach((ln, idx) => {
        ctx.fillText(ln, 72, 708 + idx * 36);
      });

      drawCanvasCinnabarSeal(ctx, 442, 646, 108, rk.sealText, true);

      // 极简画廊单行数据题跋（零表格盒子）
      const colophonLine = statItems.map((st) => `${st.label} ${st.val}`).join("   /   ");
      if (colophonLine) {
        ctx.fillStyle = "rgba(120,112,98,0.28)";
        ctx.fillRect(72, 876, W - 144, 1);
        ctx.fillStyle = "#5C554A";
        ctx.font = `500 19px ${CANVAS_SERIF}`;
        ctx.fillText(colophonLine, 72, 922);
      }

      drawCanvasQrFooter(ctx, 72, 976, W - 144, "#1B1916", "#635F58", shareSeed, isCalcQr, "rgba(27,25,22,0.75)", false);
    }

    trackTelemetryEvent("save_poster", { posterStyle: state.posterStyle });

    const fileName = `自由标价器_${state.posterStyle}_${res.displayCityName}.png`;
    const dataUrl = canvas.toDataURL("image/png");
    const ua = navigator.userAgent || "";
    const isInAppWebView = /MicroMessenger|QQ\/|Weibo|XiaoHongShu|xhs|Aweme|ByteLocale/i.test(ua);
    const isTouchMobile = window.innerWidth <= 760 || /iPhone|iPad|iPod|Android/i.test(ua);

    if (isInAppWebView || isTouchMobile) {
      const renderArea = document.getElementById("receipt-render-area");
      if (renderArea) {
        const canNativeShare = typeof navigator.share === "function" && typeof File !== "undefined";
        renderArea.innerHTML = `
          <div class="wechat-poster-save-box">
            <div class="wechat-save-tip">${
              isInAppWebView
                ? "已生成高清原图 · 请长按下方海报保存到相册或转发"
                : "已生成高清原图 · 长按图片存相册，或用系统分享保存"
            }</div>
            <img src="${dataUrl}" alt="自由标价器专属海报" />
            <div class="wechat-save-actions">
              ${
                canNativeShare
                  ? '<button type="button" class="btn-pill dark" id="btn-native-share-poster">调用系统分享 / 存相册</button>'
                  : ""
              }
              ${
                !isInAppWebView
                  ? '<button type="button" class="btn-pill" id="btn-direct-dl-poster">直接下载 PNG</button>'
                  : ""
              }
              <button type="button" class="btn-pill" id="btn-wechat-poster-back">返回切换版式</button>
            </div>
          </div>
        `;
        const backBtn = document.getElementById("btn-wechat-poster-back");
        if (backBtn) {
          backBtn.addEventListener("click", renderPosterModalContent);
        }
        const directBtn = document.getElementById("btn-direct-dl-poster");
        if (directBtn) {
          directBtn.addEventListener("click", () => {
            const dlLink = document.createElement("a");
            dlLink.href = dataUrl;
            dlLink.download = fileName;
            document.body.appendChild(dlLink);
            dlLink.click();
            document.body.removeChild(dlLink);
            showToast("高清海报图已开始下载");
          });
        }
        const shareBtn = document.getElementById("btn-native-share-poster");
        if (shareBtn) {
          shareBtn.addEventListener("click", async () => {
            try {
              const resBlob = await fetch(dataUrl);
              const blob = await resBlob.blob();
              const file = new File([blob], fileName, { type: "image/png" });
              if (typeof navigator.canShare === "function" && !navigator.canShare({ files: [file] })) {
                await navigator.share({
                  title: "自由标价器 · 专属段位海报",
                  url: shareSeed
                });
                return;
              }
              await navigator.share({
                files: [file],
                title: "自由标价器 · 专属段位海报"
              });
            } catch (err) {
              if (!err || err.name !== "AbortError") {
                showToast("请长按上方海报直接保存到相册");
              }
            }
          });
        }
        showToast("已生成高清海报，长按图片即可保存");
        return;
      }
    }

    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("高清海报图已开始下载");
  }

  function applyCityConfig(groupId, cityId, customCityName = "") {
    const { group, city } = CALC.findCity(groupId, cityId);
    state.groupId = group.id;
    state.cityId = city.id;
    state.customCityName = customCityName ? customCityName.trim() : "";
    state.isCitySkipped = false;
    state.activePersona = "";
    state.monthlyExpense = city.monthlyExpense;
    state.housePriceWan = city.housePriceWan;
    state.monthlyRent = city.monthlyRent;
    state.childCostWan =
      state.childEduStage === "age18"
        ? Math.round(city.childCostWan * 0.78)
        : city.childCostWan;
    state.medicalReserveWan = city.medicalReserveWan;
    markDirtyIfCalculated();
    syncInputsFromState();
    updateAll();
  }

  function copyTextSafe(text, okMsg, btnEl) {
    const onCopied = () => {
      showToast(okMsg || "已复制到剪贴板");
      if (btnEl) {
        const old = btnEl.textContent;
        btnEl.textContent = okMsg || "已复制";
        setTimeout(() => {
          btnEl.textContent = old;
        }, 2200);
      }
    };

    const fallbackCopy = () => {
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.top = "-9999px";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(ta);
        if (ok) onCopied();
        else showToast("复制受限，请手动复制地址栏链接");
      } catch (_) {
        showToast("复制受限，请手动复制地址栏链接");
      }
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(onCopied).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }
  }

  // =========================================================
  // A/B 人生方案同屏对比 + 自由进度快照档案
  // =========================================================
  function findCitySpecById(cityId) {
    for (const g of DATA.locationGroups) {
      const c = g.cities.find((x) => x.id === cityId);
      if (c) return { groupId: g.id, city: c };
    }
    const found = CALC.findCity("cn_new_tier1", "chengdu");
    return { groupId: found.group.id, city: found.city };
  }

  function populateABCitySelects() {
    const selA = document.getElementById("ab-a-city");
    const selB = document.getElementById("ab-b-city");
    if (!selA || !selB) return;
    const html = DATA.locationGroups
      .map((g) => {
        const opts = g.cities
          .map((c) => `<option value="${c.id}">${I18N.getCityName(c)}</option>`)
          .join("");
        return `<optgroup label="${I18N.getGroupName(g)}">${opts}</optgroup>`;
      })
      .join("");
    selA.innerHTML = html;
    selB.innerHTML = html;
    selA.value = abState.a.cityId;
    selB.value = abState.b.cityId;
  }

  function syncABInputs() {
    const map = [
      ["a", abState.a],
      ["b", abState.b]
    ];
    map.forEach(([side, cfg]) => {
      const cEl = document.getElementById(`ab-${side}-city`);
      const eEl = document.getElementById(`ab-${side}-exp`);
      const hEl = document.getElementById(`ab-${side}-housing`);
      const kEl = document.getElementById(`ab-${side}-child`);
      const fEl = document.getElementById(`ab-${side}-formula`);
      if (cEl) cEl.value = cfg.cityId;
      if (eEl) eEl.value = cfg.monthlyExpense;
      if (hEl) hEl.value = cfg.housingMode;
      if (kEl) kEl.value = String(cfg.childCount);
      if (fEl) fEl.value = cfg.formulaMode;
    });
  }

  function buildABComputeState(planCfg) {
    const { groupId, city } = findCitySpecById(planCfg.cityId);
    return {
      ...state,
      isCitySkipped: false,
      customCityName: "",
      groupId,
      cityId: city.id,
      monthlyExpense: Math.max(500, Number(planCfg.monthlyExpense) || city.monthlyExpense),
      housingMode: planCfg.housingMode || "buy",
      housePriceWan: city.housePriceWan,
      monthlyRent: city.monthlyRent,
      childCount: Math.max(0, Number(planCfg.childCount) || 0),
      childCostWan: city.childCostWan,
      childMarriageWan: 0,
      medicalReserveWan: city.medicalReserveWan,
      formulaMode: planCfg.formulaMode || "xiaolin_480"
    };
  }

  function applyABPreset(presetKey) {
    if (presetKey === "sh_vs_dali") {
      abState.a = { groupId: "cn_tier1", cityId: "shanghai", monthlyExpense: 12000, housingMode: "buy", childCount: 1, formulaMode: "xiaolin_480" };
      abState.b = { groupId: "cn_retire_town", cityId: "dali", monthlyExpense: 4800, housingMode: "rent", childCount: 0, formulaMode: "die_with_zero" };
    } else if (presetKey === "perpetual_vs_dwz") {
      const c = CALC.findCity(state.groupId, state.cityId).city;
      abState.a = { groupId: state.groupId, cityId: c.id, monthlyExpense: state.monthlyExpense, housingMode: state.housingMode, childCount: state.childCount, formulaMode: "xiaolin_480" };
      abState.b = { groupId: state.groupId, cityId: c.id, monthlyExpense: state.monthlyExpense, housingMode: state.housingMode, childCount: state.childCount, formulaMode: "die_with_zero" };
    } else if (presetKey === "tier1_vs_nomad") {
      abState.a = { groupId: "cn_tier1", cityId: "beijing", monthlyExpense: 11000, housingMode: "buy", childCount: 1, formulaMode: "xiaolin_480" };
      abState.b = { groupId: "asia_nomad", cityId: "chiangmai", monthlyExpense: 4200, housingMode: "rent", childCount: 0, formulaMode: "die_with_zero" };
    } else if (presetKey === "sync_current_a") {
      abState.a = {
        groupId: state.groupId,
        cityId: state.cityId,
        monthlyExpense: state.monthlyExpense,
        housingMode: state.housingMode,
        childCount: state.childCount,
        formulaMode: state.formulaMode === "custom" ? "xiaolin_480" : state.formulaMode
      };
    }
    syncABInputs();
    renderABCompare();
  }

  function renderABCompare() {
    const diffBanner = document.getElementById("ab-diff-banner");
    const sumAEl = document.getElementById("ab-a-summary");
    const sumBEl = document.getElementById("ab-b-summary");
    const barsEl = document.getElementById("ab-bars-wrap");
    if (!diffBanner || !sumAEl || !sumBEl || !barsEl) return;

    const stA = buildABComputeState(abState.a);
    const stB = buildABComputeState(abState.b);
    const resA = CALC.compute(stA);
    const resB = CALC.compute(stB);

    const diffWan = resA.totalWan - resB.totalWan;
    const yearsA = resA.runway.isPerpetual ? 99 : resA.runway.investYears;
    const yearsB = resB.runway.isPerpetual ? 99 : resB.runway.investYears;
    const diffYears = yearsB - yearsA;
    const en = I18N.isEn();
    const cityAName = I18N.getCityName(resA.city);
    const cityBName = I18N.getCityName(resB.city);

    if (en) {
      diffBanner.innerHTML =
        diffWan >= 0
          ? `Switching from <strong>${cityAName} (Plan A)</strong> to <strong>${cityBName} (Plan B)</strong> cuts target capital by <strong>${I18N.formatWan(diffWan)}</strong>${diffYears > 0.1 ? ` and adds <strong>+${diffYears.toFixed(1)} yrs</strong> of runway.` : "."}`
          : `Compared to Plan A (${cityAName}), <strong>Plan B (${cityBName})</strong> adds <strong>${I18N.formatWan(Math.abs(diffWan))}</strong> to the required capital.`;
    } else {
      diffBanner.innerHTML =
        diffWan >= 0
          ? `从「${cityAName} · 方案 A」切换到「${cityBName} · 方案 B」，自由目标门槛直降 <strong>¥${diffWan.toFixed(1)} 万</strong>${diffYears > 0.1 ? `，现有 ${state.currentSavingsWan} 万存款可多躺 <strong>+${diffYears.toFixed(1)} 年</strong>。` : "。"}`
          : `相比方案 A（${cityAName}），方案 B（${cityBName}）总目标增加 <strong>¥${Math.abs(diffWan).toFixed(1)} 万</strong>。`;
    }

    const renderKpi = (el, r, isB) => {
      const rwText = r.runway.isPerpetual ? (en ? "Perpetual" : "永续躺平") : `${r.runway.investYears.toFixed(1)} ${en ? "yrs" : "年"}`;
      el.innerHTML = `
        <div class="ab-kpi-cell">
          <div class="ab-kpi-lbl">${en ? "FIRE Target" : "自由目标本金"}</div>
          <div class="ab-kpi-val ${isB ? "is-accent" : ""}">${I18N.formatWan(r.totalWan)}</div>
        </div>
        <div class="ab-kpi-cell">
          <div class="ab-kpi-lbl">${en ? `Runway (${state.currentSavingsWan}w)` : `按 ${state.currentSavingsWan}万可躺平`}</div>
          <div class="ab-kpi-val">${rwText}</div>
        </div>
      `;
    };
    renderKpi(sumAEl, resA, false);
    renderKpi(sumBEl, resB, true);

    const maxRow = Math.max(1, resA.totalWan, resB.totalWan);
    const categories = [
      { label: en ? "Living Spend Capital" : "日常开销本金", a: resA.breakdown[0].amountWan, b: resB.breakdown[0].amountWan },
      { label: en ? "Housing Budget" : "居住购房/租房", a: resA.breakdown[1].amountWan, b: resB.breakdown[1].amountWan },
      { label: en ? "Children & Family" : "子女教育与成家", a: resA.breakdown[2].amountWan, b: resB.breakdown[2].amountWan },
      { label: en ? "Total FIRE Target" : "财富自由总目标", a: resA.totalWan, b: resB.totalWan }
    ];
    barsEl.innerHTML = categories
      .map((cat) => {
        const pa = Math.min(100, Math.round((cat.a / maxRow) * 100));
        const pb = Math.min(100, Math.round((cat.b / maxRow) * 100));
        return `
          <div class="ab-bar-pair">
            <div class="ab-bar-top">
              <span>${cat.label}</span>
              <span>A: ${I18N.formatWan(cat.a)}  |  B: ${I18N.formatWan(cat.b)}</span>
            </div>
            <div class="ab-bar-tracks">
              <div class="ab-bar-track"><div class="ab-bar-fill-a" style="width:${Math.max(2, pa)}%"></div></div>
              <div class="ab-bar-track"><div class="ab-bar-fill-b" style="width:${Math.max(2, pb)}%"></div></div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function applyPlanToMain(side) {
    const cfg = side === "b" ? abState.b : abState.a;
    const st = buildABComputeState(cfg);
    Object.assign(state, {
      groupId: st.groupId,
      cityId: st.cityId,
      customCityName: "",
      isCitySkipped: false,
      monthlyExpense: st.monthlyExpense,
      housingMode: st.housingMode,
      housePriceWan: st.housePriceWan,
      monthlyRent: st.monthlyRent,
      childCount: st.childCount,
      childCostWan: st.childCostWan,
      childMarriageWan: 0,
      medicalReserveWan: st.medicalReserveWan,
      formulaMode: st.formulaMode,
      activePersona: ""
    });
    syncInputsFromState();
    switchMainTab("calc");
    runCalculateAnimation();
    showToast(I18N.isEn() ? `Applied Plan ${side.toUpperCase()} to Calculator` : `已将方案 ${side.toUpperCase()} 载入主计算器`);
  }

  function loadSnapshots() {
    try {
      if (typeof localStorage === "undefined") return;
      const raw = localStorage.getItem(SNAPSHOT_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) snapshots = parsed.slice(0, 20);
    } catch (_) {
      snapshots = [];
    }
  }

  function persistSnapshots() {
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(snapshots.slice(0, 20)));
      }
    } catch (_) {}
  }

  function saveCurrentSnapshot() {
    if (!lastResult) updateAll();
    const res = lastResult;
    if (!res) return;
    const en = I18N.isEn();
    const now = new Date();
    const labelTime = `${now.getMonth() + 1}/${now.getDate()} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const item = {
      id: `snap_${Date.now()}`,
      ts: now.toISOString(),
      labelTime,
      cityId: state.cityId,
      groupId: state.groupId,
      cityName: res.displayCityName,
      totalWan: Number(res.totalWan.toFixed(1)),
      savingsWan: Number(state.currentSavingsWan),
      runwayYears: Number(res.runway.investYears.toFixed(1)),
      isPerpetual: Boolean(res.runway.isPerpetual),
      monthlyExpense: Number(state.monthlyExpense),
      housingMode: state.housingMode,
      childCount: Number(state.childCount),
      formulaMode: state.formulaMode,
      rankTitle: res.rankInfo.runwayRank.title,
      payload: {
        groupId: state.groupId,
        cityId: state.cityId,
        customCityName: state.customCityName,
        isCitySkipped: state.isCitySkipped,
        coreMode: state.coreMode,
        householdType: state.householdType,
        monthlyExpense: state.monthlyExpense,
        housingMode: state.housingMode,
        housePriceWan: state.housePriceWan,
        monthlyRent: state.monthlyRent,
        rentCalcMode: state.rentCalcMode,
        childCount: state.childCount,
        childEduStage: state.childEduStage,
        childCostWan: state.childCostWan,
        childMarriageWan: state.childMarriageWan,
        medicalReserveWan: state.medicalReserveWan,
        currentAge: state.currentAge,
        lifeExpectancy: state.lifeExpectancy,
        formulaMode: state.formulaMode,
        currentSavingsWan: state.currentSavingsWan
      }
    };
    snapshots.unshift(item);
    snapshots = snapshots.slice(0, 20);
    persistSnapshots();
    renderSnapshots();
    showToast(en ? "Snapshot saved locally" : `已存档：${res.displayCityName} · 目标 ¥${item.totalWan}万`);
  }

  function renderSnapshotSparkline() {
    const wrap = document.getElementById("snapshot-trend-wrap");
    const svg = document.getElementById("snapshot-trend-svg");
    if (!wrap || !svg) return;
    if (snapshots.length < 2) {
      wrap.style.display = "none";
      return;
    }
    wrap.style.display = "block";
    const chron = snapshots.slice(0, 12).reverse();
    const maxV = Math.max(100, ...chron.map((s) => Math.max(s.totalWan, s.savingsWan)));
    const W = 640;
    const H = 120;
    const padX = 26;
    const padY = 18;
    const spanX = (W - padX * 2) / Math.max(1, chron.length - 1);
    const yOf = (v) => H - padY - (v / maxV) * (H - padY * 2);

    const ptsTarget = chron.map((s, i) => `${(padX + i * spanX).toFixed(1)},${yOf(s.totalWan).toFixed(1)}`).join(" ");
    const ptsSav = chron.map((s, i) => `${(padX + i * spanX).toFixed(1)},${yOf(s.savingsWan).toFixed(1)}`).join(" ");

    let out = `<line x1="${padX}" y1="${H - padY}" x2="${W - padX}" y2="${H - padY}" stroke="#E4E0D8" stroke-width="1" />`;
    out += `<polyline fill="none" stroke="#181715" stroke-width="2" points="${ptsTarget}" />`;
    out += `<polyline fill="none" stroke="#C8432B" stroke-width="2.2" points="${ptsSav}" />`;
    chron.forEach((s, i) => {
      const cx = (padX + i * spanX).toFixed(1);
      out += `<circle cx="${cx}" cy="${yOf(s.totalWan).toFixed(1)}" r="3" fill="#181715" />`;
      out += `<circle cx="${cx}" cy="${yOf(s.savingsWan).toFixed(1)}" r="3.5" fill="#C8432B" />`;
    });
    out += `<text x="${padX}" y="12" font-size="10" fill="#635F58">${I18N.isEn() ? "Ink: Target  |  Red: Savings" : "深墨线：自由目标  |  朱砂线：当前存款"}</text>`;
    svg.innerHTML = out;
  }

  function renderSnapshots() {
    const countEl = document.getElementById("snapshot-count-badge");
    const deltaEl = document.getElementById("snapshot-delta-banner");
    const listEl = document.getElementById("snapshot-list");
    if (!listEl) return;
    const en = I18N.isEn();
    if (countEl) {
      countEl.textContent = en ? `${snapshots.length} saved` : `${snapshots.length} 条存档`;
    }

    if (deltaEl) {
      if (snapshots.length >= 2) {
        const cur = snapshots[0];
        const prev = snapshots[1];
        const dSav = cur.savingsWan - prev.savingsWan;
        const dTar = cur.totalWan - prev.totalWan;
        deltaEl.style.display = "block";
        deltaEl.textContent = en
          ? `Latest vs previous (${prev.labelTime}): Savings ${dSav >= 0 ? "+" : ""}${dSav}w CNY, Target ${dTar >= 0 ? "+" : ""}${dTar.toFixed(1)}w CNY`
          : `相比上一次存档（${prev.labelTime}）：当前存款 ${dSav >= 0 ? "+" : ""}${dSav} 万，自由目标 ${dTar >= 0 ? "+" : ""}${dTar.toFixed(1)} 万`;
      } else {
        deltaEl.style.display = "none";
      }
    }

    renderSnapshotSparkline();

    if (snapshots.length === 0) {
      listEl.innerHTML = `<div style="font-size:12.5px;color:var(--ink-secondary);padding:8px 0;">${
        en
          ? "No snapshots yet. Click 'Save Current Snapshot' above or inside the result card to track progress over time."
          : "暂无存档记录。点击右上角「记录当前方案快照」或结果页按钮，即可记录不同阶段的目标与存款变化。"
      }</div>`;
      return;
    }

    listEl.innerHTML = snapshots
      .map((s) => {
        const rw = s.isPerpetual ? (en ? "Perpetual" : "永续躺平") : `${s.runwayYears} ${en ? "yrs" : "年"}`;
        return `
          <div class="snapshot-card tabular-nums">
            <div>
              <div class="snapshot-title">${s.cityName} · ${I18N.formatWan(s.totalWan)} · ${rw}</div>
              <div class="snapshot-meta">${s.labelTime} · ${en ? "Savings" : "存款"} ${I18N.formatWan(s.savingsWan)} · ${en ? "Spend" : "月支"} ${I18N.formatMonthly(s.monthlyExpense)}</div>
            </div>
            <div class="snapshot-actions">
              <button type="button" class="btn-pill" data-snap-load="${s.id}" style="height:28px;font-size:11.5px;">${en ? "Load" : "载入测算"}</button>
              <button type="button" class="btn-pill" data-snap-a="${s.id}" style="height:28px;font-size:11.5px;">${en ? "-> A" : "送入对比A"}</button>
              <button type="button" class="btn-pill" data-snap-b="${s.id}" style="height:28px;font-size:11.5px;">${en ? "-> B" : "送入对比B"}</button>
              <button type="button" class="btn-pill" data-snap-del="${s.id}" style="height:28px;font-size:11.5px;color:var(--accent-vermilion);">${en ? "Delete" : "删除"}</button>
            </div>
          </div>
        `;
      })
      .join("");
  }

  let switchMainTab = null;

  function bindEvents() {
    document.getElementById("core-mode-switch").addEventListener("click", (e) => {
      const btn = e.target.closest(".core-mode-btn");
      if (!btn) return;
      window.MotionUI?.haptic(6);
      state.coreMode = btn.dataset.cmode;
      syncInputsFromState();
      updateAll();
    });

    const quickTryEl = document.getElementById("intro-quick-try");
    if (quickTryEl) {
      quickTryEl.addEventListener("click", (e) => {
        const chip = e.target.closest("[data-quick-try]");
        if (!chip) return;
        const kind = chip.dataset.quickTry;
        window.MotionUI?.haptic(6);
        const prevWan = state.isCalculated && lastResult ? lastRevealedTargetWan : 0;
        const prevYears = state.isCalculated && lastResult ? lastRevealedRunwayYears : 0;
        if (kind === "dali_rent") {
          const found = CALC.findCity("cn_retire_town", "dali");
          state.groupId = found.group.id;
          state.cityId = found.city.id;
          state.customCityName = "";
          state.isCitySkipped = false;
          state.coreMode = "target";
          state.householdType = "solo";
          state.monthlyExpense = found.city.monthlyExpense;
          state.housingMode = "rent";
          state.monthlyRent = found.city.monthlyRent;
          state.childCount = 0;
          state.childMarriageWan = 0;
          state.marriagePanelOpen = false;
          state.medicalReserveWan = found.city.medicalReserveWan;
          state.formulaMode = "die_with_zero";
          state.activePersona = "";
          activeDrawer = "";
          syncInputsFromState();
        } else if (kind === "runway_100") {
          state.coreMode = "runway";
          state.currentSavingsWan = 100;
          state.activePersona = "";
          activeDrawer = "";
          syncInputsFromState();
        }
        runCalculateAnimation({ fromTargetWan: prevWan, fromRunwayYears: prevYears });
      });
    }

    switchMainTab = (nextTab) => {
      if (!nextTab || currentTab === nextTab) return;
      const dir = TAB_ORDER.indexOf(nextTab) >= TAB_ORDER.indexOf(currentTab) ? 1 : -1;
      currentTab = nextTab;
      document.querySelectorAll(".nav-tab").forEach((b) => {
        b.classList.toggle("active", b.dataset.tab === nextTab);
      });
      document.getElementById("pane-calc").classList.toggle("active", nextTab === "calc");
      document.getElementById("pane-compare").classList.toggle("active", nextTab === "compare");
      document.getElementById("pane-optimize").classList.toggle("active", nextTab === "optimize");
      document.getElementById("pane-reports").classList.toggle("active", nextTab === "reports");
      window.MotionUI?.syncSegmentedThumb(document.querySelector(".nav-tabs"), false);
      window.MotionUI?.animateTabPane(document.getElementById(`pane-${nextTab}`), dir);
      if (nextTab === "compare") {
        renderABCompare();
        renderSnapshots();
      } else if (nextTab === "optimize") {
        window.MotionUI?.animateStaggerList(
          document.getElementById("all-cities-runway-grid"),
          ".grid-tile-btn",
          10
        );
      }
    };

    document.querySelectorAll(".nav-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.MotionUI?.haptic(6);
        switchMainTab(btn.dataset.tab);
      });
    });

    document.getElementById("btn-toggle-city-drawer").addEventListener("click", () => {
      activeDrawer = activeDrawer === "city" ? "" : "city";
      syncHelperDrawers(false);
    });

    document.getElementById("btn-toggle-persona-drawer").addEventListener("click", () => {
      activeDrawer = activeDrawer === "persona" ? "" : "persona";
      syncHelperDrawers(false);
    });

    document.getElementById("btn-open-glossary").addEventListener("click", () => {
      openExplainModal(null);
    });

    document.getElementById("btn-inline-glossary").addEventListener("click", () => {
      openExplainModal(null);
    });

    document.getElementById("btn-reset-state").addEventListener("click", resetStateToDefault);
    document.getElementById("btn-bar-reset").addEventListener("click", resetStateToDefault);

    const langToggleBtn = document.getElementById("btn-lang-toggle");
    if (langToggleBtn) {
      langToggleBtn.addEventListener("click", () => {
        I18N.toggleLang();
        renderCityDropdowns();
        populateABCitySelects();
        syncABInputs();
        updateAll();
        renderABCompare();
        renderSnapshots();
        refreshDataFreshnessLabels();
        window.MotionUI?.syncAllSegmentedThumbs(true);
        showToast(I18N.isEn() ? "Switched to English (with USD equivalents)" : "已切换回中文显示");
      });
    }

    document.getElementById("btn-save-snapshot").addEventListener("click", saveCurrentSnapshot);
    document.getElementById("btn-save-snapshot-tab").addEventListener("click", saveCurrentSnapshot);
    document.getElementById("btn-jump-ab-compare").addEventListener("click", () => {
      window.MotionUI?.haptic(6);
      applyABPreset("sync_current_a");
      switchMainTab("compare");
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    document.querySelectorAll("[data-ab-preset]").forEach((btn) => {
      btn.addEventListener("click", () => applyABPreset(btn.dataset.abPreset));
    });

    ["a", "b"].forEach((side) => {
      const cEl = document.getElementById(`ab-${side}-city`);
      const eEl = document.getElementById(`ab-${side}-exp`);
      const hEl = document.getElementById(`ab-${side}-housing`);
      const kEl = document.getElementById(`ab-${side}-child`);
      const fEl = document.getElementById(`ab-${side}-formula`);
      if (cEl) {
        cEl.addEventListener("change", (e) => {
          const { groupId, city } = findCitySpecById(e.target.value);
          abState[side].groupId = groupId;
          abState[side].cityId = city.id;
          abState[side].monthlyExpense = city.monthlyExpense;
          if (eEl) eEl.value = city.monthlyExpense;
          renderABCompare();
        });
      }
      if (eEl) {
        eEl.addEventListener("input", (e) => {
          abState[side].monthlyExpense = Math.max(500, Number(e.target.value) || 500);
          renderABCompare();
        });
      }
      if (hEl) {
        hEl.addEventListener("change", (e) => {
          abState[side].housingMode = e.target.value;
          renderABCompare();
        });
      }
      if (kEl) {
        kEl.addEventListener("change", (e) => {
          abState[side].childCount = Math.max(0, Number(e.target.value) || 0);
          renderABCompare();
        });
      }
      if (fEl) {
        fEl.addEventListener("change", (e) => {
          abState[side].formulaMode = e.target.value;
          renderABCompare();
        });
      }
    });

    document.getElementById("btn-apply-plan-a").addEventListener("click", () => applyPlanToMain("a"));
    document.getElementById("btn-apply-plan-b").addEventListener("click", () => applyPlanToMain("b"));

    document.getElementById("snapshot-list").addEventListener("click", (e) => {
      const loadBtn = e.target.closest("[data-snap-load]");
      if (loadBtn) {
        const s = snapshots.find((x) => x.id === loadBtn.dataset.snapLoad);
        if (s && s.payload) {
          Object.assign(state, s.payload);
          syncInputsFromState();
          switchMainTab("calc");
          runCalculateAnimation();
          showToast(I18N.isEn() ? "Snapshot loaded" : `已载入快照：${s.cityName}`);
        }
        return;
      }
      const aBtn = e.target.closest("[data-snap-a]");
      if (aBtn) {
        const s = snapshots.find((x) => x.id === aBtn.dataset.snapA);
        if (s) {
          abState.a = { groupId: s.groupId, cityId: s.cityId, monthlyExpense: s.monthlyExpense, housingMode: s.housingMode, childCount: s.childCount, formulaMode: s.formulaMode === "custom" ? "xiaolin_480" : s.formulaMode };
          syncABInputs();
          renderABCompare();
          showToast(I18N.isEn() ? "Loaded into Plan A" : "已载入方案 A");
        }
        return;
      }
      const bBtn = e.target.closest("[data-snap-b]");
      if (bBtn) {
        const s = snapshots.find((x) => x.id === bBtn.dataset.snapB);
        if (s) {
          abState.b = { groupId: s.groupId, cityId: s.cityId, monthlyExpense: s.monthlyExpense, housingMode: s.housingMode, childCount: s.childCount, formulaMode: s.formulaMode === "custom" ? "xiaolin_480" : s.formulaMode };
          syncABInputs();
          renderABCompare();
          showToast(I18N.isEn() ? "Loaded into Plan B" : "已载入方案 B");
        }
        return;
      }
      const delBtn = e.target.closest("[data-snap-del]");
      if (delBtn) {
        snapshots = snapshots.filter((x) => x.id !== delBtn.dataset.snapDel);
        persistSnapshots();
        renderSnapshots();
      }
    });

    document.getElementById("btn-calc-reveal").addEventListener("click", () => {
      window.MotionUI?.haptic(8);
      const fromWan = state.isCalculated ? lastRevealedTargetWan : 0;
      const fromYears = state.isCalculated ? lastRevealedRunwayYears : 0;
      runCalculateAnimation({ fromTargetWan: fromWan, fromRunwayYears: fromYears });
    });

    // 结果后置反馈区：觉得多了 / 觉得少了 / 撤销 / 去对比 112 城
    document.getElementById("btn-fb-too-high").addEventListener("click", () => {
      feedbackMode = feedbackMode === "cut" ? "" : "cut";
      if (lastResult) renderFeedbackPanel(lastResult);
    });

    document.getElementById("btn-fb-too-low").addEventListener("click", () => {
      feedbackMode = feedbackMode === "upgrade" ? "" : "upgrade";
      if (lastResult) renderFeedbackPanel(lastResult);
    });

    document.getElementById("btn-undo-tune").addEventListener("click", () => {
      if (!prevStateSnapshot) return;
      const curWan = lastResult ? lastResult.totalWan : 0;
      const curYears = lastResult ? lastResult.runway.investYears : 0;
      state = prevStateSnapshot;
      prevStateSnapshot = null;
      syncInputsFromState();
      runCalculateAnimation({ fromTargetWan: curWan, fromRunwayYears: curYears, noScroll: true });
      showToast("已撤销上一步微调");
    });

    document.getElementById("btn-jump-city-compare").addEventListener("click", () => {
      window.MotionUI?.haptic(6);
      switchMainTab("optimize");
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    // 00. 城市即时搜索与未收录小城代入
    const citySearchInput = document.getElementById("city-search-input");
    const citySearchRes = document.getElementById("city-search-results");
    citySearchInput.addEventListener("input", (e) => {
      renderCitySearchResults(e.target.value);
    });
    citySearchInput.addEventListener("focus", (e) => {
      if (e.target.value.trim()) renderCitySearchResults(e.target.value);
    });
    document.getElementById("btn-clear-city-search").addEventListener("click", () => {
      citySearchInput.value = "";
      renderCitySearchResults("");
    });
    citySearchRes.addEventListener("click", (e) => {
      const btn = e.target.closest(".city-search-item");
      if (!btn) return;
      const gId = btn.dataset.searchGroup;
      const cId = btn.dataset.searchCity;
      const customName = btn.dataset.customCity || "";
      applyCityConfig(gId, cId, customName);
      citySearchInput.value = customName ? customName : CALC.findCity(gId, cId).city.name;
      window.MotionUI?.animatePopover(citySearchRes, false);
      activeDrawer = "";
      syncInputsFromState();
      showToast(
        customName
          ? `已按「${customName}」套用同能级参考基准`
          : `已切换为「${CALC.findCity(gId, cId).city.name}」参考基准`
      );
    });

    // 01. 几人生活口径切换
    document.getElementById("household-mode-group").addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-opt");
      if (!btn) return;
      state.householdType = btn.dataset.hhtype === "couple" ? "couple" : "solo";
      state.activePersona = "";
      markDirtyIfCalculated();
      syncInputsFromState();
      updateAll();
    });

    // 03. 子女婚嫁支持折叠面板
    document.getElementById("btn-toggle-marriage-box").addEventListener("click", () => {
      const box = document.getElementById("marriage-ext-body");
      const isCurrentlyOpen =
        box && box.dataset.disclosureOpen !== undefined
          ? box.dataset.disclosureOpen === "true"
          : box?.style.display !== "none";
      state.marriagePanelOpen = !isCurrentlyOpen;
      syncInputsFromState();
      saveStateToStorage();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.querySelectorAll(".modal-overlay.open").forEach((m) => closeModalSafe(m));
        if (citySearchRes) window.MotionUI?.animatePopover(citySearchRes, false);
      }
    });

    document.getElementById("btn-open-pass").addEventListener("click", openPassModal);
    document.getElementById("hero-target-rank-btn").addEventListener("click", openPassModal);
    document.getElementById("hero-runway-rank-btn").addEventListener("click", openPassModal);
    document.getElementById("btn-optimize-open-poster").addEventListener("click", openPassModal);
    document.getElementById("btn-download-poster-png").addEventListener("click", downloadPosterPng);

    // 三套海报版式切换
    document.getElementById("poster-style-tabs").addEventListener("click", (e) => {
      const tab = e.target.closest("[data-pstyle]");
      if (!tab) return;
      window.MotionUI?.haptic(6);
      state.posterStyle = tab.dataset.pstyle;
      saveStateToStorage();
      renderPosterModalContent();
      window.MotionUI?.crossfadeElement(document.getElementById("receipt-render-area"));
    });

    // 海报显示项切换（切换显隐后自动切回仅工具二维码，防止已隐藏字段仍留在旧二维码内）
    document.getElementById("poster-toggle-chips").addEventListener("click", (e) => {
      const chip = e.target.closest("[data-ptoggle]");
      if (!chip) return;
      const key = chip.dataset.ptoggle;
      state.posterOptions[key] = !state.posterOptions[key];
      saveStateToStorage();
      resetPosterQrToTool(false);
      renderPosterModalContent();
    });

    document.getElementById("btn-switch-roast").addEventListener("click", () => {
      window.MotionUI?.haptic(6);
      state.roastIdx = (state.roastIdx + 1) % 3;
      renderPosterModalContent();
      window.MotionUI?.crossfadeElement(document.getElementById("receipt-render-area"));
    });

    // 默认只复制干净工具首页链接，绝不偷偷塞入测算参数
    document.getElementById("btn-copy-share-link").addEventListener("click", () => {
      const cleanToolUrl = window.FREEDOM_SHARE_CONFIG.getToolUrl();
      const btn = document.getElementById("btn-copy-share-link");
      copyTextSafe(cleanToolUrl, "已复制干净工具链接（不含测算数据）", btn);
      trackTelemetryEvent("share_link", { shareMode: "tool", posterStyle: state.posterStyle });
    });

    document.getElementById("btn-reset-poster-qr-tool").addEventListener("click", () => {
      resetPosterQrToTool(true);
      renderPosterModalContent();
      showToast("海报二维码已切回「仅分享工具」");
    });

    document.getElementById("btn-open-share-calc").addEventListener("click", openShareCalcModal);
    document.getElementById("btn-result-share-calc").addEventListener("click", openShareCalcModal);

    ["chk-share-plan", "chk-share-meta", "chk-share-savings"].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("change", () => {
        if (!shareCalcSelection) {
          shareCalcSelection = window.FREEDOM_SHARE_CONFIG.getDefaultCalcShareSelection(state);
        }
        if (id === "chk-share-plan") shareCalcSelection.includePlan = el.checked;
        if (id === "chk-share-meta") shareCalcSelection.includeMeta = el.checked;
        if (id === "chk-share-savings") shareCalcSelection.includeSavings = el.checked;
        generatedCalcShareUrl = "";
        renderShareCalcModal();
      });
    });

    document.getElementById("btn-generate-calc-share").addEventListener("click", () => {
      if (!lastResult) return;
      if (!shareCalcSelection) {
        shareCalcSelection = window.FREEDOM_SHARE_CONFIG.getDefaultCalcShareSelection(state);
      }
      const nextUrl = window.FREEDOM_SHARE_CONFIG.buildCalcShareUrl(state, shareCalcSelection);
      if (!nextUrl) {
        showToast("当前勾选字段不足以复现测算，请补全必需项");
        return;
      }
      generatedCalcShareUrl = nextUrl;
      renderShareCalcModal();
    });

    document.getElementById("btn-copy-calc-share-url").addEventListener("click", () => {
      if (!generatedCalcShareUrl) return;
      const btn = document.getElementById("btn-copy-calc-share-url");
      copyTextSafe(generatedCalcShareUrl, "已复制测算分享链接", btn);
      trackTelemetryEvent("share_link", { shareMode: "calc" });
    });

    document.getElementById("btn-apply-calc-qr-to-poster").addEventListener("click", () => {
      if (!generatedCalcShareUrl) return;
      posterQrMode = "calc";
      posterCustomQrUrl = generatedCalcShareUrl;
      closeModalSafe(document.getElementById("modal-share-calc"));
      renderPosterModalContent();
      openModalSafe(document.getElementById("modal-receipt"));
      showToast("已将当前测算链接写入海报二维码");
    });

    document.getElementById("btn-skip-city").addEventListener("click", () => {
      state.isCitySkipped = !state.isCitySkipped;
      if (state.isCitySkipped) state.customCityName = "";
      markDirtyIfCalculated();
      syncInputsFromState();
      updateAll();
    });

    document.getElementById("group-select").addEventListener("change", (e) => {
      const gId = e.target.value;
      const grp = DATA.locationGroups.find((g) => g.id === gId);
      if (grp && grp.cities.length > 0) {
        applyCityConfig(grp.id, grp.cities[0].id);
      }
    });

    document.getElementById("city-select").addEventListener("change", (e) => {
      const cId = e.target.value;
      if (cId) {
        applyCityConfig(state.groupId, cId);
      }
    });

    document.getElementById("compare-city-select").addEventListener("change", (e) => {
      const val = e.target.value;
      if (!val) return;
      const [gId, cId] = val.split("::");
      if (gId && cId) {
        const existsIdx = state.compareCitySpecs.findIndex((s) => s.cityId === cId);
        if (existsIdx === -1) {
          state.compareCitySpecs.pop();
          state.compareCitySpecs.unshift({ groupId: gId, cityId: cId });
        }
        applyCityConfig(gId, cId);
        e.target.value = "";
      }
    });

    document.getElementById("all-cities-runway-group").addEventListener("change", (e) => {
      state.compareRegionId = e.target.value;
      updateAll();
      window.MotionUI?.animateStaggerList(
        document.getElementById("all-cities-runway-grid"),
        ".grid-tile-btn",
        10
      );
    });

    document.body.addEventListener("click", (e) => {
      if (!e.target.closest(".city-search-wrap") && citySearchRes) {
        window.MotionUI?.animatePopover(citySearchRes, false);
      }

      const qBtn = e.target.closest(".q-btn");
      if (qBtn) {
        e.stopPropagation();
        openExplainModal(qBtn.dataset.help);
        return;
      }

      if (e.target.id === "btn-view-city-yearbook") {
        openCityYearbookModal(null);
        return;
      }

      if (e.target.id === "btn-modal-download-csv") {
        exportAllCitiesCSV();
        return;
      }

      if (e.target.id === "btn-quick-switch-dwz") {
        state.formulaMode = "die_with_zero";
        state.activePersona = "";
        syncInputsFromState();
        updateAll();
        return;
      }

      const openReportBtn = e.target.closest("[data-open-report]");
      if (openReportBtn) {
        openCityYearbookModal(openReportBtn.dataset.openReport);
        return;
      }

      const openHelpCard = e.target.closest("[data-open-help]");
      if (openHelpCard) {
        openExplainModal(openHelpCard.dataset.openHelp);
        return;
      }

      const jumpCityBtn = e.target.closest("[data-jump-city]");
      if (jumpCityBtn) {
        applyCityConfig(jumpCityBtn.dataset.jumpGroup, jumpCityBtn.dataset.jumpCity);
        return;
      }

      if (e.target.id === "btn-show-all-glossary") {
        openExplainModal(null);
        return;
      }

      if (e.target.id === "btn-got-it" || e.target.id === "btn-close-explain" || e.target.id === "modal-explain") {
        closeModalSafe(document.getElementById("modal-explain"));
        return;
      }

      if (
        e.target.id === "btn-close-doc-viewer" ||
        e.target.id === "btn-modal-close-doc" ||
        e.target.id === "modal-doc-viewer"
      ) {
        closeModalSafe(document.getElementById("modal-doc-viewer"));
        return;
      }

      if (e.target.id === "btn-close-receipt" || e.target.id === "modal-receipt") {
        closeModalSafe(document.getElementById("modal-receipt"));
        return;
      }

      if (e.target.id === "btn-close-share-calc" || e.target.id === "modal-share-calc") {
        closeModalSafe(document.getElementById("modal-share-calc"));
        return;
      }

      const fbApplyBtn = e.target.closest("[data-fb-apply], [data-fb-idx]");
      if (fbApplyBtn) {
        const kind = fbApplyBtn.dataset.fbKind || "cut";
        const idx = Number(fbApplyBtn.dataset.fbIdx);
        applyQuickTune(kind, idx);
        return;
      }

      const leverBtn = e.target.closest("[data-lever-idx]");
      if (leverBtn && lastResult) {
        const idx = Number(leverBtn.dataset.leverIdx);
        applyQuickTune("cut", idx);
      }
    });

    document.getElementById("persona-grid").addEventListener("click", (e) => {
      const chip = e.target.closest(".grid-tile-btn");
      if (!chip) return;
      const persona = DATA.personas.find((p) => p.id === chip.dataset.persona);
      if (persona) {
        const prevWan = state.isCalculated && lastResult ? lastRevealedTargetWan : 0;
        const prevYears = state.isCalculated && lastResult ? lastRevealedRunwayYears : 0;
        activeDrawer = "";
        state.activePersona = persona.id;
        state.customCityName = "";
        state.isCitySkipped = false;
        state.childMarriageWan = 0;
        state.marriagePanelOpen = false;
        Object.assign(state, persona.config);
        syncInputsFromState();
        runCalculateAnimation({ fromTargetWan: prevWan, fromRunwayYears: prevYears });
      }
    });

    // 01. 日常开销
    document.getElementById("expense-presets").addEventListener("click", (e) => {
      const chip = e.target.closest(".p-pill");
      if (!chip) return;
      state.monthlyExpense = Number(chip.dataset.expVal);
      state.activePersona = "";
      markDirtyIfCalculated();
      syncInputsFromState();
      updateAll();
      window.MotionUI?.pulseElement(document.getElementById("subtotal-daily")?.closest(".num-slot-wrap"));
    });

    document.getElementById("slider-expense").addEventListener("input", (e) => {
      state.monthlyExpense = Number(e.target.value);
      state.activePersona = "";
      markDirtyIfCalculated();
      syncInputsFromState();
      updateAll();
    });

    document.getElementById("input-expense").addEventListener("input", (e) => {
      state.monthlyExpense = Math.max(0, Number(e.target.value) || 0);
      state.activePersona = "";
      document.getElementById("slider-expense").value = Math.min(100000, state.monthlyExpense);
      markDirtyIfCalculated();
      updateAll();
    });

    // 02. 居住方式
    document.getElementById("housing-mode-group").addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-opt");
      if (!btn) return;
      window.MotionUI?.haptic(6);
      state.housingMode = btn.dataset.hmode;
      state.activePersona = "";
      markDirtyIfCalculated();
      syncInputsFromState();
      updateAll();
    });

    document.getElementById("rent-calc-mode-group").addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-opt");
      if (!btn) return;
      state.rentCalcMode = btn.dataset.rcmode;
      state.activePersona = "";
      markDirtyIfCalculated();
      syncInputsFromState();
      updateAll();
    });

    document.getElementById("house-presets").addEventListener("click", (e) => {
      const chip = e.target.closest(".p-pill");
      if (!chip) return;
      state.housePriceWan = Number(chip.dataset.houseVal);
      state.activePersona = "";
      markDirtyIfCalculated();
      syncInputsFromState();
      updateAll();
      window.MotionUI?.pulseElement(document.getElementById("subtotal-housing-buy")?.closest(".num-slot-wrap"));
    });

    document.getElementById("slider-house-price").addEventListener("input", (e) => {
      state.housePriceWan = Number(e.target.value);
      state.activePersona = "";
      markDirtyIfCalculated();
      syncInputsFromState();
      updateAll();
    });

    document.getElementById("input-house-price").addEventListener("input", (e) => {
      state.housePriceWan = Math.max(0, Number(e.target.value) || 0);
      state.activePersona = "";
      document.getElementById("slider-house-price").value = Math.min(5000, state.housePriceWan);
      markDirtyIfCalculated();
      updateAll();
    });

    document.getElementById("rent-presets").addEventListener("click", (e) => {
      const chip = e.target.closest(".p-pill");
      if (!chip) return;
      state.monthlyRent = Number(chip.dataset.rentVal);
      state.activePersona = "";
      markDirtyIfCalculated();
      syncInputsFromState();
      updateAll();
      window.MotionUI?.pulseElement(document.getElementById("subtotal-housing-rent")?.closest(".num-slot-wrap"));
    });

    document.getElementById("slider-rent").addEventListener("input", (e) => {
      state.monthlyRent = Number(e.target.value);
      state.activePersona = "";
      markDirtyIfCalculated();
      syncInputsFromState();
      updateAll();
    });

    document.getElementById("input-rent").addEventListener("input", (e) => {
      state.monthlyRent = Math.max(0, Number(e.target.value) || 0);
      state.activePersona = "";
      document.getElementById("slider-rent").value = Math.min(50000, state.monthlyRent);
      markDirtyIfCalculated();
      updateAll();
    });

    // 03. 子女教育与成家婚嫁
    document.getElementById("child-count-grid").addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-opt");
      if (!btn) return;
      state.childCount = Number(btn.dataset.count);
      state.activePersona = "";
      markDirtyIfCalculated();
      syncInputsFromState();
      updateAll();
    });

    document.getElementById("btn-child-minus").addEventListener("click", () => {
      state.childCount = Math.max(0, (Number(state.childCount) || 0) - 1);
      state.activePersona = "";
      markDirtyIfCalculated();
      syncInputsFromState();
      updateAll();
      window.MotionUI?.pulseElement(document.querySelector(".child-stepper"));
    });

    document.getElementById("btn-child-plus").addEventListener("click", () => {
      state.childCount = Math.min(20, (Number(state.childCount) || 0) + 1);
      state.activePersona = "";
      markDirtyIfCalculated();
      syncInputsFromState();
      updateAll();
      window.MotionUI?.pulseElement(document.querySelector(".child-stepper"));
    });

    document.getElementById("input-child-count").addEventListener("input", (e) => {
      state.childCount = Math.max(0, Math.min(20, Math.round(Number(e.target.value) || 0)));
      state.activePersona = "";
      document.querySelectorAll("#child-count-grid .seg-opt").forEach((btn) => {
        btn.classList.toggle("active", Number(btn.dataset.count) === Number(state.childCount));
      });
      window.MotionUI?.syncSegmentedThumb(document.getElementById("child-count-grid"), false);
      setDisclosure(document.getElementById("panel-child-cost"), state.childCount > 0, {
        immediate: false
      });
      markDirtyIfCalculated();
      updateAll();
    });

    document.getElementById("child-stage-group").addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-opt");
      if (!btn) return;
      const newStage = btn.dataset.cstage;
      if (newStage !== state.childEduStage) {
        state.childEduStage = newStage;
        const { city } = CALC.findCity(state.groupId, state.cityId);
        state.childCostWan =
          newStage === "age18"
            ? Math.max(20, Math.round(city.childCostWan * 0.78))
            : city.childCostWan;
        state.activePersona = "";
        markDirtyIfCalculated();
        syncInputsFromState();
        updateAll();
      }
    });

    document.getElementById("child-cost-presets").addEventListener("click", (e) => {
      const chip = e.target.closest(".p-pill");
      if (!chip) return;
      state.childCostWan = Number(chip.dataset.childcostVal);
      state.activePersona = "";
      markDirtyIfCalculated();
      syncInputsFromState();
      updateAll();
      window.MotionUI?.pulseElement(document.getElementById("subtotal-child")?.closest(".num-slot-wrap"));
    });

    document.getElementById("slider-child-cost").addEventListener("input", (e) => {
      state.childCostWan = Number(e.target.value);
      state.activePersona = "";
      markDirtyIfCalculated();
      syncInputsFromState();
      updateAll();
    });

    document.getElementById("input-child-cost").addEventListener("input", (e) => {
      state.childCostWan = Math.max(0, Number(e.target.value) || 0);
      state.activePersona = "";
      document.getElementById("slider-child-cost").value = Math.min(500, state.childCostWan);
      markDirtyIfCalculated();
      updateAll();
    });

    document.getElementById("marriage-presets").addEventListener("click", (e) => {
      const chip = e.target.closest("[data-marriage-val]");
      if (!chip) return;
      state.childMarriageWan = Number(chip.dataset.marriageVal);
      state.activePersona = "";
      markDirtyIfCalculated();
      syncInputsFromState();
      updateAll();
      window.MotionUI?.pulseElement(document.getElementById("subtotal-child-marriage")?.closest(".num-slot-wrap"));
    });

    document.getElementById("slider-child-marriage").addEventListener("input", (e) => {
      state.childMarriageWan = Number(e.target.value);
      state.activePersona = "";
      markDirtyIfCalculated();
      syncInputsFromState();
      updateAll();
    });

    document.getElementById("input-child-marriage").addEventListener("input", (e) => {
      state.childMarriageWan = Math.max(0, Number(e.target.value) || 0);
      state.activePersona = "";
      document.getElementById("slider-child-marriage").value = Math.min(1000, state.childMarriageWan);
      markDirtyIfCalculated();
      updateAll();
    });

    // 04. 医疗储备
    document.getElementById("medical-presets").addEventListener("click", (e) => {
      const chip = e.target.closest(".p-pill");
      if (!chip) return;
      state.medicalReserveWan = Number(chip.dataset.medVal);
      state.activePersona = "";
      markDirtyIfCalculated();
      syncInputsFromState();
      updateAll();
      window.MotionUI?.pulseElement(document.getElementById("subtotal-medical")?.closest(".num-slot-wrap"));
    });

    document.getElementById("slider-medical").addEventListener("input", (e) => {
      state.medicalReserveWan = Number(e.target.value);
      state.activePersona = "";
      markDirtyIfCalculated();
      syncInputsFromState();
      updateAll();
    });

    document.getElementById("input-medical").addEventListener("input", (e) => {
      state.medicalReserveWan = Math.max(0, Number(e.target.value) || 0);
      state.activePersona = "";
      document.getElementById("slider-medical").value = Math.min(1000, state.medicalReserveWan);
      markDirtyIfCalculated();
      updateAll();
    });

    // 05. 当前年龄与预期寿命
    document.getElementById("slider-current-age").addEventListener("input", (e) => {
      state.currentAge = Number(e.target.value);
      if (state.lifeExpectancy < state.currentAge + 1) {
        state.lifeExpectancy = Math.min(130, state.currentAge + 1);
      }
      markDirtyIfCalculated();
      syncInputsFromState();
      updateAll();
    });

    document.getElementById("slider-life-exp").addEventListener("input", (e) => {
      state.lifeExpectancy = Math.max(state.currentAge + 1, Number(e.target.value));
      markDirtyIfCalculated();
      syncInputsFromState();
      updateAll();
    });

    // 06. 计算标准
    document.getElementById("engine-grid").addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-opt");
      if (!btn) return;
      window.MotionUI?.haptic(6);
      state.formulaMode = btn.dataset.fmode;
      state.activePersona = "";
      markDirtyIfCalculated();
      syncInputsFromState();
      updateAll();
    });

    document.getElementById("slider-custom-nom").addEventListener("input", (e) => {
      state.customNominalReturn = Number(e.target.value);
      markDirtyIfCalculated();
      syncInputsFromState();
      updateAll();
    });

    document.getElementById("slider-custom-inf").addEventListener("input", (e) => {
      state.customInflation = Number(e.target.value);
      markDirtyIfCalculated();
      syncInputsFromState();
      updateAll();
    });

    // 存款测试
    document.getElementById("savings-presets").addEventListener("click", (e) => {
      const chip = e.target.closest(".p-pill");
      if (!chip) return;
      state.currentSavingsWan = Number(chip.dataset.savVal);
      markDirtyIfCalculated();
      syncInputsFromState();
      updateAll();
      window.MotionUI?.pulseElement(document.querySelector("#runway-savings-box .num-slot-wrap"));
    });

    document.getElementById("slider-savings").addEventListener("input", (e) => {
      state.currentSavingsWan = Number(e.target.value);
      markDirtyIfCalculated();
      syncInputsFromState();
      updateAll();
    });

    document.getElementById("input-savings").addEventListener("input", (e) => {
      state.currentSavingsWan = Math.max(0, Number(e.target.value) || 0);
      document.getElementById("slider-savings").value = Math.min(2000, state.currentSavingsWan);
      markDirtyIfCalculated();
      updateAll();
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
