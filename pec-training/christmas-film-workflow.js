(() => {
  const button = document.querySelector('[data-copy]');
  const prompt = document.querySelector('#sample-prompt');
  const status = document.querySelector('.copy-status');
  if (!button || !prompt || !status) return;
  button.hidden = false;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(prompt.textContent.trim());
      status.textContent = button.dataset.done;
    } catch {
      const selection = window.getSelection();
      if (!selection) return;
      const range = document.createRange();
      range.selectNodeContents(prompt);
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = button.dataset.alternate;
    }
  });
})();
