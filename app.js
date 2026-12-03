(() => {
  "use strict";

  const STORAGE_KEYS = {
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
    range: "all", // 'all' | '24' | '12'
    speedMetric: "alloc", // 'alloc' | 'review'
    historyYear: "all", // 'all' | '2026' | '2025' | '2024' | '2022-2023'
    selectedFamilySize: "4",
    appNo: 1503721,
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
      const savedCl = JSON.parse(localStorage.getItem(STORAGE_KEYS.checklist) || "null");
      if (savedCl && typeof savedCl === "object") state.checklist = savedCl;
      const savedCalc = JSON.parse(localStorage.getItem(STORAGE_KEYS.calc) || "null");
      if (savedCalc && typeof savedCalc === "object") state.calc = { ...state.calc, ...savedCalc };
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

  function buildSeries() {
    const rows = state.data.history.map((h) => ({
      month: h.month,
      review: h.review,
      alloc: h.alloc,
      estimatedReview: Boolean(h.estimatedReview),
      estimatedAlloc: Boolean(h.estimatedAlloc),
      source: h.source,
      diffReview: null,
      diffAlloc: null,
      ma3Review: null,
      ma3Alloc: null,
    }));

    for (let i = 1; i < rows.length; i++) {
      const elapsed = Math.max(1, monthDiff(rows[i - 1].month, rows[i].month));
      rows[i].diffReview = Math.round((rows[i].review - rows[i - 1].review) / elapsed);
      rows[i].diffAlloc = Math.round((rows[i].alloc - rows[i - 1].alloc) / elapsed);
    }

    for (let i = 1; i < rows.length; i++) {
      const rWin = [];
      const aWin = [];
      for (let j = Math.max(1, i - 2); j <= i; j++) {
        if (rows[j].diffReview != null) rWin.push(rows[j].diffReview);
        if (rows[j].diffAlloc != null) aWin.push(rows[j].diffAlloc);
      }
      if (rWin.length) rows[i].ma3Review = Math.round(rWin.reduce((a, b) => a + b, 0) / rWin.length);
      if (aWin.length) rows[i].ma3Alloc = Math.round(aWin.reduce((a, b) => a + b, 0) / aWin.length);
    }

    return rows;
  }

  function computeForecasts(series) {
    const end = series[series.length - 1];
    const latestMonth = end.month;
    const curRev = end.review;
    const curAlloc = end.alloc;
    const gapRev = Math.max(0, state.appNo - curRev);
    const gapAlloc = Math.max(0, state.appNo - curAlloc);

    const avgRate = (key, lookback) => {
      if (lookback === "all") {
        const start = series[0];
        const m = monthDiff(start.month, end.month);
        return m > 0 ? Math.round((end[key] - start[key]) / m) : 0;
      }
      const targetYM = addMonthsYM(end.month, -lookback);
      let best = series[0];
      let bestDist = Infinity;
      for (const r of series) {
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
        label: "樂觀進取（近 3 個月均速）",
        revRate: avgRate("review", 3),
        allocRate: avgRate("alloc", 3),
      },
      {
        id: "6m",
        label: "穩健基準（近 6 個月均速）",
        revRate: avgRate("review", 6),
        allocRate: avgRate("alloc", 6),
        isBase: true,
      },
      {
        id: "12m",
        label: "一年趨勢（近 12 個月均速）",
        revRate: avgRate("review", 12),
        allocRate: avgRate("alloc", 12),
      },
      {
        id: "all",
        label: "長期保守（全期 4 年均速）",
        revRate: avgRate("review", "all"),
        allocRate: avgRate("alloc", "all"),
      },
    ].map((m) => {
      const revMonths = gapRev === 0 ? 0 : m.revRate > 0 ? gapRev / m.revRate : null;
      const allocMonths = gapAlloc === 0 ? 0 : m.allocRate > 0 ? gapAlloc / m.allocRate : null;
      return {
        ...m,
        revMonths,
        allocMonths,
        revEta:
          gapRev === 0
            ? "已達標"
            : revMonths != null
            ? `${addMonths(latestMonth, revMonths)}（約 ${revMonths.toFixed(1)} 個月）`
            : "無法推算",
        allocEta:
          gapAlloc === 0
            ? "已達標"
            : allocMonths != null
            ? `${addMonths(latestMonth, allocMonths)}（約 ${allocMonths.toFixed(1)} 個月）`
            : "無法推算",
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
    document.getElementById("district-period-label").textContent = meta.officialPeriodLabel;

    const m3 = fc.models[0];
    const m6 = fc.models[1];
    const m12 = fc.models[2];
    const mAll = fc.models[3];

    // KPI 1: Review
    const baseRev = series[0].review;
    const revPct = Math.min(100, Math.max(0, ((fc.curRev - baseRev) / Math.max(1, state.appNo - baseRev)) * 100));

    document.getElementById("kpi-review-latest").textContent = `最新 ${fmtG(fc.curRev)}`;
    document.getElementById("kpi-review-gap").innerHTML =
      fc.gapRev === 0 ? "已達標" : `${fmt(fc.gapRev)}<small>號</small>`;
    document.getElementById("kpi-review-eta").innerHTML =
      fc.gapRev === 0
        ? "房委會最高審查編號已越過你的申請編號"
        : `預計抵達：<strong>${addMonths(fc.latestMonth, m12.revMonths)} – ${addMonths(fc.latestMonth, m6.revMonths)}</strong>（月均 ${fmt(m6.revRate)}–${fmt(m12.revRate)}）`;
    document.getElementById("kpi-review-bar").style.width = `${revPct.toFixed(1)}%`;
    document.getElementById("kpi-review-pct").textContent = `${revPct.toFixed(1)}%`;

    // KPI 2: Alloc
    const baseAlloc = series[0].alloc;
    const allocPct = Math.min(100, Math.max(0, ((fc.curAlloc - baseAlloc) / Math.max(1, state.appNo - baseAlloc)) * 100));

    document.getElementById("kpi-alloc-latest").textContent = `最新 ${fmtG(fc.curAlloc)}`;
    document.getElementById("kpi-alloc-gap").innerHTML =
      fc.gapAlloc === 0 ? "已達標" : `${fmt(fc.gapAlloc)}<small>號</small>`;
    document.getElementById("kpi-alloc-eta").innerHTML =
      fc.gapAlloc === 0
        ? "房委會最高配房編號已越過你的申請編號"
        : `預計抵達：<strong>${addMonths(fc.latestMonth, m3.allocMonths)} – ${addMonths(fc.latestMonth, m6.allocMonths)}</strong>（近 6 月均速 ${fmt(m6.allocRate)}/月）`;
    document.getElementById("kpi-alloc-bar").style.width = `${allocPct.toFixed(1)}%`;
    document.getElementById("kpi-alloc-pct").textContent = `${allocPct.toFixed(1)}%`;

    // KPI 3: 6-month Pace
    const ratio = mAll.allocRate > 0 ? m6.allocRate / mAll.allocRate : 1;
    const pacePct = Math.min(100, Math.round((ratio / 2.5) * 100));
    document.getElementById("kpi-pace-badge").textContent =
      ratio >= 1.3 ? "明顯提速" : ratio >= 0.95 ? "平穩推進" : "步伐偏慢";
    document.getElementById("kpi-pace-alloc").innerHTML = `${fmt(m6.allocRate)}<small>號／月（配房）</small>`;
    document.getElementById("kpi-pace-sub").innerHTML =
      `審查月均 <strong class="num">${fmt(m6.revRate)}</strong> 號 · 近 3 個月配房提速至 <strong class="num">${fmt(m3.allocRate)}</strong> 號／月`;
    document.getElementById("kpi-pace-bar").style.width = `${pacePct}%`;
    document.getElementById("kpi-pace-ratio").textContent = `${ratio.toFixed(2)}× 全期平均`;

    // KPI 4: Macro
    document.getElementById("kpi-macro-cwt").innerHTML = `${macro.compositeWaitingTimeYears}<small>年（綜合）</small>`;
    document.getElementById("kpi-macro-period").textContent = macro.compositeWaitingPeriod;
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

    const futureMonths = 9;
    const lastYM = slice[slice.length - 1].month;
    const futureLabels = Array.from({ length: futureMonths }, (_, i) => addMonthsYM(lastYM, i + 1));
    const allLabels = [...slice.map((d) => d.month), ...futureLabels];

    const m6 = fc.models[1];
    const mAll = fc.models[3];

    const nums = [state.appNo + 6000];
    slice.forEach((d) => {
      nums.push(d.review, d.alloc);
    });
    const minVal = Math.floor((Math.min(...nums) - 4000) / 10000) * 10000;
    const maxVal = Math.ceil((Math.max(...nums) + 6000) / 10000) * 10000;

    const xOf = (idx) => pad.left + (idx / Math.max(1, allLabels.length - 1)) * plotW;
    const yOf = (val) => pad.top + (1 - (val - minVal) / Math.max(1, maxVal - minVal)) * plotH;

    let html = "";

    // Forecast shading
    const forecastStartX = xOf(slice.length - 1);
    html += `<rect x="${forecastStartX}" y="${pad.top}" width="${W - pad.right - forecastStartX}" height="${plotH}" fill="#f1f5f9" opacity="0.65" />`;
    html += `<text x="${forecastStartX + 8}" y="${pad.top + 16}" font-size="11" font-weight="600" fill="#64748b">未來 ${futureMonths} 個月預測區間 →</text>`;

    // Gridlines
    for (let i = 0; i <= 5; i++) {
      const v = minVal + ((maxVal - minVal) * i) / 5;
      const y = yOf(v);
      html += `<line x1="${pad.left}" y1="${y}" x2="${W - pad.right}" y2="${y}" stroke="rgba(15,23,42,0.08)" stroke-width="1" />`;
      html += `<text x="${pad.left - 10}" y="${y + 4}" text-anchor="end" font-size="11.5" fill="#64748b">${fmt(v)}</text>`;
    }

    // Target line
    const targetY = yOf(state.appNo);
    html += `<line x1="${pad.left}" y1="${targetY}" x2="${W - pad.right}" y2="${targetY}" stroke="#be123c" stroke-width="1.8" stroke-dasharray="6 4" />`;
    html += `<rect x="${W - pad.right + 4}" y="${targetY - 11}" width="84" height="22" rx="6" fill="#be123c" />`;
    html += `<text x="${W - pad.right + 46}" y="${targetY + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">${fmt(state.appNo)}</text>`;

    // Lines
    const revPath = slice
      .map((pt, idx) => `${idx === 0 ? "M" : "L"} ${xOf(idx).toFixed(1)} ${yOf(pt.review).toFixed(1)}`)
      .join(" ");
    const allocPath = slice
      .map((pt, idx) => `${idx === 0 ? "M" : "L"} ${xOf(idx).toFixed(1)} ${yOf(pt.alloc).toFixed(1)}`)
      .join(" ");

    html += `<path d="${revPath}" fill="none" stroke="#0f766e" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" />`;
    html += `<path d="${allocPath}" fill="none" stroke="#2563eb" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" />`;

    // Forecast rays
    const drawRay = (startVal, rate, color, opacity, dash) => {
      if (!rate || rate <= 0) return "";
      const x1 = xOf(slice.length - 1);
      const y1 = yOf(startVal);
      const endVal = Math.min(maxVal, startVal + rate * futureMonths);
      const actualMonths = (endVal - startVal) / rate;
      const x2 = xOf(slice.length - 1 + actualMonths);
      const y2 = yOf(endVal);
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="2" stroke-dasharray="${dash}" opacity="${opacity}" />`;
    };

    html += drawRay(fc.curRev, m6.revRate, "#0f766e", "0.85", "6 4");
    html += drawRay(fc.curAlloc, m6.allocRate, "#2563eb", "0.85", "6 4");
    html += drawRay(fc.curAlloc, mAll.allocRate, "#2563eb", "0.35", "3 4");

    // Latest dots
    const lastIdx = slice.length - 1;
    html += `<circle cx="${xOf(lastIdx)}" cy="${yOf(fc.curRev)}" r="5" fill="#0f766e" stroke="#ffffff" stroke-width="2" />`;
    html += `<circle cx="${xOf(lastIdx)}" cy="${yOf(fc.curAlloc)}" r="5" fill="#2563eb" stroke="#ffffff" stroke-width="2" />`;

    // X ticks
    const tickEvery = allLabels.length > 36 ? 6 : allLabels.length > 20 ? 4 : 2;
    allLabels.forEach((lbl, idx) => {
      if (idx % tickEvery === 0 || idx === lastIdx || idx === allLabels.length - 1) {
        const isFuture = idx > lastIdx;
        html += `<text x="${xOf(idx)}" y="${H - pad.bottom + 20}" text-anchor="middle" font-size="11" fill="${isFuture ? "#94a3b8" : "#64748b"}">${lbl}</text>`;
      }
    });

    // Crosshair & hit zones
    html += `<line id="trend-crosshair" x1="0" y1="${pad.top}" x2="0" y2="${H - pad.bottom}" stroke="rgba(15,23,42,0.28)" stroke-width="1" style="display:none;" />`;
    const slotW = plotW / Math.max(1, allLabels.length - 1);
    slice.forEach((_, idx) => {
      html += `<rect class="trend-hit" data-idx="${idx}" x="${xOf(idx) - slotW / 2}" y="${pad.top}" width="${slotW}" height="${plotH}" fill="transparent" style="cursor:crosshair;" />`;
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

        const revGap = Math.max(0, state.appNo - pt.review);
        const allocGap = Math.max(0, state.appNo - pt.alloc);

        tooltip.innerHTML = `
          <div class="tt-title">${pt.month}</div>
          <div class="tt-row"><span>審查最高編號</span><strong class="num">${fmtG(pt.review)}${pt.estimatedReview ? "（推算）" : ""}</strong></div>
          <div class="tt-row"><span>配房最高編號</span><strong class="num">${fmtG(pt.alloc)}${pt.estimatedAlloc ? "（推算）" : ""}</strong></div>
          <div class="tt-row"><span>當時距審查／配房</span><span class="num">${fmt(revGap)} / ${fmt(allocGap)}</span></div>
          <div class="tt-row"><span>資料來源</span><span>${pt.source}</span></div>
        `;

        const svgRect = svg.getBoundingClientRect();
        const wrapRect = wrap.getBoundingClientRect();
        const pxX = (cx / W) * svgRect.width + (svgRect.left - wrapRect.left);
        tooltip.style.left = `${Math.max(125, Math.min(wrapRect.width - 125, pxX))}px`;
        tooltip.style.top = `${Math.max(110, svgRect.height * 0.42)}px`;
        tooltip.classList.add("visible");
      });
    });

    svg.addEventListener("mouseleave", () => {
      crosshair.style.display = "none";
      tooltip.classList.remove("visible");
    });
  }

  function renderSpeedChart(series, fc) {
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

    const barW = Math.max(8, stepW * 0.56);
    slice.forEach((pt, i) => {
      const v = pt[diffKey];
      if (v != null && v > 0) {
        const y = yOf(v);
        const h = H - pad.bottom - y;
        html += `<rect x="${xCenter(i) - barW / 2}" y="${y}" width="${barW}" height="${Math.max(1, h)}" rx="4" fill="${barFill}" />`;
      }
      if (i % 3 === 0 || i === slice.length - 1) {
        html += `<text x="${xCenter(i)}" y="${H - pad.bottom + 20}" text-anchor="middle" font-size="11" fill="#64748b">${pt.month.slice(2)}</text>`;
      }
    });

    const maPts = slice
      .map((pt, i) => (pt[maKey] != null ? `${xCenter(i).toFixed(1)},${yOf(pt[maKey]).toFixed(1)}` : null))
      .filter(Boolean);
    html += `<polyline points="${maPts.join(" ")}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" />`;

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
        const isEst = isAlloc ? pt.estimatedAlloc : pt.estimatedReview;
        tooltip.innerHTML = `
          <div class="tt-title">${pt.month} · ${isAlloc ? "配房" : "審查"}推進速度</div>
          <div class="tt-row"><span>單月淨增幅</span><strong class="num">${fmtSigned(pt[diffKey])}${isEst ? "（推算）" : ""}</strong></div>
          <div class="tt-row"><span>3 個月移動平均</span><strong class="num">${fmt(pt[maKey])} / 月</strong></div>
        `;
        const svgRect = svg.getBoundingClientRect();
        const wrapRect = wrap.getBoundingClientRect();
        const pxX = (xCenter(i) / W) * svgRect.width + (svgRect.left - wrapRect.left);
        tooltip.style.left = `${Math.max(120, Math.min(wrapRect.width - 120, pxX))}px`;
        tooltip.style.top = `${Math.max(100, svgRect.height * 0.45)}px`;
        tooltip.classList.add("visible");
      });
    });

    svg.addEventListener("mouseleave", () => tooltip.classList.remove("visible"));

    const m3 = fc.models[0];
    const m6 = fc.models[1];
    const m12 = fc.models[2];
    const box = document.getElementById("speed-insight-box");
    if (isAlloc) {
      box.innerHTML = `<strong>配房節奏重點：</strong> 2026 年下半年起擴展市區 4 人配房明顯提速，近 6 個月平均每月推進 <strong class="num">${fmt(m6.allocRate)}</strong> 號（近 3 個月更達 <strong class="num">${fmt(m3.allocRate)}</strong> 號／月），高於近 12 個月均值（<span class="num">${fmt(m12.allocRate)}</span> 號／月）。`;
    } else {
      box.innerHTML = `<strong>審查節奏重點：</strong> 2026 年初（1–3 月）審查曾大幅提速（單月最高 +14,100 號），其後短暫放緩，近期（8–10 月）再回升至月均 <strong class="num">${fmt(m3.revRate)}</strong> 號（近 12 個月平均 <span class="num">${fmt(m12.revRate)}</span> 號／月）。`;
    }
  }

  function renderForecastAndSightings(fc) {
    document.getElementById("forecast-tbody").innerHTML = fc.models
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

  function renderHistoryTab(series) {
    const filtered = [...series]
      .reverse()
      .filter((r) => {
        if (state.historyYear === "all") return true;
        if (state.historyYear === "2022-2023") return r.month.startsWith("2022") || r.month.startsWith("2023");
        return r.month.startsWith(state.historyYear);
      });

    const estBadge = `<span class="est-tag">推算</span>`;
    document.getElementById("history-tbody").innerHTML = filtered
      .map((r, idx) => {
        const isLatest = idx === 0 && state.historyYear === "all";
        const gapRev = Math.max(0, state.appNo - r.review);
        const gapAlloc = Math.max(0, state.appNo - r.alloc);
        return `
        <tr class="${isLatest ? "row-highlight" : ""}">
          <td class="num"><strong>${r.month}</strong>${isLatest ? ` <span class="badge badge-jade">最新</span>` : ""}</td>
          <td class="text-right num text-jade">${fmtG(r.review)}${r.estimatedReview ? estBadge : ""}</td>
          <td class="text-right num ${r.diffReview > 0 ? "text-jade" : "text-muted"}">${fmtSigned(r.diffReview)}</td>
          <td class="text-right num">${fmt(gapRev)}</td>
          <td class="text-right num text-blue">${fmtG(r.alloc)}${r.estimatedAlloc ? estBadge : ""}</td>
          <td class="text-right num ${r.diffAlloc > 0 ? "text-blue" : "text-muted"}">${fmtSigned(r.diffAlloc)}</td>
          <td class="text-right num">${fmt(r.ma3Alloc)}</td>
          <td class="text-right num">${fmt(gapAlloc)}</td>
          <td class="text-muted" style="font-size:12.5px;white-space:nowrap;">${r.source}</td>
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

    document.getElementById("district-cards").innerHTML = districts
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

    const advice = document.getElementById("district-advice");
    const extRev = revRow["擴展市區"];
    const ntRev = revRow["新界"];
    const extAlloc = allocRow["擴展市區"];
    const ntAlloc = allocRow["新界"];
    const islAlloc = allocRow["離島"];

    if (sizeKey === "4") {
      advice.innerHTML = `<strong>4 人家庭轉區評估（對比 ${fmtG(state.appNo)}）：</strong> 房委會最新官方數據顯示，目前 <strong>擴展市區 4 人反而領先新界</strong>（審查快 <strong class="num">${fmt(extRev - ntRev)}</strong> 號、配房更快 <strong class="num">${fmt(extAlloc - ntAlloc)}</strong> 號），因此<strong>毋須為求快而轉去新界</strong>。四區中僅「離島」（配房 ${fmtG(islAlloc)}，距你僅 ${fmt(Math.max(0, state.appNo - islAlloc))} 號）比擴展市區更前，但離島供應少且交通成本高，須慎重權衡。`;
    } else {
      const fastestAlloc = districts.reduce((a, b) => (allocRow[a] >= allocRow[b] ? a : b));
      advice.innerHTML = `<strong>${sizeKey} 人家庭參考：</strong> 現時配房進度最快為「<strong>${fastestAlloc}</strong>」（${fmtG(allocRow[fastestAlloc])}），而擴展市區配房為 ${fmtG(extAlloc)}、新界為 ${fmtG(ntAlloc)}。若家庭成員人數有變動，須即時向房屋署申報並重新對照對應人數隊伍。`;
    }

    document.getElementById("urban-threshold-tbody").innerHTML = latest.urbanTransferThresholds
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
                : `<span class="badge badge-slate">暫未符合（編號較門檻後 ${fmt(state.appNo - t.maxNo)} 號）</span>`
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
    const hasInput = state.calc.income !== "" || state.calc.asset !== "";

    document.getElementById("calc-result-box").innerHTML = `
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
    const series = buildSeries();
    const fc = computeForecasts(series);
    renderHeaderAndKpis(series, fc);
    renderTrendChart(series, fc);
    renderSpeedChart(series, fc);
    renderForecastAndSightings(fc);
    renderHistoryTab(series);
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
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

    document.querySelectorAll("[data-range]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.range = btn.dataset.range;
        document.querySelectorAll("[data-range]").forEach((b) => b.classList.toggle("active", b === btn));
        const series = buildSeries();
        renderTrendChart(series, computeForecasts(series));
      });
    });

    document.querySelectorAll("[data-metric]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.speedMetric = btn.dataset.metric;
        document.querySelectorAll("[data-metric]").forEach((b) => b.classList.toggle("active", b === btn));
        const series = buildSeries();
        renderSpeedChart(series, computeForecasts(series));
      });
    });

    document.querySelectorAll("#history-filters [data-year]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.historyYear = btn.dataset.year;
        document.querySelectorAll("#history-filters [data-year]").forEach((b) => b.classList.toggle("active", b === btn));
        renderHistoryTab(buildSeries());
      });
    });

    document.querySelectorAll("#family-size-selector [data-size]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedFamilySize = btn.dataset.size;
        document.querySelectorAll("#family-size-selector [data-size]").forEach((b) => b.classList.toggle("active", b === btn));
        renderDistrictsTab();
      });
    });

    const syncCalc = () => {
      state.calc.size = document.getElementById("calc-size").value;
      state.calc.income = document.getElementById("calc-income").value;
      state.calc.mpf = document.getElementById("calc-mpf").value;
      state.calc.asset = document.getElementById("calc-asset").value;
      state.calc.elderly = document.getElementById("calc-elderly").checked;
      saveCalc();
      updateCalculatorOutput();
      document.querySelectorAll("#limits-tbody tr").forEach((tr) => {
        const sizeText = tr.querySelector("td strong")?.textContent;
        tr.classList.toggle("row-highlight", sizeText === state.calc.size);
      });
    };
    ["calc-size", "calc-income", "calc-mpf", "calc-asset", "calc-elderly"].forEach((id) => {
      document.getElementById(id).addEventListener("input", syncCalc);
      document.getElementById(id).addEventListener("change", syncCalc);
    });

    document.getElementById("reset-checklist-btn").addEventListener("click", () => {
      state.checklist = {};
      saveChecklist();
      renderLimitsAndChecklist();
    });
  }

  async function init() {
    loadLocalState();
    try {
      const res = await fetch(`./data/prh-data.json?v=${Date.now()}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      state.data = await res.json();
      state.appNo = state.data.profile.applicationNo;
      bindEvents();
      renderAll();
    } catch (err) {
      document.querySelector(".main-content").innerHTML =
        `<div class="callout amber">無法載入數據檔 data/prh-data.json：${err.message}</div>`;
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
