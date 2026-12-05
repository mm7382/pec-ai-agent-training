const replay = document.querySelector('[data-replay]');
const round = replay?.querySelector('.replay-round');

if (replay && round) {
  const questions = Array.from(replay.querySelectorAll('[data-question]'), (question) => ({
    choices: question.querySelector('.replay-choices'),
    answer: question.querySelector('details'),
    feedback: question.querySelector('[role="status"]'),
  }));
  const hint = round.querySelector('[data-round-hint]');
  const score = round.querySelector('[data-round-score]');
  const reset = round.querySelector('[data-round-reset]');
  const guesses = new Map();
  const share = replay.querySelector('[data-round-share]');
  const shareButton = share?.querySelector('button');
  const shareLabel = shareButton?.textContent;

  function showShareResult(result) {
    if (!shareButton) return;
    share.dataset.shareText = result;
    share.dataset.shareCampaign = result ? 'eden_replay_result' : 'eden_field_notes';
    shareButton.textContent = result ? share.dataset.shareResultLabel : shareLabel;
    share.querySelector('[role="status"]').textContent = '';
  }

  for (const { choices, answer, feedback } of questions) {
    choices.hidden = false;
    choices.addEventListener('click', (event) => {
      const button = event.target.closest('button');
      if (!button || !choices.contains(button) || guesses.has(choices)) return;

      const matches = button.hasAttribute('data-match');
      guesses.set(choices, matches);
      for (const choice of choices.querySelectorAll('button')) {
        choice.setAttribute('aria-pressed', String(choice === button));
        choice.setAttribute('aria-disabled', 'true');
      }
      feedback.textContent = matches ? replay.dataset.correct : replay.dataset.different;
      answer.open = true;
      if (guesses.size === questions.length) {
        const hits = Array.from(guesses.values()).filter(Boolean).length;
        hint.hidden = true;
        score.textContent = round.dataset.result
          .replace('{matches}', String(hits))
          .replace('{total}', String(questions.length));
        reset.hidden = false;
        showShareResult(score.textContent);
      }
    });
  }

  reset.addEventListener('click', () => {
    guesses.clear();
    for (const { choices, answer, feedback } of questions) {
      for (const button of choices.querySelectorAll('button')) {
        button.removeAttribute('aria-pressed');
        button.removeAttribute('aria-disabled');
      }
      feedback.textContent = '';
      answer.open = false;
    }
    score.textContent = '';
    showShareResult('');
    hint.hidden = false;
    reset.hidden = true;
    questions[0].choices.querySelector('button').focus();
  });

  round.hidden = false;
}
