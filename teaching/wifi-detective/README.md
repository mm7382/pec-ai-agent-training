# Can one Wi-Fi reading locate the router?
## 只看一次收訊，猜得出路由器放哪裡嗎？

A laptop reads **−46.5 dBm**. The TV console predicts −46.1 and the coffee table −46.6. Is the closer match enough to tell? Make a guess, then try the same two locations at a different seat.

筆電顯示 **−46.5 dBm**。電視櫃右側預測 −46.1，茶几預測 −46.6。比較接近就能確定嗎？先猜一次，再換個座位比較相同的兩個位置。

**Rule · 規則**  Each card uses one simulated seat. Allow **±1.0 dB** around each displayed prediction, including the endpoints. Which predictions could explain the reading? Choose **A / B / both / neither**. Use the one-decimal numbers on the card.

每題只看一個座位。用題目顯示的一位小數計算，預測值與讀值相差 **1.0 dB 以內，含 1.0** 就保留。請選 **A、B、兩者皆可、兩者皆不符**。

[Try the room](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/?lang=en) · [直接操作客廳](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/?lang=zh-Hant) · [Anki download / 下載題卡](#anki)

## Questions

Write down your six choices. To check a prediction, open A or B in the simulator and compare the signal at the seat named on the card. Use [the answer key](#answers) after card 06.

先寫下六題各自的選擇。點各題下方的 A 或 B，進入模擬客廳核對指定座位的收訊。做完第六題再看[解答](#answers)。

### 01  ·  5 GHz  ·  P3  ·  −46.5 dBm

A  Right console / 電視櫃右  −46.1 dBm  
B  Coffee table / 茶几  −46.6 dBm

[A · EN](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/?lang=en#seat-5-1-3) · [A · 繁中](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/?lang=zh-Hant#seat-5-1-3) · [B · EN](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/?lang=en#seat-5-2-3) · [B · 繁中](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/?lang=zh-Hant#seat-5-2-3)

### 02  ·  5 GHz  ·  P1  ·  −34.0 dBm

A  Right console / 電視櫃右  −41.4 dBm  
B  Coffee table / 茶几  −33.6 dBm

[A · EN](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/?lang=en#seat-5-1-1) · [A · 繁中](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/?lang=zh-Hant#seat-5-1-1) · [B · EN](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/?lang=en#seat-5-2-1) · [B · 繁中](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/?lang=zh-Hant#seat-5-2-1)

### 03  ·  5 GHz  ·  P2  ·  −39.2 dBm

A  Left console / 電視櫃左  −40.5 dBm  
B  Right console / 電視櫃右  −40.1 dBm

[A · EN](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/?lang=en#seat-5-0-2) · [A · 繁中](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/?lang=zh-Hant#seat-5-0-2) · [B · EN](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/?lang=en#seat-5-1-2) · [B · 繁中](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/?lang=zh-Hant#seat-5-1-2)

### 04  ·  2.4 GHz  ·  P5  ·  −30.6 dBm

A  Right console / 電視櫃右  −30.3 dBm  
B  Bookcase / 書櫃頂  −30.1 dBm

[A · EN](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/?lang=en#seat-2.4-1-5) · [A · 繁中](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/?lang=zh-Hant#seat-2.4-1-5) · [B · EN](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/?lang=en#seat-2.4-4-5) · [B · 繁中](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/?lang=zh-Hant#seat-2.4-4-5)

### 05  ·  2.4 GHz  ·  P4  ·  −36.3 dBm

A  Right console / 電視櫃右  −35.3 dBm  
B  Bookcase / 書櫃頂  −45.0 dBm

[A · EN](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/?lang=en#seat-2.4-1-4) · [A · 繁中](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/?lang=zh-Hant#seat-2.4-1-4) · [B · EN](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/?lang=en#seat-2.4-4-4) · [B · 繁中](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/?lang=zh-Hant#seat-2.4-4-4)

### 06  ·  2.4 GHz  ·  P3  ·  −28.0 dBm

A  Coffee table / 茶几  −39.5 dBm  
B  Right desk / 書桌右  −17.2 dBm

[A · EN](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/?lang=en#seat-2.4-2-3) · [A · 繁中](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/?lang=zh-Hant#seat-2.4-2-3) · [B · EN](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/?lang=en#seat-2.4-3-3) · [B · 繁中](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/?lang=zh-Hant#seat-2.4-3-3)

---

**Before you check / 對答案前**

Which pair of seats would you show someone who thinks the closest prediction always wins? Explain your choice using the two errors on each card.

如果同學堅持「最接近的就一定是答案」，你會請他比較哪兩個座位？用每題 A、B 的誤差說明理由。

## Answers

<details>
<summary>01 · P3 · −46.5 dBm · Check / 揭曉</summary>

**Both / 兩者皆可  ·  |ΔA| = 0.4 dB  ·  |ΔB| = 0.1 dB**

The nearer prediction is B, but A also fits. Try P1 next. / B 較接近，但 A 也符合。下一題改看 P1。

</details>

<details>
<summary>02 · P1 · −34.0 dBm · Check / 揭曉</summary>

**B only / 只有 B  ·  |ΔA| = 7.4 dB  ·  |ΔB| = 0.4 dB**

At P1 these two predictions are 7.8 dB apart. / P1 的兩個預測相差 7.8 dB，可以分辨。

</details>

<details>
<summary>03 · P2 · −39.2 dBm · Check / 揭曉</summary>

**B only / 只有 B  ·  |ΔA| = 1.3 dB  ·  |ΔB| = 0.9 dB**

B fits by 0.1 dB inside the limit. / B 的誤差比上限少 0.1 dB。

</details>

<details>
<summary>04 · P5 · −30.6 dBm · Check / 揭曉</summary>

**Both / 兩者皆可  ·  |ΔA| = 0.3 dB  ·  |ΔB| = 0.5 dB**

These readings overlap. Would P4 help? / 兩者範圍重疊，換到 P4 有用嗎？

</details>

<details>
<summary>05 · P4 · −36.3 dBm · Check / 揭曉</summary>

**A only / 只有 A  ·  |ΔA| = 1.0 dB  ·  |ΔB| = 8.7 dB**

A is exactly on the boundary. / A 剛好在允許範圍的邊界。

</details>

<details>
<summary>06 · P3 · −28.0 dBm · Check / 揭曉</summary>

**Neither / 兩者皆不符  ·  |ΔA| = 11.5 dB  ·  |ΔB| = 10.8 dB**

Check the band, the seat and the candidate list before choosing. / 先核對頻段、座位和候選位置，別硬選一個。

</details>

[Back to all six questions / 回到六題](#questions)

## Anki

[Download the bilingual deck / 下載雙語牌組（.apkg）](https://mm7382.github.io/pec-ai-agent-training/teaching/wifi-detective/WiFi-Detective.apkg)

**AnkiDroid or Anki desktop** — Open the downloaded file in Anki and confirm the import. Look for **Wi-Fi Detective • 收訊推理**. Try a card offline, then tap A or B on the answer side to open that seat in the simulator when online.

**AnkiDroid 或 Anki 電腦版**　下載後用 Anki 開檔，確認匯入，再選「Wi-Fi Detective • 收訊推理」。六題都能離線練習。連網時，點答案面的 A 或 B 就能到該座位驗算。

Use only one format. If you already imported the text file, keep it and skip the deck to avoid duplicate cards.

兩種格式擇一。已匯入文字檔就沿用原本的卡片，不必再匯入牌組，以免重複。

### Desktop text option / 電腦版文字檔

[Save the six bilingual cards as UTF-8 text / 另存六張雙語題卡](https://raw.githubusercontent.com/mm7382/pec-ai-agent-training/main/teaching/wifi-detective/cards.txt)

In Anki desktop, use **File → Import** with a new deck, Basic note type, tab separator and HTML enabled. Preview two fields, Front and Back. Skip existing notes if importing again. Cards work offline. Only the optional room links need a connection.

用 Anki 桌面版建立空白牌組，選「檔案 → 匯入」，選基本型、Tab 分隔、允許 HTML。預覽正反面兩欄，重匯時略過已存在筆記。離線可練習，只有開啟模擬器需要網路。

**Tomorrow / 隔天再試** — Hide the answers. For cards 4 and 5, decide which seat separates the two possible locations even before taking a reading. Explain why a gap of exactly 2 dB still leaves one possible tie.

遮住答案，比較第 4、5 題。還沒看讀值前，哪個座位就能確保分辨這兩個位置？若兩個預測剛好相差 2 dB，為什麼還是可能分不出來？

<details><summary>Teacher key / 教師解答</summary>

P4. The gap is 9.7 dB, greater than the two 1 dB allowances combined. At exactly 2 dB, the midpoint belongs to both intervals.

P4。兩個預測相差 9.7 dB，大於兩邊容許誤差之和。若剛好差 2 dB，中點同時落在兩個區間內。

</details>

[Model data / 模擬原始值](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/router-seats.csv) · Original = left console / 初始位置為電視櫃左。The readings and tolerance are invented for this exercise. The model predicts signal strength only. 題目讀值與誤差是假設值，不能據此推算住家網速或實際位置。
