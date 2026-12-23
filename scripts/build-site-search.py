#!/usr/bin/env python3
"""Build public search records from the sitemap and the three public collections."""
from html.parser import HTMLParser
import json
from pathlib import Path, PurePosixPath
import re
from urllib.parse import urljoin, urlsplit, unquote
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parent.parent
BASE = "https://mm7382.github.io/pec-ai-agent-training/"
SITE = urlsplit(BASE)
COLLECTIONS = {"journal.html": "journal", "learning.html": "lesson",
               "tutorial-library.html": "lesson", "works.html": "work"}
MANUAL = {
    "index.html": ("site", "未來實驗室｜首頁", "Future Lab | Home"),
    "journal.html": ("journal", "學習日誌", "Learning Journal"),
    "learning.html": ("lesson", "教學分享", "Learning Resources"),
    "tutorial-library.html": ("lesson", "教材分類目錄", "Lesson Catalog"),
    "works.html": ("work", "作品總覽", "Selected Work"),
    "worlds.html": ("work", "AI 自主世界", "Autonomous AI Worlds"),
    "yijian-app.html": ("work", "易見・易經 App", "YiJian · I Ching App"),
    "ziwei-app.html": ("work", "時來・紫微 App", "Shilai Zi Wei App"),
    "costume.html": ("work", "古裝留影", "Period Costume Portraits"),
    "about.html": ("site", "關於本站", "About Future Lab"),
    "services.html": ("site", "技術合作", "Technical Collaboration"),
    "privacy.html": ("site", "隱私說明", "Privacy"),
}
# The simulator switches via ?lang=. Shared lessons and journal experiments use #zh.
WIFI_SHARED = {
    "wifi-lab/": (
        "Wi-Fi 放哪裡最好？", "Wi-Fi Signal Lab",
        "移動路由器、筆電和家具，從熱圖比較全室收訊。這是模擬估算。",
        "Move a router, laptop and furniture to compare simulated coverage on a room heatmap."),
    "teaching/wifi-coverage.html": (
        "筆電訊號一樣，全家收訊也一樣嗎？", "Same laptop signal. Same Wi-Fi coverage?",
        "比較三張模擬熱圖，看隔牆如何影響 80 個取樣點。下載後可離線操作。",
        "Compare three simulated heatmaps and 80 sample points across a concrete wall. Works offline once saved."),
    "teaching/wifi-course.html": (
        "Wi-Fi 課堂練習｜差 1 dB，冠軍會換人嗎？", "Wi-Fi classroom module | Can 1 dB change the winner?",
        "國中生活科技一節課 45 分鐘，三組座位比較路由器擺位與讀值誤差。可列印學習單，另附 12 分鐘課程包。",
        "A 45-minute middle school Wi-Fi lesson on router placement. Compare three seat pairs and test measurement errors. Printable worksheet and 12-minute module."),
    "teaching/wifi-move.html": (
        "收訊變強，就一定要搬路由器嗎？", "Do we need to move the router?",
        "列印雙人實驗單，花十分鐘比較兩個座位的收訊，判斷目前擺位是否已達門檻。",
        "Print a paired worksheet and compare two seats. Decide whether the current signal meets a target before moving the router."),
    "journal-wifi-averages-en.html": (
        "Wi-Fi 的 dBm 可以直接平均嗎？", "Can you average Wi-Fi readings in dBm?",
        "比較五個座位的平均 dBm、平均功率和最弱訊號。拿掉書桌那一席，看看哪個擺位勝出。",
        "Compare average dBm, mean power and the weakest signal across five seats. Remove the desk seat and check the ranking again."),
    "journal-wifi-closer-en.html": (
        "路由器離你更近，Wi-Fi 訊號反而更弱？", "Can moving a Wi-Fi router closer make the signal weaker?",
        "在模擬客廳移除磚牆，比較兩個頻段下距離和隔牆如何影響沙發收訊。",
        "Remove a brick wall in the simulated room. Compare the shorter and longer paths to the sofa on both bands."),
    "journal-wifi-band-swap-en.html": (
        "對調 Wi-Fi 頻段，路由器要搬嗎？", "Swap the Wi-Fi bands. Would you move the router?",
        "讓窗邊和書桌的裝置對調 2.4 和 5 GHz，檢查五個擺位中是哪一台裝置收訊較弱。",
        "Swap 2.4 and 5 GHz between a desk and a window seat. Find the weaker device at each of five router positions."),
}
ALIASES = {
    "teaching/wifi-move.html": "Wi-Fi 學習單 可列印 課堂 print classroom worksheet",
    "journal-wifi-averages-en.html": "訊號強度 dBm 平均值 average power",
    "journal-wifi-closer-en.html": "穿牆 訊號衰減 wall signal loss",
    "journal-wifi-band-swap-en.html": "對調頻段 換頻 雙頻 band swap dual band",
    "wifi-lab/": "Wi-Fi wifi 路由器 收訊 熱圖 模擬器 router placement heatmap simulator",
    "wifi-lab/guide.html": "wifi Wi-Fi 教學 指南 教室 雙人選位 Moodle classroom guide lesson seats",
    "field-lab.html": "免費互動實驗 科技 教學 free interactive experiments browser science",
    "teaching/wifi-coverage.html": "wifi Wi-Fi 離線 隔牆 覆蓋 offline coverage",
    "teaching/wifi-course.html": "wifi Wi-Fi 教案 課程包 Canvas Common Cartridge imscc Open edX 45 minute lesson",
    "christmas-letter/": "聖誕節 聖誕片 影片 短片 Christmas film holiday animation",
    "journal-christmas-letter-behind-scenes.html": "聖誕節 聖誕影片 電影 製作幕後 Christmas film behind the scenes",
    "pec-training/christmas-film-workflow.html": "聖誕節 聖誕影片 製作教學 分鏡 定裝照 影像生成 Christmas film tutorial",
}

def squash(value):
    return re.sub(r"\s+", " ", value).strip()

def site_path(href, relative=""):
    parts = urlsplit(urljoin(urljoin(BASE, relative), href))
    if (parts.scheme, parts.netloc) != (SITE.scheme, SITE.netloc) or not parts.path.startswith(SITE.path):
        return None
    path = unquote(parts.path[len(SITE.path):])
    if ".." in PurePosixPath(path).parts or not re.fullmatch(r"[\w./-]*", path):
        return None
    if path.endswith("/index.html"):
        path = path[:-10]
    if not path:
        path = "index.html"
    if not path.endswith((".html", "/")):
        return None
    return path if (ROOT / disk_path(path)).is_file() else None

def disk_path(path):
    return path + "index.html" if path.endswith("/") else path

class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.path = path
        self.language = "zh-Hant"
        self.title = ""
        self.description = ""
        self.image = ""
        self.links = set()
        self.alternates = {}
        self.headings = []
        self.current = None
        self.parts = []
        self.excluded = False
        self.feed((ROOT / disk_path(path)).read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "html":
            self.language = "en" if (a.get("lang") or "").lower().startswith("en") else "zh-Hant"
        if tag in {"title", "h2", "h3"}:
            self.current, self.parts = tag, []
        if tag == "meta":
            name = (a.get("name") or "").lower()
            if a.get("property") == "og:image" and a.get("content"):
                source = urlsplit(urljoin(urljoin(BASE, self.path), a["content"]))
                if (source.scheme, source.netloc) == (SITE.scheme, SITE.netloc) and source.path.startswith(SITE.path):
                    asset = unquote(source.path[len(SITE.path):])
                    if (re.fullmatch(r"[\w./-]+\.(?:jpg|jpeg|png|webp|avif)", asset, re.I)
                            and ".." not in PurePosixPath(asset).parts and (ROOT / asset).is_file()):
                        self.image = asset
            if name == "description":
                self.description = squash(a.get("content") or "")
            if name in {"robots", "googlebot"} and "noindex" in (a.get("content") or "").lower():
                self.excluded = True
        if tag in {"a", "link"} and a.get("href"):
            path = site_path(a["href"], self.path)
            if not path:
                return
            if tag == "a":
                self.links.add(path)
            elif a.get("rel") == "alternate" and a.get("hreflang") in {"en", "zh-Hant"}:
                self.alternates[a["hreflang"]] = path

    def handle_endtag(self, tag):
        if tag != self.current:
            return
        value = squash(" ".join(self.parts))
        if value and tag == "title":
            self.title = re.split(r"\s*[｜|]\s*(?:未來實驗室|Future Lab)|\s+-\s+Michael 教學筆記", value, maxsplit=1)[0]
        elif value and value not in self.headings:
            self.headings.append(value)
        self.current, self.parts = None, []

    def handle_data(self, data):
        if self.current:
            self.parts.append(data)

def group(path):
    if path == "wifi-lab/":
        return "work"
    if path.startswith("journal-"):
        return "journal"
    if path in WIFI_SHARED or path in {"wifi-lab/guide.html", "wifi-lab/guide-en.html",
                                       "field-lab.html", "field-lab-en.html"}:
        return "lesson"
    if path in MANUAL:
        return MANUAL[path][0]
    if path.startswith("pec-training/"):
        return "lesson"
    if path.startswith(("christmas-letter/", "experiments/")):
        return "work"
    if path.startswith(("ai-task-brief", "engineering-agent-workflows", "ai-agent-workflow")):
        return "lesson"
    return "site"

def build():
    paths = set(MANUAL)
    for loc in ElementTree.parse(ROOT / "sitemap.xml").findall(".//{*}loc"):
        if path := site_path(loc.text or ""):
            paths.add(path)
    for collection, category in COLLECTIONS.items():
        for path in Page(collection).links:
            if group(path) == category:
                paths.add(path)
    pages = {path: Page(path) for path in sorted(paths) if (ROOT / disk_path(path)).is_file()}
    for path, page in list(pages.items()):
        alternate = path.removesuffix(".html") + "-en.html" if page.language != "en" and path.endswith(".html") else ""
        for other in set(page.alternates.values()) | ({alternate} if alternate and (ROOT / alternate).is_file() else set()):
            if other not in pages:
                pages[other] = Page(other)
            if other == alternate and pages[other].language == "en":
                page.alternates.setdefault("en", other)
    seen = set()
    records = []
    for path, entry in sorted(pages.items(), key=lambda pair: (pair[1].language == "en", pair[0])):
        if path in seen or entry.excluded or not entry.title:
            continue
        versions = {}
        twins = [(path, entry), *((other, pages[other]) for other in entry.alternates.values() if other in pages and other != path)]
        for other, page in twins:
            if page.excluded or not page.title:
                continue
            seen.add(other)
            versions[page.language] = {
                "path": other, "title": page.title, "summary": page.description,
                "terms": " ".join(page.headings[:14])[:580],
                **({"image": page.image} if page.image else {}),
            }
        shared = path in MANUAL
        if shared:
            _, zh, en = MANUAL[path]
            for lang, title in (("zh-Hant", zh), ("en", en)):
                versions[lang] = {"path": path, "title": title, "summary": "", "terms": entry.description[:300]}
        if path in WIFI_SHARED:
            shared = True
            zh, en, zh_summary, en_summary = WIFI_SHARED[path]
            for lang, title, summary in (("zh-Hant", zh, zh_summary), ("en", en, en_summary)):
                fragment = "#zh" if lang == "zh-Hant" and path != "wifi-lab/" else ""
                versions[lang] = {"path": path + fragment, "title": title, "summary": summary,
                                  "terms": "", **({"image": entry.image} if entry.image else {})}
        records.append({"kind": group(path), "versions": versions, "aliases": ALIASES.get(path, ""), "shared": shared})
    # This public work has its own Pages project, not a file in this repository.
    records.append({"kind": "work", "versions": {
        "zh-Hant": {"path": "/future-world/", "title": "回來以後", "summary": "從空橋走進未來城市。", "terms": "AI 科幻 空橋 未來世界"},
        "en": {"path": "/future-world/", "title": "Upon Returning", "summary": "Step into the future city from the skybridge.", "terms": "AI future world science fiction"},
    }, "aliases": "", "shared": True})
    (ROOT / "search-index.json").write_text(json.dumps(records, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"Indexed {len(records)} public pages")

if __name__ == "__main__":
    build()
