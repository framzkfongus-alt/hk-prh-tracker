(() => {
  "use strict";

  const STORAGE_KEYS = {
    settings: "hk_prh_tracker_v1_settings",
    checklist: "hk_prh_tracker_v1_checklist",
    calc: "hk_prh_tracker_v1_calc",
  };

  const DISTRICT_AREAS = {
    市區: "香港島及九龍（舊申請或優先計劃適用）",
    擴展市區: "東涌、沙田、馬鞍山、將軍澳、荃灣、葵涌及青衣",
    新界: "屯門、元朗、天水圍、上水、粉嶺及大埔",
    離島: "不包括東涌（長洲、梅窩、坪洲、南丫島等）",
  };

  const CHECKLIST_STAGES = [
    {
      stage: "第一階段：審查前 3–6 個月準備（現階段重點）",
      items: [
        {
          id: "pre-1",
          title: "確認聯絡地址與電話無誤（電子服務／書面）",
          desc: "搬屋或改電話必須立即通知房屋署，避免錯過約見審查信導致取消申請。",
        },
        {
          id: "pre-2",
          title: "連續 6 個月核對家庭入息（注意固定底薪計法）",
          desc: "固定受薪人士看「僱員薪金證明書」底薪，臨急請無薪假壓低入息一般不被接納；非固定入息則按最長 6 個曆月平均計算。",
        },
        {
          id: "pre-3",
          title: "盤點全部成員總資產淨值（目標低於 4 人限額 $608,000）",
          desc: "涵蓋銀行活期／定期、股票基金、加密貨幣、保險現金價值、車輛及香港以外物業或土地。",
        },
        {
          id: "pre-4",
          title: "確認所有成員在港無住宅物業及符合居港 7 年規定",
          desc: "配屋時申請表內須有至少一半成員在港住滿 7 年，且所有成員仍在港居住。",
        },
        {
          id: "pre-5",
          title: "留意「公屋申請電子服務」狀態變化",
          desc: "由「已登記」轉為「進入詳細資格審查階段」後，通常很快收到約見通知書（一般約 1 星期前通知面晤時間）。",
        },
      ],
    },
    {
      stage: "第二階段：詳細資格審查（見主任）必備文件",
      items: [
        {
          id: "vet-1",
          title: "所有家庭成員身份證、出世紙／結婚證書正副本",
          desc: "18 歲以下成員帶出世紙及學生手冊／在學證明；如曾改名或離婚須帶相關法律文件。",
        },
        {
          id: "vet-2",
          title: "僱主簽署之「僱員薪金證明書」（HD527C）",
          desc: "需蓋公司印章並由負責人簽署，並列明過去 6–12 個月薪金、津貼、雙糧／花紅及 MPF 供款。",
        },
        {
          id: "vet-3",
          title: "最近 6 個月糧單、稅單及銀行月結單／存摺紀錄",
          desc: "自僱人士須填寫入息聲明書並備妥商業登記證及相關帳目；有花紅或兼職須誠實申報。",
        },
        {
          id: "vet-4",
          title: "全部銀行戶口、投資戶口、MPF 及具儲蓄成份保單結單",
          desc: "切記檢查久未使用的「雪藏」銀行戶口、電子錢包（如 PayMe／AlipayHK 餘額）及人壽儲蓄保單退保價值。",
        },
        {
          id: "vet-5",
          title: "面晤當日提前 25 分鐘到達樂富客務中心登記",
          desc: "帶齊約見信、藍卡、所有表格及聲明書，預留約 1.5 至 2 小時進行登記、簡介會及見主任。",
        },
      ],
    },
    {
      stage: "第三階段：通過審查後（配房／綠表／入伙決定）",
      items: [
        {
          id: "alloc-1",
          title: "審查合格後評估是否改申請「綠表資格證明書」買居屋／綠置居",
          desc: "綠表證明書有效期 1 年，可用於抽新居屋／綠置居或買居二市場；留意期間公屋編配會暫緩處理。",
        },
        {
          id: "alloc-2",
          title: "提前研究擴展市區心水及底線屋邨（了解「三次配房」規則）",
          desc: "一般申請有 3 次編配機會；首派／二派拒絕一般需有合理考慮，切忌無理由浪費三次機會導致申請被取消。",
        },
        {
          id: "alloc-3",
          title: "收到配房信後實地視察環境、交通與樓層",
          desc: "實測返工返學繁忙時間交通、留意樓齡、是否鄰近垃圾房／無𨋢樓層，並於信件指定限期前回覆。",
        },
        {
          id: "alloc-4",
          title: "由申請至簽租約當日全程維持符合入息及資產資格",
          desc: "簽約入伙前仍有機會抽查；若不幸超額被取消，可於首次取消起 6 個月至 2 年內整理合資格後申請恢復。",
        },
        {
          id: "alloc-5",
          title: "簽約攞鎖匙、詳細驗樓及預備簡單裝修預算",
          desc: "驗樓重點檢查廚廁防水、窗框、去水及牆身空鼓，於限期內填交執修表；保留原裝結構方便日後還原。",
        },
      ],
    },
  ];

  const state = {
    data: null,
    mode: "verified", // 'verified' | 'raw'
    range: "all", // 'all' | '24' | '12'
    speedMetric: "alloc", // 'alloc' | 'review'
    auditFilter: "all", // 'all' | 'issues' | 'exact_match' | 'unarchived_ok'
    selectedFamilySize: "4",
    appNo: 1503721,
    regDate: "",
    checklist: {},
    calc: { size: "4人", income: "", mpf: "", asset: "", elderly: false },
  };

  const fmt = (n) => (n == null || Number.isNaN(n) ? "—" : Math.round(n).toLocaleString("en-US"));
  const fmtSigned = (n) => {
    if (n == null || Number.isNaN(n)) return "—";
    const r = Math.round(n);
    return (r > 0 ? "+" : "") + r.toLocaleString("en-US");
  };
  const fmtG = (n) => (n == null ? "—" : `G ${Math.round(n).toLocaleString("en-US")}`);

  function monthDiff(ymA, ymB) {
    const [y1, m1] = ymA.split("-").map(Number);
    const [y2, m2] = ymB.split("-").map(Number);
    return (y2 - y1) * 12 + (m2 - m1);
  }

  function addMonths(ym, deltaMonths) {
    const [y, m] = ym.split("-").map(Number);
    const total = y * 12 + (m - 1) + Math.round(deltaMonths);
    const ny = Math.floor(total / 12);
    const nm = (total % 12) + 1;
    return `${ny}年${nm}月`;
  }

  function addMonthsYM(ym, deltaMonths) {
    const [y, m] = ym.split("-").map(Number);
    const total = y * 12 + (m - 1) + Math.round(deltaMonths);
    const ny = Math.floor(total / 12);
    const nm = (total % 12) + 1;
    return `${ny}-${String(nm).padStart(2, "0")}`;
  }

  function loadLocalState() {
    try {
      const savedSettings = JSON.parse(localStorage.getItem(STORAGE_KEYS.settings) || "null");
      if (savedSettings) {
        if (savedSettings.appNo) state.appNo = Number(savedSettings.appNo);
        if (savedSettings.regDate) state.regDate = savedSettings.regDate;
      }
      const savedCl = JSON.parse(localStorage.getItem(STORAGE_KEYS.checklist) || "null");
      if (savedCl && typeof savedCl === "object") state.checklist = savedCl;
      const savedCalc = JSON.parse(localStorage.getItem(STORAGE_KEYS.calc) || "null");
      if (savedCalc && typeof savedCalc === "object") state.calc = { ...state.calc, ...savedCalc };
    } catch {
      // Ignore storage errors
    }
  }

  function saveSettings() {
    try {
      localStorage.setItem(
        STORAGE_KEYS.settings,
        JSON.stringify({ appNo: state.appNo, regDate: state.regDate })
      );
    } catch {}
  }

  function saveChecklist() {
    try {
      localStorage.setItem(STORAGE_KEYS.checklist, JSON.stringify(state.checklist));
    } catch {}
  }

  function saveCalc() {
    try {
      localStorage.setItem(STORAGE_KEYS.calc, JSON.stringify(state.calc));
    } catch {}
  }

  /**
   * Build computed time-series for either 'verified' or 'raw' mode.
   */
  function buildSeries(mode) {
    const hist = state.data.history;
    if (mode === "raw") {
      // Raw Excel timeline: only rows that actually existed in Excel
      const rows = hist
        .filter((h) => h.excelReview != null && h.excelAlloc != null)
        .map((h) => ({
          month: h.month,
          review: h.excelReview,
          alloc: h.excelAlloc,
          diffReview: h.excelDiffReview,
          diffAlloc: h.excelDiffAlloc,
          ma3Review: h.excelMa3Review,
          ma3Alloc: h.excelMa3Alloc,
          status: h.status,
          source: h.source,
          note: h.note,
          isAnomaly: h.status === "anomaly_drop" || h.status === "date_shifted" || h.status === "missing_month",
        }));
      return rows;
    }

    // Verified / cleaned mode across continuous monthly timeline
    const rows = hist.map((h) => ({
      month: h.month,
      review: h.verifiedReview,
      alloc: h.verifiedAlloc,
      diffReview: null,
      diffAlloc: null,
      ma3Review: null,
      ma3Alloc: null,
      status: h.status,
      source: h.source,
      note: h.note,
      isAnomaly: h.status === "anomaly_drop" || h.status === "date_shifted" || h.status === "missing_month",
    }));

    // Compute amortized monthly deltas between consecutive non-null points (prevents spike after missing/excluded months)
    const fillMetric = (valKey, diffKey, maKey) => {
      let lastIdx = -1;
      for (let i = 0; i < rows.length; i++) {
        if (rows[i][valKey] != null) {
          if (lastIdx >= 0) {
            const elapsed = monthDiff(rows[lastIdx].month, rows[i].month);
            const totalGain = rows[i][valKey] - rows[lastIdx][valKey];
            const perMonth = elapsed > 0 ? totalGain / elapsed : totalGain;
            // Assign amortized pace to the ending month (and intermediate gaps remain null in bar display, or carry amortized)
            rows[i][diffKey] = Math.round(perMonth);
          }
          lastIdx = i;
        }
      }
      // 3-month trailing moving average over valid diffs
      for (let i = 0; i < rows.length; i++) {
        const windowVals = [];
        for (let j = Math.max(0, i - 2); j <= i; j++) {
          if (rows[j][diffKey] != null) windowVals.push(rows[j][diffKey]);
        }
        if (windowVals.length > 0 && rows[i][diffKey] != null) {
          rows[i][maKey] = Math.round(windowVals.reduce((a, b) => a + b, 0) / windowVals.length);
        }
      }
    };

    fillMetric("review", "diffReview", "ma3Review");
    fillMetric("alloc", "diffAlloc", "ma3Alloc");
    return rows;
  }

  /**
   * Compute multi-model forecast scenarios from a built series.
   */
  function computeForecasts(series) {
    const latestRevRow = [...series].reverse().find((r) => r.review != null);
    const latestAllocRow = [...series].reverse().find((r) => r.alloc != null);
    const latestMonth = latestRevRow.month;
    const curRev = latestRevRow.review;
    const curAlloc = latestAllocRow.alloc;
    const gapRev = Math.max(0, state.appNo - curRev);
    const gapAlloc = Math.max(0, state.appNo - curAlloc);

    const avgRateOverMonths = (key, maKey, lookbackMonths) => {
      if (state.mode === "raw" && lookbackMonths === 3) {
        // Reflect the actual Excel AV10 / AV11 moving average in raw mode!
        const last = series[series.length - 1];
        return last[maKey] || 0;
      }
      if (lookbackMonths === 3) {
        const last = [...series].reverse().find((r) => r[maKey] != null);
        return last ? last[maKey] : 0;
      }
      const valid = series.filter((r) => r[key] != null);
      const end = valid[valid.length - 1];
      if (!end) return 0;
      if (lookbackMonths === "all") {
        const start = valid[0];
        const m = monthDiff(start.month, end.month);
        return m > 0 ? Math.round((end[key] - start[key]) / m) : 0;
      }
      // Find valid point closest to end.month - lookbackMonths
      const targetYM = addMonthsYM(end.month, -lookbackMonths);
      let best = valid[0];
      let bestDist = Infinity;
      for (const r of valid) {
        if (r.month === end.month) continue;
        const dist = Math.abs(monthDiff(targetYM, r.month));
        if (dist < bestDist) {
          bestDist = dist;
          best = r;
        }
      }
      const m = monthDiff(best.month, end.month);
      return m > 0 ? Math.round((end[key] - best[key]) / m) : 0;
    };

    const models = [
      {
        id: "3m",
        label: state.mode === "raw" ? "Excel 3 個月均線（含 ABS 誤差）" : "樂觀進取（近 3 個月平穩均速）",
        badge: state.mode === "raw" ? "badge-rose" : "badge-green",
        revRate: avgRateOverMonths("review", "ma3Review", 3),
        allocRate: avgRateOverMonths("alloc", "ma3Alloc", 3),
      },
      {
        id: "6m",
        label: "穩健基準（近 6 個月官方淨均速）",
        badge: "badge-jade",
        revRate: avgRateOverMonths("review", "ma3Review", 6),
        allocRate: avgRateOverMonths("alloc", "ma3Alloc", 6),
        isBase: true,
      },
      {
        id: "12m",
        label: "一年趨勢（近 12 個月官方淨均速）",
        badge: "badge-blue",
        revRate: avgRateOverMonths("review", "ma3Review", 12),
        allocRate: avgRateOverMonths("alloc", "ma3Alloc", 12),
      },
      {
        id: "all",
        label: "長期保守（全期 4 年平均速度）",
        badge: "badge-slate",
        revRate: avgRateOverMonths("review", "ma3Review", "all"),
        allocRate: avgRateOverMonths("alloc", "ma3Alloc", "all"),
      },
    ].map((m) => {
      const revMonths = gapRev === 0 ? 0 : m.revRate > 0 ? gapRev / m.revRate : null;
      const allocMonths = gapAlloc === 0 ? 0 : m.allocRate > 0 ? gapAlloc / m.allocRate : null;
      return {
        ...m,
        revMonths,
        allocMonths,
        revEta: gapRev === 0 ? "已達標" : revMonths != null ? `${addMonths(latestMonth, revMonths)}（約 ${revMonths.toFixed(1)} 個月）` : "無法推算",
        allocEta: gapAlloc === 0 ? "已達標" : allocMonths != null ? `${addMonths(latestMonth, allocMonths)}（約 ${allocMonths.toFixed(1)} 個月）` : "無法推算",
      };
    });

    return { latestMonth, curRev, curAlloc, gapRev, gapAlloc, models };
  }

  /* ==================== RENDERERS ==================== */

  function renderHeaderAndKpis(series, fc) {
    const meta = state.data.meta;
    const macro = state.data.macroStats;

    document.getElementById("header-profile-chip").textContent =
      `G ${fmt(state.appNo)} · 4人 · 擴展市區`;
    document.getElementById("header-sync-meta").textContent =
      `${meta.officialPeriodLabel}（房委會 ${meta.officialRevisedDate} 更新）`;
    document.getElementById("legend-target-no").textContent = fmtG(state.appNo);
    document.getElementById("forecast-target-label").textContent = fmtG(state.appNo);
    document.getElementById("district-target-label").textContent = fmtG(state.appNo);
    document.getElementById("district-period-label").textContent = meta.officialPeriodLabel;

    // Mode Banner
    const banner = document.getElementById("mode-banner");
    const bannerText = document.getElementById("mode-banner-text");
    if (state.mode === "verified") {
      banner.className = "mode-banner verified";
      bannerText.innerHTML =
        `<strong>目前檢視：網上核實修正版</strong> — 已將 2025-04 歸位、標記 2025-05 缺月，並剔除 2026-06／07 配房倒跌與 Excel <code>ABS()</code> 公式誤差，反映最貼近房委會實況的推進速度。`;
    } else {
      banner.className = "mode-banner raw";
      bannerText.innerHTML =
        `<strong>目前檢視：你的原始 Excel 紀錄</strong> — 完整保留 2026-06 配房倒跌（-8,500）與 <code>ABS()</code> 公式結果；留意最新配房 3 個月均線被虛高至 <strong>11,433／月</strong>（實際近 6 個月為 4,500／月）。`;
    }

    // KPI 1: Review
    const baseRev = state.data.history[0].verifiedReview || 1380500;
    const revTotal = Math.max(1, state.appNo - baseRev);
    const revPct = Math.min(100, Math.max(0, ((fc.curRev - baseRev) / revTotal) * 100));
    const m3 = fc.models[0];
    const m6 = fc.models[1];
    const m12 = fc.models[2];

    document.getElementById("kpi-review-latest").textContent = `最新 ${fmtG(fc.curRev)}`;
    document.getElementById("kpi-review-gap").innerHTML =
      fc.gapRev === 0 ? `已達標` : `${fmt(fc.gapRev)}<small>號</small>`;
    document.getElementById("kpi-review-eta").innerHTML =
      fc.gapRev === 0
        ? `房委會最高審查編號已越過你的申請編號`
        : `基準預計：<strong>${addMonths(fc.latestMonth, m12.revMonths)} – ${addMonths(fc.latestMonth, m6.revMonths)}</strong>（月均 ${fmt(m6.revRate)}–${fmt(m12.revRate)}）`;
    document.getElementById("kpi-review-bar").style.width = `${revPct.toFixed(1)}%`;
    document.getElementById("kpi-review-pct").textContent = `${revPct.toFixed(1)}%`;

    // KPI 2: Alloc
    const baseAlloc = state.data.history[0].verifiedAlloc || 1367900;
    const allocTotal = Math.max(1, state.appNo - baseAlloc);
    const allocPct = Math.min(100, Math.max(0, ((fc.curAlloc - baseAlloc) / allocTotal) * 100));

    document.getElementById("kpi-alloc-latest").textContent = `最新 ${fmtG(fc.curAlloc)}`;
    document.getElementById("kpi-alloc-gap").innerHTML =
      fc.gapAlloc === 0 ? `已達標` : `${fmt(fc.gapAlloc)}<small>號</small>`;
    document.getElementById("kpi-alloc-eta").innerHTML =
      fc.gapAlloc === 0
        ? `房委會最高配房編號已越過你的申請編號`
        : `基準預計：<strong>${addMonths(fc.latestMonth, m3.allocMonths)} – ${addMonths(fc.latestMonth, m6.allocMonths)}</strong>（近 6 月均速 ${fmt(m6.allocRate)}/月）`;
    document.getElementById("kpi-alloc-bar").style.width = `${allocPct.toFixed(1)}%`;
    document.getElementById("kpi-alloc-pct").textContent = `${allocPct.toFixed(1)}%`;

    // KPI 3: Audit summary
    const totalCount = state.data.history.length;
    const exactCount = state.data.history.filter(
      (h) => h.status === "exact_match" || h.status === "official_auto"
    ).length;
    const auditPct = Math.round((exactCount / totalCount) * 100);
    document.getElementById("kpi-audit-score").innerHTML = `${exactCount} / ${totalCount}<small>期吻合</small>`;
    document.getElementById("kpi-audit-bar").style.width = `${auditPct}%`;
    document.getElementById("kpi-audit-pct").textContent = `${auditPct}%`;

    // KPI 4: Macro + user waiting duration
    document.getElementById("kpi-macro-cwt").innerHTML = `${macro.compositeWaitingTimeYears}<small>年（綜合）</small>`;
    document.getElementById("kpi-macro-period").textContent = macro.compositeWaitingPeriod;

    const waitEl = document.getElementById("kpi-user-wait");
    const waitBadge = document.getElementById("waiting-duration-badge");
    if (state.regDate) {
      const reg = new Date(state.regDate);
      const now = new Date();
      const diffDays = Math.max(0, Math.floor((now - reg) / (1000 * 60 * 60 * 24)));
      const yrs = Math.floor(diffDays / 365.25);
      const mos = Math.floor((diffDays % 365.25) / 30.44);
      const txt = `你已輪候約 ${yrs} 年 ${mos} 個月`;
      waitEl.innerHTML = `<strong class="text-jade">${txt}</strong>`;
      waitBadge.textContent = txt;
    } else {
      waitEl.textContent = "可在右上角填寫登記日期";
      waitBadge.textContent = "";
    }
  }

  function renderTrendChart(series, fc) {
    const svg = document.getElementById("trend-chart-svg");
    const tooltip = document.getElementById("trend-tooltip");
    const wrap = document.getElementById("trend-chart-wrap");

    let slice = series;
    if (state.range === "24") slice = series.slice(-24);
    if (state.range === "12") slice = series.slice(-12);

    const W = 960;
    const H = 360;
    const pad = { top: 24, right: 92, bottom: 44, left: 78 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;

    // Add 9 forecast months to X axis
    const futureMonths = 9;
    const lastYM = slice[slice.length - 1].month;
    const futureLabels = Array.from({ length: futureMonths }, (_, i) => addMonthsYM(lastYM, i + 1));
    const allLabels = [...slice.map((d) => d.month), ...futureLabels];

    const m6 = fc.models[1];
    const mAll = fc.models[3];

    // Y range
    const nums = [state.appNo + 6000];
    slice.forEach((d) => {
      if (d.review != null) nums.push(d.review);
      if (d.alloc != null) nums.push(d.alloc);
    });
    const minVal = Math.floor((Math.min(...nums) - 4000) / 10000) * 10000;
    const maxVal = Math.ceil((Math.max(...nums) + 6000) / 10000) * 10000;

    const xOf = (idx) => pad.left + (idx / Math.max(1, allLabels.length - 1)) * plotW;
    const yOf = (val) => pad.top + (1 - (val - minVal) / Math.max(1, maxVal - minVal)) * plotH;

    let html = "";

    // Forecast zone shading
    const forecastStartX = xOf(slice.length - 1);
    html += `<rect x="${forecastStartX}" y="${pad.top}" width="${W - pad.right - forecastStartX}" height="${plotH}" fill="#f1f5f9" opacity="0.65" />`;
    html += `<text x="${forecastStartX + 8}" y="${pad.top + 16}" font-size="11" font-weight="600" fill="#64748b">未來 ${futureMonths} 個月預測區間 →</text>`;

    // Horizontal gridlines
    const ySteps = 5;
    for (let i = 0; i <= ySteps; i++) {
      const v = minVal + ((maxVal - minVal) * i) / ySteps;
      const y = yOf(v);
      html += `<line x1="${pad.left}" y1="${y}" x2="${W - pad.right}" y2="${y}" stroke="rgba(15,23,42,0.08)" stroke-width="1" />`;
      html += `<text x="${pad.left - 10}" y="${y + 4}" text-anchor="end" font-size="11.5" fill="#64748b">${fmt(v)}</text>`;
    }

    // Target horizontal line (user applicationNo)
    const targetY = yOf(state.appNo);
    html += `<line x1="${pad.left}" y1="${targetY}" x2="${W - pad.right}" y2="${targetY}" stroke="#be123c" stroke-width="1.8" stroke-dasharray="6 4" />`;
    html += `<rect x="${W - pad.right + 4}" y="${targetY - 11}" width="84" height="22" rx="6" fill="#be123c" />`;
    html += `<text x="${W - pad.right + 46}" y="${targetY + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">${fmt(state.appNo)}</text>`;

    // Build path helper (breaks on null)
    const buildPath = (key) => {
      let d = "";
      let open = false;
      slice.forEach((pt, idx) => {
        if (pt[key] == null) {
          open = false;
          return;
        }
        const x = xOf(idx).toFixed(1);
        const y = yOf(pt[key]).toFixed(1);
        d += open ? ` L ${x} ${y}` : ` M ${x} ${y}`;
        open = true;
      });
      return d;
    };

    // Dashed connectors across missing points for visual continuity
    const buildGapBridge = (key, color) => {
      let out = "";
      let prev = null;
      slice.forEach((pt, idx) => {
        if (pt[key] != null) {
          if (prev && idx - prev.idx > 1) {
            out += `<line x1="${xOf(prev.idx)}" y1="${yOf(prev.val)}" x2="${xOf(idx)}" y2="${yOf(pt[key])}" stroke="${color}" stroke-width="2" stroke-dasharray="4 4" opacity="0.55" />`;
          }
          prev = { idx, val: pt[key] };
        }
      });
      return out;
    };

    html += buildGapBridge("review", "#0f766e");
    html += buildGapBridge("alloc", "#2563eb");

    // Historical lines
    html += `<path d="${buildPath("review")}" fill="none" stroke="#0f766e" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" />`;
    html += `<path d="${buildPath("alloc")}" fill="none" stroke="#2563eb" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" />`;

    // Forecast dashed rays (Base 6m + Conservative All-time)
    const drawForecastRay = (startVal, rate, color, opacity, dash) => {
      if (!rate || rate <= 0) return "";
      const x1 = xOf(slice.length - 1);
      const y1 = yOf(startVal);
      const endVal = Math.min(maxVal, startVal + rate * futureMonths);
      const actualMonths = (endVal - startVal) / rate;
      const x2 = xOf(slice.length - 1 + actualMonths);
      const y2 = yOf(endVal);
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="2" stroke-dasharray="${dash}" opacity="${opacity}" />`;
    };

    html += drawForecastRay(fc.curRev, m6.revRate, "#0f766e", "0.85", "6 4");
    html += drawForecastRay(fc.curAlloc, m6.allocRate, "#2563eb", "0.85", "6 4");
    html += drawForecastRay(fc.curAlloc, mAll.allocRate, "#2563eb", "0.35", "3 4");

    // Anomaly circles
    slice.forEach((pt, idx) => {
      if (pt.isAnomaly) {
        if (pt.review != null && pt.status === "anomaly_drop") {
          html += `<circle cx="${xOf(idx)}" cy="${yOf(pt.review)}" r="5" fill="#fff1f2" stroke="#be123c" stroke-width="2" />`;
        }
        if (pt.alloc != null && pt.status === "anomaly_drop") {
          html += `<circle cx="${xOf(idx)}" cy="${yOf(pt.alloc)}" r="5" fill="#fff1f2" stroke="#be123c" stroke-width="2" />`;
        }
        if (pt.status === "missing_month" || pt.status === "date_shifted") {
          html += `<line x1="${xOf(idx)}" y1="${pad.top}" x2="${xOf(idx)}" y2="${H - pad.bottom}" stroke="#d97706" stroke-width="1" stroke-dasharray="3 3" opacity="0.65" />`;
        }
      }
    });

    // Latest official dots
    const lastIdx = slice.length - 1;
    html += `<circle cx="${xOf(lastIdx)}" cy="${yOf(fc.curRev)}" r="5" fill="#0f766e" stroke="#ffffff" stroke-width="2" />`;
    html += `<circle cx="${xOf(lastIdx)}" cy="${yOf(fc.curAlloc)}" r="5" fill="#2563eb" stroke="#ffffff" stroke-width="2" />`;

    // X-axis tick labels
    const tickEvery = allLabels.length > 36 ? 6 : allLabels.length > 20 ? 4 : 2;
    allLabels.forEach((lbl, idx) => {
      if (idx % tickEvery === 0 || idx === lastIdx || idx === allLabels.length - 1) {
        const x = xOf(idx);
        const isFuture = idx > lastIdx;
        html += `<text x="${x}" y="${H - pad.bottom + 20}" text-anchor="middle" font-size="11" fill="${isFuture ? "#94a3b8" : "#64748b"}">${lbl}</text>`;
      }
    });

    // Hover crosshair + hit zones
    html += `<line id="trend-crosshair" x1="0" y1="${pad.top}" x2="0" y2="${H - pad.bottom}" stroke="rgba(15,23,42,0.28)" stroke-width="1" style="display:none;" />`;
    const slotW = plotW / Math.max(1, allLabels.length - 1);
    slice.forEach((pt, idx) => {
      const cx = xOf(idx);
      html += `<rect class="trend-hit" data-idx="${idx}" x="${cx - slotW / 2}" y="${pad.top}" width="${slotW}" height="${plotH}" fill="transparent" style="cursor:crosshair;" />`;
    });

    svg.innerHTML = html;

    const crosshair = svg.querySelector("#trend-crosshair");
    svg.querySelectorAll(".trend-hit").forEach((rect) => {
      rect.addEventListener("mouseenter", () => {
        const idx = Number(rect.dataset.idx);
        const pt = slice[idx];
        const cx = xOf(idx);
        crosshair.setAttribute("x1", cx);
        crosshair.setAttribute("x2", cx);
        crosshair.style.display = "block";

        const revGap = pt.review != null ? Math.max(0, state.appNo - pt.review) : null;
        const allocGap = pt.alloc != null ? Math.max(0, state.appNo - pt.alloc) : null;

        tooltip.innerHTML = `
          <div class="tt-title">${pt.month}（${state.mode === "verified" ? "核實修正版" : "原始 Excel"}）</div>
          <div class="tt-row"><span>審查最高編號</span><strong class="num">${fmtG(pt.review)}</strong></div>
          <div class="tt-row"><span>配房最高編號</span><strong class="num">${fmtG(pt.alloc)}</strong></div>
          <div class="tt-row"><span>當時距審查 / 配房</span><span class="num">${fmt(revGap)} / ${fmt(allocGap)}</span></div>
          <div class="tt-row"><span>核對來源</span><span>${pt.source || "—"}</span></div>
          ${pt.isAnomaly ? `<div class="tt-warn">⚠ ${pt.note}</div>` : ""}
        `;

        const svgRect = svg.getBoundingClientRect();
        const wrapRect = wrap.getBoundingClientRect();
        const pxX = ((cx / W) * svgRect.width) + (svgRect.left - wrapRect.left);
        const clampedX = Math.max(125, Math.min(wrapRect.width - 125, pxX));
        tooltip.style.left = `${clampedX}px`;
        tooltip.style.top = `${Math.max(110, (svgRect.height * 0.42))}px`;
        tooltip.classList.add("visible");
      });
    });

    svg.addEventListener("mouseleave", () => {
      crosshair.style.display = "none";
      tooltip.classList.remove("visible");
    });
  }

  function renderSpeedChart(series) {
    const svg = document.getElementById("speed-chart-svg");
    const tooltip = document.getElementById("speed-tooltip");
    const wrap = document.getElementById("speed-chart-wrap");
    const isAlloc = state.speedMetric === "alloc";
    const diffKey = isAlloc ? "diffAlloc" : "diffReview";
    const maKey = isAlloc ? "ma3Alloc" : "ma3Review";
    const color = isAlloc ? "#2563eb" : "#0f766e";
    const barFill = isAlloc ? "rgba(37, 99, 235, 0.28)" : "rgba(15, 118, 110, 0.28)";

    const slice = series.slice(-24);
    const W = 960;
    const H = 270;
    const pad = { top: 22, right: 32, bottom: 42, left: 64 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;

    const vals = slice.flatMap((d) => [d[diffKey], d[maKey]]).filter((v) => v != null);
    const maxVal = Math.max(4000, Math.ceil(Math.max(...vals, 0) / 2000) * 2000);

    const stepW = plotW / slice.length;
    const xCenter = (i) => pad.left + stepW * i + stepW / 2;
    const yOf = (v) => pad.top + (1 - Math.max(0, v) / maxVal) * plotH;

    let html = "";
    for (let i = 0; i <= 4; i++) {
      const v = (maxVal * i) / 4;
      const y = yOf(v);
      html += `<line x1="${pad.left}" y1="${y}" x2="${W - pad.right}" y2="${y}" stroke="rgba(15,23,42,0.08)" stroke-width="1" />`;
      html += `<text x="${pad.left - 8}" y="${y + 4}" text-anchor="end" font-size="11.5" fill="#64748b">${fmt(v)}</text>`;
    }

    // Bars
    const barW = Math.max(8, stepW * 0.56);
    slice.forEach((pt, i) => {
      const v = pt[diffKey];
      if (v != null && v > 0) {
        const y = yOf(v);
        const h = H - pad.bottom - y;
        const isBugBar =
          state.mode === "raw" &&
          isAlloc &&
          (pt.month === "2026-06" || pt.month === "2026-08");
        html += `<rect x="${xCenter(i) - barW / 2}" y="${y}" width="${barW}" height="${Math.max(1, h)}" rx="4" fill="${isBugBar ? "rgba(190,18,60,0.45)" : barFill}" />`;
      }
      if (i % 3 === 0 || i === slice.length - 1) {
        html += `<text x="${xCenter(i)}" y="${H - pad.bottom + 20}" text-anchor="middle" font-size="11" fill="#64748b">${pt.month.slice(2)}</text>`;
      }
    });

    // MA3 Line
    let maPath = "";
    let open = false;
    slice.forEach((pt, i) => {
      if (pt[maKey] == null) {
        open = false;
        return;
      }
      const x = xCenter(i).toFixed(1);
      const y = yOf(pt[maKey]).toFixed(1);
      maPath += open ? ` L ${x} ${y}` : ` M ${x} ${y}`;
      open = true;
    });
    html += `<path d="${maPath}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" />`;

    slice.forEach((pt, i) => {
      if (pt[maKey] != null) {
        html += `<circle cx="${xCenter(i)}" cy="${yOf(pt[maKey])}" r="3.2" fill="${color}" />`;
      }
      html += `<rect class="speed-hit" data-idx="${i}" x="${pad.left + stepW * i}" y="${pad.top}" width="${stepW}" height="${plotH}" fill="transparent" style="cursor:crosshair;" />`;
    });

    svg.innerHTML = html;

    svg.querySelectorAll(".speed-hit").forEach((rect) => {
      rect.addEventListener("mouseenter", () => {
        const i = Number(rect.dataset.idx);
        const pt = slice[i];
        tooltip.innerHTML = `
          <div class="tt-title">${pt.month} · ${isAlloc ? "配房" : "審查"}推進速度</div>
          <div class="tt-row"><span>單月增幅</span><strong class="num">${pt[diffKey] != null ? fmtSigned(pt[diffKey]) : "缺漏／剔除"}</strong></div>
          <div class="tt-row"><span>3 個月移動平均</span><strong class="num">${pt[maKey] != null ? fmt(pt[maKey]) + " / 月" : "—"}</strong></div>
          ${pt.isAnomaly ? `<div class="tt-warn">⚠ ${pt.note}</div>` : ""}
        `;
        const svgRect = svg.getBoundingClientRect();
        const wrapRect = wrap.getBoundingClientRect();
        const pxX = ((xCenter(i) / W) * svgRect.width) + (svgRect.left - wrapRect.left);
        tooltip.style.left = `${Math.max(120, Math.min(wrapRect.width - 120, pxX))}px`;
        tooltip.style.top = `${Math.max(100, svgRect.height * 0.45)}px`;
        tooltip.classList.add("visible");
      });
    });

    svg.addEventListener("mouseleave", () => tooltip.classList.remove("visible"));

    // Insight Box
    const box = document.getElementById("speed-insight-box");
    const lastVerified = buildSeries("verified").slice(-1)[0];
    const lastRaw = buildSeries("raw").slice(-1)[0];
    if (isAlloc) {
      box.innerHTML = `<strong>為何「原始 Excel」的配房均線高達 ${fmt(lastRaw.ma3Alloc)}／月？</strong> 因為 2026-06 配房由 1,448,700 倒跌至 1,440,200（-8,500），但 Excel 用了 <code>ABS()</code> 把倒跌計成 +8,500，到 2026-08 回復 1,462,500 又再計 +22,300（把同一段路重複算了兩次）。修正後 2026-05 至 2026-08 實質月均為 +4,600，最新 3 個月平穩均線為 <strong>${fmt(lastVerified.ma3Alloc)}／月</strong>。`;
    } else {
      box.innerHTML = `<strong>審查速度趨勢解讀：</strong> 2026 年初（1–3 月）審查曾經歷一波大提速（單月最高 +14,100），其後 4–7 月放緩，8–10 月再度加速至月均 <strong>${fmt(lastVerified.ma3Review)}／月</strong>（原始 Excel 因 2026-06 倒跌 -100 的誤差影響較輕，為 ${fmt(lastRaw.ma3Review)}／月）。`;
    }
  }

  function renderForecastAndSightings(fc) {
    const tbody = document.getElementById("forecast-tbody");
    tbody.innerHTML = fc.models
      .map(
        (m) => `
      <tr class="${m.isBase ? "row-highlight" : ""}">
        <td>
          <strong>${m.label}</strong>
          ${m.isBase ? `<span class="badge badge-jade" style="margin-left:6px;">基準</span>` : ""}
        </td>
        <td class="text-right num">${fmt(m.revRate)} / 月</td>
        <td class="num text-jade">${m.revEta}</td>
        <td class="text-right num">${fmt(m.allocRate)} / 月</td>
        <td class="num text-blue">${m.allocEta}</td>
      </tr>
    `
      )
      .join("");

    const s = state.data.communitySightings;
    document.getElementById("sightings-meta").textContent = s.source;
    document.getElementById("sightings-note").innerHTML = `<strong>最新實況解讀：</strong>${s.note}`;
    document.getElementById("sightings-list").innerHTML = s.items
      .map(
        (it) => `
      <div class="sighting-item">
        <div class="sighting-main">
          <span class="sighting-code num">${it.code} · ${it.estate}</span>
          <span class="sighting-meta">${it.date} · ${it.note}</span>
        </div>
        <span class="badge ${it.round === "約見審查" ? "badge-amber" : "badge-blue"}">${it.round}</span>
      </div>
    `
      )
      .join("");
  }

  function renderAuditTab() {
    const findingsGrid = document.getElementById("findings-grid");
    findingsGrid.innerHTML = state.data.auditFindings
      .map(
        (f) => `
      <article class="finding-card ${f.severity}">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <span class="badge ${f.severity === "high" ? "badge-rose" : "badge-amber"}">
            ${f.severity === "high" ? "高影響異常" : "月份錯位／缺漏"}
          </span>
          <span class="text-muted num" style="font-size:12px;">${f.affectedMonths.join(" · ")}</span>
        </div>
        <h3>${f.title}</h3>
        <p>${f.summary}</p>
      </article>
    `
      )
      .join("");

    const verifiedSeries = buildSeries("verified");
    const maByMonth = new Map(verifiedSeries.map((r) => [r.month, r]));

    const statusMeta = {
      exact_match: { label: "吻合", cls: "badge-green", rowCls: "" },
      official_auto: { label: "官網自動同步", cls: "badge-jade", rowCls: "row-highlight" },
      date_shifted: { label: "月份錯位", cls: "badge-amber", rowCls: "row-shifted" },
      missing_month: { label: "缺漏月份", cls: "badge-amber", rowCls: "row-shifted" },
      anomaly_drop: { label: "倒跌異常", cls: "badge-rose", rowCls: "row-anomaly" },
      unarchived_ok: { label: "無存檔(合理)", cls: "badge-slate", rowCls: "" },
    };

    const filtered = [...state.data.history]
      .reverse()
      .filter((h) => {
        if (state.auditFilter === "all") return true;
        if (state.auditFilter === "issues") {
          return h.status === "anomaly_drop" || h.status === "date_shifted" || h.status === "missing_month";
        }
        if (state.auditFilter === "exact_match") {
          return h.status === "exact_match" || h.status === "official_auto";
        }
        return h.status === state.auditFilter;
      });

    const tbody = document.getElementById("audit-tbody");
    tbody.innerHTML = filtered
      .map((h) => {
        const sm = statusMeta[h.status] || statusMeta.unarchived_ok;
        const vRow = maByMonth.get(h.month);
        const revDiffers = h.excelReview != null && h.verifiedReview != null && h.excelReview !== h.verifiedReview;
        const allocDiffers = h.excelAlloc != null && h.verifiedAlloc != null && h.excelAlloc !== h.verifiedAlloc;
        const maDiffers =
          h.excelMa3Alloc != null &&
          vRow?.ma3Alloc != null &&
          Math.abs(h.excelMa3Alloc - vRow.ma3Alloc) >= 1000;

        return `
        <tr class="${sm.rowCls}">
          <td class="num"><strong>${h.month}</strong></td>
          <td><span class="badge ${sm.cls}">${sm.label}</span></td>
          <td class="text-right num ${revDiffers ? "text-rose" : ""}">${fmt(h.excelReview)}</td>
          <td class="text-right num text-jade">${fmt(h.verifiedReview)}</td>
          <td class="text-right num ${allocDiffers ? "text-rose" : ""}">${fmt(h.excelAlloc)}</td>
          <td class="text-right num text-blue">${fmt(h.verifiedAlloc)}</td>
          <td class="text-right num ${maDiffers ? "text-rose" : "text-muted"}">${fmt(h.excelMa3Alloc)}</td>
          <td class="text-right num">${fmt(vRow?.ma3Alloc)}</td>
          <td style="min-width:240px;font-size:12.5px;">
            <div><strong>${h.source}</strong></div>
            <div class="text-muted">${h.note}</div>
          </td>
        </tr>
      `;
      })
      .join("");
  }

  function renderDistrictsTab() {
    const sizeKey = state.selectedFamilySize;
    const latest = state.data.officialLatest;
    const revRow = latest.review[sizeKey];
    const allocRow = latest.alloc[sizeKey];
    const districts = ["市區", "擴展市區", "新界", "離島"];

    const container = document.getElementById("district-cards");
    container.innerHTML = districts
      .map((d) => {
        const rv = revRow[d];
        const al = allocRow[d];
        const gapR = Math.max(0, state.appNo - rv);
        const gapA = Math.max(0, state.appNo - al);
        const isCurrent = sizeKey === "4" && d === "擴展市區";
        const pct = Math.min(100, Math.max(8, ((al - 1350000) / (state.appNo - 1350000)) * 100));

        return `
        <article class="district-card ${isCurrent ? "is-current" : ""}">
          <h3>
            <span>${d}</span>
            ${isCurrent ? `<span class="badge badge-jade">你目前選區</span>` : ""}
          </h3>
          <div class="district-areas">${DISTRICT_AREAS[d]}</div>
          <div class="district-stat">
            <span class="text-muted">審查最高</span>
            <strong class="num text-jade">${fmtG(rv)}</strong>
          </div>
          <div class="district-stat">
            <span class="text-muted">距審查尚差</span>
            <span class="num">${gapR === 0 ? "已越過" : fmt(gapR) + " 號"}</span>
          </div>
          <div class="district-stat">
            <span class="text-muted">配房最高</span>
            <strong class="num text-blue">${fmtG(al)}</strong>
          </div>
          <div class="district-stat">
            <span class="text-muted">距配房尚差</span>
            <span class="num">${gapA === 0 ? "已越過" : fmt(gapA) + " 號"}</span>
          </div>
          <div class="progress-track"><div class="progress-fill ${isCurrent ? "jade" : "blue"}" style="width:${pct.toFixed(1)}%"></div></div>
        </article>
      `;
      })
      .join("");

    // Dynamic strategy insight
    const advice = document.getElementById("district-advice");
    const extRev = revRow["擴展市區"];
    const ntRev = revRow["新界"];
    const extAlloc = allocRow["擴展市區"];
    const ntAlloc = allocRow["新界"];
    const islAlloc = allocRow["離島"];

    if (sizeKey === "4") {
      const diffNtRev = extRev - ntRev;
      const diffNtAlloc = extAlloc - ntAlloc;
      advice.innerHTML = `<strong>4 人家庭轉區評估（對比 ${fmtG(state.appNo)}）：</strong> 很多人以為轉去「新界」一定較快，但房委會最新官方數據顯示，目前 <strong>擴展市區 4 人反而領先新界</strong>（審查快 <strong class="num">${fmt(diffNtRev)}</strong> 號、配房更快 <strong class="num">${fmt(diffNtAlloc)}</strong> 號！），因此<strong>不建議單純為求快而轉去新界</strong>。四區中僅「離島」（配房 ${fmtG(islAlloc)}，距你僅 ${fmt(Math.max(0, state.appNo - islAlloc))} 號）比擴展市區更前，但離島供應少且交通成本高，須慎重權衡。`;
    } else {
      const fastestAlloc = districts.reduce((a, b) => (allocRow[a] >= allocRow[b] ? a : b));
      advice.innerHTML = `<strong>${sizeKey} 人家庭參考：</strong> 現時配房進度最快為「<strong>${fastestAlloc}</strong>」（${fmtG(allocRow[fastestAlloc])}），而擴展市區配房為 ${fmtG(extAlloc)}、新界為 ${fmtG(ntAlloc)}。若家庭成員人數有變動，須即時向房屋署申報並重新對照對應人數隊伍。`;
    }

    // Urban transfer threshold table
    const tbody = document.getElementById("urban-threshold-tbody");
    tbody.innerHTML = latest.urbanTransferThresholds
      .map((t) => {
        const isUserGroup = t.group.includes("4人");
        const eligible = state.appNo <= t.maxNo;
        return `
        <tr class="${isUserGroup ? "row-highlight" : ""}">
          <td><strong>${t.group}</strong>${isUserGroup ? ` <span class="badge badge-jade">你的組別</span>` : ""}</td>
          <td>${t.maxDate}</td>
          <td class="num">${t.label}</td>
          <td>
            ${
              eligible
                ? `<span class="badge badge-green">符合編號門檻（可考慮改選市區）</span>`
                : `<span class="badge badge-slate">暫未符合（你的編號較門檻後 ${fmt(state.appNo - t.maxNo)} 號）</span>`
            }
          </td>
        </tr>
      `;
      })
      .join("");
  }

  function renderLimitsAndChecklist() {
    const limits = state.data.incomeAssetLimits;
    document.getElementById("limits-effective-label").textContent =
      `${limits.effectiveDate} · 數據只留在本機瀏覽器，絕不上傳`;

    const sizeSel = document.getElementById("calc-size");
    if (!sizeSel.options.length) {
      sizeSel.innerHTML = limits.table
        .map((r) => `<option value="${r.size}" ${r.size === state.calc.size ? "selected" : ""}>${r.size}</option>`)
        .join("");
    }
    sizeSel.value = state.calc.size;
    document.getElementById("calc-income").value = state.calc.income;
    document.getElementById("calc-mpf").value = state.calc.mpf;
    document.getElementById("calc-asset").value = state.calc.asset;
    document.getElementById("calc-elderly").checked = Boolean(state.calc.elderly);

    updateCalculatorOutput();

    // Full limits table
    document.getElementById("limits-tbody").innerHTML = limits.table
      .map(
        (r) => `
      <tr class="${r.size === state.calc.size ? "row-highlight" : ""}">
        <td><strong>${r.size}</strong>${r.size === "4人" ? ` <span class="badge badge-jade">目前</span>` : ""}</td>
        <td class="text-right num">$${fmt(r.income)}</td>
        <td class="text-right num">$${fmt(r.asset)}</td>
      </tr>
    `
      )
      .join("");

    // Render Checklist
    const container = document.getElementById("checklist-container");
    let totalItems = 0;
    let doneItems = 0;

    container.innerHTML = CHECKLIST_STAGES.map((st) => {
      const stDone = st.items.filter((it) => state.checklist[it.id]).length;
      totalItems += st.items.length;
      doneItems += stDone;
      return `
        <div class="checklist-stage">
          <div class="checklist-stage-title">
            <span>${st.stage}</span>
            <span class="num text-muted" style="font-size:12px;">${stDone} / ${st.items.length}</span>
          </div>
          ${st.items
            .map((it) => {
              const checked = Boolean(state.checklist[it.id]);
              return `
              <label class="checklist-item ${checked ? "done" : ""}">
                <input type="checkbox" data-cl-id="${it.id}" ${checked ? "checked" : ""} />
                <span>
                  <span class="cl-title">${it.title}</span>
                  <span class="cl-desc">${it.desc}</span>
                </span>
              </label>
            `;
            })
            .join("")}
        </div>
      `;
    }).join("");

    const pct = totalItems ? Math.round((doneItems / totalItems) * 100) : 0;
    document.getElementById("checklist-bar").style.width = `${pct}%`;
    document.getElementById("checklist-pct").textContent = `${doneItems} / ${totalItems}（${pct}%）`;

    container.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
      cb.addEventListener("change", () => {
        state.checklist[cb.dataset.clId] = cb.checked;
        saveChecklist();
        renderLimitsAndChecklist();
      });
    });
  }

  function updateCalculatorOutput() {
    const limits = state.data.incomeAssetLimits;
    const row = limits.table.find((r) => r.size === state.calc.size) || limits.table[3];
    const incomeLimit = row.income;
    const assetLimit = state.calc.elderly ? row.asset * 2 : row.asset;

    const grossInc = Number(state.calc.income) || 0;
    const mpf = Number(state.calc.mpf) || 0;
    const netInc = Math.max(0, grossInc - mpf);
    const asset = Number(state.calc.asset) || 0;

    const incPct = Math.min(130, (netInc / incomeLimit) * 100);
    const astPct = Math.min(130, (asset / assetLimit) * 100);
    const incOver = netInc > incomeLimit;
    const astOver = asset > assetLimit;

    const incBarCls = incOver ? "rose" : incPct > 90 ? "amber" : "jade";
    const astBarCls = astOver ? "rose" : astPct > 90 ? "amber" : "blue";

    const box = document.getElementById("calc-result-box");
    const hasInput = state.calc.income !== "" || state.calc.asset !== "";

    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
        <strong>${row.size} 資格試算結果</strong>
        ${
          !hasInput
            ? `<span class="badge badge-slate">輸入數值即時試算</span>`
            : incOver || astOver
            ? `<span class="badge badge-rose">注意：已超出現行限額</span>`
            : incPct > 90 || astPct > 90
            ? `<span class="badge badge-amber">合資格（接近上限，請預留緩衝）</span>`
            : `<span class="badge badge-green">符合 2026/27 入息及資產限額</span>`
        }
      </div>

      <div class="calc-meter-row">
        <div class="calc-meter-head">
          <span>計後月入（扣 MPF）</span>
          <span class="num ${incOver ? "text-rose" : "text-jade"}">
            $${fmt(netInc)} / $${fmt(incomeLimit)}（${incOver ? "超額 $" + fmt(netInc - incomeLimit) : "尚有空間 $" + fmt(incomeLimit - netInc)}）
          </span>
        </div>
        <div class="progress-track"><div class="progress-fill ${incBarCls}" style="width:${Math.min(100, incPct).toFixed(1)}%"></div></div>
      </div>

      <div class="calc-meter-row">
        <div class="calc-meter-head">
          <span>家庭總資產淨值${state.calc.elderly ? "（長者雙倍）" : ""}</span>
          <span class="num ${astOver ? "text-rose" : "text-blue"}">
            $${fmt(asset)} / $${fmt(assetLimit)}（${astOver ? "超額 $" + fmt(asset - assetLimit) : "尚有空間 $" + fmt(assetLimit - asset)}）
          </span>
        </div>
        <div class="progress-track"><div class="progress-fill ${astBarCls}" style="width:${Math.min(100, astPct).toFixed(1)}%"></div></div>
      </div>

      <div class="text-muted" style="font-size:12px;">${limits.note}</div>
    `;
  }

  function renderAll() {
    const series = buildSeries(state.mode);
    const fc = computeForecasts(series);
    renderHeaderAndKpis(series, fc);
    renderTrendChart(series, fc);
    renderSpeedChart(series);
    renderForecastAndSightings(fc);
    renderAuditTab();
    renderDistrictsTab();
    renderLimitsAndChecklist();
  }

  function switchTab(tabId) {
    document.querySelectorAll(".tab-btn").forEach((b) => {
      const active = b.dataset.tab === tabId;
      b.classList.toggle("active", active);
      b.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll(".tab-panel").forEach((p) => {
      p.classList.toggle("active", p.id === `tab-${tabId}`);
    });
  }

  function bindEvents() {
    // Mode switcher
    document.querySelectorAll("[data-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.mode = btn.dataset.mode;
        document.querySelectorAll("[data-mode]").forEach((b) => b.classList.toggle("active", b === btn));
        renderAll();
      });
    });

    // Settings drawer
    const drawer = document.getElementById("settings-drawer");
    const toggleBtn = document.getElementById("toggle-settings-btn");
    toggleBtn.addEventListener("click", () => {
      const open = drawer.classList.toggle("open");
      toggleBtn.setAttribute("aria-expanded", String(open));
    });

    document.getElementById("input-app-no").value = state.appNo;
    document.getElementById("input-reg-date").value = state.regDate;

    document.getElementById("save-settings-btn").addEventListener("click", () => {
      const val = Number(document.getElementById("input-app-no").value);
      if (val >= 1200000 && val <= 1800000) state.appNo = Math.round(val);
      state.regDate = document.getElementById("input-reg-date").value;
      saveSettings();
      renderAll();
    });

    document.getElementById("reset-settings-btn").addEventListener("click", () => {
      state.appNo = state.data.profile.applicationNo;
      state.regDate = "";
      document.getElementById("input-app-no").value = state.appNo;
      document.getElementById("input-reg-date").value = "";
      saveSettings();
      renderAll();
    });

    // Tabs
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

    document.getElementById("jump-audit-btn").addEventListener("click", () => {
      switchTab("audit");
      document.getElementById("tab-audit").scrollIntoView({ behavior: "smooth", block: "start" });
    });

    // Range switcher
    document.querySelectorAll("[data-range]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.range = btn.dataset.range;
        document.querySelectorAll("[data-range]").forEach((b) => b.classList.toggle("active", b === btn));
        const series = buildSeries(state.mode);
        renderTrendChart(series, computeForecasts(series));
      });
    });

    // Speed metric switcher
    document.querySelectorAll("[data-metric]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.speedMetric = btn.dataset.metric;
        document.querySelectorAll("[data-metric]").forEach((b) => b.classList.toggle("active", b === btn));
        renderSpeedChart(buildSeries(state.mode));
      });
    });

    // Audit filters
    document.querySelectorAll("#audit-filters [data-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.auditFilter = btn.dataset.filter;
        document.querySelectorAll("#audit-filters [data-filter]").forEach((b) => b.classList.toggle("active", b === btn));
        renderAuditTab();
      });
    });

    // Family size selector
    document.querySelectorAll("#family-size-selector [data-size]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedFamilySize = btn.dataset.size;
        document.querySelectorAll("#family-size-selector [data-size]").forEach((b) => b.classList.toggle("active", b === btn));
        renderDistrictsTab();
      });
    });

    // Calculator bindings
    const syncCalc = () => {
      state.calc.size = document.getElementById("calc-size").value;
      state.calc.income = document.getElementById("calc-income").value;
      state.calc.mpf = document.getElementById("calc-mpf").value;
      state.calc.asset = document.getElementById("calc-asset").value;
      state.calc.elderly = document.getElementById("calc-elderly").checked;
      saveCalc();
      updateCalculatorOutput();
      // Refresh highlight in full limits table
      document.querySelectorAll("#limits-tbody tr").forEach((tr) => {
        const sizeText = tr.querySelector("td strong")?.textContent;
        tr.classList.toggle("row-highlight", sizeText === state.calc.size);
      });
    };
    ["calc-size", "calc-income", "calc-mpf", "calc-asset", "calc-elderly"].forEach((id) => {
      document.getElementById(id).addEventListener("input", syncCalc);
      document.getElementById(id).addEventListener("change", syncCalc);
    });

    // Reset checklist
    document.getElementById("reset-checklist-btn").addEventListener("click", () => {
      state.checklist = {};
      saveChecklist();
      renderLimitsAndChecklist();
    });
  }

  async function init() {
    loadLocalState();
    try {
      if (window.__PRH_EMBEDDED_DATA__) {
        state.data = window.__PRH_EMBEDDED_DATA__;
      } else {
        const res = await fetch(`./data/prh-data.json?v=${Date.now()}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        state.data = await res.json();
      }
      if (!localStorage.getItem(STORAGE_KEYS.settings)) {
        state.appNo = state.data.profile.applicationNo;
      }
      bindEvents();
      renderAll();
    } catch (err) {
      document.getElementById("mode-banner").className = "mode-banner raw";
      document.getElementById("mode-banner-text").textContent =
        `無法載入數據檔 data/prh-data.json：${err.message}`;
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
