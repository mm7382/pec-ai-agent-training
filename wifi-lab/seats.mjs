// Keep the same five receiver points in every comparison. The sixth
// room probe shares its coordinates with the coffee-table transmitter.
import {defaults, engine, optimize, samples} from './radio.mjs'

const panel = document.querySelector('#seats')
const form = panel.querySelector('form')
const english = document.documentElement.lang === 'en'
const output = panel.querySelector('output')
const rows = panel.querySelector('ol')
// The room's #seat links follow CSV order, not the ranking order.
const sites = [null, 'Right console', 'Coffee table', 'Right desk', 'Bookcase']
const openRoom = panel.querySelector('.actions a.primary')
const roomURL = openRoom.getAttribute('href')
const defaultLabel = openRoom.textContent
let lastSelection

// Only the band and sorted public sample numbers belong in a classroom link.
const other = panel.querySelector('a[hreflang]')
const otherPage = other.getAttribute('href').split('#')[0]
const header = document.querySelector('header nav a[lang]')
const preset = /^#seats-(5|2[.]4)-(?=[1-5])(1?2?3?4?5?)$/
const copy = document.createElement('button')
copy.type = 'button'
copy.className = 'btn'
copy.textContent = english ? 'Copy band and seat link' : '複製這組頻段與座位連結'
const note = document.createElement('div')
note.className = 'class-status'
note.setAttribute('role', 'status')
const manual = document.createElement('textarea')
manual.readOnly = true
manual.className = 'class-task'
manual.style.minHeight = '0'
manual.rows = 3
manual.dir = 'ltr'
manual.setAttribute('aria-label', english ? 'Seat link' : '座位連結')
let revision = 0
let fragment = '#seats'
// The seat language switch opens an isolated tab. Preserve only the
// published classroom tag for this activity. Shared links stay untagged.
const classroom = '?utm_source=classroom&utm_medium=referral&utm_campaign=wifi_placement'
function syncLinks() {
  const inSeats = location.hash === '#seats' || preset.test(location.hash)
  const tag = inSeats && location.search === classroom ? classroom : ''
  const alternate = otherPage + tag + fragment
  other.setAttribute('href', alternate)
  if (inSeats) {
    header.setAttribute('href', alternate)
  }
}
copy.onclick = async () => {
  const request = ++revision
  const url = location.origin + location.pathname + fragment
  try {
    await navigator.clipboard.writeText(url)
    if (request !== revision) return
    manual.remove()
    note.textContent = english ? 'Link copied. It opens the same seats and band.' : '已複製。開啟連結就會看到相同的座位與頻段。'
  } catch {
    if (request !== revision) return
    note.textContent = english ? 'Select and copy the link below.' : '請手動複製下方連結。'
    manual.value = url
    note.after(manual)
    manual.focus()
    manual.select()
  }
}

function display() {
  const band = Number(form.elements.band.value)
  const chosen = Array.from(form.querySelectorAll('input:checked'), item => Number(item.value))
  const selection = [band, ...chosen].join(',')
  if (selection === lastSelection) return
  lastSelection = selection
  revision++
  note.textContent = ''
  manual.remove()
  copy.style.display = chosen.length ? '' : 'none'
  fragment = chosen.length ? '#seats-' + (band ? '5' : '2.4') + '-' + chosen.join('') : '#seats'
  syncLinks()
  rows.replaceChildren()
  openRoom.setAttribute('href', roomURL)
  openRoom.textContent = defaultLabel
  if (!chosen.length) {
    output.textContent = english ? 'Select at least one receiver.' : '請至少選一個接收點。'
    return
  }
  const estimate = engine(band)
  const ranked = optimize(...defaults(), band, 1, 2).candidates.map(({tx, site}) => {
    const name = site ? site[english ? 4 : 3] : (english ? 'Left console (start)' : '電視櫃左（原位）')
    const readings = chosen.map(id => ({id, db: estimate(tx, samples[id-1])}))
    const worst = readings.reduce((a, b) => a.db <= b.db ? a : b)
    return {name, router: sites.indexOf(site?.[4] ?? null), ...worst}
  }).sort((a, b) => b.db - a.db)
  const first = ranked[0]
  if (first.router >= 0) {
    const ghz = band ? '5' : '2.4'
    openRoom.setAttribute('href', roomURL + '#seat-' + ghz + '-' + first.router + '-' + first.id)
    openRoom.textContent = english
      ? 'Check P' + first.id + ' in the room · ' + ghz + ' GHz'
      : '進客廳核對 P' + first.id + ' 讀數 · ' + ghz + ' GHz'
  }
  const lead = (first.db - ranked[1].db).toFixed(2)
  output.textContent = english
    ? first.name + ' leads by ' + lead + ' dB. Weakest point P' + first.id + ' at ' + first.db.toFixed(1) + ' dBm.'
    : first.name + '領先第二名 ' + lead + ' dB。最弱點 P' + first.id + ' 為 ' + first.db.toFixed(1) + ' dBm。'
  for (const {name, id, db} of ranked) {
    const li = document.createElement('li')
    const value = document.createElement('span')
    value.textContent = 'P' + id + ' · ' + db.toFixed(1) + ' dBm'
    li.append(name, value)
    rows.append(li)
  }
}
form.hidden = false
const actions = document.createElement('div')
actions.className = 'class-controls'
actions.append(openRoom, copy)
form.after(actions, note)

function restore() {
  const match = preset.exec(location.hash)
  if (match) {
    form.elements.band.value = match[1] === '5' ? '1' : '0'
    for (const box of form.querySelectorAll('input')) box.checked = match[2].includes(box.value)
    panel.scrollIntoView()
  }
  display()
  syncLinks()
}
restore()
form.addEventListener('change', () => {
  display()
  // Keep a bookmarked example current without adding steps to Back.
  if (preset.test(location.hash)) {
    try { history.replaceState(history.state, '', fragment) } catch {}
  }
})
window.addEventListener('hashchange', restore)
// The browser may restore form values after navigation.
window.addEventListener('pageshow', () => setTimeout(() => {
  display()
  syncLinks()
}, 0))

// The vote follows a different exercise on this page. A plain #seats link
// would reuse the previous group's band and receivers. Keep the static
// instructions for readers without modules and load the named setup on demand.
const checkVote = document.querySelector('#vote a[href="#seats"]')
if (checkVote) {
  const line = checkVote.parentElement
  line.replaceChildren(english
    ? 'Check the vote. Which spot wins for four seats when you switch bands?'
    : '驗算投票結果。四個座位都有人時，換頻段會改變首選嗎？')
  const checks = document.createElement('ol')
  for (const [ghz, seats] of [['5','35'], ['5','235'], ['5','2345'], ['2.4','2345']]) {
    const item = document.createElement('li')
    const link = document.createElement('a')
    link.href = '#seats-' + ghz + '-' + seats
    link.textContent = ghz + ' GHz · ' + Array.from(seats, id => 'P' + id).join(' + ')
    item.append(link)
    checks.append(item)
  }
  line.after(checks)
  window.addEventListener('hashchange', () => {
    if (checks.contains(document.activeElement) && preset.test(location.hash)) {
      form.querySelector('input:checked')?.focus({preventScroll: true})
    }
  })
}
