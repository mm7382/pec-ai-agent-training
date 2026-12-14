"""Compare round features in the Future Lab Sculta 0.4.6 tray exercise.
https://mm7382.github.io/pec-ai-agent-training/pec-training/learn-sculta-en.html

Python 3.8+, standard library. Reads only the supplied flat sample format.
No CAD kernel: this cannot check edge loops, depth, tolerances or assembly fit.
"""
import argparse
from collections import Counter
from decimal import Decimal
from pathlib import Path
import re


def reference():
    # Axis, perpendicular coordinates, radius (mm), face orientation.
    specs = []
    for x in (-42, 42):
        for y in (-30, 30):
            specs.extend([("Z", x, y, 3.5, "T"), ("Z", x, y, 1.5, "F")])
    for x in (-49, -21):
        for z in (5, 33):
            specs.append(("Y", x, z, Decimal("1.6"), "F"))
    specs.append(("Y", -35, 19, 13, "F"))
    return Counter(specs)


def cylinders(text):
    if not text.strip().endswith("END-ISO-10303-21;"):
        raise ValueError("missing STEP terminator")
    data = text.split("\nDATA;\n", 1)[1].split("\nENDSEC;", 1)[0]
    table = {}
    for line in data.splitlines():
        key, sep, value = line.partition("=")
        if not sep or key in table or not value.endswith(";"):
            raise ValueError("expected one unique entity per line")
        table[key] = value[:-1]
    if (table["#9"] != "(LENGTH_UNIT()NAMED_UNIT(*)SI_UNIT(.MILLI.,.METRE.))"
            or "GLOBAL_UNIT_ASSIGNED_CONTEXT((#9,#10,#11))" not in table["#13"]):
        raise ValueError("expected the sample millimetre context")

    def fields(key, kind):
        entity = table[key]
        prefix = kind + "('',"
        if not entity.startswith(prefix) or not entity.endswith(")"):
            raise ValueError("expected " + kind + " at " + key)
        return entity[len(prefix):-1]

    def vector(key, kind):
        raw = fields(key, kind)
        if not re.fullmatch(r"\(-?\d+\.?\d*,-?\d+\.?\d*,-?\d+\.?\d*\)", raw):
            raise ValueError("unsupported coordinates at " + key)
        return tuple(map(Decimal, raw[1:-1].split(",")))

    shells = [key for key, val in table.items() if val.startswith("CLOSED_SHELL(")]
    if len(shells) != 1:
        raise ValueError("expected one shell")
    faces = fields(shells[0], "CLOSED_SHELL").strip("()").split(",")
    used = set()
    for face in faces:
        _, surface, sense = fields(face, "ADVANCED_FACE").rsplit(",", 2)
        if table[surface].startswith("PLANE("):
            continue
        placement, radius = fields(surface, "CYLINDRICAL_SURFACE").split(",")
        point, direction, _ = fields(placement, "AXIS2_PLACEMENT_3D").split(",")
        x, y, z = vector(point, "CARTESIAN_POINT")
        axis = vector(direction, "DIRECTION")
        used.add(surface)
        # Moving along a cylinder's axis leaves the axis line unchanged.
        if axis in ((0, 0, 1), (0, 0, -1)):
            yield "Z", x, y, Decimal(radius), sense.strip(".")
        elif axis in ((0, 1, 0), (0, -1, 0)):
            yield "Y", x, z, Decimal(radius), sense.strip(".")
        else:
            raise ValueError("unexpected cylinder direction at " + direction)
    if used != {k for k, v in table.items() if v.startswith("CYLINDRICAL_SURFACE(")}:
        raise ValueError("unreferenced cylinder")


def report(actual):
    expected = reference()
    print("Round faces:", sum(actual.values()), "| Z uses XY, Y uses XZ (mm)")
    for label, rows in [("Missing", expected - actual), ("Unexpected", actual - expected)]:
        for axis, a, b, r, sense in rows.elements():
            print(f"{label}: {axis} at ({a:g}, {b:g}), radius {r:g}, sense {sense}")
    return actual == expected


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("file", type=Path, nargs="?", default=Path(__file__).with_name("tray.step"))
    parser.add_argument("--demo", action="store_true", help="shift one measured bore in memory")
    args = parser.parse_args()
    try:
        rows = list(cylinders(args.file.read_text(encoding="ascii")))
    except (OSError, ValueError, KeyError, IndexError, ArithmeticError) as error:
        parser.error(f"Unsupported sample: {error}")
    if not report(Counter(rows)):
        print("Mismatch. Check the model and the export.")
        return 1
    print("Reference pattern matches. Inspect the remaining features in CAD.")
    if args.demo:
        i = rows.index(("Z", -42, -30, 1.5, "F"))
        rows[i] = ("Z", -41, -30, 1.5, "F")
        print("DEMO: one bore moved 1 mm in memory. The file is unchanged.")
        if report(Counter(rows)):
            raise RuntimeError("Missed the simulated shift")
        print("Shift detected even though the face count stayed the same.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
