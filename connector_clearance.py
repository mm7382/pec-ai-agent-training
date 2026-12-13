"""Batch connector clearance check (mm). Python 3, no dependencies or uploads.

Run python3 connector_clearance.py --example > ports.csv
Edit the six dimensions for each rectangular opening, then run
python3 connector_clearance.py ports.csv > gaps.csv

Check a single row and see the geometry explained at
https://mm7382.github.io/pec-ai-agent-training/connector-offset-clearance-calculator.html

Use minimum openings, maximum plug envelopes and absolute worst-case offsets.
Positive gaps mean free space, zero means contact, negative means overlap.
This two-axis screen ignores rotation, corner radii, depth and cable bend.
"""
import csv
import sys
from decimal import Decimal, InvalidOperation

HEADER = "opening_w,opening_h,plug_w,plug_h,offset_x,offset_y"
EXAMPLE = """16,9,14.6,8.4,0.5,0.4
16,9.2,14.6,8.4,0.5,0.4
16,9.6,14.6,8.4,0.5,0.4"""


def gaps(row):
    if len(row) != 6:
        raise ValueError("expected six columns")
    values = [Decimal(cell.strip()) for cell in row]
    for i, value in enumerate(values):
        if not value.is_finite() or not 0 <= value <= 1000000:
            raise ValueError("dimension out of range")
        if i < 4 and not value:
            raise ValueError("opening and plug dimensions must be positive")
        if value != value.quantize(Decimal("0.001")):
            raise ValueError("use multiples of 0.001 mm")
    w, h, pw, ph, x, y = values
    return (w - pw) / 2 - x, (h - ph) / 2 - y


def main(path):
    if path == "--example":
        print(HEADER, EXAMPLE, sep="\n")
        return
    with open(path, newline="", encoding="utf-8-sig") as source:
        rows = csv.reader(source, strict=True)
        if next(rows, None) != HEADER.split(","):
            sys.exit("Expected header: " + HEADER)
        output = csv.writer(sys.stdout, lineterminator="\n")
        output.writerow(["record", "gap_x_mm", "gap_y_mm", "tightest_edge"])
        for number, row in enumerate(rows, 1):
            try:
                gx, gy = gaps(row)
            except (ValueError, InvalidOperation) as error:
                sys.exit(f"Invalid record {number}: {error}")
            gap = min(gx, gy)
            state = "overlap" if gap < 0 else "touch" if gap == 0 else "free"
            output.writerow([number, format(gx, "f"), format(gy, "f"), state])


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("Usage: python3 connector_clearance.py --example | FILE.csv")
    main(sys.argv[1])
