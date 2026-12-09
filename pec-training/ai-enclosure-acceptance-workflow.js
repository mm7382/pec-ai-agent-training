const trigger = document.querySelector('#copy');
if (trigger) {
  const p = document.querySelector('#prompt');
  const status = document.querySelector('#copied');
  trigger.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(p.innerText);
      status.textContent = trigger.dataset.copied;
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(p);
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = trigger.dataset.selected;
    }
  });
}
