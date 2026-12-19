(function () {
  // Pages that load tutorial-gate.js already get analytics-tracker.js injected
  // from there, and that injection guards itself. Bail out so those pages do not
  // report every view twice.
  if (window.MALAnalytics
    || document.querySelector('script[data-mal-analytics]')
    || document.querySelector('script[src*="tutorial-gate"]')
    || document.querySelector('script[src*="analytics-tracker"]')) return;
  // These pages are served from a GitHub Pages project subpath and most of them
  // do not load site-config.js, so the endpoint has to live here as well.
  const endpoint = window.TUTORIAL_CONFIG?.trackingEndpoint
    || "https://pec-training-events.cl3kx7.workers.dev";
  const visitorKey = "mal.analyticsVisitor.v1";
  const sessionKey = "mal.analyticsSession.v1";
  const campaignKey = "mal.analyticsCampaign.v1";
  const referrerKey = "mal.analyticsReferrer.v1";
  const excludedKey = "mal.analyticsExcluded.v1";
  const visitorLifetime = 90 * 24 * 60 * 60 * 1000;
  const localHosts = new Set(["localhost", "127.0.0.1", "0.0.0.0"]);
  const botPattern = /(bot|crawler|spider|slurp|bingpreview|headlesschrome|lighthouse|pagespeed|pingdom|uptimerobot|facebookexternalhit|linkedinbot|whatsapp|telegrambot)/i;

  function createId(prefix) {
    const value = window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    return `${prefix}-${value}`;
  }

  function readJson(storage, key) {
    try {
      return JSON.parse(storage.getItem(key) || "null");
    } catch {
      return null;
    }
  }

  function visitorIdentity() {
    const now = Date.now();
    const existing = readJson(localStorage, visitorKey);
    if (existing?.id && Number(existing.expiresAt) > now) {
      return { id: existing.id, returning: true };
    }
    const value = { id: createId("v"), expiresAt: now + visitorLifetime };
    localStorage.setItem(visitorKey, JSON.stringify(value));
    return { id: value.id, returning: false };
  }

  function sessionIdentity() {
    let value = sessionStorage.getItem(sessionKey);
    if (!value) {
      value = createId("s");
      sessionStorage.setItem(sessionKey, value);
    }
    return value;
  }

  function campaignContext() {
    const params = new URLSearchParams(window.location.search);
    const current = {
      source: params.get("utm_source") || "",
      medium: params.get("utm_medium") || "",
      campaign: params.get("utm_campaign") || "",
      content: params.get("utm_content") || "",
    };
    // This profile campaign belongs only to the explicitly tagged calculator visit.
    if (current.source === "github" && current.medium === "referral" && current.campaign === "profile_connector_lab") {
      return window.location.pathname === "/pec-ai-agent-training/connector-offset-clearance-calculator.html"
        ? { source: "github", medium: "referral", campaign: "profile_connector_lab", content: "" }
        : { source: "", medium: "", campaign: "", content: "" };
    }
    if (Object.values(current).some(Boolean)) {
      sessionStorage.setItem(campaignKey, JSON.stringify(current));
      return current;
    }
    return readJson(sessionStorage, campaignKey) || current;
  }

  function httpOrigin(raw) {
    if (!raw) return "";
    try {
      const url = new URL(raw);
      return url.protocol === "https:" || url.protocol === "http:" ? url.origin : "";
    } catch {
      return "";
    }
  }

  // A tab can leave the site and enter again with its previous storage intact.
  // Keep navigation attribution separate from the anonymous visitor/session IDs.
  // A cached document can outlive an unrelated visit in the same tab.
  // Keep its own attribution in memory only, never in history or a new key.
  let restored = false;
  let priorLanding;
  function landingContext() {
    const incoming = httpOrigin(document.referrer);
    const stored = sessionStorage.getItem(referrerKey);
    if (restored && priorLanding && stored !== null) {
      sessionStorage.setItem(referrerKey, priorLanding.referrer);
      if (priorLanding.campaign === null) sessionStorage.removeItem(campaignKey);
      else sessionStorage.setItem(campaignKey, priorLanding.campaign);
      return { referrer: priorLanding.referrer, utm: campaignContext() };
    }
    const navigation = window.performance?.getEntriesByType?.("navigation")?.[0];
    // A rebuilt history entry has no reliable inherited campaign. Use only
    // its own external referrer and explicit URL tags, even on Forward.
    const historyVisit = restored || navigation?.type === "back_forward";
    const external = incoming !== window.location.origin;
    // Without a navigation type, only a same-origin referrer supports carrying
    // the tab's previous campaign forward. A missing referrer stays unknown.
    const newEntry = historyVisit || (external && (!navigation?.type || navigation.type === "navigate"));
    const referrer = newEntry || stored === null
      ? (external ? incoming : "") : httpOrigin(stored);
    if (newEntry) sessionStorage.removeItem(campaignKey);
    sessionStorage.setItem(referrerKey, referrer);
    const utm = campaignContext();
    // The profile-only campaign is intentionally absent from tab storage.
    priorLanding = { referrer, campaign: sessionStorage.getItem(campaignKey) };
    return { referrer, utm };
  }

  function deviceType() {
    const width = Math.min(window.innerWidth || 0, window.screen?.width || 0);
    if (/ipad|tablet/i.test(navigator.userAgent) || (width >= 768 && width < 1100)) return "tablet";
    if (/mobile|iphone|android/i.test(navigator.userAgent) || width < 768) return "mobile";
    return "desktop";
  }

  function contentType(path) {
    const value = String(path || "").toLowerCase();
    if (value.includes("/pec-training/") || value.includes("/tutorials/")) return "tutorial";
    if (value.includes("github")) return "github";
    if (value.includes("ai-agent-daily")) return "news";
    if (value.includes("local-agent")) return "local-agent";
    if (value.includes("ai-video") || value.includes("youtube")) return "youtube";
    if (value.includes("openclaw")) return "openclaw";
    if (value.includes("hermes")) return "hermes";
    if (value.includes("ai-god")) return "people";
    if (value.includes("learning") || value.includes("tutorial-library")) return "library";
    if (/\/(index\.html)?$/.test(value)) return "home";
    return "other";
  }

  const state = {
    activeStartedAt: document.visibilityState === "visible" ? Date.now() : null,
    activeMilliseconds: 0,
    maxScrollDepth: 0,
    outboundClicks: 0,
    outboundTargets: new Set(),
    actions: {},
    sent: false,
  };

  function updateActiveTime() {
    if (state.activeStartedAt !== null) {
      state.activeMilliseconds += Date.now() - state.activeStartedAt;
      state.activeStartedAt = null;
    }
  }

  function updateScrollDepth() {
    const root = document.documentElement;
    const scrollable = Math.max(root.scrollHeight - window.innerHeight, 0);
    const depth = scrollable === 0 ? 100 : Math.round((window.scrollY / scrollable) * 100);
    state.maxScrollDepth = Math.max(state.maxScrollDepth, Math.min(100, depth));
  }

  function recordAction(type) {
    const key = String(type || "action").slice(0, 60);
    state.actions[key] = Math.min((state.actions[key] || 0) + 1, 1000);
  }

  // Retain the public API for callers without collecting their search text.
  function recordSearch() {}

  function isExcluded() {
    return localStorage.getItem(excludedKey) === "true";
  }

  function setExcluded(excluded) {
    localStorage.setItem(excludedKey, String(Boolean(excluded)));
  }

  function canTrack() {
    return endpoint
      && !localHosts.has(window.location.hostname)
      && !isExcluded()
      && !botPattern.test(navigator.userAgent);
  }

  function buildPayload() {
    updateActiveTime();
    updateScrollDepth();
    const visitor = visitorIdentity();
    return {
      type: "page_summary",
      occurredAt: new Date().toISOString(),
      page: {
        title: document.title,
        path: window.location.pathname,
      },
      detail: {
        visitorId: visitor.id,
        sessionId: sessionIdentity(),
        contentType: contentType(window.location.pathname),
        ...landingContext(),
        deviceType: deviceType(),
        durationSeconds: Math.round(state.activeMilliseconds / 1000),
        maxScrollDepth: state.maxScrollDepth,
        completed: state.maxScrollDepth >= 80,
        returnVisit: visitor.returning,
        outboundClicks: state.outboundClicks,
        outboundTargets: [...state.outboundTargets],
        actions: state.actions,
        searches: [],
      },
      userAgent: navigator.userAgent,
      language: navigator.language,
    };
  }

  // Small Web stacks preloaded posts behind the current one. Even a covered
  // iframe can report visibilityState "visible" and a positive intersection.
  // Keep this check local: never send visibility or click flags as event data.
  // An embedding page can suppress its referrer. Apply the same visibility
  // gate in anonymous frames without guessing a source or probing the parent.
  const needsVisibility = window.self !== window.top
    && (!document.referrer || httpOrigin(document.referrer) === "https://kagi.com");
  // A background tab may navigate away before it was ever displayed.
  // Require both a visible document and the existing frame check for this visit.
  let wasVisible = document.visibilityState === "visible";
  let shown = !needsVisibility;
  let visibilityObserver;
  function markShown() {
    if (shown) return;
    shown = true;
    visibilityObserver?.disconnect();
    // Time spent underneath the previous article is not reading time.
    state.activeMilliseconds = 0;
    state.activeStartedAt = document.visibilityState === "visible" ? Date.now() : null;
  }
  function watchDeck() {
    if (!needsVisibility) return;
    shown = false;
    if (typeof IntersectionObserverEntry === "undefined"
      || !("isVisible" in IntersectionObserverEntry.prototype)) return;
    try {
      visibilityObserver = new IntersectionObserver((entries, observer) => {
        if (observer !== visibilityObserver || !entries.some(e => e.isVisible && e.intersectionRatio > 0)) return;
        markShown();
      }, { trackVisibility: true, delay: 100 });
      visibilityObserver.observe(document.documentElement);
    } catch {
      // Without occlusion detection, require a trusted click in this frame.
      visibilityObserver?.disconnect();
    }
  }
  watchDeck();

  function flush() {
    if (state.sent || !shown || !wasVisible) return;
    try {
      // A frame may be denied access to the local exclusion setting.
      if (!canTrack()) return;
      state.sent = true;
      fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=UTF-8" },
        body: JSON.stringify(buildPayload()),
        keepalive: true,
      }).catch(() => {});
    } catch {
      // Analytics must never block navigation.
    }
  }

  function resetForRestoredPage() {
    restored = true;
    watchDeck();
    wasVisible = document.visibilityState === "visible";
    state.activeStartedAt = wasVisible ? Date.now() : null;
    state.activeMilliseconds = 0;
    state.maxScrollDepth = 0;
    state.outboundClicks = 0;
    state.outboundTargets.clear();
    state.actions = {};
    state.sent = false;
  }

  function addPrivacyNotice() {
    if (document.querySelector(".mal-privacy-notice")) return;
    const style = document.createElement("style");
    style.textContent = `
      .mal-privacy-notice{box-sizing:border-box;width:100%;margin-top:32px;padding:18px 20px;border-top:1px solid rgba(127,127,127,.24);color:inherit;font:500 12px/1.7 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;text-align:center;opacity:.66;letter-spacing:0}
      .mal-privacy-notice a{color:inherit;text-decoration:underline;text-underline-offset:3px}
    `;
    const footer = document.createElement("footer");
    footer.className = "mal-privacy-notice";
    const noticeEn = /^en\b/i.test(document.documentElement.lang || "");
    const text = document.createTextNode(noticeEn ? "This site uses anonymous traffic data to see which content is popular; data is kept for 15 days. " : "本站使用匿名流量資料了解熱門內容與使用趨勢，資料保留 15 天。 ");
    const link = document.createElement("a");
    const base = String(window.location.pathname).replace(/^\/[^/]+\//, "/");
    const depth = base.split("/").length - 2;
    link.href = (depth > 0 ? "../".repeat(depth) : "./") + "privacy.html";
    link.textContent = noticeEn ? "Privacy" : "隱私說明";
    footer.append(text, link);
    document.head.append(style);
    document.body.append(footer);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      updateActiveTime();
    } else if (document.visibilityState === "visible") {
      wasVisible = true;
      if (state.activeStartedAt === null) state.activeStartedAt = Date.now();
    }
  });
  document.addEventListener("click", (event) => {
    if (!shown && event.isTrusted) markShown();
    const link = event.target.closest?.("a[href]");
    if (!link) return;
    try {
      const target = new URL(link.href, window.location.href);
      if (target.origin !== window.location.origin) {
        state.outboundClicks += 1;
        state.outboundTargets.add(target.hostname.replace(/^www\./, ""));
      }
    } catch {
      // Ignore malformed links.
    }
  }, { capture: true });
  window.addEventListener("scroll", updateScrollDepth, { passive: true });
  window.addEventListener("pagehide", () => {
    visibilityObserver?.disconnect();
    visibilityObserver = undefined;
    flush();
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) resetForRestoredPage();
  });
  updateScrollDepth();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", addPrivacyNotice, { once: true });
  } else {
    addPrivacyNotice();
  }

  window.MALAnalytics = {
    flush,
    isExcluded,
    recordAction,
    recordSearch,
    setExcluded,
  };
}());
