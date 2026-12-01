const replay = document.querySelector('[data-replay]');
if (replay) {
  replay.querySelectorAll('[data-question]').forEach((question) => {
    const choices = question.querySelector('.replay-choices');
    const answer = question.querySelector('details');
    const feedback = question.querySelector('[role="status"]');
    if (!choices || !answer || !feedback) return;
    choices.hidden = false;
    choices.addEventListener('click', (event) => {
      const button = event.target.closest('button');
      if (!button || !choices.contains(button)) return;
      choices.querySelectorAll('button').forEach((choice) => {
        choice.setAttribute('aria-pressed', String(choice === button));
      });
      feedback.textContent = button.hasAttribute('data-match') ? replay.dataset.correct : replay.dataset.different;
      answer.open = true;
    });
  });
}
