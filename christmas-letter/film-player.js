(() => {
  const video = document.getElementById('christmas-film');
  const start = document.querySelector('.film-start');
  const label = document.querySelector('.film-start-label');
  const status = document.querySelector('.film-player-status');
  const backup = document.querySelector('.film-backup');
  if (!video || !start || !label || !status || typeof video.play !== 'function') return;
  const local = video.getAttribute('src');
  const mirror = backup && backup.href;
  const stream = video.dataset.stream && video.canPlayType('application/vnd.apple.mpegurl') ? video.dataset.stream : '';
  const preferred = [stream || local, mirror, stream && local].filter(Boolean);
  let sources, index, pending, timer, labelTimer, serial = 0;
  let last = 0, active = false, retryUrl;
  const originalLabel = label.textContent;
  const show = (message) => { status.textContent = message || ''; status.hidden = !message; };
  const clear = () => { clearTimeout(timer); clearTimeout(labelTimer); };
  function retry(message) {
    active = false; pending = false; serial++; clear();
    video.pause();
    label.textContent = start.dataset.retry;
    start.hidden = false;
    show(message);
  }
  function watchdog(token) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (token !== serial || !active) return;
      if (video.currentTime > last + .045 && !video.seeking && !video.paused) {
        last = video.currentTime;
        watchdog(token);
      } else if (pending) advance(token);
      else if (!video.paused && !video.ended) retry(status.dataset.stalled);
    }, pending ? 4800 : 8500);
  }
  function advance(token) {
    if (token !== serial || !active) return;
    if (index+1 < sources.length) { index++; attempt(); }
    else retry(status.dataset.failed);
  }
  function attempt() {
    clear();
    const token = ++serial;
    const url = sources[index];
    pending = true;
    video.src = url;
    start.hidden = true;
    if (index > 0) show(status.dataset.switching);
    else {
      show('');
      labelTimer = setTimeout(() => { if (token === serial && pending) show(status.dataset.waiting); }, 400);
    }
    if (last > .1) {
      video.addEventListener('loadedmetadata', () => {
        if (token !== serial) return;
        try { video.currentTime = Math.min(last, video.duration - .1); } catch {}
      }, {once:true});
    }
    watchdog(token);
    try {
      const play = video.play();
      if (play && typeof play.catch === 'function') play.catch((error) => {
        if (token !== serial || error.name === 'AbortError') return;
        if (error.name === 'NotAllowedError') {
          retryUrl = url;
          retry(status.dataset.tap);
          return;
        }
        advance(token);
      });
    } catch { advance(token); }
  }
  start.hidden = false;
  start.addEventListener('click', () => {
    label.textContent = originalLabel;
    const current = video.currentSrc;
    active = true;
    // After a long mid-film stall, start with the independent source if it was not in use.
    sources = last > .1 && mirror && current !== mirror
      ? [mirror, ...preferred.filter(v => v !== mirror)] : preferred;
    if (retryUrl) sources = [retryUrl, ...sources.filter(v => v !== retryUrl)];
    retryUrl = undefined;
    index = 0;
    attempt();  // Keep play() in the actual tap handler for iOS.
  });
  video.addEventListener('timeupdate', () => {
    if (!active || video.seeking || video.paused || video.currentTime < .045) return;
    if (pending || video.currentTime > last + .045) {
      pending = false;
      last = video.currentTime;
      clearTimeout(labelTimer);
      show('');
      watchdog(serial);
    }
  });
  video.addEventListener('pause', () => { if (!pending) clear(); });
  video.addEventListener('play', () => {
    if (pending) return;
    active = true;
    watchdog(serial);
  });
  video.addEventListener('seeking', () => { if (active && !pending) last = video.currentTime; });
  video.addEventListener('ended', () => { active = false; pending = false; clear(); });
  video.addEventListener('error', () => { if (active && pending) advance(serial); else if (active) retry(status.dataset.stalled); });
})();
