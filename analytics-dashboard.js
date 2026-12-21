(function () {
  const endpoint = window.TUTORIAL_CONFIG?.trackingEndpoint || "";
  const excludedKey = "mal.analyticsExcluded.v1";
  const status = document.querySelector("#dashboardStatus");
  const controls = [...document.querySelectorAll("[data-days]")];
  const refreshButton = document.querySelector("#refreshButton");
  const excludeDevice = document.querySelector("#excludeDevice");
  let activeDays = 7;

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>'"]/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      "'": "&#39;",
      "\"": "&quot;",
    })[character]);
  }

  function formatNumber(value) {
    return new Intl.NumberFormat("zh-Hant-TW").format(Number(value || 0));
  }

  function formatDuration(seconds) {
    const value = Math.max(0, Number(seconds || 0));
    if (value < 60) return `${Math.round(value)} 秒`;
    return `${Math.floor(value / 60)} 分 ${Math.round(value % 60)} 秒`;
  }

  function formatTime(value, timeZone = "Asia/Taipei") {
    if (!value || !Number.isFinite(new Date(value).getTime())) return "時間待核";
    return new Intl.DateTimeFormat("zh-Hant-TW", {
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone,
    }).format(new Date(value));
  }

  function empty(text) {
    return `<p class="empty-state">${escapeHtml(text)}</p>`;
  }

  function trendSummary(items) {
    const unknown = "報表日期待核。區間合計不能當作今天的數字。";
    if (!Array.isArray(items) || !items.length) return unknown;
    const dates = items.map(item => item?.date);
    if (!dates.every((date, i) => typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date)
      && Number.isFinite(Date.parse(date)) && new Date(date).toISOString().startsWith(date)
      && (!i || date > dates[i - 1]))) return unknown;
    const last = items[items.length - 1];
    const span = dates.length > 1 ? dates[0] + " 至 " + last.date : last.date;
    const line = "報表日期 " + span + "，首尾日可能不完整。";
    if (![last.visitors, last.views].every(isCount) || last.visitors > last.views) return line;
    return line + " 最後一列 " + last.date + " 有 " + formatNumber(last.visitors) +
      " 個全站匿名標記、" + formatNumber(last.views) + " 次瀏覽。";
  }

  function isCount(value) {
    return Number.isSafeInteger(value) && value >= 0;
  }

  // Only compare daily counts to the distinct count in this same response.
  // A marker on k dates contributes k - 1 extra daily memberships.
  function dateOverlap(data) {
    const rows = data.trend;
    if (!Array.isArray(rows) || rows.length < 2 || rows.length > 16
      || !Number.isFinite(reportTimestamp(data.generatedAt))) return null;
    const { views, uniqueVisitors: total } = data.totals || {};
    if (!isCount(views) || !isCount(total) || !total || total > views) return null;
    let remaining = views, sum = 0, active = 0, peak = 0;
    for (const [i, row] of rows.entries()) {
      if (typeof row?.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(row.date)
        || !Number.isFinite(Date.parse(row.date)) || !new Date(row.date).toISOString().startsWith(row.date)
        || (i && Date.parse(row.date) - Date.parse(rows[i - 1].date) !== 86400000)
        || !isCount(row.views) || !isCount(row.visitors) || row.views > remaining
        || row.visitors > total || row.visitors > row.views || (row.views && !row.visitors)) return null;
      remaining -= row.views;
      sum += row.visitors;
      if (row.visitors) active++;
      if (row.visitors > rows[peak].visitors) peak = i;
    }
    if (remaining || sum < total) return null;
    const extra = sum - total;
    const low = extra ? Math.ceil(extra / (active - 1)) : 0;
    const high = Math.min(total, extra);
    // Each returning peak marker also needs at least one later membership.
    const later = rows.slice(peak + 1).reduce((n, row) => n + row.visitors, 0);
    const peakLimit = Math.min(high, rows[peak].visitors, later);
    return { low, high, peak, peakLimit };
  }

  function renderDateOverlap(data) {
    const summary = document.querySelector("#trendSummary");
    if (!summary) return;
    let panel = document.querySelector("#dateOverlap");
    if (!panel) {
      panel = document.createElement("div");
      panel.id = "dateOverlap";
      summary.after(panel);
    }
    const result = dateOverlap(data);
    panel.textContent = "全站跨報表日期的標記數待核。";
    if (!result) return;
    const { low, high, peak, peakLimit } = result;
    const row = data.trend[peak];
    const title = document.createElement("strong");
    title.textContent = high
      ? "全站有 " + formatNumber(low) + (low === high ? "" : "–" + formatNumber(high))
        + " 個匿名標記出現在至少兩個報表日期。"
      : "這份全站彙總未顯示跨報表日期的標記重疊。";
    panel.replaceChildren(title);
    if (peakLimit && peak < data.trend.length - 1) {
      panel.append(" " + row.date + " 的標記數最高，當天的 " + formatNumber(row.visitors)
        + " 個標記中，最多 " + formatNumber(peakLimit) + " 個也出現在本區間較晚的日期。");
    }
    const note = document.createElement("p");
    note.textContent = "假設每日與整段使用相同去重方式。報表的換日時間待核，無法判定專案的台北跨日留存。";
    const details = document.createElement("details");
    const label = document.createElement("summary");
    label.textContent = "同一天開兩次會計入嗎？";
    details.append(label, "同日只算一次。每日標記數相加後減去整段去重數，每個跨日標記至少貢獻 1，最多貢獻有紀錄的日期數減 1。由此限制跨日標記數。最高日若並列取最早的一天，後續重現數也受其後各日標記數限制。可能包含機器與自測。");
    panel.append(note, details);
  }

  // One report, one path per view. Each unlisted view can add at most one
  // marker. Subtract known within-path repeats before bounding overlaps.
  function audienceBounds(data, prefix) {
    const { views, uniqueVisitors: total } = data.totals;
    if (!Number.isFinite(reportTimestamp(data.generatedAt)) || !isCount(views)
      || !isCount(total) || !total || total > views || !Array.isArray(data.topPages)) return null;
    if (!Array.isArray(data.trend) || !data.trend.length) return null;
    let remainingViews = views, unaccounted = total;
    for (const [i, day] of data.trend.entries()) {
      if (typeof day?.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(day.date)
        || !Number.isFinite(Date.parse(day.date)) || !new Date(day.date).toISOString().startsWith(day.date)
        || (i && data.trend[i - 1].date >= day.date) || !isCount(day.views) || !isCount(day.visitors)
        || day.visitors > total || day.visitors > day.views || day.views > remainingViews
        || (day.views && !day.visitors)) return null;
      remainingViews -= day.views;
      unaccounted -= day.visitors;
    }
    if (remainingViews || unaccounted > 0) return null;
    const seen = new Set();
    let remainder = views, capacity = 0, largest = 0, spare = views - total;
    for (const row of data.topPages) {
      if (!row || typeof row.path !== "string" || !row.path.startsWith("/") || seen.has(row.path)
        || !isCount(row.views) || row.views > remainder || !isCount(row.uniqueVisitors)
        || row.uniqueVisitors > total || row.uniqueVisitors > row.views
        || (row.views > 0 && !row.uniqueVisitors)) return null;
      seen.add(row.path);
      remainder -= row.views;
      spare -= row.views - row.uniqueVisitors;
      if (spare < 0) return null;
      if (row.path.startsWith(prefix)) {
        capacity += row.uniqueVisitors;
        largest = Math.max(largest, row.uniqueVisitors);
      }
    }
    if (!largest) return null;
    // spare includes cross-page overlaps and any repeats on omitted pages.
    return { low: Math.max(largest, capacity - spare), high: Math.min(total, capacity + remainder),
      spare, remainder };
  }

  // A page can fall out of topPages. Never substitute zero or use a different report.
  function renderWifi(data) {
    const base = "/pec-ai-agent-training/";
    const pages = Array.isArray(data.topPages) ? data.topPages : [];
    const totals = data.totals;
    function pageStats(selector, path) {
      const target = document.querySelector(selector);
      const matches = pages.filter(page => page?.path === base + path);
      const row = matches[0];
      const valid = matches.length === 1 && isCount(row.uniqueVisitors) && isCount(row.views)
        && row.uniqueVisitors <= row.views && (row.views === 0 || row.uniqueVisitors > 0)
        && isCount(totals.uniqueVisitors) && isCount(totals.views) && totals.uniqueVisitors <= totals.views
        && row.uniqueVisitors <= totals.uniqueVisitors && row.views <= totals.views;
      if (target) target.textContent = valid
        ? formatNumber(row.uniqueVisitors) + " 個匿名標記 · " + formatNumber(row.views) + " 次瀏覽"
        : "未知";
      return valid ? row : null;
    }
    const bounds = audienceBounds(data, base);
    const scope = document.querySelector("#projectRange");
    if (scope) {
      scope.textContent = bounds
        ? formatNumber(bounds.low) + (bounds.low === bounds.high ? "" : "–" + formatNumber(bounds.high))
          + " 個匿名標記（排行未列 " + formatNumber(bounds.remainder) + " 次全站瀏覽）"
        : "資料不足或不一致，範圍待核";
    }
    const swap = pageStats("#wifiSwapStats", "journal-wifi-band-swap-en.html");
    const lab = pageStats("#wifiLabStats", "wifi-lab/");
    pageStats("#wifiZhStats", "wifi-lab/guide.html");
    pageStats("#wifiEnStats", "wifi-lab/guide-en.html");
    const article = pageStats("#wifiArticleStats", "journal-wifi-averages-en.html");
    const repeat = document.querySelector("#wifiRepeat");
    const overlap = document.querySelector("#wifiOverlap");
    const gap = document.querySelector("#wifiGap");
    if (gap) {
      gap.textContent = "兩篇教材與主頁的對照待核。";
      if (bounds && lab && article && swap && article.uniqueVisitors && swap.uniqueVisitors) {
        const a = article.uniqueVisitors, b = swap.uniqueVisitors;
        // An overlap between articles or with the lab costs at least one
        // spare view. A marker on all three costs two.
        const absent = Math.max(0, Math.max(a, b) - lab.uniqueVisitors, a + b - bounds.spare);
        gap.textContent = absent
          ? "兩篇教材合看，至少 " + formatNumber(absent) + " 個匿名標記未出現在實驗室主頁紀錄。"
          : "目前無法確認有多少教材標記未出現在主頁。";
      }
    }
    const dated = Number.isFinite(reportTimestamp(data.generatedAt));
    if (repeat) {
      repeat.textContent = "主頁重複瀏覽待核。";
      if (dated && bounds && lab && lab.views) {
        const extra = lab.views - lab.uniqueVisitors;
        repeat.textContent = extra
          ? "主頁每個標記扣除首次後，共多 " + formatNumber(extra) + " 次瀏覽。跨日回訪待核。"
          : "區間內，每個標記都只瀏覽主頁一次。跨日回訪仍待核。";
      }
    }
    if (overlap) {
      overlap.textContent = "兩頁重疊待核。";
      // At most min(A,B) distinct markers can occur in both sets. Never infer a click.
      if (dated && bounds && lab && article && article.uniqueVisitors && lab.views + article.views <= totals.views) {
        const maxShared = Math.min(article.uniqueVisitors, lab.uniqueVisitors);
        const onlyArticle = article.uniqueVisitors - maxShared;
        overlap.textContent = "同一區間內，英文平均值教材和主頁最多共用 " + formatNumber(maxShared) + " 個標記。"
          + (onlyArticle ? "至少 " + formatNumber(onlyArticle) + " 個教材標記未出現在主頁紀錄。" : "");
      }
    }
  }

  function renderTrend(items) {
    const target = document.querySelector("#trendChart");
    if (!items?.length) {
      target.innerHTML = empty("目前還沒有足夠資料畫出趨勢。");
      return;
    }
    const width = 800;
    const height = 190;
    const left = 38;
    const right = 18;
    const top = 16;
    const bottom = 32;
    const max = Math.max(...items.flatMap((item) => [item.views, item.visitors]), 1);
    const x = (index) => left + (items.length === 1 ? (width - left - right) / 2 : index * ((width - left - right) / (items.length - 1)));
    const y = (value) => top + (height - top - bottom) * (1 - value / max);
    const line = (key) => items.map((item, index) => `${index === 0 ? "M" : "L"}${x(index)},${y(item[key])}`).join(" ");
    const grid = [0, .5, 1].map((ratio) => {
      const yValue = top + (height - top - bottom) * ratio;
      return `<line class="grid-line" x1="${left}" y1="${yValue}" x2="${width - right}" y2="${yValue}"></line>`;
    }).join("");
    const labels = items.map((item, index) => `<text x="${x(index)}" y="${height - 7}" text-anchor="middle">${escapeHtml(item.date.slice(5))}</text>`).join("");
    const viewDots = items.map((item, index) => `<circle class="views" cx="${x(index)}" cy="${y(item.views)}" r="4"><title>${item.date}：${item.views} 次瀏覽</title></circle>`).join("");
    const visitorDots = items.map((item, index) => `<circle class="visitors" cx="${x(index)}" cy="${y(item.visitors)}" r="3"><title>${item.date}：${item.visitors} 位訪客</title></circle>`).join("");
    target.innerHTML = `
      <svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" aria-hidden="true">
        ${grid}
        <path class="view-line" d="${line("views")}"></path>
        <path class="visitor-line" d="${line("visitors")}"></path>
        ${viewDots}${visitorDots}${labels}
      </svg>
      <div class="chart-legend"><span><i style="background:var(--cyan)"></i>瀏覽</span><span><i style="background:var(--gold)"></i>訪客</span></div>
    `;
  }

  function renderPopular(items) {
    const target = document.querySelector("#popularPages");
    if (!items?.length) {
      target.innerHTML = empty("目前還沒有熱門內容資料。");
      return;
    }
    target.innerHTML = items.slice(0, 10).map((item, index) => `
      <article class="rank-row">
        <span class="rank-number">${String(index + 1).padStart(2, "0")}</span>
        <div class="rank-copy">
          <a href="${escapeHtml(item.path)}" target="_blank" rel="noopener">${escapeHtml(item.title)}</a>
          <div class="rank-meta">
            <span class="content-label" data-type="${escapeHtml(item.contentType)}">${escapeHtml(item.contentType)}</span>
            <span>${formatNumber(item.uniqueVisitors)} 個標記</span>
            <span>${formatNumber(item.views)} 次</span>
            <span>${formatDuration(item.averageDuration)}</span>
            <span>捲動達標 ${Math.round(item.completionRate * 100)}%</span>
          </div>
        </div>
        <div class="score-block"><strong>${item.score}</strong><span>熱門分數</span></div>
      </article>
    `).join("");
  }

  function renderCampaigns(items) {
    const target = document.querySelector("#linkedinCampaigns");
    if (!items?.length) {
      target.innerHTML = empty("目前還沒有 LinkedIn UTM 導流。發布貼文時使用專屬 UTM 連結後，這裡就會開始分開統計。");
      return;
    }
    target.innerHTML = items.map((item) => `
      <article class="campaign-row">
        <strong>${escapeHtml(item.campaign)}</strong>
        <p>來源：${escapeHtml(item.source)}</p>
        <div class="campaign-metrics">
          <span>訪客<b>${formatNumber(item.visitors)}</b></span>
          <span>有效閱讀<b>${formatNumber(item.engagedViews)}</b></span>
          <span>平均時間<b>${formatDuration(item.averageDuration)}</b></span>
        </div>
      </article>
    `).join("");
  }

  function renderSearchList(selector, items, countKey, emptyText) {
    const target = document.querySelector(selector);
    if (!items?.length) {
      target.innerHTML = empty(emptyText);
      return;
    }
    target.innerHTML = items.slice(0, 10).map((item) => `
      <div class="simple-row"><span>${escapeHtml(item.term)}</span><b>${formatNumber(item[countKey])}</b></div>
    `).join("");
  }

  function renderReferralSample(items) {
    const projectVisitors = new Set();
    const bySource = new Map();
    const sampleTimes = [];

    for (const item of items) {
      const timestamp = Date.parse(item.occurredAt);
      if (Number.isFinite(timestamp)) sampleTimes.push(timestamp);

      const path = item.routes?.[0]?.path;
      if (!path?.startsWith("/pec-ai-agent-training/") || !item.visitor) continue;
      projectVisitors.add(item.visitor);

      const source = item.source?.trim();
      if (!source || source === "直接進入") continue;
      if (!bySource.has(source)) bySource.set(source, new Map());
      const paths = bySource.get(source);
      if (!paths.has(path)) paths.set(path, new Set());
      paths.get(path).add(item.visitor);
    }

    const entries = [];
    for (const [source, paths] of bySource) {
      for (const [path, visitors] of paths) {
        entries.push({ source, path: path.slice("/pec-ai-agent-training".length), count: visitors.size });
      }
    }
    entries.sort((a, b) => b.count - a.count || a.source.localeCompare(b.source) || a.path.localeCompare(b.path));
    const period = sampleTimes.length
      ? formatTime(new Date(Math.min(...sampleTimes)), "Asia/Taipei") + " 至 " + formatTime(new Date(Math.max(...sampleTimes)), "Asia/Taipei") + "（台北）"
      : "樣本時間未知";
    const rows = entries.map(({ source, path, count }) =>
      '<li><strong>' + formatNumber(count) + ' 個標記</strong>　' + escapeHtml(source) + ' → ' + escapeHtml(path) + '</li>'
    ).join("");
    return '<section class="visit-row" aria-labelledby="referralSampleTitle">' +
      '<h3 id="referralSampleTitle">專案來源與首列路徑（最近樣本）</h3>' +
      '<p>' + formatNumber(items.length) + ' 筆樣本，' + formatNumber(projectVisitors.size) +
      ' 個匿名標記的首條路徑在此專案。' + escapeHtml(period) + '。</p>' +
      (rows ? '<ul>' + rows + '</ul>' : empty("這批樣本未見可辨識來源。")) +
      '<p>各列可能重疊，亦可能含自測。完整期間的來源人數待核。</p></section>';
  }

  function renderRecent(items) {
    const target = document.querySelector("#recentVisits");
    if (!items?.length) {
      target.innerHTML = empty("目前還沒有最近瀏覽資料。");
      return;
    }
    target.innerHTML = renderReferralSample(items) + items.map((item) => `
      <article class="visit-row">
        <div class="visit-head"><strong>${escapeHtml(item.visitor)}</strong><time>${escapeHtml(formatTime(item.occurredAt))}</time></div>
        <p>${escapeHtml(item.source)} · ${escapeHtml(item.device)}</p>
        <p class="visit-route">${item.routes.map((route) => escapeHtml(route.title)).join(" → ")}</p>
      </article>
    `).join("");
  }

  // Use the report clock, never a viewer's clock or a client's future timestamp.
  function reportTimestamp(value) {
    if (typeof value !== "string" || !/T.*(?:Z|[+-]\d{2}:?\d{2})$/i.test(value)) return NaN;
    return Date.parse(value);
  }

  function render(data) {
    const cutoff = reportTimestamp(data.generatedAt);
    const recent = Array.isArray(data.recentVisits) ? data.recentVisits : [];
    const valid = recent.filter(item => reportTimestamp(item?.occurredAt) <= cutoff);
    const skipped = recent.length - valid.length;
    document.querySelector("#metricVisitors").textContent = formatNumber(data.totals.uniqueVisitors);
    document.querySelector("#metricViews").textContent = formatNumber(data.totals.views);
    document.querySelector("#metricDuration").textContent = formatDuration(data.totals.averageDuration);
    document.querySelector("#metricCompletion").textContent = `${formatNumber(data.totals.completionRate)}%`;
    document.querySelector("#updatedAt").textContent = `更新 ${formatTime(data.generatedAt)}（台北）`;
    const summary = document.querySelector("#trendSummary");
    if (summary) summary.textContent = trendSummary(data.trend);
    renderDateOverlap(data);
    renderTrend(data.trend);
    renderWifi(data);
    renderPopular(data.topPages);
    const pages = data.topPages || [];
    for (const [id, path] of [
      ["#skybridgeClicksZh", "/pec-ai-agent-training/journal-dienach-3906.html"],
      ["#skybridgeClicksEn", "/pec-ai-agent-training/journal-dienach-3906-en.html"],
    ]) {
      const metric = document.querySelector(id);
      const row = pages.find((page) => page.path === path);
      if (metric) {
        metric.textContent = Number.isFinite(row?.outboundClicks) ? formatNumber(row.outboundClicks) : "—";
      }
    }

    renderCampaigns(data.linkedinCampaigns);
    renderSearchList("#searchTerms", data.searchTerms, "searches", "目前沒有搜尋資料。");
    renderSearchList("#zeroResultSearches", data.zeroResultSearches, "zeroResults", "目前沒有零結果搜尋。");
    let note = "全站近 " + data.rangeDays + " 天匿名統計，保留 15 天。專案當月新增待核。";
    if (!Number.isFinite(cutoff)) {
      document.querySelector("#updatedAt").textContent = "更新時間待核";
      document.querySelector("#recentVisits").innerHTML = empty("缺少可信的報表時間，暫不顯示最近樣本。");
      note += " 報表時間待核。";
    } else {
      if (skipped) note += " 最近樣本已略過 " + skipped + " 筆晚於報表時間或無法核對時間的紀錄。全站彙總未重算。";
      if (recent.length && !valid.length) {
        document.querySelector("#recentVisits").innerHTML = empty("這批樣本的時間皆待核，來源人數未知。");
      } else {
        renderRecent(valid);
      }
    }
    status.textContent = note;
  }

  let requestId = 0;
  let displayedDays = null;

  async function loadAnalytics(fresh = false) {
    if (!endpoint) {
      status.textContent = "尚未設定分析端點。";
      return;
    }
    const current = ++requestId;
    const days = activeDays;
    status.textContent = `正在讀取最近 ${activeDays} 天資料...`;
    refreshButton.disabled = true;
    document.querySelector(".dashboard-shell").setAttribute("aria-busy", "true");
    try {
      const url = new URL(endpoint);
      url.pathname = `${url.pathname.replace(/\/$/, "")}/analytics-v2`;
      url.searchParams.set("days", String(days));
      if (fresh) url.searchParams.set("fresh", "1");
      const response = await fetch(url, { cache: "no-store" });
      const data = await response.json();
      if (current !== requestId) return;
      if (!response.ok || data.ok === false) throw new Error(data.error || "無法讀取分析資料。");
      if (Number(data.rangeDays) !== days) throw new Error("回傳的天數與選擇不符");
      render(data);
      displayedDays = days;
      controls.forEach(button => button.setAttribute("aria-pressed", String(Number(button.dataset.days) === days)));
    } catch (error) {
      if (current !== requestId) return;
      if (displayedDays !== null) activeDays = displayedDays;
      status.textContent = `載入失敗：${error.message}` +
        (displayedDays === null ? "" : `。保留上次近 ${displayedDays} 天的報表。`);
    } finally {
      if (current === requestId) {
        refreshButton.disabled = false;
        document.querySelector(".dashboard-shell").removeAttribute("aria-busy");
      }
    }
  }

  controls.forEach((button) => {
    button.addEventListener("click", () => {
      activeDays = Number(button.dataset.days || 7);
      loadAnalytics();
    });
  });
  refreshButton.addEventListener("click", () => loadAnalytics(true));
  excludeDevice.checked = localStorage.getItem(excludedKey) === "true";
  excludeDevice.addEventListener("change", () => {
    localStorage.setItem(excludedKey, String(excludeDevice.checked));
    status.textContent = excludeDevice.checked
      ? "這台裝置已排除；之後瀏覽網站不會送出分析資料。"
      : "這台裝置已恢復計入匿名流量。";
  });

  loadAnalytics();
}());
