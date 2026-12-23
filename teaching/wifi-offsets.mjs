// Does the router still pass if you miss the mark by a few centimetres?
// 路由器沒放準，原本達標的位置還能過關嗎？
// Run from the repository root with Node.js, no packages required.
// node teaching/wifi-offsets.mjs > offsets.csv
// Append --strict before the redirection to check the published 22 and 49.
// Both centres start from B in the offline planner. Keep focus on the canvas.
// Hold Shift for all arrow presses. Reset to B before the second trial.
// 離線版每次先選 B，讓焦點留在圖面，按住 Shift 再按下列方向鍵。
// https://mm7382.github.io/pec-ai-agent-training/wifi-lab/guide.html#offline
// https://mm7382.github.io/pec-ai-agent-training/wifi-lab/guide-en.html#offline
import assert from 'node:assert/strict'
import {estimate, score} from '../wifi-lab/planner.mjs'

const centres = [
  {name: 'left13', x: 5496, y: 3000},           // ← 13
  {name: 'left6_down32', x: 5552, y: 3192}    // ← 6, ↓ 32
]
// Coordinates in mm from top left. Fixed laptop at (6400, 3000).
const walls = [{a: [0.5, 0], b: [0.5, 1], kind: 'concrete', mm: 150}]
const laptop = [0.8, 0.5]
const band = 1 // 5.18 GHz
const radius = 3 // Try 4 to enlarge the square. 每軸改為正負 4 公分再比較。
const totals = []
console.log('centre,dx_cm,dy_cm,x_mm,y_mm,laptop_dBm,points_at_least_minus65,pass')
for (const {name, x, y} of centres) {
  let passed = 0
  let tested = 0
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const X = x + 10 * dx
      const Y = y + 10 * dy
      const router = [X / 8000, Y / 6000]
      const db = estimate(router, laptop, 8, 6, walls, band).db
      const marks = []
      const room = score(router, 8, 6, walls, band, marks)
      assert.equal(room?.samples, 80)
      assert.equal(marks.length, 80)
      assert.ok(Number.isFinite(db))
      const points = marks.filter(m => m.pass).length
      // Apply both thresholds before rounding. 先判定，後顯示。
      const ok = db >= -30 && points >= 77
      tested++
      if (ok) passed++
      console.log([name, dx, dy, X, Y, db, points, Number(ok)].join(','))
    }
  }
  console.error(name, passed + '/' + tested)
  totals.push(passed)
}
// Discrete examples from a direct-path model. No probability distribution,
// continuous guarantee, field measurements or throughput estimates.
// 僅比較這些離散擺位。實際住家須現場量測。
if (process.argv.includes('--strict')) assert.deepEqual(totals, [22, 49])
