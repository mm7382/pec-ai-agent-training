(() => {
  const film = document.querySelector('video');
  const start = document.querySelector('.play');
  if (!film || !start || !film.canPlayType('video/mp4')) return;
  function restore(replay) {
    film.controls = false;
    start.hidden = false;
    if (replay) {
      start.querySelector('b').textContent = start.dataset.replay;
      if (document.activeElement === film) start.focus({preventScroll:true});
    }
  }
  function nativeControls() {
    start.hidden = true;
    film.controls = true;
  }
  start.addEventListener('click', () => {
    const keyboard = start.matches(':focus-visible');
    nativeControls();
    if (film.ended) film.currentTime = 0;
    film.play().catch(() => {
      if (film.paused && !film.error) restore(false);
    });
    if (keyboard) film.focus({preventScroll:true});
  });
  film.addEventListener('play', nativeControls);
  film.addEventListener('ended', () => restore(true));
  film.addEventListener('error', nativeControls);
  if (film.paused && !film.error) restore(false);
})();
