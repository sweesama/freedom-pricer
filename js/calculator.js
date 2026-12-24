/**
 * 自由标价器 · 核心测算引擎
 * 1. 【算目标】财富自由需要多少钱 (compute)
 *    - 长期租房：按「当前年龄 → 预期寿命」剩余租住月数计算（或可选边理财边付租折现）
 *    - 子女教育：支持「至18岁成人 / 至22岁大学毕业」+ 可选「成家婚嫁支持（买房/彩礼/嫁妆，可为0）」
 *    - 年龄与预期寿命：支持 12~85 岁当前年龄，预期寿命最低仅需比当前年龄大 1 岁（最高 130 岁）
 * 2. 【算年数】现有存款能躺平多少年 (computeRunway) + 任意城市自由对比
 * 3. 【算段位与海报金句】7大段位 + 击败全国百分比 + 极简视觉海报金句
 */

window.FreedomCalculator = {
  findCity(groupId, cityId) {
    const groups = window.FREEDOM_DATA.locationGroups;
    for (const g of groups) {
      for (const c of g.cities) {
        if (c.id === cityId) {
          return { group: g, city: c };
        }
      }
    }
    return { group: groups[1], city: groups[1].cities[0] };
  },

  /**
   * 根据城市房价计算当地子女婚嫁/买房/彩礼/嫁妆参考值（单位：万元）
   */
  getCityMarriageDefaults(city) {
    const hp = Number(city.housePriceWan) || 150;
    return {
      none: 0,
      dowry: Math.max(12, Math.round(hp * 0.22)), // 女孩嫁妆/陪嫁支持（约当地套均房价22%）
      bride_down: Math.max(28, Math.round(hp * 0.35 + 16)), // 男孩婚房首付(35%)+彩礼酒席
      bride_full: Math.max(45, Math.round(hp + 20)) // 男孩全款婚房+彩礼酒席
    };
  },

  calculateMultiplier(state) {
    const mode = state.formulaMode || "xiaolin_480";
    const currentAge = Math.max(12, Math.min(85, Number(state.currentAge) || 35));
    const lifeExpectancy = Math.max(currentAge + 1, Math.min(130, Number(state.lifeExpectancy) || 85));
    const remainingYears = lifeExpectancy - currentAge;

    if (mode === "xiaolin_480") {
      return {
        multiplier: 480,
        realReturnPct: 2.5,
        modeLabel: "480倍 · 本金永续",
        shortDesc: "按 2.5% 抗通胀净收益测算，只花利息、本金永远不减"
      };
    }

    if (mode === "rule_300") {
      return {
        multiplier: 300,
        realReturnPct: 4.0,
        modeLabel: "300倍 · 4%法则",
        shortDesc: "按每年提取 4% 测算，国际经典退休法则"
      };
    }

    if (mode === "die_with_zero") {
      const r = 0.025;
      const annuityYears = (1 - Math.pow(1 + r, -remainingYears)) / r;
      const mult = Math.max(12, Math.round(12 * annuityYears));
      return {
        multiplier: mult,
        realReturnPct: 2.5,
        modeLabel: `${mult}倍 · ${lifeExpectancy}岁花光`,
        shortDesc: `从 ${currentAge} 岁花到 ${lifeExpectancy} 岁（共 ${remainingYears} 年 / ${remainingYears * 12} 个月）本金刚好清零`
      };
    }

    if (mode === "custom") {
      const nominal = Number(state.customNominalReturn) || 4.5;
      // The slider and shared plans both allow an explicit 0% inflation rate.
      const rawInflation = String(state.customInflation ?? "").trim();
      const inflation = rawInflation !== "" && Number.isFinite(Number(rawInflation))
        ? Number(rawInflation)
        : 2.0;
      const realNet = Math.max(0.5, Number((nominal - inflation).toFixed(2)));
      const mult = Math.round(12 / (realNet / 100));
      return {
        multiplier: mult,
        realReturnPct: realNet,
        modeLabel: `${mult}倍 · 净收益${realNet}%`,
        shortDesc: `名义年化 ${nominal}% 扣除长期通胀 ${inflation}%`
      };
    }

    return {
      multiplier: 480,
      realReturnPct: 2.5,
      modeLabel: "480倍 · 本金永续",
      shortDesc: "2.5% 抗通胀净收益"
    };
  },

  /**
   * 核心功能一：财富自由需要多少钱
   */
  compute(state) {
    const multInfo = this.calculateMultiplier(state);
    const M_ult = multInfo.multiplier;

    const currentAge = Math.max(12, Math.min(85, Number(state.currentAge) || 35));
    const lifeExpectancy = Math.max(currentAge + 1, Math.min(130, Number(state.lifeExpectancy) || 85));
    const remainingLifeYears = lifeExpectancy - currentAge;
    const remainingLifeMonths = remainingLifeYears * 12;

    // 同步算出「到预期寿命本金清零」的乘数
    const rDwz = 0.025;
    const dwzMult = Math.max(12, Math.round(12 * ((1 - Math.pow(1 + rDwz, -remainingLifeYears)) / rDwz)));

    const monthlyExpense = Math.max(0, Number(state.monthlyExpense) || 0);
    const childCount = Math.max(0, Number(state.childCount) || 0);
    const childCostWan = Math.max(0, Number(state.childCostWan) || 0);
    const childMarriageWan = Math.max(0, Number(state.childMarriageWan) || 0);
    const medicalReserveWan = Math.max(0, Number(state.medicalReserveWan) || 0);

    const dailyPrincipalWan = (monthlyExpense * M_ult) / 10000;

    // 居住成本计算：长期租房默认按「剩余租住月数 = (预期寿命 - 当前年龄) × 12个月」计算
    let housingPrincipalWan = 0;
    let housingSummary = "自有住房";
    const rentCalcMode = state.rentCalcMode || "months"; // "months" (按余生租住月数实算) | "invest" (边理财边交租折算)
    const rentMonthsUsed = rentCalcMode === "invest" ? dwzMult : remainingLifeMonths;

    if (state.housingMode === "buy") {
      housingPrincipalWan = Math.max(0, Number(state.housePriceWan) || 0);
      housingSummary = `购房 ${housingPrincipalWan.toFixed(0)}万`;
    } else if (state.housingMode === "rent") {
      const rent = Math.max(0, Number(state.monthlyRent) || 0);
      housingPrincipalWan = (rent * rentMonthsUsed) / 10000;
      housingSummary =
        rentCalcMode === "invest"
          ? `长租${remainingLifeYears}年(理财折现${rentMonthsUsed}个月)`
          : `长租${remainingLifeYears}年(${remainingLifeMonths}个月)`;
    }

    const perChildTotalWan = childCostWan + childMarriageWan;
    const childPrincipalWan = childCount * perChildTotalWan;
    const medicalPrincipalWan = medicalReserveWan;

    const totalWan =
      dailyPrincipalWan +
      housingPrincipalWan +
      childPrincipalWan +
      medicalPrincipalWan;

    // 计算「活到预期寿命花光」的总金额与节省差额（始终与 480 倍永续基线对比，避免切换花光模式后差额归零）
    const dwzDailyWan = (monthlyExpense * dwzMult) / 10000;
    const perpetualDailyWan = (monthlyExpense * 480) / 10000;
    const dwzHousingWan =
      state.housingMode === "buy"
        ? Math.max(0, Number(state.housePriceWan) || 0)
        : state.housingMode === "rent"
        ? (Math.max(0, Number(state.monthlyRent) || 0) * rentMonthsUsed) / 10000
        : 0;
    const dwzTotalWan = dwzDailyWan + dwzHousingWan + childPrincipalWan + medicalPrincipalWan;
    const savedByDwzWan =
      state.formulaMode === "die_with_zero"
        ? Math.max(0, perpetualDailyWan - dwzDailyWan)
        : Math.max(0, totalWan - dwzTotalWan);

    const safeTotal = Math.max(0.01, totalWan);

    // 采用温润纸墨 + 单一朱砂印泥语义色体系（零红绿撞色）
    const breakdown = [
      {
        id: "daily",
        name: "日常开销",
        detail: `¥${monthlyExpense.toLocaleString()}/月 × ${M_ult}倍`,
        amountWan: dailyPrincipalWan,
        pct: (dailyPrincipalWan / safeTotal) * 100,
        color: "#181715"
      },
      {
        id: "housing",
        name: state.housingMode === "rent" ? "长期租房" : "居住置业",
        detail: housingSummary,
        amountWan: housingPrincipalWan,
        pct: (housingPrincipalWan / safeTotal) * 100,
        color: "#C8432B"
      },
      {
        id: "child",
        name: "子女与成家",
        detail:
          childCount > 0
            ? childMarriageWan > 0
              ? `${childCount}孩 × (教育${childCostWan}万+成家${childMarriageWan}万)`
              : `${childCount}孩 × ${childCostWan}万`
            : "无子女支出",
        amountWan: childPrincipalWan,
        pct: (childPrincipalWan / safeTotal) * 100,
        color: "#78736B"
      },
      {
        id: "medical",
        name: "医疗养老",
        detail: medicalPrincipalWan > 0 ? `预留 ${medicalPrincipalWan}万` : "未单列",
        amountWan: medicalPrincipalWan,
        pct: (medicalPrincipalWan / safeTotal) * 100,
        color: "#C5C0B6"
      }
    ];

    const sorted = [...breakdown].sort((a, b) => b.amountWan - a.amountWan);
    const biggestBeast = sorted[0];

    const { group, city } = this.findCity(state.groupId, state.cityId);
    const customName = state.customCityName && state.customCityName.trim();
    const displayCityName = customName ? customName : (state.isCitySkipped ? "自定义方案" : city.name);
    const householdScope = state.householdType === "couple" ? "2人/家庭合算" : "1人标准";

    const summaryParts = [
      state.isCitySkipped && !customName ? "自由设定" : `参考坐标：${displayCityName}`,
      householdScope,
      `${currentAge}岁→${lifeExpectancy}岁（余生${remainingLifeYears}年）`,
      `月花 ¥${monthlyExpense.toLocaleString()}`,
      housingSummary,
      childCount > 0
        ? childMarriageWan > 0
          ? `${childCount}孩(含成家支持)`
          : `${childCount}个孩子`
        : "无育儿支出"
    ];

    const runway = this.computeRunway(state, multInfo.realReturnPct, displayCityName);
    const leverCtx = {
      M_ult,
      totalWan,
      city,
      displayCityName,
      dwzMult,
      savedByDwzWan,
      lifeExpectancy,
      remainingLifeMonths
    };
    const levers = this.buildCostCuttingLevers(state, leverCtx);
    const upgradeLevers = this.buildUpgradeLevers(state, leverCtx);
    const rankInfo = this.evaluateRanksAndRoasts(state, {
      totalWan,
      dwzTotalWan,
      savedByDwzWan,
      runway,
      displayCityName,
      currentAge,
      lifeExpectancy,
      remainingLifeYears
    });

    return {
      totalWan,
      totalYuan: Math.round(totalWan * 10000),
      dwzMult,
      dwzTotalWan,
      savedByDwzWan,
      currentAge,
      lifeExpectancy,
      remainingLifeYears,
      remainingLifeMonths,
      rentMonthsUsed,
      perChildTotalWan,
      multInfo,
      M_ult,
      breakdown,
      biggestBeast,
      group,
      city,
      displayCityName,
      householdScope,
      oneLineSummary: summaryParts.join(" · "),
      runway,
      levers,
      upgradeLevers,
      rankInfo
    };
  },

  /**
   * 计算单座城市的躺平年数（供对比卡片与全城下拉速查使用）
   */
  calcSingleCityRunway(city, groupId, savingsYuan, rMonthly, housingMode) {
    const cityBurn = city.monthlyExpense + (housingMode === "rent" ? city.monthlyRent : 0);
    const cityInterest = savingsYuan * rMonthly;
    if (savingsYuan > 0 && cityInterest >= cityBurn) {
      return {
        groupId,
        cityId: city.id,
        name: city.name,
        monthlyBurn: cityBurn,
        isPerpetual: true,
        years: Infinity,
        days: Infinity,
        label: "永久躺平"
      };
    }
    if (savingsYuan <= 0) {
      return {
        groupId,
        cityId: city.id,
        name: city.name,
        monthlyBurn: cityBurn,
        isPerpetual: false,
        years: 0,
        days: 0,
        label: "0.0 年"
      };
    }
    const m = -Math.log(1 - (savingsYuan * rMonthly) / cityBurn) / Math.log(1 + rMonthly);
    const d = Math.round(m * 30.4375);
    const y = Number((d / 365).toFixed(1));
    return {
      groupId,
      cityId: city.id,
      name: city.name,
      monthlyBurn: cityBurn,
      isPerpetual: false,
      years: y,
      days: d,
      label: y >= 1 ? `${y.toFixed(1)} 年` : `${d} 天`
    };
  },

  /**
   * 核心功能二：假如你现在有 X 万元，按照当前计划可以躺平多少年
   */
  computeRunway(state, realReturnPct = 2.5, displayCityName = "") {
    const savingsWan = Math.max(0, Number(state.currentSavingsWan) || 0);
    const savingsYuan = savingsWan * 10000;

    const currentAge = Math.max(12, Math.min(85, Number(state.currentAge) || 35));
    const lifeExpectancy = Math.max(currentAge + 1, Math.min(130, Number(state.lifeExpectancy) || 85));
    const remainingLifeYears = lifeExpectancy - currentAge;

    const monthlyRent = state.housingMode === "rent" ? Math.max(0, Number(state.monthlyRent) || 0) : 0;
    const monthlyBurn = Math.max(100, (Number(state.monthlyExpense) || 0) + monthlyRent);
    const dailyBurn = monthlyBurn / 30.4375;

    const rawDays = Math.floor(savingsYuan / dailyBurn);
    const rawYears = Number((rawDays / 365).toFixed(1));

    const rMonthly = (realReturnPct / 100) / 12;
    const firstMonthInterest = savingsYuan * rMonthly;

    let isPerpetual = false;
    let isLifeCovered = false;
    let investDays = 0;
    let investYears = 0;
    let bonusDays = 0;
    let bonusYears = 0;
    let yearsText = "";
    let endDateText = "";
    let layFlatUntilAge = currentAge;
    let lifeCoveragePct = 0;

    if (savingsYuan > 0 && firstMonthInterest >= monthlyBurn) {
      isPerpetual = true;
      isLifeCovered = true;
      investDays = Infinity;
      investYears = Infinity;
      layFlatUntilAge = Infinity;
      lifeCoveragePct = 100;
      yearsText = "利息已大于月开销，本金永不减少";
      endDateText = `已买断余生 · 直通 ${lifeExpectancy} 岁+`;
    } else if (savingsYuan <= 0) {
      investDays = 0;
      investYears = 0;
      layFlatUntilAge = currentAge;
      lifeCoveragePct = 0;
      yearsText = "0 天";
      endDateText = "需先积累启动本金";
    } else {
      const nMonths = -Math.log(1 - (savingsYuan * rMonthly) / monthlyBurn) / Math.log(1 + rMonthly);
      investDays = Math.round(nMonths * 30.4375);
      investYears = Number((investDays / 365).toFixed(1));
      bonusDays = Math.max(0, investDays - rawDays);
      bonusYears = Number((bonusDays / 365).toFixed(1));
      layFlatUntilAge = Number((currentAge + investYears).toFixed(1));
      lifeCoveragePct = Math.min(100, Math.round((investYears / remainingLifeYears) * 100));

      if (investYears >= remainingLifeYears) {
        isLifeCovered = true;
      }

      const yrs = Math.floor(investDays / 365);
      const mos = Math.floor((investDays % 365) / 30.4375);
      yearsText = yrs > 0 ? `${yrs} 年 ${mos} 个月（共 ${investDays.toLocaleString()} 天）` : `${mos} 个月（共 ${investDays.toLocaleString()} 天）`;

      const now = new Date();
      const end = new Date(now.getTime() + investDays * 86400000);
      endDateText = isLifeCovered
        ? `可躺到 ${layFlatUntilAge} 岁（已超越 ${lifeExpectancy} 岁预期寿命）`
        : `可从 ${currentAge} 岁躺到 ${layFlatUntilAge} 岁（${end.getFullYear()}年）`;
    }

    // 支持用户通过下拉框自由更换对比城市，默认提供 5 座跨梯度代表城市
    const defaultCompareSpecs = [
      { groupId: "cn_tier1", cityId: "shanghai" },
      { groupId: "cn_new_tier1", cityId: "chengdu" },
      { groupId: "cn_retire_town", cityId: "dali" },
      { groupId: "asia_nomad", cityId: "chiangmai" },
      { groupId: "cn_retire_town", cityId: "hegang" }
    ];

    const compareSpecs =
      Array.isArray(state.compareCitySpecs) && state.compareCitySpecs.length === 5
        ? state.compareCitySpecs
        : defaultCompareSpecs;

    const cityRunwayList = compareSpecs.map((ref) => {
      const { group, city } = this.findCity(ref.groupId, ref.cityId);
      return this.calcSingleCityRunway(city, group.id, savingsYuan, rMonthly, state.housingMode);
    });

    return {
      savingsWan,
      monthlyBurn: Math.round(monthlyBurn),
      dailyBurn: Math.round(dailyBurn),
      firstMonthInterest: Math.round(firstMonthInterest),
      rawDays,
      rawYears,
      investDays,
      investYears,
      bonusDays,
      bonusYears,
      isPerpetual,
      isLifeCovered,
      currentAge,
      lifeExpectancy,
      remainingLifeYears,
      layFlatUntilAge,
      lifeCoveragePct,
      yearsText,
      endDateText,
      cityRunwayList
    };
  },

  /**
   * 评估段位、全国击败率与海报大字金句（精简有力，适合平面海报大字排版）
   */
  evaluateRanksAndRoasts(state, ctx) {
    const DATA = window.FREEDOM_DATA;
    const { totalWan, dwzTotalWan, savedByDwzWan, runway, displayCityName, currentAge, lifeExpectancy } = ctx;

    let runwayRank = DATA.runwayRanks[0];
    if (runway.isPerpetual) {
      runwayRank = DATA.runwayRanks[6];
    } else if (runway.isLifeCovered) {
      runwayRank = DATA.runwayRanks[5];
    } else {
      for (const r of DATA.runwayRanks) {
        if (runway.investYears <= r.maxYears) {
          runwayRank = r;
          break;
        }
      }
    }

    let ambitionRank = DATA.targetAmbitionRanks[2];
    for (const a of DATA.targetAmbitionRanks) {
      if (totalWan <= a.maxWan) {
        ambitionRank = a;
        break;
      }
    }

    let beatRunwayPct = 15;
    if (runway.isPerpetual) {
      beatRunwayPct = 99.4;
    } else if (runway.investYears <= 0) {
      beatRunwayPct = 5.2;
    } else {
      const x = runway.investYears;
      beatRunwayPct = Number(Math.min(99.1, Math.max(8.5, 18 + 80 * (x / (x + 4.2)))).toFixed(1));
    }

    const y = totalWan;
    const beatAmbitionPct = Number(Math.min(99.6, Math.max(6.8, 12 + 87 * (y / (y + 380)))).toFixed(1));

    const gapWan = Math.max(0, totalWan - runway.savingsWan);
    const progressPct = Math.min(100, Math.round((runway.savingsWan / Math.max(1, totalWan)) * 100));
    const placeText = state.isCitySkipped ? "这套方案下" : `在${displayCityName}`;

    // 精心打磨短小有力、极具视觉冲击力的海报主文案（支持「换一句」抽签切换）
    const quotesPool = [];

    if (runway.isPerpetual) {
      quotesPool.push(
        {
          styleName: "凡尔赛签",
          headline: "利息已经花不完了，还在工位纯属热爱。",
          text: `${placeText}你的自由门槛是 ${totalWan.toFixed(0)} 万。光靠每月理财利息就已经超过你的月开销，明天去上班纯粹是给社会做慈善、顺便蹭公司空调。`
        },
        {
          styleName: "清醒签",
          headline: "你已经买断了自己的全部时间。",
          text: `躺平底气击败全国 ${beatRunwayPct}% 的同龄人。所谓财务自由，就是从此讨厌的人和事，再也买不起你的半个小时。`
        },
        {
          styleName: "自嘲签",
          headline: "钱早就够躺平了，奈何犯了牛马瘾。",
          text: `最魔幻的不是没钱，而是你明明已经实现了永续躺平，每天早上听到钉钉响居然还会条件反射地从床上弹起来。`
        }
      );
    } else if (totalWan >= 1200 && runway.savingsWan < 300) {
      quotesPool.push(
        {
          styleName: "自嘲签",
          headline: "消费审美已达财阀级，就差最后亿点本金。",
          text: `${placeText}买断人生的标价高达 ${totalWan.toFixed(0)} 万，野心值超越全国 ${beatAmbitionPct}% 的人。目前距离彻底自由只差最后 ${gapWan.toFixed(0)} 万了。`
        },
        {
          styleName: "凡尔赛签",
          headline: "虽然钱还没攒够，但敢想敢花从没输过。",
          text: `人生目标标价 ${totalWan.toFixed(0)} 万。毕竟梦想还是要按顶配来定的，万一哪天不小心暴富了，连怎么花钱都不用现学。`
        },
        {
          styleName: "清醒签",
          headline: `不留遗产花光它，立省 ${savedByDwzWan.toFixed(0)} 万。`,
          text: `如果执着于本金永流传要攒 ${totalWan.toFixed(0)} 万；但如果设定活到 ${lifeExpectancy} 岁刚好把钱漂亮花光，自由门槛直接降到 ${dwzTotalWan.toFixed(0)} 万。`
        }
      );
    } else if (runway.investYears < 2) {
      quotesPool.push(
        {
          styleName: "自嘲签",
          headline: `现有粮草够硬气 ${runway.investYears} 年，老板的饼还得咽。`,
          text: `手头存款${placeText}能从 ${currentAge} 岁撑到 ${runway.layFlatUntilAge} 岁。明天老板画的饼哪怕再干巴，也建议配着温水先咽下去。`
        },
        {
          styleName: "清醒签",
          headline: "换个低物价小城，你的存款立刻膨胀三倍。",
          text: `${placeText}自由需要 ${totalWan.toFixed(0)} 万，但如果把坐标切去威海、大理或清迈，你离躺平其实比想象中近得多。`
        },
        {
          styleName: "态度签",
          headline: "离彻底掀桌还差口气，但随时有底气喘口气。",
          text: `可躺平 ${runway.investDays.toLocaleString()} 天，击败全国 ${beatRunwayPct}% 同龄人。存钱最大的意义不是立刻退休，而是随时有底气对烂事说不。`
        }
      );
    } else {
      quotesPool.push(
        {
          styleName: "态度签",
          headline: `随时甩辞职信，也能体面躺平 ${runway.investYears} 年。`,
          text: `${placeText}可从 ${currentAge} 岁一路歇到 ${runway.layFlatUntilAge} 岁（整整 ${runway.investDays.toLocaleString()} 天），躺平实力击败全国 ${beatRunwayPct}% 的同龄人。`
        },
        {
          styleName: "自嘲签",
          headline: "比上不足以直接掀桌，比下足够理直气壮摸鱼。",
          text: `买断后半生标价 ${totalWan.toFixed(0)} 万，目前已备齐 ${runway.investYears} 年自由粮草。属于工位上心态最稳的“精神股东”。`
        },
        {
          styleName: "清醒签",
          headline: `活到 ${lifeExpectancy} 岁刚好花光，能少奋斗 ${savedByDwzWan.toFixed(0)} 万。`,
          text: `所谓自由，从来不是账户里躺着几个亿，而是你的真实欲望，刚好停在你的本金能稳稳托住的那条线上。`
        }
      );
    }

    const sealMap = {
      "Lv.1": "稳住",
      "Lv.2": "喘气",
      "Lv.3": "反卷",
      "Lv.4": "散仙",
      "Lv.5": "富闲",
      "Lv.6": "通关",
      "Lv.7": "真神"
    };
    const sealText = sealMap[runwayRank.level] || "自由";

    let humanTargetVerdict = "";
    if (state.formulaMode === "die_with_zero") {
      humanTargetVerdict = `从 ${currentAge} 岁花到 ${lifeExpectancy} 岁刚好清零，相比本金永续少攒 ${savedByDwzWan.toFixed(0)} 万`;
    } else if (savedByDwzWan >= 20) {
      humanTargetVerdict = `攒够这笔本金就能只花利息不动老本；若设定 ${lifeExpectancy} 岁花光仅需 ${dwzTotalWan.toFixed(0)} 万`;
    } else {
      humanTargetVerdict = `按这套生活方案，攒够这笔钱即可靠稳健利息彻底停工`;
    }

    let humanRunwayVerdict = "";
    if (runway.isPerpetual) {
      humanRunwayVerdict = `利息已经超过你的月开销，本金一分不用动，可无限期自由支配时间`;
    } else if (runway.isLifeCovered) {
      humanRunwayVerdict = `连本带息够你一路安稳花到 ${lifeExpectancy} 岁，余生无需再打卡`;
    } else if (runway.savingsWan <= 0) {
      humanRunwayVerdict = `先积累第一笔启动粮草，看看换个城市能让它多撑几年`;
    } else {
      humanRunwayVerdict = `今天递上辞职信，这笔钱足够你从 ${currentAge} 岁体面歇到 ${runway.layFlatUntilAge} 岁`;
    }

    return {
      runwayRank,
      ambitionRank,
      beatRunwayPct,
      beatAmbitionPct,
      progressPct,
      gapWan,
      sealText,
      humanTargetVerdict,
      humanRunwayVerdict,
      roasts: quotesPool
    };
  },

  buildCostCuttingLevers(state, ctx) {
    const levers = [];
    const { M_ult, displayCityName, dwzMult, savedByDwzWan, lifeExpectancy, remainingLifeMonths } = ctx;

    // 杠杆 1：预期寿命本金清零
    if (state.formulaMode === "xiaolin_480" && savedByDwzWan > 15) {
      levers.push({
        id: "switch_dwz",
        title: `切换为「活到 ${lifeExpectancy} 岁本金清零」模式`,
        desc: `从 ${state.currentAge || 35} 岁花到 ${lifeExpectancy} 岁连本带息用完，生息乘数从 480 倍降至 ${dwzMult} 倍`,
        savedWan: savedByDwzWan,
        actionPayload: { formulaMode: "die_with_zero" }
      });
    }

    // 杠杆 2：买房改长租（按剩余租住月数对比）
    if (state.housingMode === "buy") {
      const rentPrincipal = (state.monthlyRent * remainingLifeMonths) / 10000;
      const diff = state.housePriceWan - rentPrincipal;
      if (diff > 20) {
        levers.push({
          id: "buy_to_rent",
          title: `不买 ${state.housePriceWan}万 的房，改为租住余生 ${remainingLifeMonths} 个月（¥${state.monthlyRent.toLocaleString()}/月）`,
          desc: "省下大笔买房首付投入稳健理财，自由本金门槛立降",
          savedWan: diff,
          actionPayload: { housingMode: "rent" }
        });
      }
    }

    // 杠杆 3：地理套利
    if (state.cityId !== "weihai" && state.cityId !== "hegang") {
      const targetRef = state.groupId === "cn_tier1"
        ? { groupId: "cn_new_tier1", cityId: "chengdu", label: "成都" }
        : { groupId: "cn_retire_town", cityId: "weihai", label: "威海" };

      const { city: targetCity } = this.findCity(targetRef.groupId, targetRef.cityId);
      const currDaily = (state.monthlyExpense * M_ult) / 10000;
      const targetDaily = (targetCity.monthlyExpense * M_ult) / 10000;
      const currHouse =
        state.housingMode === "buy"
          ? state.housePriceWan
          : state.housingMode === "rent"
          ? (state.monthlyRent * remainingLifeMonths) / 10000
          : 0;
      const targetHouse =
        state.housingMode === "buy"
          ? targetCity.housePriceWan
          : state.housingMode === "rent"
          ? (targetCity.monthlyRent * remainingLifeMonths) / 10000
          : 0;

      const geoSaved = currDaily - targetDaily + (currHouse - targetHouse);
      if (geoSaved > 40) {
        levers.push({
          id: "geo_arbitrage",
          title: `换城生活：从「${displayCityName}」切换至「${targetRef.label}」参考物价`,
          desc: `切换为${targetCity.name}参考基准（月支 ¥${targetCity.monthlyExpense.toLocaleString()}、购房 ${targetCity.housePriceWan}万）`,
          savedWan: geoSaved,
          actionPayload: {
            groupId: targetRef.groupId,
            cityId: targetCity.id,
            isCitySkipped: false,
            monthlyExpense: targetCity.monthlyExpense,
            housePriceWan: targetCity.housePriceWan,
            monthlyRent: targetCity.monthlyRent,
            childCostWan: targetCity.childCostWan,
            medicalReserveWan: targetCity.medicalReserveWan
          }
        });
      }
    }

    // 杠杆 4：日常开销微调 20%
    if (state.monthlyExpense >= 4000) {
      const reducedExp = Math.round((state.monthlyExpense * 0.8) / 100) * 100;
      const savedExpWan = ((state.monthlyExpense - reducedExp) * M_ult) / 10000;
      levers.push({
        id: "trim_expense",
        title: `日常月开销精简 20%（降至 ¥${reducedExp.toLocaleString()}/月）`,
        desc: `每月少花 ¥${(state.monthlyExpense - reducedExp).toLocaleString()}，经 ${M_ult} 倍杠杆放大后显著降低本金需求`,
        savedWan: savedExpWan,
        actionPayload: { monthlyExpense: reducedExp }
      });
    }

    // 杠杆 5：砍掉子女婚嫁/买房/彩礼/嫁妆储备
    if ((Number(state.childCount) || 0) > 0 && (Number(state.childMarriageWan) || 0) > 0) {
      const savedMarriage = (Number(state.childCount) || 0) * (Number(state.childMarriageWan) || 0);
      levers.push({
        id: "trim_marriage",
        title: `取消额外子女买房/彩礼/嫁妆补贴（回归独立成家）`,
        desc: `按子女毕业后靠自己攒首付估算，直接免除每位孩子 ${state.childMarriageWan} 万成家支出`,
        savedWan: savedMarriage,
        actionPayload: { childMarriageWan: 0 }
      });
    }

    // 杠杆 6：子女教育切回普通公立均值（45万/孩）
    if ((Number(state.childCount) || 0) > 0 && (Number(state.childCostWan) || 0) > 55) {
      const savedEdu = (Number(state.childCount) || 0) * ((Number(state.childCostWan) || 0) - 45);
      levers.push({
        id: "trim_child_edu",
        title: `子女教育切回基础公立路线（45万/孩）`,
        desc: `减少高价兴趣班或国际路线开销，保持扎实公立教育保障`,
        savedWan: savedEdu,
        actionPayload: { childCostWan: 45 }
      });
    }

    // 杠杆 7：医疗养老精简至基础兜底 30 万
    if ((Number(state.medicalReserveWan) || 0) > 40) {
      const savedMed = (Number(state.medicalReserveWan) || 0) - 30;
      levers.push({
        id: "trim_medical",
        title: `医疗备用金调回 30 万（百万医疗险 + 基础兜底）`,
        desc: `依靠医保 + 百万医疗险兜底大病，不再单独压过多现金备用金`,
        savedWan: savedMed,
        actionPayload: { medicalReserveWan: 30 }
      });
    }

    return levers.sort((a, b) => b.savedWan - a.savedWan);
  },

  /**
   * 觉得结果算少了？一键提升生活品质与抗风险冗余
   */
  buildUpgradeLevers(state, ctx) {
    const upgrades = [];
    const { M_ult, savedByDwzWan } = ctx;

    // 升级 1：加码旅行与兴趣享乐预算（+¥2,000/月）
    const leisureAddWan = (2000 * M_ult) / 10000;
    upgrades.push({
      id: "add_leisure_budget",
      title: `每月多留 ¥2,000 旅行/爱好自由金（升至 ¥${((Number(state.monthlyExpense) || 0) + 2000).toLocaleString()}/月）`,
      desc: `给退休后的每年两趟长途旅行、咖啡社交与爱好升级留足体面余地`,
      addedWan: leisureAddWan,
      actionPayload: { monthlyExpense: (Number(state.monthlyExpense) || 0) + 2000 }
    });

    // 升级 2：切换回「480倍 · 本金永续」留住本金
    if (state.formulaMode !== "xiaolin_480") {
      const perpDaily = ((Number(state.monthlyExpense) || 0) * 480) / 10000;
      const currDaily = ((Number(state.monthlyExpense) || 0) * M_ult) / 10000;
      const diff = Math.max(0, perpDaily - currDaily);
      upgrades.push({
        id: "switch_perpetual",
        title: `改用「480倍 · 本金永续」标准（只花利息不动本金）`,
        desc: `不再担心活太久把钱花完，还能给下一代或公益留下完整本金`,
        addedWan: Math.max(diff, savedByDwzWan || 0),
        actionPayload: { formulaMode: "xiaolin_480" }
      });
    }

    // 升级 3：加厚抗衰与重症特药医疗金
    const medStep = (Number(state.medicalReserveWan) || 0) >= 100 ? 100 : 50;
    upgrades.push({
      id: "boost_medical",
      title: `医疗与长寿备用金加厚 +${medStep} 万（升至 ${(Number(state.medicalReserveWan) || 0) + medStep}万）`,
      desc: `把三甲特需病房、进口自费靶向药与晚年专业护工预算一步备足`,
      addedWan: medStep,
      actionPayload: { medicalReserveWan: (Number(state.medicalReserveWan) || 0) + medStep }
    });

    // 升级 4：改善住房/独立置业预算
    if (state.housingMode !== "buy" || (Number(state.housePriceWan) || 0) < 300) {
      const nextPrice = state.housingMode === "buy" ? (Number(state.housePriceWan) || 0) + 100 : 200;
      const addedHouse = state.housingMode === "buy" ? 100 : nextPrice;
      upgrades.push({
        id: "upgrade_housing",
        title:
          state.housingMode === "buy"
            ? `购房改善预算加码 +100 万（升至 ${nextPrice}万）`
            : `增加 200 万独立舒居置业预算（从租房/原有转买改善房）`,
        desc: `换到地段更好、采光更通透的大两居或洋房，住得更踏实`,
        addedWan: addedHouse,
        actionPayload: { housingMode: "buy", housePriceWan: nextPrice }
      });
    }

    return upgrades;
  }
};
