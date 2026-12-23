// Classroom worksheet. The simulator displays tenths of a dBm.
// Compare consecutive readings in integer tenths, with no network or storage.
(() => {
  // The assignment opens the lab in a separate noopener tab so the worksheet
  // stays editable. Carry only the existing public classroom label, never
  // arbitrary parameters, student input, visitor IDs or session state.
  const classroom = 'utm_source=classroom&utm_medium=referral&utm_campaign=wifi_placement';
  if (location.search === '?' + classroom && location.hash === '#record') {
    const start = document.querySelector('#record a.btn.primary');
    const lang = document.documentElement.lang === 'en' ? 'en' : 'zh-Hant';
    const lab = './?lang=' + lang;
    const seat = '#seat-2.4-0-3';
    if (start?.getAttribute('href') === lab + seat) {
      start.setAttribute('href', lab + '&' + classroom + seat);
    }

    // Both language controls open a new guide document. Its lab link is
    // rebuilt from the URL, even when the worksheet suppresses referrers.
    const alternate = lang === 'en' ? 'guide.html' : 'guide-en.html';
    function labelWorksheet(link) {
      if (link?.getAttribute('href') === alternate + '#record') {
        link.setAttribute('href', alternate + '?' + classroom + '#record');
      }
    }
    labelWorksheet(document.querySelector('#record a[hreflang]'));
    // The guide resets the header link on section changes and page restore.
    function syncHeader() {
      if (location.hash === '#record' && location.search === '?' + classroom) {
        labelWorksheet(document.querySelector('header nav a[lang]'));
      }
    }
    syncHeader();
    window.addEventListener('hashchange', syncHeader);
    window.addEventListener('pageshow', syncHeader);
  }

  const byId = id => document.getElementById(id);
  const log = byId('digital-log');
  const tr = (zh, en) => document.documentElement.lang === 'en' ? en : zh;
  const inputs = Array.from(log.querySelectorAll('input'));
  const outputs = log.querySelectorAll('output');
  const report = byId('log-text');
  const feedback = byId('log-feedback');
  const fmt = n => (n / 10).toFixed(1).replace('-', '−');
  let revision = 0;

  function update() {
    ++revision;
    report.value = '';
    feedback.textContent = '';
    const errors = [];
    const values = inputs.map((input, index) => {
      const raw = input.value.trim().normalize('NFKC').replace('−', '-').replace(',', '.');
      // Accept a pasted negative reading as well as the unsigned keypad entry.
      const ok = /^-?\d{1,3}(?:\.\d)?$/.test(raw);
      input.setAttribute('aria-invalid', String(!ok && raw !== ''));
      if (!ok) {
        if (raw) errors.push(index + 1);
        return null;
      }
      const tenths = Math.round(Number(raw.replace(/^-/, '')) * 10);
      return -tenths;
    });
    values.forEach((v, i) => {
      if (!i) return;
      const prev = values[i - 1];
      if (v === null || prev === null) {
        outputs[i].value = '—';
        return;
      }
      const delta = v - prev;
      outputs[i].value = (delta > 0 ? '+' : '') + fmt(delta) + ' dB';
    });
    const count = values.filter(v => v !== null).length;
    byId('log-status').textContent = errors.length ?
      tr('請檢查以下列次，輸入最多三位整數與一位小數，省略單位。','Check these rows. Use up to three digits and one decimal place, without units. ') + errors.join(', ') :
      count + tr('／4 筆已記錄。',' of 4 readings recorded.');
    byId('log-result').hidden = count !== 4;
    if (count !== 4) return;
    report.value = [
      tr('Wi-Fi 收訊模擬｜與前一列相比','Wi-Fi simulation | Change from previous row'),
      ...values.map((v, i) => inputs[i].labels[0].textContent + '  ' + fmt(v) + ' dBm  (' + outputs[i].value + ')'),
      tr('原先預測與實際選位　____','Prediction and chosen spot  ____'),
      tr('換了哪一種材質？ ____','Material change  ____'),
      tr('哪項改動影響最大？請引用兩筆數值。 ____','Largest effect and two readings that support it  ____'),
      tr('一項模型限制　____','One limitation of this model  ____')
    ].join('\n');
  }
  byId('copy-log').addEventListener('click', async () => {
    if (!report.value) return;
    const version = ++revision;
    try {
      await navigator.clipboard.writeText(report.value);
      if (version === revision) feedback.textContent = tr('已複製。','Copied.');
    } catch {
      if (version !== revision) return;
      report.focus();
      report.select();
      feedback.textContent = tr('請手動複製上方結果。','Copy the selected results manually.');
    }
  });
  log.addEventListener('input', event => {
    const field = event.target;
    if (inputs.includes(field)) {
      const unsigned = field.value.normalize('NFKC').replace(/^\s*[-−－]/, '');
      if (unsigned !== field.value && !/^\s*[-−－]/.test(unsigned)) field.value = unsigned;
    }
    update();
  });
  window.addEventListener('pageshow', update);
  update();
  byId('paper-log').hidden = true;
  log.hidden = false;
})();
