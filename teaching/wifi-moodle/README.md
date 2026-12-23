# Wi-Fi Signal Lab for Moodle 5.2

Two people share a sofa. One moves across the room. Should the router move too? Students compare the weaker signal at two seats and test whether a 1 dB change could reverse their choice.

| Moodle course backup | Try the two trials without Moodle | Teacher notes |
| --- | --- | --- |
| [English · download .mbz](https://raw.githubusercontent.com/mm7382/pec-ai-agent-training/main/teaching/wifi-moodle/wifi-en.mbz) | [A · sofa](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/guide-en.html#seats-5-12) · [B · split](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/guide-en.html#seats-5-15) | [English key](https://mm7382.github.io/pec-ai-agent-training/teaching/wifi-course.html) |
| [繁體中文 · 下載 .mbz](https://raw.githubusercontent.com/mm7382/pec-ai-agent-training/main/teaching/wifi-moodle/wifi-zh-Hant.mbz) | [A · 一起坐沙發](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/guide.html#seats-5-12) · [B · 分開坐](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/guide.html#seats-5-15) | [中文解答](https://mm7382.github.io/pec-ai-agent-training/teaching/wifi-course.html#zh) |

## Before you assign it

1. Choose one language. Keep the file intact. In a **disposable empty Moodle course**, use **Course restore** and merge into that empty course. Never delete or replace a live course.
2. Preview as a student. Look for three pages and one practice quiz. Page 2 should open 5 GHz with **P1 + P2** for A and **P1 + P5** for B. If a school filter strips the link settings, select those seats manually. The guide needs internet access. The two simulated margins are also printed in the activity.
3. Allow 12 minutes for the investigation, then use the four questions to check understanding of power, frequency, partitions and coverage. Each is worth one point. The quiz allows retries and shows feedback. Review visibility and your gradebook before sharing. The answers are public, so use it for practice.

Moodle records attempts locally on your institution’s system. The public simulation requires no account or home floor plan. It estimates received power in a sample room. Real network speed requires measurement.

## Moodle 教師操作

兩位同學一起坐沙發，其中一人換到房間另一端。路由器要跟著搬嗎？先比每個擺位較弱的那一席，再看 1 dB 的變動能否改變選擇。

1. 選一種語言，保留完整的 .mbz 檔。請用**可捨棄的空白測試課程**，在課程還原功能選擇合併至該空課程。切勿刪除或覆蓋正式課程。
2. 用學生角色預覽三頁活動與一份隨堂測驗。第二頁 A 應為 P1＋P2，B 為 P1＋P5，均為 5 GHz。若校網移除網址設定，請手動選座。線上指南需連網，活動內也附兩組模擬差距。
3. 先做 12 分鐘探究，再做四題練習。每題一分，涵蓋功率、頻段、隔間與覆蓋率。可重答、有回饋，解答已公開。指派前請檢查可見性及成績簿設定。

作答紀錄由校方 Moodle 管理。公開實驗使用範例房間，免登入、免提供自家平面圖。實際網速仍須量測。

## Import check · 匯入核對

Tested with Moodle 5.2.6+ on PostgreSQL 17 in an isolated test environment. Each native backup restored three student-visible pages and a four-question quiz. Simulated attempts scored 0/4, 2/4 and 4/4 in both languages. The two languages also restored in either order into separate empty courses. No real user records are included. School settings and browser uploads may vary.

這是 Moodle 原生備份，已整合題庫，無須再匯入 XML。隔離環境使用 Moodle 5.2.6+ 與 PostgreSQL 17，兩語各自還原到空課程，交換先後順序也成功。模擬學生交卷三次，各得 0、2、4 分。未測校方環境與瀏覽器上傳。

If you use the separate Common Cartridge downloads instead, run each conversion in its own process. In our command-line test the second .imscc conversion failed in a shared PHP process in either language order. 若另用原版 Common Cartridge 批次轉檔，請讓每個檔案各自啟動一次轉檔程序。
