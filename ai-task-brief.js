(() => {
  const translations = {
    'zh-Hant': {
      title: 'AI 任務交辦摘要',
      pageTitle: 'AI 任務交辦產生器｜免費 Markdown 範本｜未來實驗室',
      labels: ['目標與交付物', '背景', '資料來源', '限制與不可更動事項', '驗收條件'],
      empty: '待填寫',
      copied: '已複製 Markdown。',
      selected: '已選取 Markdown，可用鍵盤或長按複製。',
    },
    en: {
      title: 'AI Task Brief',
      pageTitle: 'AI Task Brief Builder · Free Markdown Generator · Future Lab',
      labels: ['Goal and deliverable', 'Context', 'Sources', 'Boundaries', 'Acceptance criteria'],
      empty: 'To be filled in',
      copied: 'Markdown copied.',
      selected: 'Markdown selected. Use your keyboard or touch menu to copy it.',
    },
  };

  const fields = Array.from(document.querySelectorAll('[data-brief-field]'));
  const output = document.getElementById('brief-output');
  const status = document.getElementById('brief-status');
  const url = new URL(window.location.href);
  let language = url.searchParams.get('lang') === 'en' ? 'en' : 'zh-Hant';

  function render() {
    const copy = translations[language];
    const sections = fields.map((field, index) =>
      `## ${copy.labels[index]}\n\n${field.value.trim() || copy.empty}`
    );
    output.value = [`# ${copy.title}`, ...sections].join('\n\n') + '\n';
  }

  function setLanguage() {
    document.documentElement.lang = language;
    document.title = translations[language].pageTitle;
    status.textContent = '';
    render();
  }

  document.getElementById('brief-language').addEventListener('click', () => {
    language = language === 'en' ? 'zh-Hant' : 'en';
    url.searchParams.set('lang', language);
    window.history.replaceState(null, '', url);
    setLanguage();
  });

  for (const field of fields) {
    field.addEventListener('input', () => {
      status.textContent = '';
      render();
    });
  }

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
