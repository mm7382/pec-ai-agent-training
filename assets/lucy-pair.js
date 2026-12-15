(() => {
  const get = id => document.getElementById(id);
  const zh = document.documentElement.lang === 'zh-Hant';
  const questions = [...document.querySelectorAll('main section')];
  const groups = questions.map(section => section.querySelector('[role=group]'));
  const picks = groups.map(group => [...group.querySelectorAll('button')]);
  const caption = i => questions[i].querySelector('h2').textContent;
  const label = (i, choice) => picks[i][choice].textContent;
  const result = get('result');
  const save = get('saveLucy');
  // Both rounds live only in this document. Never put choices in the link.
  let current = [], first = null;
  function render() {
    const ready = questions.every((_, i) => current[i] !== undefined);
    picks.forEach((buttons, i) => buttons.forEach((btn, j) =>
      btn.setAttribute('aria-pressed', String(current[i] === j))));
    result.textContent = ready ? (zh ? '你的選擇 · ' : 'Your answers · ') +
      current.map((choice, i) => label(i, choice)).join(' / ') : '';
    save.hidden = !ready;
    get('handoff').hidden = !ready || !!first;
    get('compare').hidden = !ready || !first;
    get('restart').hidden = !first && !current.length;
    get('second').hidden = !first;
    get('pairIntro').hidden = !!first;
  }
  function clearRound() {
    current = [];
    get('comparison').replaceChildren();
    questions.forEach((section, i) => {
      section.querySelector('details').open = false;
      groups[i].hidden = false;
    });
    render();
    const start = first ? get('second') : document.querySelector('h1');
    start.focus({preventScroll:true});
    start.scrollIntoView({block:'start', behavior:'instant'});
  }
  picks.forEach((buttons, i) => {
    groups[i].hidden = false;
    buttons.forEach((btn, j) => btn.onclick = () => {
      current[i] = j;
      questions[i].querySelector('details').open = true;
      render();
    });
  });
  get('handoffButton').onclick = () => {
    first = current.slice();
    clearRound();
  };
  get('restart').onclick = () => {
    if (!confirm(zh ? '要清除這一輪所有人的回答嗎？' : 'Clear all answers on this page?')) return;
    first = null;
    clearRound();
  };
  get('compare').onclick = () => {
    const panel = get('comparison');
    const diff = first.findIndex((choice, i) => choice !== current[i]);
    const heading = document.createElement('h2');
    heading.textContent = diff < 0
      ? (zh ? '三題都一樣。你們的理由也一樣嗎？' : 'You agreed on all three. Did you have the same reasons?')
      : (zh ? '從這題聊起吧　' : 'Your first difference · ') + caption(diff);
    panel.replaceChildren(heading);
    questions.forEach((section, i) => {
      const row = document.createElement('p');
      const title = document.createElement('b');
      title.textContent = caption(i);
      row.append(title, document.createElement('br'),
        (zh ? '第一位選「' : 'Player 1 · ') + label(i, first[i]) + (zh ? '」' : ''),
        document.createElement('br'),
        (zh ? '第二位選「' : 'Player 2 · ') + label(i, current[i]) + (zh ? '」' : ''));
      panel.append(row);
      groups[i].hidden = true;
    });
    result.textContent = '';
    get('second').hidden = get('compare').hidden = save.hidden = true;
    panel.focus();
    panel.scrollIntoView({block:'start'});
  };
  save.onclick = () => {
    const rows = questions.map((section, i) => [caption(i), section.querySelector('p').textContent,
      label(i, current[i])].join('\n'));
    const file = new Blob([[document.title, ...rows, document.querySelector('link[rel=canonical]').href].join('\n\n')],
      {type:'text/plain;charset=utf-8'});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file);
    a.download = 'Lucy-' + document.documentElement.lang + '.txt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  };
  get('linkOnly').onfocus = e => e.target.select();
  render();
})();
