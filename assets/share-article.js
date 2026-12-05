document.querySelectorAll('[data-share-article]').forEach((controls) => {
  const button = controls.querySelector('button');
  const status = controls.querySelector('[role="status"]');
  const canonical = document.querySelector('link[rel="canonical"]');
  if (!button || !status || !canonical) return;
  if (!navigator.share && !navigator.clipboard?.writeText) return;
  const url = new URL(controls.dataset.shareUrl || canonical.href, canonical.href);
  url.searchParams.set('utm_source', 'reader_share');
  url.searchParams.set('utm_medium', 'referral');
  url.searchParams.set('utm_campaign', controls.dataset.shareCampaign || 'eden_field_notes');
  if (controls.dataset.shareLanguage === 'en') url.searchParams.set('lang', 'en');
  if (controls.dataset.shareFragment) url.hash = controls.dataset.shareFragment;
  button.hidden = false;
  button.addEventListener('click', async () => {
    status.textContent = '';
    try {
      if (navigator.share) {
        await navigator.share({ title: controls.dataset.shareTitle || (document.querySelector('h1')?.textContent ?? document.title), url: url.href });
      } else {
        await navigator.clipboard.writeText(url.href);
        status.textContent = controls.dataset.copied;
      }
    } catch (error) {
      if (error.name !== 'AbortError') status.textContent = controls.dataset.fallback;
    }
  });
});
