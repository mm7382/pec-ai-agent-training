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
    ? '下次先重答，再選上次下載的 Lucy 文字檔（繁中或英文）。檔案只在本機讀取，畫面會顯示兩次回答。'
    : 'Next time, answer again and choose your saved Lucy text file in English or Traditional Chinese. Both sets of answers will appear here. The file stays on this device.';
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
  function compare(previous, personal, other) {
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
    if (other) {
      const original = document.createElement('details');
      const summary = document.createElement('summary');
      summary.textContent = zh ? '看上次的英文原題與選擇' : 'Review your original questions and choices in Traditional Chinese';
      original.append(summary);
      other.prompts.forEach((prompt, i) => {
        const line = document.createElement('p');
        line.lang = zh ? 'en' : 'zh-Hant';
        line.textContent = prompt.replace('\n', ' · ') + ' — ' + other.choices[i][previous[i]];
        original.append(line);
      });
      panel.append(original);
    }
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
  // The original plain-text exports have no language or question IDs.
  // Pair only these exact editions, in affirmative / negative / undecided order.
  const editions = {
    "en": {
      "title": "Is it still Lucy? | Future Lab",
      "url": "https://mm7382.github.io/pec-ai-agent-training/same-lucy-en.html",
      "prompts": ["01　The bedtime story\nAfter an update, Lucy remembers where you stopped reading last night. But she no longer pauses before the last line so your child can say it. Is she still Lucy?", "02　Two voices\nYou turn on the old speaker. Both versions pause at just the right moment. Each remembers the same ten years. Could both be the Lucy your family knows?", "03　Your turn\nImagine it’s 2046. A replica speaks in your voice and makes the same difficult choices you would. Would you want a loved one to call it by your name?"],
      "choices": [
        ["Yes", "No", "Not sure"],
        ["Yes", "No", "Not sure"],
        ["Yes", "No", "Not sure"]
      ]
    },
    "zh-Hant": {
      "title": "她還是原來的 Lucy 嗎？ | Future Lab",
      "url": "https://mm7382.github.io/pec-ai-agent-training/same-lucy.html",
      "prompts": ["01　那句沒說完的話\n更新後，Lucy 記得昨晚故事讀到哪裡。可是讀到最後一句，她忘了停下來，讓孩子接著說。她還是原來的 Lucy 嗎？", "02　兩個聲音\n你打開舊音箱。這次，兩個 Lucy 都在同一個地方停了下來。她們記得一模一樣的十年。兩個都可以是你熟悉的 Lucy 嗎？", "03　換成你呢？\n假設到了 2046 年，有個機器人說話像你，遇到兩難也做出和你相同的決定。你希望家人用你的名字叫它嗎？"],
      "choices": [
        ["是", "不是", "還不確定"],
        ["是", "不是", "還不確定"],
        ["希望", "不希望", "還不確定"]
      ]
    }
  };
  function readAnswers(text) {
    const parts = text.split('\n\n');
    const lines = picks.map((_, i) => parts[i + 1]?.split('\n')[2]);
    const local = picks.map((buttons, i) => buttons.findIndex(btn => btn.textContent === lines[i]));
    if (!local.includes(-1) && answerText(local) === text) return {answers: local};

    const here = editions[document.documentElement.lang];
    const other = editions[zh ? 'en' : 'zh-Hant'];
    // If either translation changes, require review before pairing the new questions.
    if (!here || parts.length !== 5 || parts[0] !== other.title || parts[4] !== other.url ||
        document.title !== here.title || document.querySelector('link[rel=canonical]').href !== here.url ||
        questions.length !== here.prompts.length) throw Error();
    const answers = questions.map((section, i) => {
      const choice = other.choices[i].indexOf(lines[i]);
      if (choice < 0 || parts[i + 1] !== other.prompts[i] + '\n' + lines[i] ||
          here.prompts[i] !== caption(i) + '\n' + section.querySelector('p').textContent ||
          here.choices[i].some((value, j) => value !== label(i, j))) throw Error();
      return choice;
    });
    return {answers, other};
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
      const {answers, other} = readAnswers(text);
      compare(answers, true, other);
    } catch {
      if (revision === at) {
        panel.replaceChildren();
        notice.textContent = zh
          ? '請選這三題下載的Lucy .txt 原檔（繁中或英文）。這次的回答已保留。'
          : 'Choose the original Lucy .txt file for these questions in English or Traditional Chinese. Your current answers are unchanged.';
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
