# AI 交辦驗收練習 / AI task brief workshop

適合 2–4 人，10 分鐘。不需要登入或使用付費工具。

1. **2 分鐘｜找出問題。** 看這句交辦：「幫我把報名頁改善一下，做完回報。」每人先寫一個事後無法判定的地方。
2. **3 分鐘｜改寫。** 已知手機送出表單後沒有回饋。可使用現有報名頁和測試資料。保留必填欄位與桌面樣式。一起寫出目標、背景、資料來源、限制、驗收條件。
3. **3 分鐘｜互相驗收。** 交換交辦，由另一人回答：用哪個畫面寬度？成功時應該看到什麼？送出失敗時應該看到什麼？如果不能回答，請作者補清楚。
4. **2 分鐘｜核對。** 成品可以寫成：「用 390px 寬度和有效測試資料送出，顯示完成訊息且保留原必填欄位；模擬送出失敗時，顯示可重試訊息並保留輸入。再核對原桌面樣式。」請把尚未驗證的項目標成「待驗證」。

### 換手時試試看

在[任務交辦產生器](https://mm7382.github.io/pec-ai-agent-training/ai-task-brief.html)填好前四欄，將下方三行貼進「驗收條件」，保留縮排。下載 `ai-task-brief.md`，讓同伴在空白頁按「開啟 .md」接手。只用虛構資料。

```text
    390px，填妥必填欄位後送出
        成功 → 顯示完成訊息
        失敗 → 顯示重試按鈕
```

**找反例。** 如果畫面出現重試按鈕，填好的資料卻全消失，上面的檢查能抓到嗎？請同伴在失敗那行補上「所有輸入值維持不變」，另存一份，對照兩版能驗出什麼差異。

延伸：[打開三題互動挑戰與五欄檢查表](https://mm7382.github.io/pec-ai-agent-training/ai-task-brief-challenge.html?utm_source=handout&utm_medium=referral&utm_campaign=task_brief_challenge)。

## English

For 2–4 people, about 10 minutes. No account or paid tools required.

1. **2 minutes | Spot the gap.** Read this brief: “Improve the registration page and report back.” Each person names one thing they would be unable to verify afterward.
2. **3 minutes | Rewrite.** On mobile, submitting the form gives no feedback. You can use the existing registration page and test data. Keep its required fields and desktop styling. Write the goal, context, sources, boundaries and acceptance checks.
3. **3 minutes | Swap and review.** A reviewer answers: Which viewport do we use? What must appear after a successful submission? What must appear after a failed one? Ask the writer to make anything unresolved explicit.
4. **2 minutes | Compare.** A checkable version might be: “At 390px, submit valid test data and confirm that a success message appears and existing required fields are preserved. Simulate a failed submission and confirm that the page offers a retry without clearing the form. Check the existing desktop styling.” Mark unchecked items as pending.

### Try a file handoff

Fill the first four fields in the [AI Task Brief Builder](https://mm7382.github.io/pec-ai-agent-training/ai-task-brief-en.html). Paste these three lines into **Acceptance criteria**, keeping the indentation. Download `ai-task-brief.md`. Have your partner choose **Open .md** in a fresh copy of the builder. Use fictional data only.

```text
    Submit valid data at 390px
        Success → Show a confirmation
        Failure → Show a retry button
```

**Find a counterexample.** The retry button appears, but the form clears every field. Would these checks catch that? Have your partner add “Keep every entered value” to the failure line. Save a second copy. Which version catches the bug?

Practice next: [open the three-question challenge and five-part checklist](https://mm7382.github.io/pec-ai-agent-training/ai-task-brief-challenge.html?lang=en&utm_source=handout&utm_medium=referral&utm_campaign=task_brief_challenge).

Source: [Future Lab](https://mm7382.github.io/pec-ai-agent-training/ai-task-brief-challenge.html). Keep the source link when passing the handout on.
