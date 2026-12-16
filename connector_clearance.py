"""Batch connector clearance check (mm). Python 3, no dependencies or uploads.

Run python3 connector_clearance.py --example -o ports.csv
Edit the six dimensions for each rectangular opening, then run
python3 connector_clearance.py ports.csv -o gaps.csv

Use a new output name for each run. Omit -o to print to stdout.
The shell operator > can truncate a file before Python starts.

Try changing opening_w in row 3 from 16 to 1__6 in a copy of the example.
The script must reject that row and leave no output. Compare in the browser at
https://mm7382.github.io/pec-ai-agent-training/connector-offset-clearance-calculator.html#batch-python

Use minimum openings, maximum plug envelopes and absolute worst-case offsets.
Positive gaps mean free space, zero means contact, negative means overlap.
This two-axis screen ignores rotation, corner radii, depth and cable bend.
"""
import csv
import shutil
import tempfile
import sys
from decimal import Decimal, InvalidOperation

HEADER = "opening_w,opening_h,plug_w,plug_h,offset_x,offset_y"
EXAMPLE = """16,9,14.6,8.4,0.5,0.4
16,9.2,14.6,8.4,0.5,0.4
16,9.6,14.6,8.4,0.5,0.4"""


def gaps(row):
    if len(row) != 6:
        raise ValueError("expected six columns")
    values = []
    for i, cell in enumerate(row):
        field = HEADER.split(",")[i]
        # Decimal silently removes underscores even in malformed input like 1__6.
        if "_" in cell:
            raise ValueError(f"{field}: underscores are not allowed, check the drawing")
        try:
            value = Decimal(cell.strip())
        except InvalidOperation:
            raise ValueError(f"{field}: enter a number") from None
        values.append(value)
        if not value.is_finite() or not 0 <= value <= 1000000:
            raise ValueError(f"{field}: dimension out of range")
        if i < 4 and not value:
            raise ValueError(f"{field}: opening and plug dimensions must be positive")
        if value != value.quantize(Decimal("0.001")):
            raise ValueError(f"{field}: use multiples of 0.001 mm")
    w, h, pw, ph, x, y = values
    return (w - pw) / 2 - x, (h - ph) / 2 - y


def prepare(path, staged):
    if path == "--example":
        print(HEADER, EXAMPLE, sep="\n", file=staged)
        return
    with open(path, newline="", encoding="utf-8-sig") as source:
        rows = csv.reader(source, strict=True)
        if next(rows, None) != HEADER.split(","):
            sys.exit("Expected header: " + HEADER)
        output = csv.writer(staged, lineterminator="\n")
        output.writerow(["record", "gap_x_mm", "gap_y_mm", "tightest_edge"])
        number = 0
        for number, row in enumerate(rows, 1):
            try:
                gx, gy = gaps(row)
            except (ValueError, InvalidOperation) as error:
                sys.exit(f"Invalid record {number}: {error}")
            gap = min(gx, gy)
            state = "overlap" if gap < 0 else "touch" if gap == 0 else "free"
            output.writerow([number, format(gx, "f"), format(gy, "f"), state])
        if not number:
            sys.exit("Expected at least one data row under the header.")


def main(path, destination=None):
    # Stage the full batch so a late validation error cannot publish a prefix.
    with tempfile.SpooledTemporaryFile(max_size=1024 * 1024, mode="w+",
                                       newline="", encoding="utf-8") as staged:
        prepare(path, staged)
        staged.seek(0)
        if destination is None:
            shutil.copyfileobj(staged, sys.stdout)
        else:
            with open(destination, "x", newline="", encoding="utf-8") as output:
                shutil.copyfileobj(staged, output)


if __name__ == "__main__":
    if len(sys.argv) != 2 and not (len(sys.argv) == 4 and sys.argv[2] == "-o"):
        sys.exit("Usage: python3 connector_clearance.py (--example | FILE.csv) [-o NEW.csv]")
    try:
        main(sys.argv[1], sys.argv[3] if len(sys.argv) == 4 else None)
    except FileExistsError:
        sys.exit("Output already exists. Choose a new filename after -o.")
    except (OSError, csv.Error, UnicodeError) as error:
        sys.exit(f"CSV error: {error}")
