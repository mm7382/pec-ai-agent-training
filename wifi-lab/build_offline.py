"""Rebuild the bilingual offline planner with python3 wifi-lab/build_offline.py."""
from pathlib import Path
import hashlib, re

root = Path(__file__).resolve().parent
def read(name):
    return (root / name).read_text(encoding="utf-8")
def js(code):
    return re.sub(r"^export (?=const |function )", "", code, flags=re.M)

html = read("index.html")
start = html.index('<dialog id="planDialog"')
form = html[start:html.index('</dialog>', start)+9].replace('<dialog ', '<dialog open ', 1)
form = re.sub('<button id="planClose".*?</button>', '', form, count=1)
assert 'planClose' not in form and 'id="planResume"' in form
radio = js(read("radio.mjs"))
source = read("planner.mjs")
assert source.startswith("import {slab,freq} from './radio.mjs'\n")
# Keep the original calculations, controls, image loading and JSON validation intact.
# This copy starts with the plan already open, without URL-based initialization.
planner = js(source.split('\n', 1)[1].split(" $('planClose').onclick", 1)[0])
assert 'a.download=' in planner and 'import ' not in planner

# A fine step is 1/1000 of the corresponding dimension. The original step is 2%.
assert planner.count("p[0]=clamp(p[0]+dx,0,1)")==1
planner=planner.replace("p[0]=clamp(p[0]+dx,0,1)", "if(e.shiftKey){dx/=20;dy/=20}p[0]=clamp(p[0]+dx,0,1)")
# Compare the unrounded estimate against the classroom target.
label = "const value=number(r.db)"
assert planner.count(label)==1 and "function reportPlan(" in planner
# Add the verdict before reportPlan so visual and spoken results agree.
planner=planner.replace(label,"""let value=number(r.db)
   if(Number.isFinite(r.db)&&Math.abs(r.db+30)<.05){
    value+=' '+(r.db < -30 ? tr('（低於門檻）','(below target)') : tr('（達標）','(meets target)'))
   }""")
# Keep one result next to the map on small screens.
start_result = form.index('<span data-en="Receiver estimate">')
end_result = form.index('<button id="planOptimize"', start_result)
form = (form[:start_result] + '<div id="offlineResult">' +
        form[start_result:end_result] + '</div>' + form[end_result:])
page = """<!doctype html>
<html lang="zh-Hant"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src blob: data:; base-uri 'none'; form-action 'none'">
<title>Wi-Fi • 離線平面規劃 / Offline room planner</title>
<style>
:root{color-scheme:dark;--line:#3a504f;--accent:#ffc778;--light:#94efda;--base:#0d1b1d}
*{box-sizing:border-box} [hidden]{display:none!important}
body{background:var(--base);color:#f5f2e8;font:16px/1.5 system-ui,sans-serif;margin:auto;padding:18px;max-width:1150px}
header,footer,.plan-toolbar,.plan-legend,.wall-fields,.lesson{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
header,footer{justify-content:space-between}header{font-weight:700;letter-spacing:.08em;color:var(--light);font-size:14px}
p{margin:6px 0 12px;color:#ceddd9}h2{font-size:clamp(24px,4vw,34px);margin:15px 0 0;line-height:1.25}
dialog[open]{position:static;display:block;max-width:none;max-height:none;width:100%;background:none;border:0;color:inherit;padding:0;margin:0}
button,select,input{font:inherit;border:1px solid #68817d;border-radius:8px;color:inherit;background:#192f31;padding:8px;min-height:44px;min-width:0;max-width:100%}
button{cursor:pointer;font-weight:650}button:disabled{opacity:.55;cursor:default}
button:hover,button[aria-pressed=true],#planOptimize{background:var(--light);color:var(--base)}button:focus-visible,a:focus-visible,canvas:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.lesson{background:#253331;border-left:3px solid var(--accent);border-radius:4px;padding:10px 12px;margin:0 0 14px}.lesson span{flex:1 1 300px}.lesson button{color:var(--accent);background:#122226;min-width:44px}
.plan-layout{display:grid;grid-template-columns:minmax(0,2.2fr) minmax(285px,1fr);gap:20px}
.plan-fields{display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:8px;align-items:end;font-size:14px}
label{min-width:0;color:#d4e4df}select,input{display:block;font-size:16px;width:100%;margin-top:3px}
.plan-toolbar{margin:12px 0}.plan-toolbar button{flex:auto}.wall-fields{grid-template-columns:1fr 1fr auto;align-items:end;margin-bottom:12px}
#planWallCount{padding:10px 0}.plan-canvas-wrap{background:#081113;text-align:center;border-radius:10px;padding:5px}
canvas{display:block;max-width:100%;max-height:59vh;width:auto;height:auto;margin:auto;cursor:crosshair}
.plan-legend,.plan-status,footer,.plan-side p{font-size:14px}.plan-legend{margin-top:9px}.plan-legend i{flex:1;min-width:45px;height:8px;border-radius:8px;background:linear-gradient(to right,#de3326,#ffbe39,#2be866)}
.plan-legend small{font-size:13px;color:#c4d7d3}.plan-status,#planNotice{color:var(--accent)}
.plan-side{padding:18px;background:#182a2b;border-radius:12px;align-self:start;border:1px solid var(--line)}
.plan-side button{display:block;width:100%;margin:8px 0}.plan-choice{color:var(--accent)}
#planReading{display:block;color:var(--light);font-size:clamp(24px,3vw,36px);font-variant-numeric:tabular-nums}
footer{margin-top:12px;padding:14px 0;border-top:1px solid var(--line)}a{color:var(--light)}
@media(max-width:850px){
 #offlineResult{background:#182a2b;padding:6px 10px;font-size:14px;line-height:1.35}
 #planReading{font-size:19px}
 #planMetrics{margin:3px 0 0}
 body{padding:12px}.plan-layout{grid-template-columns:minmax(0,1fr);gap:4px}.plan-fields{grid-template-columns:1fr 1fr}.plan-toolbar button{flex:1 0 46%;font-size:14px}#planWallCount{grid-column:1/-1;padding:0}header{font-size:12px}}
</style></head><body>
<header>FUTURE LAB · WI-FI <button id="lang" type="button">English</button></header>
<noscript>請在支援 JavaScript 的瀏覽器中開啟。Open this file in a browser with JavaScript enabled.</noscript>
<main>
<div class="lesson"><span data-en="Offline lab · Try A, B and C in the same 8 × 6 m room. Which reaches −65 dBm at the most points while keeping the laptop at −30 dBm or better? Each example replaces the plan after confirmation.">離線實驗 · 同一間 8 × 6 公尺的房間，A、B、C 哪一處能讓筆電至少達到 −30 dBm，同時讓最多取樣點達到 −65 dBm？確認後範例會取代目前規劃。</span><button id="exA">A</button><button id="exB">B</button><button id="exC">C</button></div>
""" + form + """
</main>
<footer><span data-en="Click to place a device or focus the map and use arrow keys. Hold Shift for fine steps (0.1% of each side). Export before closing.">點圖放置設備，也可將焦點移到圖上再按方向鍵。按住 Shift 微調，每步移動該邊長的 0.1%。關閉前請匯出規劃。</span>
<a id="guide" href="https://mm7382.github.io/pec-ai-agent-training/wifi-lab/guide.html#offline" target="_blank" rel="noreferrer noopener" data-en="Open online guide ↗">開啟線上指南 ↗</a></footer>
<script>
'use strict';
const {slab,freq}=(()=>{
""" + radio + """
return {slab,freq}
})();
""" + planner + """
 const result=$('offlineResult'),mapBox=canvas.closest('.plan-canvas-wrap')
 const narrow=matchMedia('(max-width:850px)')
 function placeResult(){
  if(narrow.matches)mapBox.after(result)
  else $('planOptimize').before(result)
 }
 placeResult()
 narrow.addEventListener('change',placeResult)
 window.addEventListener('pageshow',()=>setTimeout(()=>{
  if(planInputs()!==drawnInputs)updatePlan()
 },0))
 for (const [key,x] of Object.entries({A:.9,B:.7,C:.6})){
  $('ex'+key).onclick=()=>{
   if(!confirm(tr('套用範例並清除目前的格局與底圖？','Replace the plan and image with this example?')))return
   $('planReset').click()
   $('planBand').value='1'
   $('planMaterial').value='concrete';$('planThickness').value=150
   router=[x,.5]
   walls=[{a:[.5,0],b:[.5,1],kind:'concrete',mm:150}]
   choose('router')
   canvas.focus({preventScroll:true})
   // Wait until draw has updated the text and reset the canvas size.
   requestAnimationFrame(()=>{
    if(document.activeElement!==canvas)return
    const top=Math.min(mapBox.getBoundingClientRect().top,result.getBoundingClientRect().top)
    const bottom=Math.max(mapBox.getBoundingClientRect().bottom,result.getBoundingClientRect().bottom)
    if(top<4||bottom>innerHeight-4){
     const margin=Math.max(6,(innerHeight-(bottom-top))/2)
     window.scrollBy(0,top-margin)
    }
   })
   setStatus(key+tr(' · 5 GHz，中央為 150 mm 混凝土牆。',' · 5 GHz with a 150 mm concrete wall at the centre.'))
  }
 }
 const labels=Array.from(document.querySelectorAll('[data-en]'),el=>[el,el.textContent])
 const original=canvas.getAttribute('aria-label')
 function language(english){
  document.documentElement.lang=english?'en':'zh-Hant'
  for(const [el,zh] of labels)el.textContent=english?el.dataset.en:zh
  canvas.setAttribute('aria-label',english?canvas.dataset.label:original)
  $('lang').textContent=english?'繁體中文':'English'
  $('guide').href='https://mm7382.github.io/pec-ai-agent-training/wifi-lab/guide'+(english?'-en':'')+'.html#offline'
  notice.hidden=true
  choose(mode)
  if(best.length)$('planOptimize').click()
 }
 $('lang').onclick=()=>language(!en())
 size();language(!/^zh/i.test(navigator.language))
}
boot()
</script></body></html>
"""
assert page.count('</script>')==1 and 'site-analytics' not in page and 'data-src=' not in page
target=root/'offline-planner.html'
target.write_text(page,encoding='utf-8')
print(target.name,hashlib.sha256(target.read_bytes()).hexdigest())
