(() => {
  const archive = document.getElementById('recent-notes');
  const edition = document.getElementById('journal-latest');
  const features = document.querySelector('.journal-feature-list');
  if (!archive || !edition || !features) return;

  const articleURL = (raw) => {
    try {
      const url = new URL(raw, location.href);
      if (url.origin === location.origin && /\/journal-[a-z0-9-]+\.html$/.test(url.pathname)) return url;
    } catch {}
    return null;
  };
  const keyOf = (url) => url?.pathname.replace(/-en(?=\.html$)/, '').split('/').at(-1) || '';
  const srcOf = (img) => {
    if (!img?.getAttribute("src")) return "";

    try {
      const url = new URL(img?.getAttribute('src'), location.href);
      if (url.origin === location.origin || url.protocol === 'https:') return url.href;
    } catch {}
    return '';
  };
  const all = [...archive.querySelectorAll('a.journal-note')];
  const grouped = new Map();
  for (const [rank,node] of all.entries()) {
    const url = articleURL(node.getAttribute('href'));
    const key = keyOf(url);
    const date = node.querySelector('time')?.dateTime;
    const title = node.querySelector('h2,h3')?.textContent.trim();
    if (!key || !/^\d{4}-\d{2}-\d{2}$/.test(date || '') || !title) continue;
    const lang = node.lang || (url.pathname.endsWith('-en.html') ? 'en' : 'zh-Hant');
    const o = grouped.get(key) || {rank,date};
    if (date > o.date) o.date = date;
    if (!o[lang]) o[lang] = {url,date,title,desc:node.querySelector('p')?.textContent.trim() || '',image:srcOf(node.querySelector('img'))};
    grouped.set(key,o);
  }
  const ranked = [...grouped.entries()].sort((a,b) => b[1].date.localeCompare(a[1].date) || a[1].rank-b[1].rank);
  const featuredKeys = [];
  for (const lang of ['zh-Hant','en']) {
    const grid = edition.querySelector('[data-ed-locale="'+lang+'"]');
    // The cover and two editor's picks already link to these entries.
    const cover = document.getElementById('reading-hall');
    if (cover && grid) {
      const used = new Set([...cover.querySelectorAll('a.pick, .recs a')]
        .map(a => keyOf(articleURL(a.getAttribute('href')))));
      const rows = ranked.filter(([key,entry]) => entry[lang] && !used.has(key)).slice(0,3);
      if (rows.length) {
        const list = document.createElement('div');
        list.className = 'issue-dates';
        for (const [key,entry] of rows) {
          const item = entry[lang];
          const link = document.createElement('a');
          link.href = item.url.href;
          link.dataset.entry = key;
          const date = document.createElement('time');
          date.dateTime = item.date;
          date.textContent = item.date.slice(5).replace('-', '.');
          const label = document.createElement('span');
          label.textContent = item.title;
          link.append(date, label);
          list.append(link);
          used.add(key);
        }
        const more = grid.querySelector('details');
        grid.replaceChildren(list);
        if (more) {
          for (const card of more.querySelectorAll('.ed-story')) {
            if (used.has(keyOf(articleURL(card.getAttribute('href'))))) card.remove();
          }
          if (more.querySelector('.ed-story')) grid.append(more);
        }
        featuredKeys.push(used);
        continue;
      }
    }
    const latest = ranked.filter(([,entry]) => entry[lang]).slice(0,3);
    if (!grid || latest.length < 3) continue;
    featuredKeys.push(new Set(latest.map(([key])=>key)));
    [...grid.querySelectorAll('.ed-story')].slice(0, latest.length).forEach((card,i) => {
      const [key,entry] = latest[i];
      const target = entry[lang];
      if (card.dataset.entry === key) return;
      card.dataset.entry = key;
      card.removeAttribute('id');
      card.href = target.url.href;
      card.querySelector('h2,h3').textContent = target.title;
      card.querySelector('p').textContent = target.desc;
      const time = card.querySelector('time');
      time.dateTime = target.date;
      time.textContent = target.date.slice(5).replace('-','.');
      const art = card.querySelector('.ed-image');
      if (target.image) {
        const im = document.createElement('img');
        im.src = target.image;
        im.alt = '';
        im.loading = i ? 'lazy' : 'eager';
        im.referrerPolicy = 'no-referrer';
        if (!i) im.fetchPriority = 'high';
        art.replaceChildren(im);
      } else {
        const fallback = document.createElement('span');
        fallback.className = 'ed-empty-cover';
        fallback.textContent = 'Future Lab';
        art.replaceChildren(fallback);
      }
    });
  }
  if (featuredKeys.length === 2) for (const feature of features.children) {
    const key = keyOf(articleURL(feature.querySelector('h2 a')?.getAttribute('href')));
    feature.toggleAttribute('data-newspaper-duplicate', featuredKeys.every(set => set.has(key)));
  }
})();
