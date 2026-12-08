(() => {
  const video = document.getElementById('christmas-film');
  const start = document.querySelector('.film-start');
  const label = document.querySelector('.film-start-label');
  const status = document.querySelector('.film-player-status');
  if (!video || !start || !label || !status || typeof video.play !== 'function') return;

  const progressive = video.getAttribute('src');
  const stream = video.dataset.stream;
  const nativeStream = Boolean(stream && video.canPlayType('application/vnd.apple.mpegurl'));
  let active = 'mp4';
  let attempted = false;
  let epoch = 0;
  let waitingTimer;
  let streamTimer;
  const show = (text) => { status.textContent = text; status.hidden = !text; };
  function clearTimers() { clearTimeout(waitingTimer); clearTimeout(streamTimer); }
  function loading(text) {
    clearTimeout(waitingTimer);
    start.hidden = true;
    if (text) show(text);
    else waitingTimer = setTimeout(() => show(status.dataset.waiting), 900);
  }
  function offerRetry() {
    clearTimers();
    label.textContent = start.dataset.retry;
    start.hidden = false;
    show(status.dataset.failed);
  }
  function failed() {
    if (active === 'stream' && video.currentTime < .05) {
      active = 'mp4';
      clearTimers();
      video.src = progressive;
      loading(status.dataset.switching);
      requestPlay();
    } else {
      offerRetry();
    }
  }
  function requestPlay() {
    const revision = ++epoch;
    try {
      const result = video.play();
      if (result && typeof result.catch === 'function') {
        result.catch((err) => {
          if (revision !== epoch || err.name === 'AbortError') return;
          failed();
        });
      }
    } catch { failed(); }
  }
  start.hidden = false;
  start.addEventListener('click', () => {
    clearTimers();
    if (!attempted && nativeStream) {
      active = 'stream';
      video.src = stream;
      streamTimer = setTimeout(() => {
        if (active === 'stream' && video.currentTime < .05) failed();
      }, 8500);
    } else if (video.error) {
      video.load();
    }
    attempted = true;
    loading('');
    // iOS/WebKit requires the call in the tap handler, not after an await.
    requestPlay();
  });
  video.addEventListener('play', () => loading(''));
  video.addEventListener('playing', () => {
    clearTimeout(waitingTimer);
    show('');
  });
  video.addEventListener('timeupdate', () => {
    if (video.currentTime >= .05) clearTimeout(streamTimer);
  });
  video.addEventListener('pause', () => {
    clearTimeout(waitingTimer);
    if (!video.error) show('');
    if (!video.currentTime && !video.error) start.hidden = false;
  });
  video.addEventListener('error', failed);
})();
