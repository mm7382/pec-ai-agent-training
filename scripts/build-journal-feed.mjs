// Build RSS feeds for the Journal so readers, blog directories and AI assistants can follow updates.
// Outputs: journal-feed.xml (both languages), journal-feed-en.xml, and journal-feed-zh.xml.
// Date order: JSON-LD datePublished > article:published_time > first <time datetime> > first git commit.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const root = new URL("../", import.meta.url);
const SITE = "https://mm7382.github.io/pec-ai-agent-training/";
const LIMIT = 50;
const CHALLENGE = "ai-task-brief-challenge.html";
const STANDALONE_RESOURCES = new Set([
  CHALLENGE,
  "connector-offset-clearance-calculator.html",
  "django-form-acceptance-tests-en.html",
  "ai-task-brief-en.html",
  "pec-training/usb-production-test-false-pass-en.html",
  "pec-training/ai-enclosure-acceptance-workflow-en.html",
]);
// Preserve the timestamp from the already published bilingual challenge entries.
const CHALLENGE_PUBLISHED_AT = "2026-12-07T07:20:46Z";

const decode = (s) =>
  s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const pick = (html, re) => (html.match(re) || [])[1];

function gitDate(file) {
  try {
    const out = execFileSync("git", ["log", "--diff-filter=A", "--follow", "--format=%aI", "--", file],
      { cwd: root, encoding: "utf8" }).trim().split("\n").filter(Boolean);
    return out.at(-1);
  } catch { return undefined; }
}

const items = [
  ...[
    {
      lang: "zh-Hant",
      title: "兩個房間同時視訊，Wi-Fi 路由器放哪裡？",
      description: "把路由器從門邊往圖上方移 12 公分，兩張書桌的訊號都變強了。再移 12 公分呢？先猜右桌的變化，再看 22 秒短片，打開同一張平面圖試試。這個模型只看直達訊號，實際通話品質仍要在兩處測試。",
      category: "互動短片／無線網路",
      alt: "路由器靠牆時，左桌訊號為 −37.6 dBm，右桌為 −63.7 dBm",
      action: "看短片，動手移動路由器",
    },
    {
      lang: "en",
      title: "Two video calls, two rooms. Where should the Wi-Fi router go?",
      description: "Move the router 12 cm up the map from the doorway and both desks get a stronger signal. What happens at the right desk if you move it another 12 cm? Make a prediction, watch the 22-second clip and try the same floor plan. The model follows direct paths only. Check call quality at both desks in real life.",
      category: "Interactive video / Wi-Fi",
      alt: "With the router by the wall, the left desk reads −37.6 dBm and the right reads −63.7 dBm.",
      action: "Watch the clip and try moving the router",
    },
  ].map(entry => {
    const page = SITE + "wifi-lab/watch-two-rooms" + (entry.lang === "en" ? "-en" : "");
    return {
      ...entry,
      link: page + ".html",
      thumbnail: page + ".jpg",
      when: new Date("2026-12-26T11:13:33Z"),
    };
  }),
  ...[
    {
      lang: "en",
      title: "IPC Design Studio | Which video output is free when you remove the top screen?",
      description: "Open the cabinet in 3D and trace the cable from the industrial PC to the main display controller. In step 6, remove the top screen. Check which DisplayPort output still carries video, then put the screen back. This interactive preview shows a design example. Actual connectors and power requirements need verification.",
      category: "Engineering / 3D hardware tour",
      alt: "A display assembly shown in layers beside the cabinet",
      action: "Start the seven-step cabinet tour",
    },
    {
      lang: "zh-Hant",
      title: "拆掉頂屏，哪個影像輸出會空出來？｜工業電腦設計室",
      description: "打開 3D 機台的背門，沿著亮線從工業電腦找到主螢幕控制板。第 6 步拆掉頂屏，看看 DP 1 和 DP 2 哪一個還在傳送畫面，再裝回去比對。這是開發中的模擬預覽，實機接頭與供電需求仍待核對。",
      category: "工程實作／3D 機內導覽",
      alt: "機台旁分層展示螢幕面板、控制板與背架",
      action: "開始七步機內導覽",
    },
  ].map(entry => ({
    ...entry,
    link: SITE + "ipc-design-studio.html?lang=" + entry.lang + "&tour=1",
    thumbnail: SITE + "assets/feeds/ipc-tour.jpg",
    when: new Date("2026-12-22T09:42:47Z"),
  })),
  {
    title: "Can one Wi-Fi reading locate the router? Six bilingual Anki cards",
    link: "https://github.com/mm7382/pec-ai-agent-training/tree/main/teaching/wifi-detective",
    description: "The laptop reads −46.5 dBm. Two router positions predict −46.1 and −46.6. With a 1 dB allowance, can you rule either one out? Reveal six answers on GitHub, check the simulated seats, or import the cards into Anki for tomorrow.",
    lang: "en",
    when: new Date("2026-12-18T11:00:50Z"),
  },
  {
    title: "路由器離你更近，Wi-Fi 訊號反而更弱？",
    link: SITE + "journal-wifi-closer-en.html#zh",
    description: "路由器離沙發近了 31 公分，模擬訊號卻更弱。拿掉磚牆後，結果就反過來。可切換頻段、下載六組對照資料。",
    lang: "zh-Hant",
    localizedFeedOnly: true, // The mixed feed already carries the same bilingual page.
    when: new Date("2026-12-17T00:04:00Z"),
    thumbnail: SITE + "assets/journal-wifi-closer-paths.svg",
    category: "工程實作／Wi-Fi 模擬",
    alt: "客廳平面圖：較近的 A 點隔著磚牆，較遠的 B 點到沙發沒有隔間。",
    action: "比較有牆與沒有牆",
  },
  ...[
    {
      lang: "en",
      title: "3D Connector Fit Lab update | Compare up to 12 designs",
      description: "Try the USB example. Name it A and select “Add current case”. Change the Y offset from 0.4 to 0.2 mm and add B. The minimum gap goes from −0.1 mm to +0.1 mm. Reopen both cases in the same browser or download the comparison as CSV. Use non-confidential examples.",
      category: "Engineering / Tool update",
      alt: "A USB plug facing the ports on an industrial computer",
      action: "Compare designs in the case library",
    },
    {
      lang: "zh-Hant",
      title: "3D 接頭試裝台更新｜最多可比較 12 組設計",
      description: "打開 USB 範例，取名 A，按「新增目前案例」。把 Y 偏移從 0.4 改成 0.2 mm，再新增案例 B。最小間隙從 −0.1 mm 變成 +0.1 mm。下次可用同一個瀏覽器重開兩案，也能下載比較 CSV。請使用非機密範例。",
      category: "工程實作／工具更新",
      alt: "USB 插頭對著工業電腦面板上的連接埠",
      action: "到案例庫比較兩版設計",
    },
  ].map(entry => ({
    ...entry,
    link: SITE + "connector-offset-clearance-calculator.html?lang=" + entry.lang + "#cases",
    thumbnail: SITE + "fit-studio/preview.jpg",
    when: new Date("2026-12-16T05:36:11Z"),
  })),
  ...[
    {
      lang: "en",
      title: "Is 19 mm the hole size? Read a connector panel drawing",
      description: "Find the two screw centres on an XLR drawing, then compare the same dimension on an RJ45 panel. Check ten connector examples against the linked drawings and try a 0.4 mm offset in the 3D lab.",
      category: "Engineering / Drawing practice",
      alt: "Checking the opening around a USB connector",
      action: "Open the cutout reference",
    },
    {
      lang: "zh-Hant",
      title: "圖上的 19 mm 是孔徑嗎？看懂接頭面板開孔圖",
      description: "先在 XLR 圖上找兩個螺絲孔的中心，再對照 RJ45 的同一組尺寸。速查表整理十個接頭範例與圖面，最後到 3D 試裝台驗算偏移 0.4 mm 還剩多少間隙。",
      category: "工程實作／圖面判讀",
      alt: "檢查 USB 接頭周圍的開孔",
      action: "打開接頭面板開孔速查表",
    },
  ].map(entry => ({
    ...entry,
    link: SITE + "connector-panel-cutouts.html?lang=" + entry.lang,
    thumbnail: SITE + "assets/acceptance-workflow/fit-check.webp",
    when: new Date("2026-12-16T01:14:30Z"),
  })),
  {
    title: "Why did 007 become 7? A Python CSV lab for code review",
    link: "https://github.com/mm7382/pec-ai-agent-training/blob/main/teaching/csv-leading-zeros.md",
    description: "An inventory import passes the total count but merges two bins. Find the bug in ten minutes with four Python checks. Save the Markdown brief and reopen it next class to test a fourth spelling of the same number.",
    lang: "en",
    when: new Date("2026-12-15T16:10:08Z"),
  },
  {
    title: "Will the plug fit? Six Moodle questions for a ten-minute tolerance lab",
    link: "https://github.com/mm7382/pec-ai-agent-training/tree/main/teaching/connector-clearance",
    description: "A plug tip fits but the housing catches. Download a Moodle XML question bank with feedback for every choice, or use the board exercise to find the smallest cutout that keeps a 0.05 mm margin.",
    lang: "en",
    when: new Date("2026-12-15T08:09:27Z"),
  },
  {"title":"Eden daily challenge · What would two AI residents do next?","link":"https://mm7382.github.io/pec-ai-agent-training/daily-eden-en.html","description":"Would you split up to gather food or wait for your partner? Make one prediction, check the saved simulation log and send a friend the same question without revealing the answer. Seven questions rotate daily.","lang":"en",when:new Date("2026-12-15T03:48:23Z")},
  {"title":"伊甸園每日一題｜換成你，會等同伴還是分頭採集？","link":"https://mm7382.github.io/pec-ai-agent-training/daily-eden.html","description":"每天花十秒猜一次，答完就能對照 AI 居民的模擬紀錄。把同一題傳給朋友，不會透露你的答案。七題一輪。","lang":"zh-Hant",when:new Date("2026-12-15T03:48:23Z")},
  {
    title: "One timeout. Two bookings? Test a retry with Python and SQLite",
    link: SITE + "ai-task-brief-verification-checklist-en.html",
    description: "A student taps Retry after a booking times out. Predict how many seats are taken, then run four offline cases in Python. Compare a lost reply with a failed write and give a coding agent a test that checks the saved rows.",
    lang: "en",
    when: new Date("2026-12-15T03:00:25Z"),
  },
  {
    title: "Can you spot a 1 mm shift? Check a STEP file with Python",
    link: SITE + "pec-training/learn-sculta-en.html",
    description: "A bore moves but the count stays at 13 cylindrical faces. Download an enclosure tray and use Python’s standard library to check the original STEP file. Then shift one measured center in memory and find the mismatch. The file stays unchanged.",
    lang: "en",
    when: new Date("2026-12-14T16:06:17Z"),
  },
  {
    title: "Which USB test should pass? Six Python cases for a lab class",
    link: "https://github.com/mm7382/pec-ai-agent-training/blob/main/usb_port_acceptance.py",
    description: "Predict the verdict for each case before running the exercise. Can you spot a stale reading, a device on the next socket, and duplicate evidence? Compare your answers with six checks in Python 3.7 or later. All data is synthetic. No hardware or extra packages needed. English and Traditional Chinese.",
    lang: "en",
    when: new Date("2026-12-14T14:19:50Z"),
  },
  {
    title: "Eden log exercise: Test why an AI resident failed to drink",
    link: SITE + "eden-ai-agents-shelter-water.html",
    description: "Use a saved Eden simulation log to separate what happened from what remains unknown. Design a two-case test that changes only the resident’s distance from water, then check your reasoning against a worked answer.",
    lang: "en",
    when: new Date("2026-12-14T09:59:54Z"),
  },
  {title: "Three questions for a five-minute debate",link: SITE + "discussion-cards-en.html",description: "Pick a question about identity, AI survival or engineering. Make a prediction before opening the link. Print the cards or copy one into your newsletter.",lang:"en",when:new Date("2026-12-14T06:21:00Z")},
  {title: "五分鐘討論，三道沒有直覺那麼簡單的題目",link: SITE + "discussion-cards.html",description: "選一道題，先各自寫下答案，再打開連結。可列印成課堂討論卡，也能把單題放進電子報。",lang:"zh-Hant",when:new Date("2026-12-14T06:21:00Z")},
  {
    title: "她還是原來的 Lucy 嗎？",
    link: SITE + "same-lucy.html",
    description: "更新後的 AI 記得每一個睡前故事。這時，另一個 Lucy 也醒了。三個問題，找一個了解你的人一起回答。",
    lang: "zh-Hant",
    when: new Date("2026-12-14T06:04:00Z"),
    campaign: "same_lucy",
  },
  {
    title: "Is it still Lucy?",
    link: SITE + "same-lucy-en.html",
    description: "An AI remembers every bedtime story after an update. Then a second copy wakes up. Three questions to ask someone who knows you well.",
    lang: "en",
    when: new Date("2026-12-14T06:04:00Z"),
    campaign: "same_lucy",
  },
  {
    title: "夏娃試了四次，為什麼還是喝不到水？",
    link: SITE + "eden-decision-replay.html",
    description: "猜三題，看看你和兩位 AI 居民的行動紀錄有多接近。答案來自伊甸園的一次模擬存檔。",
    lang: "zh-Hant",
    when: new Date("2026-12-14T06:00:00Z"),
    campaign: "eden_water_challenge",
  },
  {
    title: "Eve tried to drink four times. Why did she fail?",
    link: SITE + "eden-decision-replay-en.html",
    description: "Three guesses. Two AI residents. Compare your answers with a saved run of Eden.",
    lang: "en",
    when: new Date("2026-12-14T06:00:00Z"),
    campaign: "eden_water_challenge",
  },
  {
    title: "I Ching coin toss worksheet: Record the six lines",
    link: "https://mm7382.github.io/learn/en/i-ching-casting-worksheet.html",
    description: "Print a practice sheet for the three-coin method. Record six throws from bottom to top, mark changing lines, and check a worked example with the free YiJian casting tool.",
    lang: "en",
    when: new Date("2026-12-14T03:34:43Z"),
    campaign: "yijian_en_casting_worksheet_rss",
  },
  {
    title: "工程團隊 AI Agent 試做驗收表｜五種情境",
    link: SITE + "engineering-agent-workflows.html",
    description: "用一份可下載的 Markdown 表測試工程 Agent 是否能處理正常輸入、證據缺漏、規格版本衝突、權限不足和重跑。附虛構測試資料與預期結果，可把實際輸出和人工判定記在同一表。",
    lang: "zh-Hant",
    when: new Date("2026-12-13T23:02:13Z"),
  },
  {
    title: "Zi Wei Dou Shu practice: find the opposite palace and trines",
    link: "https://mm7382.github.io/learn/en/ziwei-twelve-palaces.html#four-positions-practice",
    description: "Find the Life Palace on a fictional chart, count around the twelve cells and check the opposite palace and the two trines. Continue in the free English workshop.",
    lang: "en",
    when: new Date("2026-12-13T11:31:26Z"),
    campaign: "ziwei_four_positions_rss",
  },
  {
    title: "AI Agent Workflow Kit · Three Markdown Templates",
    link: SITE + "ai-agent-workflow-kit.html",
    description: "Download English Markdown templates for writing a clear task brief, reviewing code independently, and sharing reviewed decisions between Claude Code and Codex. Traditional Chinese downloads are available on the same page.",
    lang: "en",
    when: new Date("2026-12-05T15:45:03Z"),
  },
  {
    title: "在家聖誕親子活動｜免費觀影與學習單",
    link: SITE + "christmas-letter/family-activity.html",
    description: "和孩子看 10 秒無對白片段，一起從畫面猜爸爸在做什麼。五分鐘就能玩，附免費繁中 A4 學習單。",
    lang: "zh-Hant",
    when: new Date("2026-12-13T10:57:18Z"),
  },
  {
    title: "易經三枚銅錢起卦記錄表｜A4 免費列印",
    link: "https://mm7382.github.io/learn/i-ching-casting-worksheet.html",
    description: "依序記下六次擲出的數字，從最底下的初爻往上填。附 6、7、8、9 對照表與一組例題，可用易見網頁練習對答案。",
    lang: "zh-Hant",
    when: new Date("2026-12-13T04:32:00Z"),
    campaign: "yijian_casting_worksheet_rss",
  },
  {
    title: "I Ching Use Nine and Use Six: Four practice cases",
    link: "https://mm7382.github.io/learn/en/use-nine-use-six.html",
    description: "Read four sets of coin-cast numbers and choose which passage to read. Check the answers with YiJian\u2019s free English casting tool.",
    lang: "en",
    when: new Date("2026-12-12T18:31:06Z"),
    campaign: "yijian_use_nine_rss",
  },
  {
    title: "聖誕襪裡的信｜160 秒完整版",
    link: SITE + "christmas-letter/",
    description: "那年平安夜，兄妹守在沙發上，想親眼看見聖誕老人。2 分 40 秒原創無對白動畫，可在官網直接觀看。",
    lang: "zh-Hant",
    when: new Date("2026-12-09T10:58:28Z"),
  },
  {
    title: "A Letter in the Stocking — Complete Short Film",
    link: SITE + "christmas-letter/en/",
    description: "One Christmas Eve, a brother and sister wait on the sofa, hoping to catch a glimpse of Santa. Watch the complete 2-minute, 40-second wordless animated short.",
    lang: "en",
    when: new Date("2026-12-09T10:58:28Z"),
  },
  {
    title: "Learn Zi Wei Dou Shu without a birth time",
    link: "https://mm7382.github.io/learn/en/ziwei-without-birth-time.html",
    description: "Start with a sample chart, find the Life Palace and tell a palace label from a star. The exercise also explains how SHILAI Ziwei marks a chart made with a provisional Wu-hour birth time.",
    lang: "en",
    when: new Date("2026-12-12T06:33:33Z"),
    campaign: "ziwei_birth_time_rss",
  },
  {
    title: "How to Read I Ching Hexagram Lines: Start at the Bottom",
    link: "https://mm7382.github.io/learn/en/how-to-read-hexagram-lines.html",
    description: "Which line comes first? See how to number all six lines, read two trigrams, and find a changing line in a worked example.",
    lang: "en",
    when: new Date("2026-12-08T01:34:58Z"),
    campaign: "yijian_english_lesson",
  },
  {
    title: "易經與紫微，一分鐘入門小測驗",
    link: "https://mm7382.github.io/learn/first-lesson-quiz.html",
    description: "易經第一爻從哪裡算？紫微命盤要先看宮位還是星曜？各試一題，看完白話解析，再選擇免費試讀、網頁排盤或 iPhone 下載。",
    lang: "zh-Hant",
    when: new Date("2026-12-07T08:01:25.000Z"),
    campaign: "first_lesson_quiz",
  },
];
// These lessons use #zh on the same document. Keep one entry in the mixed feed.
const wifiLessons = new Map([
  ["journal-wifi-band-swap-en.html", {
    image: "wifi-band-swap",
    title: "對調 Wi-Fi 頻段，路由器要搬嗎？",
    description: "書桌和窗邊各有一台裝置。先挑出讓較弱那台收訊最好的位置，再對調 2.4 與 5 GHz。用五組模擬數據檢查，原來的位置還合適嗎？",
    alt: "書桌用 5 GHz，窗邊用 2.4 GHz。五個位置中，書桌右側讓較弱的座位收到 −41.87 dBm。",
    action: "對調兩台裝置的頻段",
    enAlt: "With the desk on 5 GHz and the window on 2.4 GHz, the right desk position gives the weaker seat −41.87 dBm.",
    enAction: "Swap the two bands",
  }],
  ["journal-wifi-averages-en.html", {
    image: "wifi-averages",
    title: "Wi-Fi 的 dBm 可以直接平均嗎？",
    description: "同一間客廳、同樣五個座位，直接平均 dBm 和先換成毫瓦再平均，會選出不同的位置。切換算法，再拿掉書桌那一點，看看哪個座位影響最大。",
    alt: "五個座位都用 5 GHz，直接平均 dBm 時，茶几領先書桌右側 3.02 dB。",
    action: "比較三種選位方法",
    enAlt: "For five seats at 5 GHz, averaging dBm puts the coffee table 3.02 dB ahead of the right desk position.",
    enAction: "Compare the three scoring methods",
  }],
]);

const journalFiles = readdirSync(root).filter((file) => /^journal-.+\.html$/.test(file));
for (const file of new Set([...journalFiles, ...STANDALONE_RESOURCES])) {
  const html = readFileSync(new URL(file, root), "utf8");
  if (/<meta[^>]+name="robots"[^>]+noindex/i.test(html)) continue;
  const title = pick(html, /<title>([^<]+)<\/title>/);
  const link = pick(html, /<link[^>]+rel="canonical"[^>]+href="([^"]+)"/) || SITE + file;
  if (!title) continue;
  const date =
    (file === CHALLENGE ? CHALLENGE_PUBLISHED_AT : undefined) ||
    pick(html, /"datePublished"\s*:\s*"([^"]+)"/) ||
    pick(html, /article:published_time"\s+content="([^"]+)"/) ||
    pick(html, /<time[^>]+datetime="([^"]+)"/) ||
    gitDate(file);
  const when = new Date(date);
  if (!date || isNaN(when)) continue;
  const item = {
    title: decode(title).replace(/\s+[-|｜]\s+(Future Lab|未來實驗室)$/, "").trim(),
    link,
    description: decode(pick(html, /<meta[^>]+name="description"[^>]+content="([^"]*)"/) || ""),
    lang: pick(html, /<html[^>]*\slang="([^"]+)"/) || "zh-Hant",
    when,
  };
  if (file === "journal-genesis-ai.html") {
    // One Chinese article, with the English listing used only in the English feed.
    Object.assign(item, {
      thumbnail: SITE + "assets/journal/genesis-ai/cover.jpg",
      category: "AI／人文隨筆",
      alt: decode(pick(html, /<meta[^>]+property="og:image:alt"[^>]+content="([^"]+)"/) || item.title),
      action: "讀完整文章",
    });
    if (!journalFiles.includes("journal-genesis-ai-en.html")) {
      items.push({
        ...item,
        lang: "en",
        localizedFeedOnly: true,
        title: "Reading Genesis, I Thought About the AI We’re Building",
        description: "If we depended on AI to keep essential services running, could we still switch it off? A personal reflection on Genesis, the Tower of Babel and the limits we set for AI. The essay is in Traditional Chinese.",
        category: "AI / Personal essay",
        alt: "A figure on a bridge faces the Tree of Life rising through a city in orbit.",
        action: "Read the essay in Traditional Chinese",
      });
    }
  }
  if (file === "journal-knowledge-value.html" || file === "journal-knowledge-value-en.html") {
    const english = item.lang.startsWith("en");
    Object.assign(item, {
      thumbnail: SITE + "assets/journal/knowledge-value/share.jpg",
      category: english ? "AI / Professional judgment" : "AI／專業判斷",
      alt: decode(pick(html, /<meta[^>]+property="og:image:alt"[^>]+content="([^"]+)"/) || "") || item.title,
      action: english ? "Watch the 10-second film and read the essay" : "看 10 秒短片，讀完整文章",
    });
  }
  const lesson = wifiLessons.get(file);
  if (lesson) {
    const preview = SITE + "assets/" + lesson.image;
    Object.assign(item, {
      thumbnail: preview + "-en.jpg",
      category: "Engineering / Wi-Fi simulation",
      alt: lesson.enAlt,
      action: lesson.enAction,
    });
    items.push({
      link: link + "#zh",
      lang: "zh-Hant",
      localizedFeedOnly: true,
      when,
      title: lesson.title,
      description: lesson.description,
      thumbnail: preview + "-zh.jpg",
      category: "工程實作／Wi-Fi 模擬",
      alt: lesson.alt,
      action: lesson.action,
    });
  }
  if (file === "journal-wifi-closer-en.html") {
    Object.assign(item, {
      thumbnail: SITE + "assets/journal-wifi-closer-paths.svg",
      category: "Engineering / Wi-Fi simulation",
      alt: "The closer router at A reaches the sofa through brick. The path from B clears the wall.",
      action: "Compare the two router positions",
    });
  }
  if (file === CHALLENGE) {
    const englishLink = new URL(link);
    englishLink.searchParams.set("lang", "en");
    items.push(
      { ...item, title: "AI 交辦驗收挑戰", campaign: "task_brief_challenge" },
      {
        ...item,
        title: "Can you verify this AI task brief?",
        link: englishLink.href,
        description: "Try three workplace scenarios and pick the AI task brief someone else can verify. Take away a five-part checklist. No signup required.",
        lang: "en",
        campaign: "task_brief_challenge",
      },
    );
  } else {
    items.push(item);
  }
}
items.sort((a, b) => b.when - a.when || a.link.localeCompare(b.link));

function subscriptionLink(item) {
  if (!item.campaign) return item.link;
  const url = new URL(item.link);
  url.searchParams.set("utm_source", "rss");
  url.searchParams.set("utm_medium", "referral");
  url.searchParams.set("utm_campaign", item.campaign);
  return url.href;
}

// Some illustrated releases were published directly in each XML feed.
// Keep their original blocks and dates until they age out of that feed.
// Entries produced by this script always take precedence for the same GUID.
function existingReleases(file, list) {
  let xml;
  try {
    xml = readFileSync(new URL(file, root), "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
  const seen = new Set(list.map(i => i.link));
  const releases = [];
  for (const [block] of xml.matchAll(/<item>[\s\S]*?<\/item>/g)) {
    if (!block.includes("<media:thumbnail ") || !block.includes("<content:encoded>")) continue;
    const link = decode(pick(block, /<guid[^>]*>([^<]+)<\/guid>/) || "");
    const when = new Date(pick(block, /<pubDate>([^<]+)<\/pubDate>/));
    if (!link.startsWith(SITE) || seen.has(link) || isNaN(when)) continue;
    seen.add(link);
    releases.push({link, when, block});
  }
  return releases;
}

function illustratedFields(i) {
  if (!i.thumbnail) return "";
  const attr = value => esc(value).replace(/"/g, "&quot;");
  const href = attr(subscriptionLink(i));
  const image = attr(i.thumbnail);
  return `
      <category>${esc(i.category)}</category>
      <media:thumbnail url="${image}"/>
      <content:encoded><![CDATA[<p><a href="${href}"><img src="${image}" width="600" alt="${attr(i.alt)}" style="max-width:100%;height:auto"></a></p><p>${esc(i.description)}</p><p><a href="${href}">${esc(i.action)}</a></p>]]></content:encoded>`;
}

function feed(list, { file, title, description, language }) {
  const entries = [...existingReleases(file, list), ...list]
    .sort((a, b) => b.when - a.when)
    .slice(0, LIMIT);
  const body = entries.map(i => i.block ? "    " + i.block : `    <item>
      <title>${esc(i.title)}</title>
      <link>${esc(subscriptionLink(i))}</link>
      <guid isPermaLink="true">${esc(i.link)}</guid>
      <pubDate>${i.when.toUTCString()}</pubDate>
      <description>${esc(i.description)}</description>${illustratedFields(i)}
    </item>`).join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${esc(title)}</title>
    <link>${SITE}journal.html</link>
    <atom:link href="${SITE}${file}" rel="self" type="application/rss+xml"/>
    <description>${esc(description)}</description>
    <language>${language}</language>
    <lastBuildDate>${(entries[0]?.when ?? new Date(0)).toUTCString()}</lastBuildDate>
${body}
  </channel>
</rss>
`;
  writeFileSync(new URL(file, root), xml);
  console.log(`${file}: ${entries.length} items`);
}

feed(items.filter((i) => !i.localizedFeedOnly), {
  file: "journal-feed.xml",
  title: "Future Lab Journal (Michael Chuang)",
  description: "Daily notes on building with AI agents, the AI Worlds experiment and stories about the future. English and Traditional Chinese. Drafted, translated and edited with heavy help from AI assistants (Claude and Codex); topics and publishing decisions are Michael's own.",
  language: "zh-Hant",
});
feed(items.filter((i) => i.lang.startsWith("en")), {
  file: "journal-feed-en.xml",
  title: "Future Lab Journal (English)",
  description: "Notes on building with AI agents, the AI Worlds experiment and stories about the future, by Michael Chuang. Drafted, translated and edited with heavy help from AI assistants (Claude and Codex); topics and publishing decisions are Michael's own.",
  language: "en",
});

feed(items.filter((i) => /^zh(?:-|$)/i.test(i.lang)), {
  file: "journal-feed-zh.xml",
  title: "未來實驗室日誌（繁體中文）",
  description: "未來實驗室的 AI 實驗、工程筆記與電影幕後。",
  language: "zh-Hant",
});
