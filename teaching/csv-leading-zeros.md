# AI Task Brief

## Goal and deliverable

**Can your CSV importer tell `007` from `7`?** Write a Python 3 function called `totals(text)` that adds quantities by exact part ID. Return a dictionary with string keys and integer totals. Hand in the function and the output of the tests below.

## Context

A repair shop has three blue clips in bin `007` and five red clips in bin `7`. An import shows eight clips in one bin. The grand total looks right. Which check would catch the mistake before someone picks the wrong part?

For a ten-minute pair exercise, one person predicts the result and the other reviews the code. Swap roles after the first run. No AI account is needed.

## Sources

Use only these fictional rows. The first row is the header.

```csv
part_id,label,qty
007,"Clip, blue",2
7,Clip red,5
007,"Clip, blue",1
```

Run this starter in a local Python 3 file. It contains a deliberate bug. Predict both printed dictionaries before running it. Change only the function to make the checks pass.

```python
import csv
import io

def totals(text):
    result = {}
    for row in csv.DictReader(io.StringIO(text, newline="")):
        key = str(int(row["part_id"]))
        result[key] = result.get(key, 0) + int(row["qty"])
    return result

batch = 'part_id,label,qty\n007,"Clip, blue",2\n7,Clip red,5\n007,"Clip, blue",1\n'
actual = totals(batch)
print(actual)
print({"007": 3, "7": 5})
assert sum(actual.values()) == 8
assert actual == {"007": 3, "7": 5}
assert totals("part_id,label,qty\n") == {}
assert totals(batch + "07,Clip green,0\n") == {"007": 3, "7": 5, "07": 0}
print("All four checks passed")
```

## Boundaries

Use the Python standard library. Assume well-formed CSV with a header, nonempty digit strings for IDs and nonnegative whole numbers for quantities. Keep IDs exactly as given, including every leading zero. A quoted label may contain a comma. Keep zero-stock bins in the result. Leave the test data and expected values unchanged. Run Python with assertions enabled.

## Acceptance criteria

- Explain why checking the total alone misses the bug. Show the failing dictionary and the corrected result.
- Pass all four checks. For a hint, compare the text returned by the CSV reader with the value after the two conversions on the key line.
- **Next class** — append `0007,Clip black,4` as a new row of the original batch. Write a fifth assertion that checks the entire dictionary before running it. Trade tests with another pair.

**Save and resume** — Use GitHub’s **Download raw file** for this Markdown file. Choose **Open .md** in [Future Lab’s AI Task Brief Builder](https://mm7382.github.io/pec-ai-agent-training/ai-task-brief-en.html). Add your fifth check to the last field, download the revised brief and reopen it next class. Keep the five headings in order. The editor reads the file locally. Run Python separately.

**教師提示** — 先讓學生說明為什麼總數 8 正確，出庫卻會拿錯料。下次上課再用 [繁中交辦工具](https://mm7382.github.io/pec-ai-agent-training/ai-task-brief.html) 開啟先前存下的檔案，互換第五個測試。切換介面語言會改變欄位標題，保留原本填寫的內容。
