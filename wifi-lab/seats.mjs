// Keep the same five receiver points in every comparison. The sixth
// room probe shares its coordinates with the coffee-table transmitter.
import {defaults, engine, optimize, samples} from './radio.mjs'

const panel = document.querySelector('#seats')
const form = panel.querySelector('form')
const english = document.documentElement.lang === 'en'
const output = panel.querySelector('output')
const rows = panel.querySelector('ol')
let lastSelection

function display() {
  const band = Number(form.elements.band.value)
  const chosen = Array.from(form.querySelectorAll('input:checked'), item => Number(item.value))
  const selection = [band, ...chosen].join(',')
  if (selection === lastSelection) return
  lastSelection = selection
  rows.replaceChildren()
  if (!chosen.length) {
    output.textContent = english ? 'Select at least one receiver.' : '請至少選一個接收點。'
    return
  }
  const estimate = engine(band)
  const ranked = optimize(...defaults(), band, 1, 2).candidates.map(({tx, site}) => {
    const name = site ? site[english ? 4 : 3] : (english ? 'Left console (start)' : '電視櫃左（原位）')
    const readings = chosen.map(id => ({id, db: estimate(tx, samples[id-1])}))
    const worst = readings.reduce((a, b) => a.db <= b.db ? a : b)
    return {name, ...worst}
  }).sort((a, b) => b.db - a.db)
  const first = ranked[0]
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
display()
form.addEventListener('change', display)
form.hidden = false

// History navigation can restore controls after pageshow without a change event.
function refreshAfterRestore() {
  setTimeout(display, 0)
}
window.addEventListener('pageshow', refreshAfterRestore)
window.addEventListener('popstate', refreshAfterRestore)
