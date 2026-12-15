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
  const panel = get('comparison');
  const revisit = document.createElement('div');
  const hint = document.createElement('p');
  const open = document.createElement('button');
  const picker = document.createElement('input');
  const notice = document.createElement('p');
  hint.textContent = zh
    ? '下次先重答，再選上次下載的繁中 Lucy 文字檔。比對只在這台裝置進行，兩次回答都會顯示在畫面上。'
    : 'Next time, answer again and choose your saved English Lucy text file. Both sets of answers will appear here. The file stays on this device.';
  hint.id = 'lucy-file-hint';
  open.type = 'button';
  open.textContent = zh ? '和上次的回答比一比' : 'Compare with my saved answers';
  open.setAttribute('aria-describedby', hint.id);
  picker.type = 'file';
  picker.accept = '.txt,text/plain';
  picker.hidden = true;
  notice.setAttribute('role', 'status');
  revisit.append(hint, open, picker, notice);
  get('handoff').after(revisit);
  let revision = 0;
  function clearComparison() {
    revision++;
    panel.replaceChildren();
    notice.textContent = '';
    picker.value = '';
    open.disabled = false;
  }
  function render() {
    clearComparison();
    const ready = questions.every((_, i) => current[i] !== undefined);
    picks.forEach((buttons, i) => buttons.forEach((btn, j) =>
      btn.setAttribute('aria-pressed', String(current[i] === j))));
    result.textContent = ready ? (zh ? '你的選擇 · ' : 'Your answers · ') +
      current.map((choice, i) => label(i, choice)).join(' / ') : '';
    save.hidden = !ready;
    revisit.hidden = !ready || !!first || typeof File === 'undefined' || !File.prototype.text;
    get('handoff').hidden = !ready || !!first;
    get('compare').hidden = !ready || !first;
    get('restart').hidden = !first && !current.length;
    get('second').hidden = !first;
    get('pairIntro').hidden = !!first;
  }
  function clearRound() {
    current = [];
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
  function compare(previous, personal) {
    const diff = previous.findIndex((choice, i) => choice !== current[i]);
    const heading = document.createElement('h2');
    if (personal) {
      heading.textContent = diff < 0
        ? (zh ? '三個回答都沒變。理由也一樣嗎？' : 'Same three answers. Same reasons?')
        : (zh ? '第一個改變的回答 · ' : 'Your first change · ') + caption(diff);
    } else {
      heading.textContent = diff < 0
        ? (zh ? '三題都一樣。你們的理由也一樣嗎？' : 'You agreed on all three. Did you have the same reasons?')
        : (zh ? '從這題聊起吧　' : 'Your first difference · ') + caption(diff);
    }
    const before = personal ? (zh ? '上次選「' : 'Saved · ') : (zh ? '第一位選「' : 'Player 1 · ');
    const after = personal ? (zh ? '這次選「' : 'Now · ') : (zh ? '第二位選「' : 'Player 2 · ');
    panel.replaceChildren(heading);
    questions.forEach((section, i) => {
      const row = document.createElement('p');
      const title = document.createElement('b');
      title.textContent = caption(i);
      row.append(title, document.createElement('br'),
        before + label(i, previous[i]) + (zh ? '」' : ''),
        document.createElement('br'),
        after + label(i, current[i]) + (zh ? '」' : ''));
      panel.append(row);
      if (!personal) groups[i].hidden = true;
    });
    if (!personal) {
      result.textContent = '';
      get('second').hidden = get('compare').hidden = save.hidden = true;
    }
    panel.focus();
    panel.scrollIntoView({block:'start'});
  }
  get('compare').onclick = () => compare(first, false);

  function answerText(answers) {
    const rows = questions.map((section, i) => [caption(i), section.querySelector('p').textContent,
      label(i, answers[i])].join('\n'));
    return [document.title, ...rows, document.querySelector('link[rel=canonical]').href].join('\n\n');
  }
  open.onclick = () => picker.click();
  picker.onchange = async () => {
    const file = picker.files[0];
    picker.value = '';
    if (!file || revisit.hidden) return;
    const at = ++revision;
    open.disabled = true;
    notice.textContent = '';
    try {
      if (file.size > 8192) throw Error();
      const text = (await file.text()).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').trimEnd();
      // Ignore a late read if someone changed an answer, restarted or passed the phone.
      if (revision !== at) return;
      const sections = text.split('\n\n');
      const previous = picks.map((buttons, i) =>
        buttons.findIndex(btn => btn.textContent === sections[i + 1]?.split('\n')[2]));
      // Accept only a complete export of these questions. Never display file contents.
      if (previous.includes(-1) || answerText(previous) !== text) throw Error();
      compare(previous, true);
    } catch {
      if (revision === at) {
        panel.replaceChildren();
        notice.textContent = zh
          ? '請選這三題下載的繁中 Lucy .txt 原檔。這次的回答已保留。'
          : 'Choose the original English Lucy .txt file for these questions. Your current answers are unchanged.';
      }
    } finally {
      if (revision === at) open.disabled = false;
    }
  };
  save.onclick = () => {
    const file = new Blob([answerText(current)], {type:'text/plain;charset=utf-8'});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file);
    a.download = 'Lucy-' + document.documentElement.lang + '.txt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  };
  get('linkOnly').onfocus = e => e.target.select();
  render();
})();
