# Wi-Fi Signal Lab ｜ Wi-Fi 互動實驗室

[Open the room](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/?lang=en) · [開啟模擬客廳](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/?lang=zh-Hant) · [Class worksheet](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/guide-en.html#classroom) · [課堂學習單](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/guide.html#classroom)

Move the router in a browser and compare estimated signal strength. No installation or account needed.  
在瀏覽器裡移動路由器，比較不同位置的模擬收訊。免安裝、免登入。

## One router, two seating arrangements

One person works at the desk (P3). The other switches between the window chair (P4) and the front right of the room (P5). You can put the router in one of five places and leave it there. Which would you pick?

1. Compare [P3 + P4](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/guide-en.html#seats-5-34) with [P3 + P5](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/guide-en.html#seats-5-35) at 5 GHz. Each pair gets the lower of its two readings. A less negative value means a stronger signal.
2. If you want the highest possible minimum, [select all three seats](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/guide-en.html#seats-5-345). The **right console** wins. Even its weakest seat gets −46.07 dBm.
3. If you want each pair to stay close to **its own best**, the **right desk** wins. The larger of its two shortfalls is 5.05 dB. At the right console, the P3 + P5 pair gives up 8.57 dB compared with the bookcase.

Check the trade-off in the room. With the router on the right desk, switch from [P4 at the window](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/?lang=en#seat-5-3-4) to [P5 at the front right](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/?lang=en#seat-5-3-5). Each link opens one receiver.

## 一人換座位，路由器固定放哪裡？

一人固定坐書桌 P3，另一人在窗邊單椅 P4 和客廳右前方 P5 之間換位。路由器只能從五個位置選一個。你會把它放哪裡？

1. 在 5 GHz 下比較 [P3＋P4](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/guide.html#seats-5-34) 和 [P3＋P5](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/guide.html#seats-5-35)。每組都看收訊較弱的那一席。負數越接近零，收訊越強。
2. 想把最差的收訊拉高，就[一起選取三席](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/guide.html#seats-5-345)。**電視櫃右**勝出，最弱一席仍有 −46.07 dBm。
3. 想讓兩組各自少犧牲一點，就選**書桌右**。兩組跟各自最佳值的差距，較大的是 5.05 dB。若選電視櫃右，P3＋P5 這組比放書櫃頂少了 8.57 dB。

把路由器留在書桌右，分別查看[窗邊 P4](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/?lang=zh-Hant#seat-5-3-4) 和[右前方 P5](https://mm7382.github.io/pec-ai-agent-training/wifi-lab/?lang=zh-Hant#seat-5-3-5)。每個連結只顯示一個接收點。

## Check the numbers ｜ 逐列驗算

| Router 路由器 | P3 + P4 (dBm) | P3 + P5 (dBm) | Minimum 最低值 (dBm) ↑ | Largest shortfall 最大落差 (dB) ↓ |
|---|---:|---:|---:|---:|
| Original 電視櫃左 | −49.17 | −49.17 | −49.17 | 11.67 |
| Right console 電視櫃右 | −46.07 | −46.07 | **−46.07** | 8.57 |
| Coffee table 茶几 | −46.60 | −46.60 | −46.60 | 9.10 |
| Right desk 書桌右 | −49.68 | −42.55 | −49.68 | **5.05** |
| Bookcase 書櫃頂 | −52.85 | −37.50 | −52.85 | 6.79 |

For each pair, subtract its score from the best in that column. Keep the larger difference. Round only at the end.  
每組用該欄最高分減去該列分數，取兩個差值中較大的數字，最後才四捨五入。

Run this Python 3.6+ example beside [router-seats.csv](router-seats.csv). Change `"5"` to `"2.4"` to test the other band.  
將下列 Python 3.6 以上版本的程式和 CSV 放在同一目錄執行。把 `"5"` 換成 `"2.4"`，看看兩種選法是否仍給出不同答案。

```python
import csv
with open("router-seats.csv", encoding="utf-8") as f:
    rows = [r for r in csv.DictReader(f) if r["Band_GHz"] == "5"]

def pair(row, seat):
    return min(float(row["P3_dBm"]), float(row[f"P{seat}_dBm"]))

best = {s: max(pair(r, s) for r in rows) for s in (4, 5)}
for r in rows:
    a, b = pair(r, 4), pair(r, 5)
    loss = max(best[4] - a, best[5] - b)
    print(r["Router"], f"{a:.2f} {b:.2f} {min(a,b):.2f} {loss:.2f}")
```

[Room model 客廳模型](radio.mjs) · [Seat ranking 座位排名](seats.mjs)

These are simulated readings in one example room. The model does not measure your network or predict the quality of two simultaneous video calls.  
這些數值來自同一間範例客廳的模擬。模型無法量測家中網路，也無法預測兩人同時視訊的品質。
