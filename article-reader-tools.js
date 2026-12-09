(() => {
  'use strict';
  const messages = {
    'zh-Hant': {
      label: '分享與延伸閱讀', heading: '讀完接著看', share: '分享', copy: '複製連結', url: '頁面連結',
      copied: '已複製連結', subscribe: '新文章寄給我 →', manual: '連結已選取，請用裝置的複製功能。',
    },
    en: {
      label: 'Share and keep reading', heading: 'Keep reading', share: 'Share', copy: 'Copy link', url: 'Page link',
      copied: 'Link copied', subscribe: 'Get new articles by email →', manual: 'Link selected. Use your device’s Copy command.',
    },
  };
  const block = document.querySelector('.fl-reader-tools');
  if (!block) return;
  const actions = block.querySelector('.fl-reader-actions');
  const share = block.querySelector('[data-reader-share]');
  const copy = block.querySelector('[data-reader-copy]');
  const field = block.querySelector('.fl-reader-copy-field');
  const status = block.querySelector('.fl-reader-status');
  const subscribe = block.querySelector('[data-reader-subscribe]');
  const heading = block.querySelector('#fl-reader-heading');
  const links = [...block.querySelectorAll('[data-reader-href-zh]')];
  const language = () => {
    if (block.dataset.readerDynamic !== 'true') return block.dataset.readerLanguage;
    return /^en(?:-|$)/i.test(document.documentElement.lang) ? 'en' : 'zh-Hant';
  };
  const shareUrl = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('lang', language());
    for (const key of [...url.searchParams.keys()]) {
      if (/^(?:utm_.+|fbclid|gclid|msclkid|li_fat_id)$/i.test(key)) url.searchParams.delete(key);
    }
    return url.href;
  };
  const setText = (node, text) => { if (node && node.textContent !== text) node.textContent = text; };
  const setAttr = (node, attr, value) => { if (node.getAttribute(attr) !== value) node.setAttribute(attr, value); };
  function render() {
    const lang = language();
    const t = messages[lang];
    const suffix = lang === 'en' ? 'En' : 'Zh';
    setAttr(block, 'aria-label', t.label);
    setAttr(block, 'lang', lang);
    setText(heading, t.heading);
    setText(share, t.share);
    setText(copy, t.copy);
    if (subscribe) {
      const href = new URL(subscribe.href);
      href.searchParams.set('lang', lang);
      setAttr(subscribe, 'href', href.href);
      setText(subscribe, t.subscribe);
    }
    setAttr(field, 'aria-label', t.url);
    for (const a of links) {
      setAttr(a, 'href', a.dataset['readerHref' + suffix]);
      setText(a, a.dataset['readerTitle' + suffix]);
    }
    if (!field.hidden) field.value = shareUrl();
  }
  async function copyLink() {
    const href = shareUrl();
    const t = messages[language()];
    try {
      await navigator.clipboard.writeText(href);
      field.hidden = true;
      setText(status, t.copied);
    } catch {
      field.value = href;
      field.hidden = false;
      field.focus();
      field.select();
      setText(status, t.manual);
    }
  }
  const supportsShare = typeof navigator.share === 'function';
  share.hidden = !supportsShare;
  share.addEventListener('click', async () => {
    const url = shareUrl();
    try { await navigator.share({ title: document.title, url }); }
    catch (error) { if (error.name !== 'AbortError') await copyLink(); }
  });
  copy.addEventListener('click', copyLink);
  document.addEventListener('site-language-change', render);
  new MutationObserver(render).observe(document.documentElement, {attributes:true, attributeFilter:['lang']});
  render();
  actions.hidden = false;
})();
