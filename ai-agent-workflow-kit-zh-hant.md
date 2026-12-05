# AI Agent 實作工具包

https://mm7382.github.io/pec-ai-agent-training/ai-agent-workflow-kit.html

## 任務摘要

- 目標：要交付什麼，會用它做哪個決策？
- 背景：接手者需要知道的狀況與限制。
- 素材：指定資料來源，並標出不可使用的來源。
- 邊界：哪些不能改、不能推論或不能對外承諾？
- 完成定義：交付格式、驗收證據，及需要停下來請人確認的條件。

## 獨立程式碼審查

```text
工單與預期行為：
基準 commit → 待審 commit：
變更檔案或 diff：

驗收條件：
- [ ] 主要案例的預期結果：
- [ ] 對照案例的預期結果：
- [ ] 必須保留的既有行為：

實作者提供的證據（指令、結果、尚未涵蓋的範圍）：

審查者僅讀取指定 commit，逐項回覆：
通過：指出驗收證據。
未通過：附檔案與行號、缺陷類型、重新通過的具體條件。
待確認：列出缺少的證據或待決事項。
修正後複查受影響的條件與依賴。
```

## 審核式共用記憶

把範例內容換成可分享的實際決策。核對來源和生效日後，標記為 approved 並記錄審核人。

```markdown
---
id: choose-report-format
status: proposed
source: docs/decisions/reporting.md
validFrom: 2026-12-05
supersedes:
reviewedBy:
---
# 決策
每週報告使用 Markdown，方便在 Git 裡比對改動。

# 依據
查閱 docs/decisions/reporting.md 裡的團隊決策紀錄。

# 何時重審
團隊需要直接在共用文件上留言時。
```

- [ ] 兩個 Agent 都引用同一筆已核准的決策。
- [ ] 放入相反的新草稿，審核前仍沿用原決策。
- [ ] 缺少已核准紀錄時，兩個 Agent 都說查不到。
