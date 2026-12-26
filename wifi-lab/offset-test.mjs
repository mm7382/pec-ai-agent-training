// Same two centres and coordinate system as teaching/wifi-offsets.mjs.
import { estimate, score } from './planner.mjs'

function sample(x, y) {
  const walls = [{ a: [0.5, 0], b: [0.5, 1], kind: 'concrete', mm: 150 }]
  const router = [x / 8000, y / 6000]
  const db = estimate(router, [0.8, 0.5], 8, 6, walls, 1).db
  const marks = []
  const room = score(router, 8, 6, walls, 1, marks)
  if (room?.samples !== 80 || marks.length !== 80 || !Number.isFinite(db)) {
    throw new Error('Check the sample layout')
  }
  const points = marks.filter(m => m.pass).length
  return { db, points, pass: db >= -30 && points >= 77 }
}

export function start(root) {
  const en = document.documentElement.lang === 'en'
  const t = (zh, english) => en ? english : zh
  const element = (tag, text = '', style = '') => {
    const node = document.createElement(tag)
    node.textContent = text
    if (style) node.className = style
    return node
  }
  const steps = [-3, -2, -1, 0, 1, 2, 3]
  const sets = [[5496, 3000], [5552, 3192]].map(([x, y]) =>
    steps.flatMap(dy => steps.map(dx => sample(x + dx * 10, y + dy * 10))))
  const controls = element('div', '', 'controls')
  const results = element('div', '', 'results')
  results.setAttribute('role', 'status')
  results.setAttribute('aria-atomic', 'true')
  function axis(title, negative, positive, initial) {
    const label = element('label', title)
    const select = element('select')
    for (const n of steps) {
      const direction = n < 0 ? negative : n > 0 ? positive : ''
      select.add(new Option((direction + ' ' + Math.abs(n)).trim(), String(n)))
    }
    select.value = String(initial)
    select.onchange = render
    label.append(select)
    controls.append(label)
    return select
  }
  const dx = axis(t('左右（公分）', 'Across (cm)'), t('左', 'Left'), t('右', 'Right'), 1)
  const dy = axis(t('上下（公分）', 'Vertical (cm)'), t('上', 'Up'), t('下', 'Down'), 0)
  const reset = element('button', t('回到起點', 'Reset to centres'), 'btn')
  reset.type = 'button'
  reset.onclick = () => {
    dx.value = dy.value = '0'
    render()
  }
  controls.append(reset)
  const dbm = value => value.toFixed(2).replace('-', '−')
  function render() {
    const index = (+dy.value + 3) * 7 + (+dx.value + 3)
    results.replaceChildren(...sets.map((set, i) => {
      const base = set[24], next = set[index]
      const count = set.filter(s => s.pass).length
      const title = (i ? '② ' : '① ') + (next.pass ? t('達標', 'Pass') : t('未達標', 'Miss'))
      const card = element('p')
      card.append(element('strong', title, next.pass ? '' : 'miss'),
        element('span', t('筆電 ', 'Laptop ') + dbm(base.db) + ' → ' + dbm(next.db) + ' dBm'),
        element('span', t('達標點 ', 'Points ') + base.points + ' → ' + next.points + ' / 80'),
        element('span', t('整組達標擺位 ', 'Positions passing ') + count + ' / 49'))
      return card
    }))
  }
  render()
  root.querySelector('.trial').replaceChildren(controls, element('p', t('起點 → 選定位置', 'Starting point → selected position'), 'why'), results)
  root.querySelector('.fallback').hidden = true
}
