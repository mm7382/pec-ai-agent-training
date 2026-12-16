<!--
author: Future Lab
language: en
version: 1.0.0
mode: Textbook
comment: Three router positions, two requirements and one decision. A five-minute Wi-Fi investigation.
-->

# Which router spot passes both tests?

**5 minutes · 兩個條件，哪個位置能過關？**

A laptop near the wall has a strong signal. What does that tell us about the other side of the room? Before looking at the heatmaps, pick a spot for the router. Near the right wall (A), farther inward (B), or near the partition (C)?

These are the two rules for this exercise. They are invented for the class.

- Laptop power must be **at least −30 dBm**. A less negative number is stronger.
- **At least 95%** of 80 sample points must reach −65 dBm.

筆電至少要有 −30 dBm，全室 80 個取樣點中，至少 95% 要達到 −65 dBm。先猜 A、B 或 C，再看熱圖。這兩項是練習條件。

## 1. Set a target

How many points can fall short? 最多允許幾個點未達標？

[( )] 0
[(X)] 4
[( )] 5

## 2. Inspect the room

Switch between A, B and C. Record the laptop power and the count for each. The white ring marks the router. The orange dot marks the laptop.

切換三個擺位，記下筆電功率與達標點數。白圈是路由器，橘點是筆電。

<iframe title="Three simulated Wi-Fi heatmaps" src="https://mm7382.github.io/pec-ai-agent-training/teaching/wifi-coverage.html" width="100%" height="650" loading="lazy" referrerpolicy="no-referrer"></iframe>

[Open the heatmaps](https://mm7382.github.io/pec-ai-agent-training/teaching/wifi-coverage.html) · [繁中熱圖](https://mm7382.github.io/pec-ai-agent-training/teaching/wifi-coverage.html#zh)

| Spot | Laptop (dBm) | Points reaching −65 dBm |
| ---- | -----------: | ----------------------: |
| A    |        −28.8 |                 60 / 80 |
| B    |        −28.8 |                 76 / 80 |
| C    |        −34.8 |                 80 / 80 |

Which spot meets both rules? 哪個位置同時達標？

[( )] A
[(X)] B
[( )] C

## 3. Change one rule

Now require **96%** coverage. Keep the laptop requirement at −30 dBm. Which positions still qualify?

只把門檻改成 96%，筆電的要求不變。還有符合的位置嗎？

[( )] B
[( )] C
[(X)] None of the three / 三個都不行

## 4. Check your reasoning

- **95%** means 76 of 80. Four misses are allowed. A misses 20. B misses four and clears the laptop threshold. C covers every point but misses the laptop target by 4.8 dB.
- **96%** requires at least 77 points because 76.8 must round up. B is one short. Even C still fails the laptop rule.

95% 只需 76 點，B 剛好達標。96% 要 77 點，B 少一點。C 的全室點數最高，筆電卻差 4.8 dB。

[Try a fourth position in the Wi-Fi planner](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/?lang=en&mode=plan) · [繁中規劃器](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/?lang=zh-Hant&mode=plan)

Use the heatmap's reproduction notes to set up the same 8 × 6 m room, 5 GHz band and 150 mm concrete partition. Move only the router. Can you meet the stricter target? Use the sample room and compare on paper.

按熱圖下方說明重建範例房間，只移動路由器。試著達到較嚴格的門檻。請勿上傳私人平面圖。

The model estimates direct-path power at 5.18 GHz. Sample counts do not measure floor area, network speed or real coverage. Validate actual rooms on site.

這是直達路徑模擬。取樣點比例不能直接當作坪數比例、網速或實測涵蓋率。
