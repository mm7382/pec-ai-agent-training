(() => {
  const game = document.querySelector('.rail-test');
  const tickets = [...game.querySelectorAll('input[type="radio"]')];
  const check = game.querySelector('.rail-check');
  const reset = game.querySelector('.rail-reset');
  const result = game.querySelector('.rail-result');
  const english = document.documentElement.lang === 'en';

  function restore() {
    for (const ticket of tickets) {
      ticket.checked = false;
      ticket.disabled = false;
      ticket.closest('label').querySelector('em').hidden = true;
    }
    check.hidden = false;
    check.disabled = true;
    reset.hidden = true;
    result.textContent = '';
  }

  game.addEventListener('change', () => { check.disabled = false; });
  check.addEventListener('click', () => {
    const pick = tickets.find(ticket => ticket.checked);
    if (!pick) return;
    for (const ticket of tickets) {
      ticket.disabled = true;
      ticket.closest('label').querySelector('em').hidden = false;
    }
    result.textContent = english
      ? 'You chose ' + pick.value + '. The roles assigned for this example are A (human) and B (computer).'
      : '你選了 ' + pick.value + '。本題設定的角色是 A 真人、B 電腦。';
    check.hidden = true;
    reset.hidden = false;
    reset.focus({ preventScroll: true });
  });
  reset.addEventListener('click', () => { restore(); tickets[0].focus(); });
  restore();
})();
