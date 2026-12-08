(() => {
  const video = document.getElementById('christmas-film');
  const start = document.querySelector('.film-start');
  const label = document.querySelector('.film-start-label');
  const status = document.querySelector('.film-player-status');
  if (!video || !start || !label || !status || typeof video.play !== 'function') return;
  let loadingTimer;
  const showStatus = (text) => { status.textContent = text; status.hidden = !text; };
  const fail = () => {
    clearTimeout(loadingTimer);
    start.disabled = false;
    label.textContent = start.dataset.retry;
    start.hidden = false;
    showStatus(status.dataset.failed);
  };
  const play = (event) => {
    clearTimeout(loadingTimer);
    start.hidden = true;
    if (event.type === 'click' && video.error) video.load();
    showStatus('');
    loadingTimer = setTimeout(() => showStatus(status.dataset.waiting), 900);
  };
  start.hidden = false;
  start.addEventListener('click', (event) => {
    play(event);
    // Invoke synchronously inside the tap; do not await loading on iOS.
    try {
      const result = video.play();
      if (result && typeof result.catch === 'function') {
        result.catch((err) => { if (err.name !== 'AbortError') fail(); });
      }
    } catch { fail(); }
  });
  video.addEventListener('play', play);
  video.addEventListener('playing', () => {
    clearTimeout(loadingTimer);
    showStatus('');
  });
  video.addEventListener('pause', () => {
    clearTimeout(loadingTimer);
    if (!video.error) showStatus('');
    if (!video.currentTime && !video.error) start.hidden = false;
  });
  video.addEventListener('error', fail);
})();
