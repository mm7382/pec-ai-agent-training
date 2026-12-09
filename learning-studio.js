(() => {
  const studio = document.querySelector('.lab-learning-studio');
  if (!studio) return;
  const stage = studio.querySelector('.study-compare-art');
  const slider = studio.querySelector('.study-range');
  const isEn = () => document.documentElement.lang.toLowerCase().startsWith('en');
  const applySplit = () => {
    stage.style.setProperty('--split', slider.value + '%');
    const value = Number(slider.value);
    slider.setAttribute('aria-valuetext', isEn() ? `CAD ${value}%, assembly ${100-value}%` : `CAD 模型 ${value}%，試裝示意 ${100-value}%`);
  };
  slider.addEventListener('input', applySplit);
  const onTrack = x => {
    const rect = stage.getBoundingClientRect();
    slider.value = Math.round(100 * (x - rect.left) / rect.width);
    applySplit();
  };
  let gesture;
  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    gesture = {id:event.pointerId, x:event.clientX, y:event.clientY, horizontal:event.pointerType==='mouse'};
    stage.setPointerCapture(event.pointerId);
    if (gesture.horizontal) {
      slider.focus({preventScroll:true});
      onTrack(event.clientX);
    }
  });
  stage.addEventListener('pointermove', event => {
    if (gesture?.id !== event.pointerId) return;
    const x = Math.abs(event.clientX-gesture.x), y = Math.abs(event.clientY-gesture.y);
    if (!gesture.horizontal && x>7 && x>y) gesture.horizontal=true;
    if (gesture.horizontal) onTrack(event.clientX);
  });
  stage.addEventListener('pointerup', event => {
    if (gesture?.id !== event.pointerId) return;
    if (gesture.horizontal || Math.hypot(event.clientX-gesture.x,event.clientY-gesture.y)<9) onTrack(event.clientX);
    gesture=undefined;
  });
  stage.addEventListener('pointercancel', () => {gesture=undefined;});
  const buttons = [...studio.querySelectorAll('[data-part]')];
  const details = [...studio.querySelectorAll('[data-detail-for]')];
  buttons.forEach(button => button.addEventListener('click', () => {
    const key = button.dataset.part;
    buttons.forEach(item => item.setAttribute('aria-pressed', String(item.dataset.part === key)));
    details.forEach(item => { item.hidden = item.dataset.detailFor !== key; });
  }));
  studio.querySelector('[data-study-search]').addEventListener('click', e => {
    const search = document.getElementById('searchInput');
    if (!search) return;
    e.preventDefault();
    search.scrollIntoView({block:'center'});
    search.focus({preventScroll:true});
  });
  const sync = () => {
    studio.querySelectorAll('[data-label-zh]').forEach(el => { el.setAttribute('aria-label', isEn() ? el.dataset.labelEn : el.dataset.labelZh); });
    applySplit();
  };
  sync();
  document.addEventListener('site-language-change',sync);
})();
