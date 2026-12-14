#!/usr/bin/env python3
"""USB port acceptance exercise / USB 埠驗收練習

Run: python3 usb_port_acceptance.py

The six observations and port labels in this exercise are synthetic.
The script uses no USB device, network, or production data. The example
test requires exactly one observation from the target port in a fresh run,
a matching test device, and a negotiated rate of at least 5000 Mb/s.
The port label stands for a stable physical-port mapping already verified
by the lab. Raw labels from different operating systems may not match.

以下六個案例使用合成資料。程式不讀 USB 裝置、網路或產線資料。
這個例子先確認本次測試只有一筆指定實體埠的紀錄，再查測試裝置
和協商速率。埠名須由測試人員先確認對應實體位置。

English: https://mm7382.github.io/pec-ai-agent-training/pec-training/usb-production-test-false-pass-en.html
繁體中文: https://mm7382.github.io/pec-ai-agent-training/pec-training/usb-production-test-false-pass.html
"""
from dataclasses import dataclass


@dataclass(frozen=True)
class Observation:
    run: str
    port: str
    device: str
    negotiated_mbps: int


def acceptance_reason(observations, *, run, port, device, minimum_mbps):
    """Return a stable reason code for this classroom fixture."""
    target = [row for row in observations if row.run == run and row.port == port]
    if not target:
        return "missing_current_port"
    if len(target) > 1:
        return "ambiguous_current_port"
    observation = target[0]
    if observation.device != device:
        return "wrong_device"
    if observation.negotiated_mbps < minimum_mbps:
        return "below_minimum_rate"
    return "pass"


def exercise():
    wrong_port = Observation("run-2", "socket-B", "known-test-unit", 5000)
    stale = Observation("run-1", "socket-A", "known-test-unit", 5000)
    correct = Observation("run-2", "socket-A", "known-test-unit", 5000)
    cases = (
        ("Empty target, neighbour ready / 空埠、鄰埠有裝置", (wrong_port,), "missing_current_port"),
        ("Previous run only / 只有上一輪紀錄", (stale,), "missing_current_port"),
        ("USB 2.0 link / 只協商到 USB 2.0", (Observation("run-2", "socket-A", "known-test-unit", 480),), "below_minimum_rate"),
        ("Wrong device / 指定埠插錯裝置", (Observation("run-2", "socket-A", "another-unit", 5000),), "wrong_device"),
        ("Conflicting rows / 本輪有重複紀錄", (correct, correct), "ambiguous_current_port"),
        ("Current target at 5 Gb/s / 本輪指定埠達 5 Gb/s", (wrong_port, correct), "pass"),
    )
    for label, observations, expected in cases:
        result = acceptance_reason(
            observations, run="run-2", port="socket-A",
            device="known-test-unit", minimum_mbps=5000,
        )
        if result != expected:
            raise AssertionError(f"{label}: expected {expected}, got {result}")
        print(f"{result:24} {label}")
    print(f"Verified {len(cases)} synthetic cases / 通過 {len(cases)} 筆合成案例")


if __name__ == "__main__":
    exercise()
