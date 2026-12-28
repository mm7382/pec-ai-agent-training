# 未來實驗室 / Future Lab

**[Does “98%” pass a 98% Wi-Fi coverage test?](teaching/wifi-pairs.md) · [顯示 98%，Wi-Fi 覆蓋率就達標了嗎？](teaching/wifi-pairs.md#zh)**  
[Team A · Switch to 2.4 GHz](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/?lang=en&mode=plan&example=bedroom-wall) · [Team B · Move to the doorway at 5 GHz](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/?lang=en&mode=plan&example=bedroom-gap) · [甲組只換頻段](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/?lang=zh-Hant&mode=plan&example=bedroom-wall) · [乙組只移到門口](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/?lang=zh-Hant&mode=plan&example=bedroom-gap)  
Compare the bedroom reading and the exact count out of 80. 兩組交換臥室讀值和達標點數，判斷哪個方案同時通過 −50 dBm 與 98% 兩道門檻。

**[Do we need to move the router?](https://mm7382.github.io/pec-ai-agent-training/teaching/wifi-move.html) · [收訊變強，就一定要搬路由器嗎？](https://mm7382.github.io/pec-ai-agent-training/teaching/wifi-move.html#zh)**  
Try this 10-minute activity in pairs. Print two slips per sheet, check the first decision in the simulator, then try a different pair of seats on paper. 一張紙給兩組，先看兩席是否達標，再決定要不要搬。教師可用紙筆比對兩次作答，無須上傳。

**[Same laptop signal. Same coverage?](https://mm7382.github.io/pec-ai-agent-training/teaching/wifi-coverage.html) · [筆電訊號一樣，全家收訊也一樣嗎？](https://mm7382.github.io/pec-ai-agent-training/teaching/wifi-coverage.html#zh)**  
Try A and B before revealing C. Two router positions give the laptop the same reading. Which reaches more of the room? [Get the offline demo](https://mm7382.github.io/pec-ai-agent-training/teaching/wifi-coverage.html#offline) and choose **Download the offline demo**. 三張熱圖取自同一間模擬房間。先猜 A、B 哪個位置能讓更多地方收得到，再試 C。[前往下載區](https://mm7382.github.io/pec-ai-agent-training/teaching/wifi-coverage.html#offline-zh)，點「下載離線教材」後用瀏覽器開啟檔案，無須上傳平面圖。

[Try a fourth spot offline](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/guide-en.html#offline) · [離線挑戰第四個位置](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/guide.html#offline)  
Download the bilingual 2D planner before class. Keep the laptop above the target while reaching at least 77 of 80 points. Move the router in fine steps, then check what rounding hides. 上課前下載雙語單檔，只移動路由器，同時檢查筆電和全室收訊。練習用範例房間即可，無須提交住家格局。

[Which spot tolerates a small placement error? · 路由器沒放準，哪個位置還能過關？](teaching/wifi-offsets.mjs)  
In the offline planner, start each trial at B. Hold Shift and press ← 13 times, or ← 6 then ↓ 32. Compare 49 offsets per spot with `node teaching/wifi-offsets.mjs > offsets.csv` from the repository root.  
離線版每次從 B 開始，按住 Shift，第一組向左 13 次，第二組向左 6 次再向下 32 次。兩組都過關。若兩軸各偏移 −3 到 +3 公分，每隔 1 公分測一次，哪一組仍能讓筆電達到 −30 dBm，且至少 77 個取樣點達到 −65 dBm？這是模擬，實際擺位請現場量測。

**[Wi-Fi lab for Moodle 5.2 · Moodle 教師課程包](teaching/wifi-moodle/)**  
Restore three investigation pages and a four-question practice quiz together. 兩種語言可選，一次還原三頁探究活動與四題隨堂練習。

[Print the student worksheet](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/guide-en.html#classroom) · [列印學生實驗單](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/guide.html#classroom)  
In 10–15 minutes, change the router position, band and material one at a time. Use four readings to defend a choice. 學生掃碼進入同一個範例客廳，用四筆模擬讀值判斷哪項改變影響最大，並說明一項模型限制。

**[Two people, one router](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/guide-en.html#seats) · [兩人共用 Wi-Fi，路由器放哪裡？](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/guide.html#seats)**  
Keep one person at the desk. Move the other to the window. Compare the weaker of the two readings at each router location. Which spot wins? 一人留在書桌，另一人移到窗邊。每個擺位只看兩人中較弱的讀值，哪裡最高？點選座位試試看。

[Four classroom votes, one router](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/guide-en.html#vote) · [路由器該搬幾次？全班投票](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/guide.html#vote)  
Project the questions, then check the weakest seat as two more people join. Teachers can copy the questions into the official Kahoot! template. 從兩人加到四人，先投票再勾選座位驗算。可直接投影或複製四題到 Kahoot! 官方範本。

[Open the simulated data in CODAP ／ 免寫程式開啟模擬資料](https://codap.concord.org/app/?url=https%3A%2F%2Fmm7382.github.io%2Fpec-ai-agent-training%2Fwifi-lab%2Frouter-seats.csv) · [CSV](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/router-seats.csv)  
If the welcome screen appears, choose **Get started**. Compare P3 and P4 in rows 1–5 at 5 GHz. Does the same router location win in rows 6–10 at 2.4 GHz?  
若看到歡迎畫面，選 **Get started**。先比較前五筆資料的 P3 與 P4，再看後五筆。把 5 GHz 換成 2.4 GHz，最佳擺位會變嗎？

**[Two shifts, one fixed router ／ 早晚兩班共用一台路由器](https://colab.research.google.com/github/mm7382/pec-ai-agent-training/blob/bbfa9c67df05d6910cee2fc9b0da0f4f47c6199e/teaching/wifi-lab.ipynb#scrollTo=shifts)** · Google Colab §5  
Project the saved results without running code. One team protects the weakest seat. The other limits how much either class gives up. Can they agree on a spot?  
投影第 5 題，免執行程式。一組顧收訊最弱的座位，另一組希望兩班各自少犧牲一點。兩組會把路由器放在同一處嗎？

[Run in JupyterLite ／ 免安裝用 Python 驗算](https://jupyter.org/try-jupyter/lab/?fromURL=https://raw.githubusercontent.com/mm7382/pec-ai-agent-training/b1bd58a501541e7eadc5c049552a89e7eeb4c102/teaching/wifi-lab.ipynb)  
If prompted, choose **Python (Pyodide)**. Click the notebook title inside the page, then **Run → Run All Cells**. In the second code cell, change `[3, 5]` to `[3, 4]` and press **Ctrl+Enter**.  
若跳出核心選單，選 **Python (Pyodide)**。點一下內文標題，再選 **Run → Run All Cells**。把第二格程式的 `[3, 5]` 改成 `[3, 4]`，按 **Ctrl+Enter**，看看第一名換了沒。

[Weak Wi-Fi in the bedroom? Compare two router spots](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/guide-en.html#bedroom) · [臥室收訊弱，路由器該對著牆還是門口？](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/guide.html#bedroom)  
[Play with two prediction stops](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/watch-bedroom-en.html) · [播放短片，停兩次猜答案](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/watch-bedroom.html)  
The player pauses at 4 s and 9 s. Open A or B to try that exact position, or [download the silent MP4](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/WiFi-Bedroom-en.mp4).  
第 4 秒先選位置，第 9 秒猜換頻後的差距。播放頁可直接開啟 A、B 兩個場景，也能[下載繁中短片](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/WiFi-Bedroom-zh-Hant.mp4)。

**[Plan your own Wi-Fi room / 自訂 Wi-Fi 平面規劃](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/?lang=en&mode=plan)** — Upload a floor-plan image locally, trace walls, compare 2.4/5 GHz direct-path estimates, test router spots and export planning data. [繁中規劃模式](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/?lang=zh-Hant&mode=plan)。教學估算，需以現場量測確認。

**[Five free hands-on labs for curious minds](https://mm7382.github.io/pec-ai-agent-training/field-lab-en.html) · [五個未來實驗](https://mm7382.github.io/pec-ai-agent-training/field-lab.html)** — engineering challenges, AI observations and interactive fiction, with a printable discussion guide for educators and direct links for editors.

## 五分鐘課堂討論 / Five-minute classroom activity

Lucy 更新後還記得故事，卻忘了等孩子說最後一句。她還是原本的 Lucy 嗎？  
An AI remembers the story but forgets to let a child finish the last line. Is it still Lucy?

[直接回答 / Try it in English](https://mm7382.github.io/pec-ai-agent-training/same-lucy-en.html) · [繁中互動題](https://mm7382.github.io/pec-ai-agent-training/same-lucy.html)

**隔天再答 / Try again tomorrow**  
今天下載自己的三個回答，明天換英文重答，再選昨天的文字檔。第三題的「家人」換成「你愛的人」，你想到的還是同一個人嗎？  
Save your answers today. Tomorrow, try the other language and compare with your saved file on your device. In question 3, would “family” and “a loved one” make you picture the same person?

Choose one of three prompts on identity, survival or engineering. Think for one minute, discuss in pairs for two, then scan the printed QR code to compare for two more. No account required.

[Print the English cards](https://mm7382.github.io/pec-ai-agent-training/discussion-cards-en.html) · [列印繁中討論卡](https://mm7382.github.io/pec-ai-agent-training/discussion-cards.html)

**[Can one rule change the verdict? ／ 換一個條件，結論會變嗎？](eden-evidence.ipynb)**  
Use Python to test seven rules against three saved simulations. Then change one observation and see which verdicts move. 用三份存檔測試七種條件組合，再改一筆證據，看看哪些結論會變。  
[Compare the maps and print the worksheet](https://mm7382.github.io/pec-ai-agent-training/journal-eden-civilization-en.html) · [繁中地圖與學習單](https://mm7382.github.io/pec-ai-agent-training/journal-eden-civilization.html)

**Two-minute partner test · 雙人驗算**  
Before running Python, open one link each. Compare the names of the matching runs. If the lists are identical, does that mean a proposal to split the work always leads to a shelter?  
兩人各開一題，按下驗證後對照符合條件的存檔名稱。若名單相同，能推論只要提出分工就一定會蓋出住處嗎？試著描述一份能讓兩份名單不同的新紀錄。

| | English | 繁體中文 |
|---|---|---|
| A | [Work proposal alone](https://mm7382.github.io/pec-ai-agent-training/journal-eden-civilization-en.html#criteria=1) | [只看分工提案](https://mm7382.github.io/pec-ai-agent-training/journal-eden-civilization.html#criteria=1) |
| B | [Work proposal and shelter](https://mm7382.github.io/pec-ai-agent-training/journal-eden-civilization-en.html#criteria=0,1) | [分工提案加住處](https://mm7382.github.io/pec-ai-agent-training/journal-eden-civilization.html#criteria=0,1) |

<details>
<summary>Compare after testing ／ 驗算後再看</summary>

Only Origin matches both rules. Imagine an additional run with a proposal but no evidence of shelter. A would count it and B would not. The three saved runs alone cannot establish cause and effect.

兩組都只有「文明起源」符合。假設多一份紀錄，裡面有分工提案，卻沒有住處的證據，A 會納入，B 會排除。單憑這三份存檔無法證明因果關係。

</details>

[Run the notebook in JupyterLite ／ 免安裝執行雙語筆記本](https://jupyter.org/try-jupyter/lab/?fromURL=https://raw.githubusercontent.com/mm7382/pec-ai-agent-training/9a0f6c2de952b941cdf219c8cc0b72e17a53a453/eden-evidence.ipynb) · [Read the saved results ／ 只看結果](https://nbviewer.org/github/mm7382/pec-ai-agent-training/blob/main/eden-evidence.ipynb)

Choose **Python (Pyodide)** if prompted, then **Run → Run All Cells**. In the first code cell, change `choice = "SP"` to `choice = "ST"`. Predict which names will remain, then press **Shift+Enter** in that cell. Does an empty list prove nobody taught a skill?

若跳出選單，選 **Python (Pyodide)**，再用 **Run → Run All Cells**。把第一格程式的 `choice = "SP"` 改成 `choice = "ST"`，先猜哪些存檔還會入選，再按 **Shift+Enter**。空清單能證明沒有人教過技能嗎？

<details>
<summary>Check your prediction ／ 核對預測</summary>

`SP` returns `['Origin']`. With the original evidence, `ST` returns `[]`. Look for the `ST 0 -> 1` line in the last cell. Only the hypothetical teaching record changes the result.

原始紀錄中，只有「文明起源」同時有住處與分工提案。三份紀錄都缺少傳授技能的證據。最後一格加入假設的教學紀錄，才有一份符合 `ST`。

</details>

### Can both RJ45 jacks use the same panel? / 兩款 RJ45 能共用同一片面板嗎？

Before opening the drawings, sketch the cutout you expect for each part. Then compare the opening shape, mounting holes and retention method. Which dimensions would you need before approving a substitution?

先畫出你預想的開孔，再核對兩張圖的主孔形狀、固定孔和固定方式。換料前還缺哪些尺寸？

1. [9134542J0069 snap-in jack](https://mm7382.github.io/pec-ai-agent-training/connector-panel-cutouts.html?lang=en&utm_source=github&utm_medium=referral&utm_campaign=repo_rj45_lesson#part-9134542j0069) · [9134542J0069 卡扣式](https://mm7382.github.io/pec-ai-agent-training/connector-panel-cutouts.html?lang=zh-Hant&utm_source=github&utm_medium=referral&utm_campaign=repo_rj45_lesson#part-9134542j0069)
2. [NE8FDX-P6-W chassis connector](https://mm7382.github.io/pec-ai-agent-training/connector-panel-cutouts.html?lang=en&utm_source=github&utm_medium=referral&utm_campaign=repo_rj45_lesson#part-ne8fdx-p6-w) · [NE8FDX-P6-W 面板式](https://mm7382.github.io/pec-ai-agent-training/connector-panel-cutouts.html?lang=zh-Hant&utm_source=github&utm_medium=referral&utm_campaign=repo_rj45_lesson#part-ne8fdx-p6-w)

<details>
<summary>Check your answer / 核對答案</summary>

The snap-in jack uses a rectangular cutout. The chassis connector uses a round opening and four mounting holes. The same mating interface tells you little about the panel. Check the manufacturer’s drawing for the exact variant before machining.

第一款用矩形卡扣孔，第二款用圓孔與四個固定孔。即使插接介面相同，面板仍需分別設計。加工前請核對完整料號的原廠圖。

</details>

[Get new Future Lab tools by email](https://mm7382.github.io/pec-ai-agent-training/journal.html?lang=en&utm_source=github&utm_medium=referral&utm_campaign=repo_rj45_lesson#subscribe) · [免費訂閱未來實驗室電子報](https://mm7382.github.io/pec-ai-agent-training/journal.html?lang=zh-Hant&utm_source=github&utm_medium=referral&utm_campaign=repo_rj45_lesson#subscribe)

### Pythagorean theorem challenge

**Will a round plug fit? · 圓孔與畢氏定理**

A circular opening is 18 mm across. A round plug is 17 mm across. The plug centre moves 0.30 mm right. How far up can it move before the edges touch? Predict **clear, touching or overlapping** for each row, then open the matching model.

圓孔直徑 18 mm，圓形插頭直徑 17 mm。插頭中心已向右偏 0.30 mm，再往上移多少就會碰到孔邊？先預測每組有間隙、剛好接觸或干涉，再開模型核對。

| Case | Upward shift 上移量 | 3D model |
| --- | ---: | --- |
| A | 0.00 mm | [Check A](https://mm7382.github.io/pec-ai-agent-training/connector-offset-clearance-calculator.html?lang=en#fit=7,18,18,17,17,0.3,0) · [繁中驗算](https://mm7382.github.io/pec-ai-agent-training/connector-offset-clearance-calculator.html?lang=zh-Hant#fit=7,18,18,17,17,0.3,0) |
| B | 0.40 mm | [Check B](https://mm7382.github.io/pec-ai-agent-training/connector-offset-clearance-calculator.html?lang=en#fit=7,18,18,17,17,0.3,0.4) · [繁中驗算](https://mm7382.github.io/pec-ai-agent-training/connector-offset-clearance-calculator.html?lang=zh-Hant#fit=7,18,18,17,17,0.3,0.4) |
| C | 0.45 mm | [Check C](https://mm7382.github.io/pec-ai-agent-training/connector-offset-clearance-calculator.html?lang=en#fit=7,18,18,17,17,0.3,0.45) · [繁中驗算](https://mm7382.github.io/pec-ai-agent-training/connector-offset-clearance-calculator.html?lang=zh-Hant#fit=7,18,18,17,17,0.3,0.45) |

<details>
<summary>Show the reasoning · 展開解答</summary>

The centred gap is (18 − 17) ÷ 2 = 0.50 mm. Draw a right triangle with legs 0.30 and *y*. At contact its hypotenuse is 0.50, so *y* = √(0.50² − 0.30²) = **0.40 mm**. A has 0.20 mm of clearance and B just touches. In C both offsets are below 0.50 mm, yet the centre distance reaches about 0.5408 mm, giving 0.0408 mm of overlap. These illustrative dimensions assume straight insertion.

圓孔要看兩個中心的直線距離。置中時每側空出 0.50 mm。畫出直角三角形，以 0.50 mm 為斜邊、0.30 mm 為水平邊，就能算出接觸時的上移量為 **0.40 mm**。A 還有 0.20 mm 間隙，B 剛好接觸，C 干涉約 0.0408 mm。這是直插截面的幾何練習，尺寸為假設值。

</details>

**Read the drawing · 讀圖練習**  
[Check the example in the panel cutout reference](https://mm7382.github.io/pec-ai-agent-training/connector-panel-cutouts.html?lang=en#offset). Why does the same 0.40 mm upward shift leave a gap there but cause contact in B?  
[打開面板開孔速查表的圓孔例題](https://mm7382.github.io/pec-ai-agent-training/connector-panel-cutouts.html?lang=zh-Hant#offset)。同樣向上移 0.40 mm，為什麼速查表的例題還有間隙，B 卻剛好接觸？

**For teachers · 教師延伸** — Switch to rectangular cutouts with the [ten-minute lesson](teaching/connector-clearance/) or [six Moodle questions with feedback](https://raw.githubusercontent.com/mm7382/pec-ai-agent-training/main/teaching/connector-clearance/clearance.xml). 矩形開孔分別檢查兩軸，試著說明原因。

### Which window answered? · 哪扇窗回應了？

One partner saw the lights. The other heard the taps. Which window tapped twice before 6:20 pm? Open different cards on two phones and ask each other in English. Keep your screen hidden.

兩人各開一張卡，一人知道亮燈時間，一人知道敲擊次數。用英文問出答案，再說明為什麼剛好 6:20 不算。紙本每組印一張，沿虛線剪開。

[Card A · 亮燈時間](https://mm7382.github.io/pec-ai-agent-training/journal-skybridge-information-gap-en.html#card-a) · [Card B · 敲擊次數](https://mm7382.github.io/pec-ai-agent-training/journal-skybridge-information-gap-en.html#card-b) · [Print both cards and view teacher notes · 列印與教師解答](https://mm7382.github.io/pec-ai-agent-training/journal-skybridge-information-gap-en.html)

### [Can you spell it tomorrow?](https://mm7382.github.io/pec-ai-agent-training/journal-spelling-retry-en.html#set=07g) · [明天還拼得出來嗎？](https://mm7382.github.io/pec-ai-agent-training/journal-spelling-retry.html#set=07g)

Try three words without hints. Tomorrow, use the review link or print just the words you missed or needed help with.

先試教室、雨天、廚房各一題。把需要提示或拼錯的字印成複習單，隔天用同一組題目再試一次。

## 近期作品與每日日記 / Recent work and daily journal

- **[你是哪一種未來人？](https://mm7382.github.io/pec-ai-agent-training/journal-one-message.html) / [What kind of future human are you?](https://mm7382.github.io/pec-ai-agent-training/journal-one-message-en.html)** · 天快黑了，要告訴夏娃河在哪裡，還是讓她再試一次？做七個選擇，拆開來自 2150 年的信。Night is falling. Do you show Eve the river or let her try again? Make seven choices and open a letter from 2150.
- **伊甸園每日一題 / Eden Daily Challenge** · 從七天輪換的模擬存檔選一題，先猜居民怎麼做，再看當時的決策紀錄。Make a choice, then compare it with a saved AI resident’s decision. [繁中每日題](https://mm7382.github.io/pec-ai-agent-training/daily-eden.html) · [English daily challenge](https://mm7382.github.io/pec-ai-agent-training/daily-eden-en.html)
- **聖誕襪裡的信 / A Letter in the Stocking** · 兩個孩子等聖誕老人，爸爸卻在半夜偷偷縫好玩具狗的耳朵。While two children wait for Santa, their father quietly mends their toy dog’s ear. [看 2 分 40 秒無對白正片](https://mm7382.github.io/pec-ai-agent-training/christmas-letter/?utm_source=github&utm_medium=referral&utm_campaign=stocking_readme) · [Watch the complete 2:40 wordless film](https://mm7382.github.io/pec-ai-agent-training/christmas-letter/en/?utm_source=github&utm_medium=referral&utm_campaign=stocking_readme) · [編輯資料 / Press kit](https://mm7382.github.io/pec-ai-agent-training/christmas-letter/press.html)
- **回來以後 / Upon Returning** · 從三種視角探索未來城市。[繁中完整故事](https://mm7382.github.io/future-world/) · [Read the first two scenes in English](https://mm7382.github.io/future-world/en/)
- **每日創作日記 / Daily journal** · 每天更新科技觀察、AI 實驗與影像幕後。Daily notes on technology, AI experiments, and filmmaking. [讀最新日誌](https://mm7382.github.io/pec-ai-agent-training/journal.html?lang=zh-Hant&utm_source=github&utm_medium=referral&utm_campaign=daily_journal#journal-latest) · [Read in English](https://mm7382.github.io/pec-ai-agent-training/journal.html?lang=en&utm_source=github&utm_medium=referral&utm_campaign=daily_journal#journal-latest) · [RSS](https://mm7382.github.io/pec-ai-agent-training/journal-feed.xml) · [English RSS](https://mm7382.github.io/pec-ai-agent-training/journal-feed-en.xml)

- **金字塔施工回放 / Pyramid Construction Replay** · 可快轉或跳到小塔完工、外覆施工、雙塔完工，查看模擬如何逐塊放置 216 塊石頭。Replay a saved construction simulation, from the first stone to both completed pyramids. [開啟互動回放 / Play the replay](https://mm7382.github.io/pec-ai-agent-training/experiments/pyramid/visual-v2.html?utm_source=github&utm_medium=referral&utm_campaign=pyramid_replay) · [施工日誌（English）](https://mm7382.github.io/pec-ai-agent-training/journal-pyramid-building-en.html)

## AI 教材與技術專案 / AI learning and technical projects

- **重測與一次良率 / SQL first-pass yield lab** · 用七筆產測紀錄練習分辨單次測試通過率、一次良率和最終良率。Use seven test records to compare three yield metrics in SQLite or a spreadsheet. [English lab and downloadable CSV](https://mm7382.github.io/pec-ai-agent-training/journal-sql-first-pass-yield-en.html#portable-data)

### [波形製造所](https://mm7382.github.io/pec-ai-agent-training/uwb-lab/) · [Pulse Studio](https://mm7382.github.io/pec-ai-agent-training/uwb-lab/?lang=en)

**只改發送時間，能讓頻譜利用率到 30% 嗎？** 選第 2 道脈波，拖動延遲滑桿，記下自己的最高分。接著按「自動最佳化」，觀察遺傳演算法同時調整時間、寬度與振幅後，頻譜哪一段變化最大。分數只代表模擬發射端的頻譜利用率。

**Can you hit 30% by changing timing alone?** Select pulse 2, move the delay slider and record your best score. Then run **Auto-optimize**. The genetic algorithm can also change width and amplitude. Which part of the spectrum changes most? The score measures simulated spectrum use at the transmitter, not reception quality.

### 3D Connector Lab · 接頭試裝台

[Try the 0.1 mm USB clash](https://mm7382.github.io/pec-ai-agent-training/connector-offset-clearance-calculator.html?lang=en) · [繁中試插](https://mm7382.github.io/pec-ai-agent-training/connector-offset-clearance-calculator.html?lang=zh-Hant)

[Compare saved cases / 比較試裝版本](https://mm7382.github.io/pec-ai-agent-training/connector-offset-clearance-calculator.html?lang=en#cases) — Keep named revisions on your own device and export numerical comparisons. 

A 9 mm cutout around an 8.4 mm plug leaves 0.3 mm per side. Move the plug up 0.4 mm and it catches. Choose **Insert**, then **Centre** and try again. Test six cable types across eleven ports, save up to 12 named cases in a local comparison library, or export a report. This is a straight-in clearance check, excluding latch and electrical engagement.

插頭卡住時，先按「置中」再試插。可改用自己的圖面尺寸，保存最多 12 組命名案例並比較間隙、匯出 CSV 或報告。只檢查直插外廓，卡扣與電氣接觸仍需實物驗證。

[![USB fit check on a 3D industrial PC](fit-studio/preview.jpg)](https://mm7382.github.io/pec-ai-agent-training/connector-offset-clearance-calculator.html?lang=en)


- **AI 機殼 CAD 實作 / AI enclosure CAD exercise** · 下載可開啟的機殼托盤 STEP（毫米），跟著檢查板柱、風扇孔與 I/O 開口。Download the sample STEP and follow the CAD checks before moving on to assembly clearance. [繁中教學](https://mm7382.github.io/pec-ai-agent-training/pec-training/learn-sculta.html?utm_source=github&utm_medium=referral&utm_campaign=sculta_step) · [English tutorial](https://mm7382.github.io/pec-ai-agent-training/pec-training/learn-sculta-en.html?utm_source=github&utm_medium=referral&utm_campaign=sculta_step) · [STEP](assets/learning/sculta/tray.step) · [原始模型 / Source model](assets/learning/sculta/tray.sculta) · [接頭開孔試算 / Panel clearance calculator](https://mm7382.github.io/pec-ai-agent-training/journal-connector-fit-en.html?utm_source=github&utm_medium=referral&utm_campaign=connector_fit_checklist#fit-clearance)
- **多組接頭間隙批次檢查 / Batch connector clearance** · [Python 3 離線工具與三組範例 / Offline script and examples](connector_clearance.py) · [開孔與接頭尺寸 / Check dimensions](https://mm7382.github.io/pec-ai-agent-training/connector-offset-clearance-calculator.html#settings)
  
  產生範例後修改 CSV，再執行第二行。負值表示干涉，零表示接觸。整批驗證通過才建立結果，每次重算請換新的輸出檔名。Edit the generated CSV before running the second command. The script checks every row locally before writing results. Use a new output name on each run.

  ```sh
  python3 connector_clearance.py --example -o ports-example.csv
  python3 connector_clearance.py ports-example.csv -o gaps.csv
  ```

- **USB 產測驗收 / USB port acceptance** · 空埠、鄰埠、舊紀錄、速率不足，都可能造成判讀錯誤。用六組合成案例練習。Run six synthetic observations through a port-specific acceptance check. [Download the Python exercise](usb_port_acceptance.py) · [英文案例 / English case](https://mm7382.github.io/pec-ai-agent-training/pec-training/usb-production-test-false-pass-en.html) · [繁中案例](https://mm7382.github.io/pec-ai-agent-training/pec-training/usb-production-test-false-pass.html)

- **AI 交辦驗收挑戰 / AI Task Brief Challenge** · 三題練習，附五欄檢查表與可供其他網站使用的嵌入碼。Three practical scenarios, a copyable checklist, and an HTML embed. [繁中挑戰](https://mm7382.github.io/pec-ai-agent-training/ai-task-brief-challenge.html?utm_source=github&utm_medium=referral&utm_campaign=task_brief_challenge) · [English challenge](https://mm7382.github.io/pec-ai-agent-training/ai-task-brief-challenge.html?lang=en&utm_source=github&utm_medium=referral&utm_campaign=task_brief_challenge)

- **AI 任務交辦產生器 / AI Task Brief Builder** · 填寫目標、背景、來源、限制與驗收條件，複製 Markdown 交辦。Create a five-field brief for a coding agent and copy it as Markdown. [繁中工具](https://mm7382.github.io/pec-ai-agent-training/ai-task-brief.html?lang=zh-Hant&utm_source=github&utm_medium=referral&utm_campaign=training_readme) · [English tool](https://mm7382.github.io/pec-ai-agent-training/ai-task-brief-en.html?utm_source=github&utm_medium=referral&utm_campaign=training_readme) · [繁中範例](https://mm7382.github.io/pec-ai-agent-training/journal-ai-task-brief-example.html?utm_source=github&utm_medium=referral&utm_campaign=training_readme) · [English example](https://mm7382.github.io/pec-ai-agent-training/journal-ai-task-brief-example-en.html?utm_source=github&utm_medium=referral&utm_campaign=training_readme)

- **AI Agent 實作工具包 / AI Agent Workflow Kit** · 三份可下載的 Markdown 範本：任務摘要、程式碼審查、共用記憶。Three downloadable templates for scoping, review, and shared memory. [繁中](https://mm7382.github.io/pec-ai-agent-training/ai-agent-workflow-kit.html) · [English](https://mm7382.github.io/pec-ai-agent-training/ai-agent-workflow-kit.html#english)

- **跨 Agent 共用記憶 / Shared memory for Claude Code and Codex** · 可直接複製的 Markdown 筆記格式，附三項驗收檢查。A copyable Markdown note and three checks for a human-reviewed memory workflow. [繁中範本](https://mm7382.github.io/pec-ai-agent-training/journal-one-brain-many-agents.html#shared-memory-template-zh) · [English template](https://mm7382.github.io/pec-ai-agent-training/journal-one-brain-many-agents-deep-dive.html#reviewed-memory-template)

- **Claude Code × Codex 驗收模板 / AI code review template**：每張工單填寫驗收條件與測試證據，交給另一個 Agent 獨立審查。Copy the bilingual handoff and review template. [打開模板 / Open the template](https://mm7382.github.io/pec-ai-agent-training/journal-claude-code-writes-codex-reviews.html#review-template)

- **AI Agent 教材 / AI agent learning**：從工具入門到能驗收的工作流程。Start with the tools and build toward workflows you can test. [繁中](https://mm7382.github.io/pec-ai-agent-training/learning.html?lang=zh-Hant&utm_source=github&utm_medium=referral&utm_campaign=training_readme) · [English](https://mm7382.github.io/pec-ai-agent-training/learning.html?lang=en&utm_source=github&utm_medium=referral&utm_campaign=training_readme)
- **AI 自主世界 / Autonomous AI Worlds**：從公開存檔看角色如何生活、分工與建造。Explore how AI characters live, coordinate, and build through published snapshots. [繁中](https://mm7382.github.io/pec-ai-agent-training/worlds.html?lang=zh-Hant&utm_source=github&utm_medium=referral&utm_campaign=training_readme) · [English](https://mm7382.github.io/pec-ai-agent-training/worlds.html?lang=en&utm_source=github&utm_medium=referral&utm_campaign=training_readme) · [雅特蘭提斯回放 / Atlantis replay (繁中)](https://mm7382.github.io/ai-world/atlantis/?utm_source=github&utm_medium=referral&utm_campaign=training_readme#settlement-record)
- **伊甸園決策回放 / Eden decision replay**：先猜 AI 居民遇到路障、缺木材和喝不到水時會怎麼做，再對照模擬存檔。Try three decisions, then compare your answers with the saved run. [繁中](https://mm7382.github.io/pec-ai-agent-training/eden-decision-replay.html?utm_source=github&utm_medium=referral&utm_campaign=training_readme) · [English](https://mm7382.github.io/pec-ai-agent-training/eden-decision-replay-en.html?utm_source=github&utm_medium=referral&utm_campaign=training_readme)
- **小鵬 IRON 觀後感 / XPENG IRON review**：從實機展示談觸覺、平衡與離線能力。An engineering review of touch, balance, and what the live demo did or didn’t prove. [繁中](https://mm7382.github.io/pec-ai-agent-training/journal-xpeng-iron-review.html?lang=zh-Hant&utm_source=github&utm_medium=referral&utm_campaign=training_readme) · [English](https://mm7382.github.io/pec-ai-agent-training/journal-xpeng-iron-review.html?lang=en&utm_source=github&utm_medium=referral&utm_campaign=training_readme)

- **易見 2027 年度易經指南 / YiJian 2027 I Ching guide**：看臨卦主題的指南預覽，或從易經互動課入門。Preview the annual guide or start with interactive I Ching lessons. [繁中](https://mm7382.github.io/pec-ai-agent-training/yijian-app.html?lang=zh-Hant&utm_source=github&utm_medium=referral&utm_campaign=training_readme) · [English](https://mm7382.github.io/pec-ai-agent-training/yijian-app.html?lang=en&utm_source=github&utm_medium=referral&utm_campaign=training_readme)

[![AI 世界的文明起源測試畫面：地圖與事件紀錄 / AI world test snapshot showing the map and event log](https://mm7382.github.io/pec-ai-agent-training/assets/journal/ai-world-nov20-origin-current.webp)](https://mm7382.github.io/pec-ai-agent-training/worlds.html?lang=zh-Hant&utm_source=github&utm_medium=referral&utm_campaign=training_readme)

*文明起源測試的存檔畫面 / Saved view of the civilization-origin experiment.*

[閱讀網站：AI Agent 導入與工作流程設計](https://mm7382.github.io/pec-ai-agent-training/)

本站提供繁體中文 AI Agent 實作教材、工作流程設計方法與公開案例。需要評估團隊工作是否適合導入 AI Agent，可先閱讀 [導入服務與合作方式](https://mm7382.github.io/pec-ai-agent-training/services.html) 和 [選擇導入顧問的檢查清單](https://mm7382.github.io/pec-ai-agent-training/choose-ai-agent-consultant.html)。
