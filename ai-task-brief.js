(() => {
  const translations = {
    'zh-Hant': {
      title: 'AI 任務交辦摘要',
      pageTitle: 'AI 任務交辦產生器｜免費 Markdown 範本｜未來實驗室',
      labels: ['目標與交付物', '背景', '資料來源', '限制與不可更動事項', '驗收條件'],
      empty: '待填寫',
      example: [
        '修正手機版首頁的導覽選單，讓選單可以正常開啟與關閉。',
        '平板與桌機可正常使用，只有窄螢幕上的選單按鈕沒有反應。',
        '參考首頁 HTML、導覽列 JavaScript，以及目前的導覽測試。',
        '保留現有連結與頁面內容，沿用既有樣式。',
        '在 390px 寬度下確認可開關選單、點擊連結；在桌面寬度下確認既有導覽仍可用。',
      ],
      open: '開啟 .md',
      openHint: '可在這裡接著編輯本工具下載的任務書。檔案只在本機讀取。',
      opened: '已載入五個欄位，請核對內容後再使用。',
      invalid: '無法辨識五個欄位。請選擇本工具下載的 UTF-8 Markdown，保留原標題與順序。',
      exportOnly: '檔案可下載，但超過 1 MiB 或欄內重複使用了欄位標題，無法直接開回本工具。',
      tooBig: '請選擇 1 MiB 以內的任務書。',
      replace: '要以檔案內容取代目前五個欄位嗎？尚未下載的修改將會遺失。',
      changed: '讀檔期間有修改，已保留目前內容。請重新選檔。',
      exampleLoaded: '已填入手機導覽的交辦範例。',
      copied: '已複製 Markdown。',
      selected: '已選取 Markdown，可用鍵盤或長按複製。',
    },
    en: {
      title: 'AI Task Brief',
      pageTitle: 'AI Task Brief Builder · Free Markdown Generator · Future Lab',
      labels: ['Goal and deliverable', 'Context', 'Sources', 'Boundaries', 'Acceptance criteria'],
      empty: 'To be filled in',
      example: [
        'Fix the home page navigation so the menu opens and closes on small screens.',
        'Navigation works on tablets and desktops. The menu button does not respond at narrow widths.',
        'Use the home page HTML, navigation JavaScript, and existing navigation tests.',
        'Keep the current links, page content, and styling.',
        'At 390px wide, verify that the menu opens, closes, and follows links. Also verify that desktop navigation still works.',
      ],
      open: 'Open .md',
      openHint: 'Resume a brief downloaded here. The file is read only on this device.',
      opened: 'Five fields loaded. Review the brief before using it.',
      invalid: 'Could not identify all five fields. Choose a UTF-8 Markdown brief from this tool with the original headings in order.',
      exportOnly: 'You can download this brief, but files over 1 MiB or with repeated section headings cannot be reopened here.',
      tooBig: 'Choose a brief of 1 MiB or less.',
      replace: 'Replace all five fields with this file? Changes you haven’t downloaded will be lost.',
      changed: 'The draft changed while the file was opening. Your edits are intact. Choose the file again.',
      exampleLoaded: 'The mobile navigation example has been filled in.',
      copied: 'Markdown copied.',
      selected: 'Markdown selected. Use your keyboard or touch menu to copy it.',
    },
  };

  const fields = Array.from(document.querySelectorAll('[data-brief-field]'));
  const output = document.getElementById('brief-output');
  const status = document.getElementById('brief-status');
  const exampleButton = document.getElementById('brief-example');
  const requestedLanguage = new URL(window.location.href).searchParams.get('lang');
  let language = requestedLanguage === 'en' || requestedLanguage === 'zh-Hant'
    ? requestedLanguage
    : document.documentElement.lang;

  // A native maxlength silently clipped the end of long pasted requirements.
  for (const field of fields) field.removeAttribute('maxlength');

  const openButton = document.createElement('button');
  openButton.type = 'button';
  openButton.id = 'brief-open';
  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = '.md,.markdown,text/markdown';
  fileInput.hidden = true;
  const note = document.createElement('div');
  note.id = 'brief-file-note';
  note.setAttribute('role', 'status');
  note.style.cssText = 'margin-top:.45rem;font-size:.9rem';
  openButton.setAttribute('aria-describedby', note.id);
  const buttons = document.createElement('div');
  buttons.style.cssText = 'display:flex;gap:.5rem;flex-wrap:wrap';
  const heading = exampleButton.parentElement;
  heading.append(buttons);
  buttons.append(exampleButton, openButton, fileInput);
  heading.after(note);
  let noteKey = 'openHint';
  function showNote(key) {
    noteKey = key;
    note.textContent = translations[language][key];
  }

  const maxFileBytes = 1024 * 1024;

  // Only accept the two five-section layouts emitted by this tool.
  // Never guess a boundary if a heading was repeated inside a field.
  function parseBrief(text) {
    const lines = text.replace(/\r\n?/g, '\n').split('\n');
    const source = Object.values(translations).find(copy => lines[0] === '# ' + copy.title);
    if (!source || lines[1] !== '') return null;
    const headings = source.labels.map(label => '## ' + label);
    const starts = [];
    lines.forEach((line, i) => {
      if (headings.includes(line)) starts.push(i);
    });
    if (starts.length !== fields.length || starts[0] !== 2 ||
        starts.some((i, k) => lines[i] !== headings[k] || lines[i - 1] !== '' || lines[i + 1] !== '')) {
      return null;
    }
    // Remove only the separator emitted by render(). Indented code and
    // Markdown hard breaks depend on whitespace at the edges of a field.
    const values = starts.map((i, k) => {
      const next = starts[k + 1];
      const end = next === undefined
        ? lines.length - (lines[lines.length - 1] === '' ? 1 : 0)
        : next - 1;
      return lines.slice(i + 2, end).join('\n');
    });
    if (values.some(value => !value.trim() || value.includes('\0'))) return null;
    return values.map(value => value === source.empty ? '' : value);
  }

  openButton.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files[0];
    fileInput.value = '';
    if (!file) return;
    if (file.size > maxFileBytes) return showNote('tooBig');
    const before = fields.map(field => field.value);
    openButton.disabled = true;
    try {
      const bytes = await file.arrayBuffer();
      const values = parseBrief(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
      if (!values) return showNote('invalid');
      if (fields.some((field, i) => field.value !== before[i])) return showNote('changed');
      if (before.some(Boolean) && !window.confirm(translations[language].replace)) return;
      fields.forEach((field, i) => { field.value = values[i]; });
      status.textContent = '';
      render();
      showNote('opened');
      fields[0].focus();
    } catch {
      showNote('invalid');
    } finally {
      openButton.disabled = false;
    }
  });

  function render() {
    const copy = translations[language];
    const sections = fields.map((field, index) =>
      `## ${copy.labels[index]}\n\n${field.value.trim() ? field.value : copy.empty}`
    );
    output.value = [`# ${copy.title}`, ...sections].join('\n\n') + '\n';
    exampleButton.disabled = fields.some(field => field.value.length > 0);
  }

  function setLanguage() {
    document.documentElement.lang = language;
    document.title = translations[language].pageTitle;
    openButton.textContent = translations[language].open;
    showNote(noteKey);
    status.textContent = '';
    render();
  }

  document.getElementById('brief-language').addEventListener('click', () => {
    language = language === 'en' ? 'zh-Hant' : 'en';
    const filename = language === 'en' ? 'ai-task-brief-en.html' : 'ai-task-brief.html';
    const destination = new URL(window.location.href);
    destination.pathname = new URL(filename, destination).pathname;
    destination.searchParams.delete('lang');
    window.history.replaceState(null, '', destination);
    setLanguage();
  });

  for (const field of fields) {
    field.addEventListener('input', () => {
      if (noteKey !== 'openHint') showNote('openHint');
      status.textContent = '';
      render();
    });
  }

  exampleButton.hidden = false;
  exampleButton.addEventListener('click', () => {
    if (fields.some(field => field.value.length > 0)) return;
    const copy = translations[language];
    fields.forEach((field, index) => { field.value = copy.example[index]; });
    render();
    showNote('openHint');
    status.textContent = copy.exampleLoaded;
  });

  document.getElementById('brief-copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(output.value);
      status.textContent = translations[language].copied;
    } catch {
      const scrollStart = window.scrollY;
      output.focus({ preventScroll: true });
      output.select();
      window.scrollTo({ top: scrollStart });
      status.textContent = translations[language].selected;
    }
  });

  document.getElementById('brief-download').addEventListener('click', () => {
    const file = new Blob([output.value], { type: 'text/markdown;charset=utf-8' });
    status.textContent = file.size > maxFileBytes || !parseBrief(output.value)
      ? translations[language].exportOnly : '';
    const downloadUrl = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = 'ai-task-brief.md';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
  });

  setLanguage();
})();
