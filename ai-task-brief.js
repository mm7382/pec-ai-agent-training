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

  function render() {
    const copy = translations[language];
    const sections = fields.map((field, index) =>
      `## ${copy.labels[index]}\n\n${field.value.trim() || copy.empty}`
    );
    output.value = [`# ${copy.title}`, ...sections].join('\n\n') + '\n';
    exampleButton.disabled = fields.some(field => field.value.length > 0);
  }

  function setLanguage() {
    document.documentElement.lang = language;
    document.title = translations[language].pageTitle;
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
    const downloadUrl = URL.createObjectURL(new Blob([output.value], { type: 'text/markdown;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = 'ai-task-brief.md';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
  });

  setLanguage();
})();
