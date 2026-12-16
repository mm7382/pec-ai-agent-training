// The four browser lessons listed in search-index.json. Keep both languages
// searchable without loading the site-wide index on every catalog visit.
window.withBrowserLessons = function (data) {
  const lessons = [
    {
      "id": "browser-placement",
      "terms": "wifi Wi-Fi 教學 指南 教室 雙人選位 Moodle classroom guide lesson seats router placement 路由器擺位 Wi‑Fi Wi Fi",
      "zh-Hant": {
        "title": "Wi-Fi 路由器放哪裡最好？免費互動擺位實驗指南",
        "summary": "用免費 Wi-Fi 互動模擬比較路由器位置、牆面材質及 2.4／5 GHz 收訊，再用實際測試確認家中網路。未來實驗室五分鐘入門指南。",
        "path": "wifi-lab/guide.html"
      },
      "en": {
        "title": "Where should I put my Wi-Fi router? A free interactive placement guide",
        "summary": "Compare router positions, walls, and 2.4 vs 5 GHz Wi-Fi in a free browser simulator, then verify your coverage at home. A five-minute practical guide from Future Lab.",
        "path": "wifi-lab/guide-en.html"
      }
    },
    {
      "id": "browser-coverage",
      "terms": "wifi Wi-Fi 離線 隔牆 覆蓋 offline coverage 熱圖 heatmap Wi‑Fi Wi Fi",
      "en": {
        "title": "Same laptop signal. Same Wi-Fi coverage?",
        "summary": "Compare three simulated heatmaps and 80 sample points across a concrete wall. Works offline once saved.",
        "path": "teaching/wifi-coverage.html"
      },
      "zh-Hant": {
        "title": "筆電訊號一樣，全家收訊也一樣嗎？",
        "summary": "比較三張模擬熱圖，看隔牆如何影響 80 個取樣點。下載後可離線操作。",
        "path": "teaching/wifi-coverage.html#zh"
      }
    },
    {
      "id": "browser-course",
      "terms": "wifi Wi-Fi 教案 課程包 Canvas Common Cartridge imscc Wi‑Fi Wi Fi",
      "en": {
        "title": "Wi-Fi classroom module | Can 1 dB change the winner?",
        "summary": "Test two seat pairs and see when uncertainty changes the ranking. Includes Common Cartridge downloads.",
        "path": "teaching/wifi-course.html"
      },
      "zh-Hant": {
        "title": "Wi-Fi 課堂練習｜差 1 dB，冠軍會換人嗎？",
        "summary": "比較兩組座位的訊號差距，可下載中英文 Common Cartridge 課程包。",
        "path": "teaching/wifi-course.html#zh"
      }
    },
    {
      "id": "browser-experiments",
      "terms": "免費互動實驗 科技 教學 free interactive experiments browser science AI 互動模擬 free browser experiments Wi‑Fi Wi Fi wifi",
      "zh-Hant": {
        "title": "五個未來實驗",
        "summary": "五個免費瀏覽器體驗：接頭試裝、Wi-Fi 收訊、AI 自主世界、互動科幻與 AI 身分。給讀者、教師與媒體的體驗指南。",
        "path": "field-lab.html"
      },
      "en": {
        "title": "Five labs for curious minds",
        "summary": "Five free browser-based experiences: connector fit, Wi-Fi placement, autonomous AI, interactive fiction and AI identity. A practical starting point for readers, educators and editors.",
        "path": "field-lab-en.html"
      }
    }
  ];
  const category = '瀏覽器實驗 · Browser labs';
  const lang = document.documentElement.lang === 'en' ? 'en' : 'zh-Hant';
  const items = [...(data.items || [])];
  const clean = path => new URL(path, document.baseURI).pathname;
  const paths = new Set(items.map(item => clean(item.url)));
  for (const lesson of lessons) {
    const versions = [lesson['zh-Hant'], lesson.en];
    if (versions.some(v => paths.has(clean(v.path)))) continue;
    const { title, summary, path } = lesson[lang];
    items.push({
      id: lesson.id, category, title, alternateTitle: lesson[lang === 'en' ? 'zh-Hant' : 'en'].title, summary, url: './' + path,
      level: lang === 'en' ? 'Hands-on' : '實作',
      searchText: [lesson.terms, ...versions.flatMap(v => [v.title, v.summary])].join(' '),
    });
  }
  return items;
};
