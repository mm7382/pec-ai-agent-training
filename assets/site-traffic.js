(() => {
  const badge = document.querySelector('[data-site-traffic]');
  if (!badge) return;
  function attachToQuickLinks() {
    const nav = document.querySelector('header.lab-header > nav.lab-main-nav') || document.querySelector('header.lab-header > nav');
    if (nav && badge.parentElement !== nav) nav.append(badge);
    badge.hidden = false;
  }
  if (document.readyState === 'loading' || !document.querySelector('header.future-lab-header')) {
    document.addEventListener('DOMContentLoaded', attachToQuickLinks, { once: true });
    window.addEventListener('load', attachToQuickLinks, { once: true });
  } else {
    attachToQuickLinks();
  }
  const zh = badge.querySelector('[lang="zh-Hant"]');
  const en = badge.querySelector('[lang="en"]');
  function syncLanguage() {
    const useEnglish = document.documentElement.dataset.siteLanguage === 'en'
      || (!document.documentElement.dataset.siteLanguage && (new URLSearchParams(location.search).get('lang') === 'en' || document.documentElement.lang === 'en'));
    zh.hidden = useEnglish;
    en.hidden = !useEnglish;
  }
  document.addEventListener('site-language-change', syncLanguage);
  syncLanguage();
  const fail = () => {
    zh.textContent = '全站流量：暫時無法載入';
    en.textContent = 'Site traffic: temporarily unavailable';
  };
  fetch('https://pec-site-totals.cl3kx7.workers.dev/', { cache: 'no-store', signal: AbortSignal.timeout(8000) })
    .then(res => {
      if (!res.ok) throw new Error('Traffic service unavailable');
      return res.json();
    })
    .then(data => {
      if (!data.ok || !Number.isSafeInteger(data.visitors) || data.visitors < 0
        || !Number.isSafeInteger(data.views) || data.views < data.visitors) throw new Error('Invalid traffic totals');
      const v = data.visitors.toLocaleString('en-US'), p = data.views.toLocaleString('en-US');
      zh.textContent = '全站累計｜不重複訪客 ' + v + '・瀏覽 ' + p + ' 次';
      en.textContent = 'Site totals · ' + v + ' unique visitors · ' + p + ' views';
      if (typeof data.startedAt === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(data.startedAt)) {
        zh.title = '自 ' + data.startedAt.slice(0,10) + ' 開始記錄，以匿名瀏覽器估算';
        en.title = 'Recorded since ' + data.startedAt.slice(0,10) + ', measured by anonymous browsers';
      }
    })
    .catch(fail);
})();
