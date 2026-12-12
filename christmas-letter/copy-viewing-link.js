(() => {
  const button = document.querySelector('.film-copy-link');
  const status = document.querySelector('.film-share-status');
  const manual = document.querySelector('.film-share-manual');
  const input = document.querySelector('#film-share-url');
  const canonical = document.querySelector('link[rel="canonical"]');
  if (!button || !status || !manual || !input || !canonical) return;

  button.hidden = false;
  button.addEventListener('click', async () => {
    const english = document.documentElement.lang.toLowerCase().startsWith('en');
    const url = new URL(canonical.href);
    if (english) url.pathname = '/pec-ai-agent-training/christmas-letter/en/';
    url.searchParams.set('utm_source', 'reader_share');
    url.searchParams.set('utm_medium', 'referral');
    url.searchParams.set('utm_campaign', 'stocking_reader_copy');
    url.hash = 'christmas-film';

    status.textContent = '';
    try {
      await navigator.clipboard.writeText(url.href);
      manual.hidden = true;
      status.textContent = english ? 'Viewing link copied.' : '已複製觀影連結。';
    } catch {
      input.value = url.href;
      manual.hidden = false;
      input.focus();
      input.select();
    }
  });
})();
