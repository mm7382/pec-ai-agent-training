document.querySelectorAll('[data-share-article]').forEach((controls) => {
  const button = controls.querySelector('button');
  const status = controls.querySelector('[role="status"]');
  const canonical = document.querySelector('link[rel="canonical"]');
  if (!button || !status || !canonical) return;
  if (!navigator.share && !navigator.clipboard?.writeText) return;
  button.hidden = false;
  button.addEventListener('click', async () => {
    status.textContent = '';
    const url = new URL(controls.dataset.shareUrl || canonical.href, canonical.href);
    url.searchParams.set('utm_source', 'reader_share');
    url.searchParams.set('utm_medium', 'referral');
    url.searchParams.set('utm_campaign', controls.dataset.shareCampaign || 'eden_field_notes');
    if (controls.dataset.shareLanguage === 'en') url.searchParams.set('lang', 'en');
    if (controls.dataset.shareFragment) url.hash = controls.dataset.shareFragment;
    const message = controls.dataset.shareText;
    try {
      if (navigator.share) {
        await navigator.share({ title: controls.dataset.shareTitle || (document.querySelector('h1')?.textContent ?? document.title), text: message || undefined, url: url.href });
      } else {
        await navigator.clipboard.writeText(message ? `${message}
${url.href}` : url.href);
        status.textContent = message ? controls.dataset.shareResultCopied : controls.dataset.copied;
      }
    } catch (error) {
      if (error.name !== 'AbortError') status.textContent = controls.dataset.fallback;
    }
  });
});
