import {slab,freq} from './radio.mjs'
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const materials={gypsum:100,brick:120,concrete:150,glass:8,wood:35,metal:2}
function xy(p,w,h){return [p[0]*w,p[1]*h]}
const cross=(a,b)=>a[0]*b[1]-a[1]*b[0]
// At a shared endpoint pair only opposite, collinear pieces of the same wall.
// Keep corners, overlapping pieces and changes in material or thickness separate.
function pairedEnd(ends,wall,atStart){
 const p=atStart?wall.a:wall.b,q=atStart?wall.b:wall.a
 const x=q[0]-p[0],y=q[1]-p[1]
 for(let i=0;i<ends.length;i++){
  const e=ends[i]
  if(e.p[0]!==p[0]||e.p[1]!==p[1]||e.kind!==wall.kind||e.mm!==wall.mm)continue
  if(x*e.x+y*e.y<0&&Math.abs(x*e.y-y*e.x)<=1e-12*Math.hypot(x,y)*Math.hypot(e.x,e.y)){
   ends.splice(i,1)
   return true
  }
 }
 ends.push({p,x,y,kind:wall.kind,mm:wall.mm})
 return false
}
export function crossing(a,b,c,d,ends,wall){
 const r=[b[0]-a[0],b[1]-a[1]],s=[d[0]-c[0],d[1]-c[1]],q=[c[0]-a[0],c[1]-a[1]],den=cross(r,s)
 if(Math.abs(den)<1e-9)return null
 const t=cross(q,s)/den,u=cross(q,r)/den
 if(t<=1e-7||t>=1-1e-7||u< -1e-12||u>1+1e-12)return null
 if(ends&&(u<=1e-12||u>=1-1e-12)&&pairedEnd(ends,wall,u<=1e-12))return null
 return Math.abs(den)/(Math.hypot(...r)*Math.hypot(...s))
}
export function estimate(tx,rx,w,h,walls,band){
 const a=xy(tx,w,h),b=xy(rx,w,h),d=Math.max(.4,Math.hypot(b[0]-a[0],b[1]-a[1]))
 let db=16-20*Math.log10(4*Math.PI*freq(band)*d/.299792458)
 const ends=[]
 let hits=0
 for(const wall of walls){
  const cosine=crossing(a,b,xy(wall.a,w,h),xy(wall.b,w,h),ends,wall)
  if(cosine===null)continue
  hits++
  const t=slab(wall.kind,wall.mm,band,cosine)?.T
  if(!(t>0))return {db:-Infinity,hits,blocked:true}
  db+=10*Math.log10(t)
 }
 return {db,hits,blocked:false}
}
const grid=(nx,ny)=>Array.from({length:nx*ny},(_,i)=>[(i%nx+.5)/nx,(Math.floor(i/nx)+.5)/ny])
// Distances are metres in the scaled room. The traced segment is the wall
// centreline. Exclude devices within half the thickness, including at the ends.
function nearWall(p,walls,w,h,device=false){
 const [x,y]=xy(p,w,h)
 return walls.some(o=>{
  const [u,v]=xy(o.a,w,h),[r,s]=xy(o.b,w,h),dx=r-u,dy=s-v
  const l=dx*dx+dy*dy,t=l?clamp(((x-u)*dx+(y-v)*dy)/l,0,1):0
  const d=Math.hypot(x-u-t*dx,y-v-t*dy)
  return device?d<=o.mm/2000+1e-10:d<.25
 })
}
const passes=db=>db>=-65
export function score(tx,w,h,walls,band,marks=null){
 if(nearWall(tx,walls,w,h,true))return null
 const points=grid(10,8).filter(p=>!nearWall(p,walls,w,h))
 const values=points.map(p=>{
  const db=Math.max(-130,estimate(tx,p,w,h,walls,band).db)
  if(marks)marks.push({p,pass:passes(db)})
  return db
 }).sort((a,b)=>a-b)
 if(!values.length)return null
 return {p10:values[Math.floor((values.length-1)*.1)],coverage:values.filter(passes).length/values.length,min:values[0],samples:values.length}
}
export function optimize(tx,w,h,walls,band){
 const candidates=grid(5,5).filter(p=>!nearWall(p,walls,w,h))
 if(!nearWall(tx,walls,w,h)&&!candidates.some(p=>p[0]===tx[0]&&p[1]===tx[1]))candidates.push(tx)
 return candidates.map(p=>({p,...score(p,w,h,walls,band)})).filter(r=>Number.isFinite(r.p10)).sort((a,b)=>b.p10-a.p10||b.coverage-a.coverage).slice(0,3)
}
// Reconstruct only the inputs of a v1 export. Never trust stored scores or rankings.
export function parsePlan(text){
 const data=JSON.parse(text)
 const within=(x,a,b)=>Number.isFinite(x)&&x>=a&&x<=b
 const point=p=>Array.isArray(p)&&p.length===2&&p.every(x=>within(x,0,1))
 const {version,width_m:w,height_m:h,band_GHz,router_normalized:tx,receiver_normalized:rx,walls}=data
 const band=[freq(0),freq(1)].indexOf(band_GHz)
 if(version!==1||!within(w,2,50)||!within(h,2,50)||band<0||!point(tx)||!point(rx)||
    !Array.isArray(walls)||walls.length>40)throw Error('Invalid plan')
 const traced=walls.map(({a,b,kind,mm})=>{
  if(!point(a)||!point(b)||(a[0]===b[0]&&a[1]===b[1])||
     typeof kind!=='string'||!Object.prototype.hasOwnProperty.call(materials,kind)||
     !within(mm,1,500))throw Error('Invalid wall')
  return {a,b,kind,mm}
 })
 return {w,h,band,tx,rx,traced}
}
function boot(){
 const $=id=>document.getElementById(id),dialog=$('planDialog'),canvas=$('planCanvas'),ctx=canvas?.getContext('2d')
 if(!dialog||!ctx)return
 const en=()=>document.documentElement.lang==='en',tr=(zh,x)=>en()?x:zh
 let walls=[],router=[.25,.5],probe=[.8,.5],mode='router',pending=null,img=null,best=[],frame=0,imageRequest=0
 let sampleView=null,paintArc=null,deskView=null
 let leaveBedroom=()=>{},bedroomNote=()=>""
 const fields=()=>[Number($('planWidth').value),Number($('planHeight').value)]
 function valid(){return fields().every(x=>Number.isFinite(x)&&x>=2&&x<=50)}
 function size(){if(!valid())return;const [w,h]=fields(),ratio=w/h;canvas.width=Math.round(ratio>1?900:900*ratio);canvas.height=Math.round(ratio>1?900/ratio:900)}
 const pix=p=>[p[0]*canvas.width,p[1]*canvas.height]
 function setStatus(zh,x){$('planStatus').textContent=tr(zh,x)}
 function number(n){return Number.isFinite(n)?n.toFixed(1)+' dBm':tr('直達受阻','Direct blocked')}
 function clearRanking(){best=[];$('planResults').replaceChildren();pending=null}
 function invalidate(){clearRanking();draw()}
 function line(a,b,color,width){ctx.beginPath();ctx.moveTo(...pix(a));ctx.lineTo(...pix(b));ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke()}
 function dot(p,label,color){
  const [x,y]=pix(p),r=Math.max(6,canvas.width*.012);ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke()
  ctx.font='bold '+Math.max(13,canvas.width*.018)+'px system-ui';ctx.textBaseline='middle';ctx.fillStyle='#101719';ctx.fillRect(Math.min(x+r+5,canvas.width-85),Math.max(2,y-13),80,25);ctx.fillStyle='#fff';ctx.fillText(label,Math.min(x+r+9,canvas.width-81),Math.max(14,y))
 }
 function color(db){if(!Number.isFinite(db)||db<-100)return 'rgba(80,89,97,.47)';const hue=clamp((db+90)/45,0,1)*125;return 'hsla('+hue+',78%,49%,.49)'}
 // The band, reading and coverage move between panels at the mobile
 // breakpoint. Keep a single, stable live result for keyboard users.
 const summary=document.createElement('div')
 summary.id='planSummary'
 summary.setAttribute('role','status')
 summary.setAttribute('aria-atomic','true')
 summary.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap'
 dialog.append(summary)
 for(const control of [$('planBand'),canvas])control.setAttribute('aria-describedby',summary.id)
 function reportPlan(value,metrics,spoken=metrics){
  const note=bedroomNote()
  $('planReading').textContent=value
  $('planMetrics').textContent=note+metrics
  const result=value==='—'?spoken:tr('收訊裝置估算 ','Receiver estimate ')+value+' · '+spoken
  // Name the sign even when punctuation is skipped by the reader.
  const speech=note+result.replace(/-(?=\d)/g,tr('負 ','minus '))
  if(summary.textContent!==speech)summary.textContent=speech
 }
 // History traversal can silently restore form fields after the first draw.
 const planInputs=()=>[$('planWidth').value,$('planHeight').value,$('planBand').value].join('|')
 let drawnInputs
 function draw(){
  drawnInputs=planInputs()
  cancelAnimationFrame(frame)
  const invalid=!valid()
  if(invalid){sampleView?.clear();deskView?.(false)}
  $('planOptimize').disabled=$('planExport').disabled=invalid
  if(invalid){
   ctx.clearRect(0,0,canvas.width,canvas.height)
   reportPlan('—',tr('請輸入有效的長寬。','Enter valid dimensions.'))
   $('planWallCount').textContent=tr('牆面 ','Walls ')+walls.length+'/40'
   ready()
   return
  }
  frame=requestAnimationFrame(()=>{
   const [w,h]=fields(),band=+$('planBand').value
   ctx.fillStyle='#14232a';ctx.fillRect(0,0,canvas.width,canvas.height)
   if(img)ctx.drawImage(img,0,0,canvas.width,canvas.height)
   else{for(let i=0;i<=w;i++)line([i/w,0],[i/w,1],'#3d5058',1);for(let j=0;j<=h;j++)line([0,j/h],[1,j/h],'#3d5058',1)}
   const txInWall=nearWall(router,walls,w,h,true),rxInWall=nearWall(probe,walls,w,h,true)
   const nx=40,ny=Math.max(8,Math.min(40,Math.round(nx*h/w)))
   if(!txInWall)for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const p=[(x+.5)/nx,(y+.5)/ny];ctx.fillStyle=color(estimate(router,p,w,h,walls,band).db);ctx.fillRect(x*canvas.width/nx,y*canvas.height/ny,canvas.width/nx+1,canvas.height/ny+1)}
   walls.forEach(o=>line(o.a,o.b,'#f3d6a1',Math.max(3,canvas.width*.006)))
   if(pending)dot(pending,'1','#ffa521')
   if(!txInWall&&!rxInWall)line(router,probe,'#ffffffb0',2)
   deskView?.(!txInWall&&!rxInWall)
   if(paintArc)paintArc()
   else{dot(router,'Tx','#79f3d6');dot(probe,'Rx','#ffa521')}
   if(best.length)dot(best[0].p,tr('建議','Best'),'#afadff')
   $('planWallCount').textContent=tr('牆面 ','Walls ')+walls.length+'/40'
   if(txInWall||rxInWall){
    sampleView?.clear()
    const which=txInWall&&rxInWall?'Tx + Rx':txInWall?'Tx':'Rx'
    reportPlan('—',tr(which+' 與牆面重疊。請將重疊的設備移到牆外再比較。','Wall overlap ('+which+'). Move the marked equipment clear of the wall to compare.'))
    return
   }
   const marks=sampleView?.enabled()?[]:null
   const r=estimate(router,probe,w,h,walls,band),s=score(router,w,h,walls,band,marks)
   const value=number(r.db)
   if(marks&&s)sampleView.paint(marks,value)
   else sampleView?.clear()
   if(!s)return reportPlan(value,tr('無有效取樣點','No valid sampling points'))
   const count=Math.round(s.coverage*s.samples),percent=Math.round(s.coverage*100)
   const wallsText=tr('穿牆 ','Walls crossed ')+r.hits+' · '
   const tail=' · '+tr('低端 10% ','10th percentile ')+number(s.p10)
   const visible=tr('取樣 ≥ −65 dBm ','Samples ≥ −65 dBm ')+percent+'% ('+count+'/'+s.samples+')'
   const spoken=tr(s.samples+' 個取樣點中有 '+count+' 個達到負 65 dBm，畫面顯示 '+percent+'%',
    count+' out of '+s.samples+' samples reach minus 65 dBm or higher. Displayed as '+percent+'%')
   reportPlan(value,wallsText+visible+tail,wallsText+spoken+tail)
  })
 }
 function choose(m){
  mode=m;pending=null
  for(const v of ['router','probe','wall'])$('planMode'+v).setAttribute('aria-pressed',String(v===mode))
  setStatus(...(m==='wall'?['依序點兩個端點建立牆面。','Click two endpoints to add a wall.']:m==='router'?['點平面圖放置路由器。','Click the plan to place the router.']:['點平面圖放置收訊裝置。','Click the plan to place a receiver.']));draw()
 }
 function ready(){if(!valid()){setStatus('長寬皆須介於 2～50 公尺。','Width and length must be between 2 and 50 m.');return false}return true}
 canvas.addEventListener('click',e=>{
  if(!ready())return
  const r=canvas.getBoundingClientRect(),p=[clamp((e.clientX-r.left)/r.width,0,1),clamp((e.clientY-r.top)/r.height,0,1)]
  if(mode==='router'){router=p;invalidate()}
  else if(mode==='probe'){probe=p;invalidate()}
  else if(!pending){if(walls.length>=40){setStatus('已達 40 面牆上限。','40-wall limit reached.');return}pending=p;draw();setStatus('點另一個端點。','Click the other endpoint.')}
  else{const [w,h]=fields(),mm=Number($('planThickness').value),kind=$('planMaterial').value;if(!Number.isFinite(mm)||mm<1||mm>500){setStatus('厚度設為 1～500 mm。','Thickness must be 1–500 mm.');return}if(Math.hypot((p[0]-pending[0])*w,(p[1]-pending[1])*h)<.1){setStatus('牆長至少 0.1 m。','Wall length must be at least 0.1 m.');return}walls.push({a:pending,b:p,kind,mm});invalidate();setStatus('已新增牆面，可繼續標記。','Wall added. Mark the next one if needed.')}
 })
 canvas.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)||mode==='wall')return;e.preventDefault();if(!ready())return;let p=mode==='probe'?probe:router;let [dx,dy]=({ArrowLeft:[-.02,0],ArrowRight:[.02,0],ArrowUp:[0,-.02],ArrowDown:[0,.02]})[e.key];p[0]=clamp(p[0]+dx,0,1);p[1]=clamp(p[1]+dy,0,1);invalidate()
 })
 for(const m of ['router','probe','wall'])$('planMode'+m).onclick=()=>choose(m)
 $('planMaterial').onchange=()=>{$('planThickness').value=materials[$('planMaterial').value]}
 $('planUndo').onclick=()=>{if(pending){pending=null;draw()}else if(walls.length){walls.pop();invalidate()}}
 // A late file read must not replace a plan edited, reset or closed since selection.
 const input=$('planImport'),resume=$('planResume'),notice=$('planNotice')
 let revision=0
 function changed(){revision++;if(notice)notice.hidden=true}
 for(const event of ['input','change','click','keydown'])dialog.addEventListener(event,changed,true)
 dialog.addEventListener('close',changed)
 if(input&&resume&&notice){
  const tell=(zh,x)=>{notice.textContent=tr(zh,x);notice.hidden=false}
  resume.hidden=false
  resume.onclick=()=>input.click()
  input.onchange=async()=>{
   const f=input.files[0],start=revision
   input.value=''
   if(!f)return
   if(!f.size||f.size>65536)return tell('請選擇 64 KB 以內的規劃檔。','Select a plan file up to 64 KB.')
   let plan
   try{plan=parsePlan(await f.text())}catch{
    if(start===revision&&dialog.open)tell('無法開啟，原規劃已保留。請使用本工具匯出的 JSON。','Plan unchanged. Choose a valid JSON export from this planner.')
    return
   }
   if(start!==revision||!dialog.open)return
   const {w,h,band,tx,rx,traced}=plan
   if(!window.confirm(tr('以這份規劃取代目前的設定、牆面與底圖？','Replace the current settings, walls and background image?')+'\n'+
       w+' × '+h+' m · '+(band?'5':'2.4')+' GHz · '+tr('牆面 ','Walls ')+traced.length))return
   imageRequest++;img=null;$('planFile').value=''
   $('planWidth').value=w;$('planHeight').value=h;$('planBand').value=band
   leaveBedroom()
   router=tx;probe=rx;walls=traced
   size();clearRanking();choose('router')
   if(nearWall(router,walls,w,h,true)||nearWall(probe,walls,w,h,true))return
   tell('已重算收訊。可重新選取相同底圖，或直接比較位置。','Signal recalculated. Reattach the same background if needed, or compare spots now.')
  }
 }
 $('planReset').onclick=()=>{leaveBedroom();imageRequest++;walls=[];pending=null;img=null;router=[.25,.5];probe=[.8,.5];$('planFile').value='';$('planWidth').value=8;$('planHeight').value=6;size();invalidate();choose('router')}
 $('planFile').onchange=()=>{
  const request=++imageRequest,f=$('planFile').files[0];if(!f)return
  if(f.size>8*1024*1024||!['image/png','image/jpeg','image/webp'].includes(f.type)){setStatus('請選擇不超過 8 MB 的 PNG、JPG 或 WebP。','Choose PNG, JPG or WebP up to 8 MB.');return}
  const u=URL.createObjectURL(f),picture=new Image()
  picture.onload=()=>{URL.revokeObjectURL(u);if(request!==imageRequest)return;if(picture.naturalWidth*picture.naturalHeight>25000000){setStatus('圖片解析度過大。','Image resolution is too large.');return}if(walls.length){
   if(!window.confirm(tr('保留現有牆面並套用底圖？請確認圖片範圍與方向一致。','Keep the traced walls and apply this background? Check that the image matches the same area and orientation.'))){$('planFile').value='';return}
   leaveBedroom();img=picture;invalidate();setStatus('已套用底圖，請核對牆面位置。','Background applied. Check wall alignment.');return
  }
  leaveBedroom();img=picture;invalidate();setStatus('圖片只存於此頁。請設定整張圖的實際長寬，再描繪牆面。','Image stays on this page. Set the physical size of the whole image, then trace the walls.')}
  picture.onerror=()=>{URL.revokeObjectURL(u);if(request!==imageRequest)return;setStatus('無法讀取圖片。','Cannot read image.')}
  picture.src=u
 }
 // Drop the old ranking on the first edit, even when a field is temporarily empty.
 function updatePlan(){
  size()
  clearRanking()
  choose(mode)
 }
 for(const k of ['planWidth','planHeight'])$(k).addEventListener('input',updatePlan)
 $('planBand').addEventListener('change',updatePlan)
 $('planOptimize').onclick=()=>{
  if(!ready())return;const [w,h]=fields(),band=+$('planBand').value;best=optimize(router,w,h,walls,band)
  $('planResults').replaceChildren()
  best.forEach((r,i)=>{const p=document.createElement('button');p.type='button';p.className='plan-choice';p.textContent=(i+1)+'. '+number(r.p10)+' · '+Math.round(r.coverage*100)+'%';p.onclick=()=>{if(!ready()||!best.includes(r))return;router=r.p.slice();invalidate();setStatus('已套用建議位置。','Candidate applied.')};$('planResults').append(p)})
  if(best.length)setStatus('從 25 個格點與目前位置排除靠牆與重複點，依第 10 百分位收訊排序。點選結果套用。','Ranked by 10th-percentile signal across 25 grid points and your current spot, excluding duplicates and spots near walls. Select a result to apply.')
  else setStatus('沒有可比較的位置或取樣點，請核對尺寸與牆面。','No usable positions or samples. Check the dimensions and walls.')
  draw()
 }
 $('planExport').onclick=()=>{
  if(!ready())return;const [w,h]=fields(),band=+$('planBand').value
  const r={version:1,width_m:w,height_m:h,band_GHz:freq(band),router_normalized:router,receiver_normalized:probe,walls,current:score(router,w,h,walls,band),candidates:best,model:'Direct path only, illustrative 16 dBm transmitter; no reflections, interference or site survey.'}
  if(nearWall(router,walls,w,h,true)||nearWall(probe,walls,w,h,true)){
   r.current=null
   r.model+=' Move devices clear of walls before comparing this layout.'
  }
  const a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify(r,null,2)],{type:'application/json'}));a.href=u;a.download='futurelab-wifi-plan.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)
 }
 $('planClose').onclick=()=>dialog.close()
 $('planOpen').onclick=()=>{dialog.showModal();size();choose('router')}
 new MutationObserver(()=>{if(dialog.open){choose(mode);draw()}}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 // Only these public classroom examples may initialize a plan from a link.
 // File contents and any edits always stay out of the URL.
 const startOpen=new URLSearchParams(location.search).get('mode')==='plan'
 const example=startOpen&&new URLSearchParams(location.search).get('example')
 function bedroom(gap){
  $('planWidth').value=10;$('planHeight').value=6
  router=gap?[.44,.7]:[.37,.25]
  probe=[.85,.25]
  // At x=5 m, the 1.2 m doorway runs from y=3.6 m to y=4.8 m.
  walls=[{a:[.5,0],b:[.5,.6],kind:'concrete',mm:150},
         {a:[.5,.8],b:[.5,1],kind:'concrete',mm:150}]
 }
 if(example==='bedroom-wall'||example==='bedroom-gap'){
  // Read the restored controls after pageshow. Never overwrite a student's
  // selection or discard an unchanged ranking on a cached return.
  window.addEventListener('pageshow',()=>setTimeout(()=>{
   if(dialog.open&&planInputs()!==drawnInputs)updatePlan()
  },0))
  const gap=example==='bedroom-gap'
  $('planBand').value='1'
  const startRoom=()=>bedroom(gap)
  startRoom()
  // The lesson compares two frequencies on the same layout. A change of
  // band alone is valid. Moving either endpoint can reverse the verdict.
  const geometry=()=>JSON.stringify([fields(),router,probe,walls])
  const original=geometry()
  // In the one-column layout, keep the band and its live results together.
  // Move the original controls, so edits and exports use the same values.
  const narrow=window.matchMedia('(max-width:760px)')
  const band=$('planBand'),field=band.closest('label'),fieldsRow=field.parentElement
  const reading=$('planReading'),metrics=$('planMetrics'),side=reading.parentElement
  const label=reading.previousElementSibling
  const report=document.createElement('div'),result=document.createElement('div')
  report.className='plan-fields'
  report.id='bedroomReport'
  const styles=document.createElement('style')
  styles.textContent='#bedroomReport #planReading{font-size:20px}#bedroomReport #planMetrics{flex-basis:100%;margin:0!important;font-size:14px;line-height:1.45}'
  report.append(styles)
  report.style.cssText='align-items:center;column-gap:16px;padding-bottom:12px;border-bottom:1px solid var(--rule)'
  result.style.cssText='display:grid;gap:2px;color:var(--ice);font-size:14px'
  function arrange(compact){
   const focused=document.activeElement===band
   if(compact){
    result.append(label,reading)
    report.append(field,result,metrics)
    dialog.querySelector('.plan-main').prepend(report)
   }else if(report.isConnected){
    fieldsRow.append(field)
    side.prepend(label,reading,metrics)
    report.remove()
   }
   if(focused&&document.activeElement!==band)band.focus({preventScroll:true})
  }
  const resize=()=>arrange(narrow.matches)
  narrow.addEventListener('change',resize)
  resize()
  const hint=dialog.querySelector('.plan-head p')
  if(hint){
   hint.id='bedroomHint'
   dialog.setAttribute('aria-describedby',hint.id)
   const text=hint.dataset.zh??hint.textContent,label=hint.dataset.en
   const zh=(gap?'B · 門邊':'A · 正對牆面')+' 起始圖。右側是臥室，括號內是達標點數與總點數。'
   const english=(gap?'B · By the doorway':'A · Facing the wall')+'. Bedroom on the right. Sample counts are in parentheses.'
   hint.dataset.zh=zh;hint.dataset.en=english;hint.textContent=tr(zh,english)
   const restore=document.createElement('button')
   restore.type='button'
   restore.id='restoreBedroom'
   restore.hidden=true
   const role=gap?'B':'A'
   restore.dataset.zh='還原 '+role+' 組格局，保留頻段'
   restore.dataset.en='Restore layout '+role+' and keep band'
   restore.textContent=tr(restore.dataset.zh,restore.dataset.en)
   hint.after(restore)
   // Classroom attribution is shared by several lessons. Only an explicit
   // task link adds instructions. Never change the student's model or band.
   const task=document.createElement('details'),action=document.createElement('summary')
   const votes=document.createElement('p')
   task.id='pairTask'
   action.style.cssText='padding:8px 0;cursor:pointer;color:var(--ice);font-size:15px;font-weight:700'
   task.append(action,votes)
   const target=gap?'5 GHz':'2.4 GHz'
   // A second, fixed reference desk for this public example only. It never
   // becomes part of the editable plan, optimizer, file or share link.
   const roomKey=()=>JSON.stringify([fields(),probe,walls])
   const desks=roomKey(),left=[.15,.25]
   const pair=document.createElement('div'),values=document.createElement('strong')
   const switcher=document.createElement('button'),scope=document.createElement('small')
   pair.id='twoRooms'
   pair.style.cssText='display:grid;gap:6px;margin:10px 0;font:15px/1.4 system-ui;color:var(--ice)'
   // Reserve the wrapped readout height so a second tap lands on the same key.
   const layout=document.createElement('style')
   layout.textContent='#twoRooms strong{white-space:pre-line;min-height:2.8em}@media(max-width:480px){#twoRooms strong{min-height:5.6em}}'
   pair.append(layout)
   values.setAttribute('role','status')
   values.setAttribute('aria-atomic','true')
   switcher.type='button'
   switcher.style.cssText='min-height:44px;padding:9px;border:1px solid currentColor;border-radius:6px;font:inherit;color:inherit;background:transparent'
   // The public bedroom is 6 m deep. One vertical key step is 12 cm.
   // Use the same step on touch screens without requiring a precise canvas tap.
   const steps=document.createElement('div')
   steps.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:8px'
   function moveButton(direction){
    const btn=document.createElement('button')
    btn.type='button'
    btn.style.cssText=switcher.style.cssText+';padding:6px;touch-action:manipulation'
    btn.onclick=()=>{
     if(!pair.isConnected||roomKey()!==desks)return
     const y=router[1]+direction*.02
     if(y < -1e-12||y > 1+1e-12)return
     router=[router[0],clamp(y,0,1)]
     clearRanking()
     choose('router')
    }
    steps.append(btn)
    return btn
   }
   const up=moveButton(-1),down=moveButton(1)
   pair.append(values,switcher,steps,scope)
   const atA=()=>router[0]===.37&&router[1]===.25
   switcher.onclick=()=>{
    if(roomKey()!==desks)return
    router=atA()?[.44,.7]:[.37,.25]
    clearRanking()
    choose('router')
   }
   function compareDesks(validPath){
    const fixed=roomKey()===desks
    switcher.hidden=!fixed
    steps.style.display=fixed?'grid':'none'
    up.disabled=router[1]<.02-1e-12
    down.disabled=router[1]>.98+1e-12
    up.textContent=tr('Tx ↑ 12 公分','Tx ↑ 12 cm')
    down.textContent=tr('Tx ↓ 12 公分','Tx ↓ 12 cm')
    up.setAttribute('aria-label',tr('路由器往圖上方移 12 公分','Move router up 12 cm on the map'))
    down.setAttribute('aria-label',tr('路由器往圖下方移 12 公分','Move router down 12 cm on the map'))
    switcher.textContent=atA()?tr('移到 B · 門邊','Move to B · Doorway'):tr('移到 A · 牆前','Move to A · Wall')
    scope.textContent=tr('L 為固定參考點。匯出只存 Rx，排名看全圖覆蓋。訊號無法預測通話品質。','L is a fixed reference. Files save only Rx. Ranking uses area coverage. Signal alone cannot predict call quality.')
    let message=tr('請還原範例格局，再比較兩房。','Restore the example layout to compare both rooms.')
    if(fixed&&!validPath)message=tr('請將路由器移出牆面。','Move the router clear of the wall.')
    if(fixed&&validPath){
     const read=p=>estimate(router,p,10,6,walls,+band.value)
     const right=read(probe),l=read(left).db,r=right.db
     line(router,left,'#e5d5ff',2)
     dot(left,'L','#cfabff')
     const offset=router[0]===.44?Math.round((.7-router[1])*600):null
     const onStep=offset!==null&&[0,12,24].includes(offset)&&Math.abs(.7-router[1]-offset/600)<1e-10
     const place=atA()?'A':onStep?(offset?'B ↑'+offset+' cm':'B'):tr('自選','Custom')
     const side=number(l)===number(r)?tr('顯示值相同','Same displayed level'):l<r?tr('左側較弱','Left weaker'):tr('右側較弱','Right weaker')
     message=tr('左 L ','Left L ')+number(l)+' · '+tr('右 Rx ','Right Rx ') + number(r)+'\n'+place+' · '+side
     message+=' · '+(right.hits?tr('右側穿牆','Rx through wall'):tr('右側無牆阻隔','Rx clear path'))
    }
    if(values.textContent!==message){
     values.textContent=message
     values.setAttribute('aria-label',message.replace(/-(?=\d)/g,tr('負 ','minus ')))
    }
   }
   const syncTask=()=>{
    if(location.hash==='#two-rooms'){
     hint.closest('.plan-head').after(pair)
     deskView=compareDesks
    }else{
     deskView=null
     pair.remove()
    }
    if(location.hash==='#pairs'){
     restore.after(task)
    }else{
     task.remove()
     task.open=false
    }
   }
   const changeTask=()=>{syncTask();if(dialog.open)draw()}
   syncTask()
   window.addEventListener('hashchange',changeTask)
   bedroomNote=()=>{
    const edited=geometry()!==original
    if(edited===restore.hidden){
     restore.hidden=!edited
     hint.dataset.zh=edited?'格局已修改，請還原後再記錄 '+role+' 組答案。':zh
     hint.dataset.en=edited?'Layout edited. Restore '+role+' before recording your answer.':english
    }
    const message=deskView&&roomKey()===desks
     ?tr('從 B 往上移兩次，哪一步讓右側變弱？下方單點為右側 Rx。','From B, tap ↑ twice. Which step weakens the right signal? The reading below is for Rx.')
     :tr(hint.dataset.zh,hint.dataset.en)
    if(hint.textContent!==message)hint.textContent=message
    if(task.isConnected){
     const title=tr(gap?'乙組維持 5 GHz · 投票規則':'甲組切到 2.4 GHz · 投票規則',
                    gap?'B · Keep 5 GHz · How to vote':'A · Select 2.4 GHz · How to vote')
     const rules=tr('位置和牆面都不動。和另一組交換臥室讀值（dBm）與括號裡的點數，先不說百分比。臥室至少要有 −50 dBm，且 80 點中至少 98% 要達到 −65 dBm。哪組過關？改成 97% 再投一次。兩組都過關就選臥室訊號較強的那組。',
                    'Leave devices and walls in place. Exchange bedroom dBm and counts in parentheses with the other team. Keep percentages private. Which plan reaches −50 dBm or better in the bedroom and −65 dBm or better at 98% or more of the 80 points? Vote again at 97%. If both pass, pick the stronger bedroom signal.')
     if(action.textContent!==title)action.textContent=title
     if(votes.textContent!==rules)votes.textContent=rules
     if(!edited&&band.value!==(gap?'1':'0'))return tr('請先切到 '+target+' 再記錄。','Select '+target+' before recording. ')
    }
    return edited?tr('已修改格局 · ','Edited layout · '):''
   }
   function restoreLayout(){
    if(restore.hidden||!restore.isConnected||!dialog.open)return
    imageRequest++;$('planFile').value=''
    startRoom()
    size();clearRanking();choose('router')
    dialog.scrollTop=0
    band.focus()
   }
   restore.onclick=()=>{
    if(restore.hidden)return
    const question=tr('捨棄目前的位置、尺寸與牆面修改，還原題目格局？','Discard changes to positions, dimensions and walls and restore the assigned layout?')
    if(window.self===window.top){
     if(window.confirm(question))restoreLayout()
     return
    }
    // School embeds may disallow browser prompts. Keep the decision
    // within the frame and leave the current work intact on dismissal.
    const ask=document.createElement('dialog'),message=document.createElement('p')
    message.id='restoreQuestion'
    message.textContent=question
    ask.setAttribute('aria-labelledby',message.id)
    ask.append(message)
    function action(label,apply){
     const button=document.createElement('button')
     button.type='button'
     button.textContent=label
     button.style.cssText='min-height:44px;padding:8px 12px;margin:4px;border:1px solid currentColor;border-radius:6px'
     button.onclick=()=>{
      ask.close()
      if(apply)restoreLayout()
     }
     ask.append(button)
     return button
    }
    const keep=action(tr('取消','Cancel'),false)
    keep.autofocus=true
    action(tr('還原 ','Restore ')+role,true)
    function dismiss(){ask.close()}
    dialog.addEventListener('close',dismiss)
    ask.onclose=()=>{
     dialog.removeEventListener('close',dismiss)
     ask.remove()
    }
    dialog.append(ask)
    ask.showModal()
   }
   // The heat map uses a finer mesh than the score. Show the actual
   // samples on request, without intercepting clicks or changing exports.
   const wrap=canvas.parentElement
   const toggle=document.createElement('label'),check=document.createElement('input'),caption=document.createElement('span')
   check.type='checkbox'
   check.id='showPlanSamples'
   check.autocomplete='off'
   check.style.cssText='width:18px;height:18px;accent-color:#79f3d6;margin:0'
   toggle.style.cssText='display:flex;align-items:center;gap:8px;min-height:36px;cursor:pointer;font-size:14px'
   caption.dataset.zh='顯示計分點'
   caption.dataset.en='Show scoring points'
   caption.textContent=tr(caption.dataset.zh,caption.dataset.en)
   toggle.append(check,caption)
   wrap.before(toggle)
   const overlay=document.createElement('div'),key=document.createElement('div')
   overlay.setAttribute('aria-hidden','true')
   overlay.id='sampleOverlay'
   overlay.style.cssText='position:absolute;inset:1px;pointer-events:none;container-type:size'
   wrap.style.position='relative'
   wrap.append(overlay)
   key.id='sampleKey'
   key.setAttribute('role','status')
   key.setAttribute('aria-atomic','true')
   key.style.cssText='font-size:14px;line-height:1.45;color:var(--ice);margin-top:6px'
   wrap.after(key)
   check.setAttribute('aria-describedby',key.id)
   check.onchange=draw
   sampleView={
    enabled:()=>check.checked,
    clear(){overlay.replaceChildren();key.textContent='';key.hidden=true},
    paint(marks,value){
     const cells=document.createDocumentFragment(),miss=[]
     for(const {p:[x,y],pass} of marks){
      const cell=document.createElement('span')
      const symbol=pass?'●':'×'
      cell.textContent=symbol
      cell.style.cssText='position:absolute;display:grid;place-items:center;transform:translate(-50%,-50%);border-radius:50%;font:bold 1em/1 Arial,sans-serif;left:'+100*x+'%;top:'+100*y+'%;'+
       (pass?'font-size:10px;font-size:min(12px,3.6cqw,7cqh);color:#fff;text-shadow:0 0 2px #000,0 0 2px #000':
        'font-size:15px;font-size:min(20px,5.6cqw,9cqh);color:white;background:#941833;box-shadow:0 0 0 1px white;width:1em;height:1em')
      if(!pass)miss.push([Math.floor(y*8)+1,Math.floor(x*10)+1])
      cells.append(cell)
     }
     overlay.replaceChildren(cells)
     const passed=marks.length-miss.length
     const legend=tr('● 達標　× 低於 −65 dBm','● Pass　× Below −65 dBm')
     const locations=miss.length&&miss.length<=4?' · '+miss.map(([row,col])=>tr('上起第 '+row+' 列左起第 '+col+' 點','row '+row+', column '+col)).join(' / '):''
     const message=legend+' · '+passed+'/'+marks.length+' · Rx '+value.replace('-','−')+locations
     key.hidden=false
     if(key.textContent!==message)key.textContent=message
    }
   }
   // Only a successful replacement or reset ends the exercise.
   leaveBedroom=()=>{
    window.removeEventListener('hashchange',changeTask)
    task.remove()
    pair.remove();deskView=null
    restore.remove()
    toggle.remove();overlay.remove();key.remove()
    wrap.style.removeProperty('position')
    sampleView=null
    bedroomNote=()=>""
    dialog.removeAttribute('aria-describedby')
    narrow.removeEventListener('change',resize)
    arrange(false)
    leaveBedroom=()=>{}
    hint.dataset.zh=text;hint.dataset.en=label;hint.textContent=tr(text,label)
   }
  }
 }else if(example==='equal-distance'){
  // This doorway position is NOT bedroom-gap. Keep distance in metres,
  // not normalized canvas coordinates, constant along the entire arc.
  const last=192,angle=Math.atan2(3,4),band=$('planBand')
  const at=n=>{
   if(n===0)return [.37,.25]
   if(n===last)return [.466,.73]
   const a=angle*n/last
   return [(8.5-4.8*Math.cos(a))/10,(1.5+4.8*Math.sin(a))/6]
  }
  const task=document.createElement('section')
  task.id='arcTask'
  task.innerHTML=`
   <style>
    #planDialog.arc{width:min(96vw,750px)}
    .arc .plan-head>div,.arc .plan-main>:not(.plan-canvas-wrap,.plan-legend,#arcTask,#arcNote),
    .arc .plan-side,.arc #planSummary{display:none}
    .arc .plan-layout{display:block}
    .arc .plan-head{align-items:center;margin-bottom:10px;padding-bottom:9px}
    .arc .plan-head h2{font-size:clamp(18px,3.4vw,25px);line-height:1.25}
    #planDialog.arc #planClose{flex-shrink:0}
    .arc #planCanvas{cursor:default}
    .arc .plan-toolbar{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:0}
    .arc .plan-toolbar button{min-height:42px;font-size:14px;padding:5px}
    .arc .plan-toolbar button[aria-pressed=true]:hover{color:var(--ink)}
    #arcMove{display:block;width:100%;height:34px;accent-color:var(--ice);margin:0;cursor:pointer}
    #arcResult{display:flex;gap:2px 12px;align-items:baseline;flex-wrap:wrap;margin:6px 0 9px;font-size:14px}
    #arcResult strong{font-size:clamp(20px,4vw,26px);color:var(--ice);font-variant-numeric:tabular-nums}
    #arcNote p{font-size:14px;color:var(--dim);margin:6px 0}
    #arcEdit{color:var(--ice);padding:10px 0;text-decoration:underline}
   </style>
   <div class="plan-toolbar"><button id="arcA" type="button"></button><button id="arcB" type="button"></button></div>
   <input id="arcMove" type="range" min="0" max="192" value="0" step="1" autocomplete="off">
   <div class="plan-toolbar"><button type="button" id="arc5">5.18 GHz</button><button type="button" id="arc2">2.437 GHz</button></div>
   <div id="arcResult" role="status" aria-atomic="true"><strong></strong><span></span></div>`
  const heading=document.createElement('h2'),note=document.createElement('div')
  heading.id='arcHeading';note.id='arcNote'
  note.innerHTML='<p></p><p></p><button type="button" id="arcEdit"></button>'
  dialog.querySelector('.plan-head').prepend(heading)
  dialog.querySelector('.plan-main').prepend(task)
  dialog.querySelector('.plan-legend').after(note)
  dialog.classList.add('arc')
  dialog.setAttribute('aria-labelledby',heading.id)
  canvas.inert=true
  const slider=$('arcMove'),value=$('arcResult').firstElementChild,detail=value.nextElementSibling
  paintArc=()=>{
   const [x,y]=pix(probe)
   ctx.save();ctx.lineWidth=4;ctx.strokeStyle='#fff';ctx.setLineDash([8,7])
   ctx.beginPath();ctx.arc(x,y,canvas.width*.48,Math.PI-angle,Math.PI);ctx.stroke()
   ctx.font='bold 32px system-ui';ctx.fillStyle='white'
   for(const [n,letter] of [[0,'A'],[last,'B']]){
    const [u,v]=pix(at(n));ctx.fillText(letter,u-45,v+10)
   }
   ctx.setLineDash([])
   for(const [p,label,fill] of [[router,'Tx','#79f3d6'],[probe,'Rx','#ffa521']]){
    const [u,v]=pix(p)
    ctx.fillStyle=fill;ctx.beginPath();ctx.arc(u,v,13,0,2*Math.PI);ctx.fill()
    ctx.strokeStyle='white';ctx.lineWidth=3;ctx.stroke()
    ctx.fillStyle='#101719';ctx.fillRect(u+18,v-21,55,42)
    ctx.fillStyle=fill;ctx.fillText(label,u+23,v+11)
   }
   ctx.restore()
  }
  let channel=1
  function refresh(){
   if(!paintArc)return
   bedroom(false)
   if(canvas.width!==900||canvas.height!==540)size()
   const n=+slider.value
   router=at(n);band.value=String(channel)
   heading.textContent=tr('相距 4.80 公尺，收訊一樣嗎？','Same 4.80 m. Same signal?')
   $('arcA').textContent=tr('A · 正對牆面','A · Wall')
   $('arcB').textContent=tr('B · 對準門口','B · Doorway')
   for(const [id,active] of [['arcA',n===0],['arcB',n===last],['arc5',channel===1],['arc2',channel===0]])
    $(id).setAttribute('aria-pressed',String(active))
   slider.setAttribute('aria-label',tr('沿圓弧從 A 移到 B','Move from A to B along the arc'))
   const point=n===0?'A':n===last?'B':n+' / '+last
   slider.setAttribute('aria-valuetext',point)
   const estimateAt=p=>estimate(p,probe,10,6,walls,channel)
   const {db,hits}=estimateAt(router),delta=db-estimateAt(at(0)).db
   value.textContent=db.toFixed(2).replace('-','−')+' dBm'
   value.setAttribute('aria-label',db.toFixed(2).replace('-',tr('負 ','minus '))+' dBm')
   detail.textContent=tr('模擬 ','Simulated ')+point+' · '+(hits?tr('穿過混凝土牆','Through concrete'):tr('通過門口','Through doorway'))+
    (n?' · '+tr('相較 A ','vs A ')+(delta>=0?'+':'')+delta.toFixed(2)+' dB':'')
   note.children[0].textContent=tr('點 A、B 或拖動滑桿。路由器 Tx 沿虛線移動，接收器 Rx 固定。換個頻段，差距會變多少？','Tap A or B, or slide the router (Tx) along the dotted arc. The receiver (Rx) stays put. How does the gap change with frequency?')
   note.children[1].textContent=tr('只模擬直達路徑。白線移出 15 公分厚的混凝土牆時，估算值會跳變。未計反射、繞射與干擾，網速須實測。','Direct path only. The estimate jumps when the white line clears the 15 cm concrete wall. Reflections, diffraction and interference are omitted. Test speed on site.')
   $('arcEdit').textContent=tr('結束等距比較，自由編輯這個房間','End comparison and edit this room')
   draw()
  }
  $('arcA').onclick=()=>{slider.value=0;refresh()}
  $('arcB').onclick=()=>{slider.value=last;refresh()}
  $('arc5').onclick=()=>{channel=1;refresh()}
  $('arc2').onclick=()=>{channel=0;refresh()}
  slider.oninput=refresh
  const language=new MutationObserver(refresh)
  language.observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
  window.addEventListener('pageshow',()=>setTimeout(refresh,0))
  $('arcEdit').onclick=()=>{
   language.disconnect();paintArc=null;canvas.inert=false
   dialog.classList.remove('arc');dialog.setAttribute('aria-labelledby','planTitle')
   task.remove();heading.remove();note.remove()
   choose('router');$('planBand').focus()
  }
  refresh()
 }else if(startOpen){
  // Links opened in the same tab share this document. Only public presets
  // belong in the fragment. Never put a working plan in history or storage.
  const spots={A:.9,B:.7,C:.6}
  const readSpot=()=>/^#coverage-([ABC])$/.exec(location.hash)?.[1]
  const exercise=document.createElement('div')
  exercise.id='coverageSpots'
  const caption=document.createElement('p'),buttons=document.createElement('div')
  const side=dialog.querySelector('.plan-side'),reading=$('planReading'),metrics=$('planMetrics')
  const label=reading.previousElementSibling,report=document.createElement('div')
  report.style.cssText='font-size:14px;line-height:1.45;margin-bottom:12px'
  const value=document.createElement('div')
  value.style.cssText='display:flex;flex-wrap:wrap;gap:8px;align-items:baseline;color:var(--ice)'
  const guide=dialog.querySelector('.plan-head p')
  buttons.className='plan-toolbar'
  caption.style.cssText='font-size:14px;margin:10px 0 6px'
  caption.dataset.zh='載入 5 GHz 起始圖，比較達到 −65 dBm 的取樣點數。'
  caption.dataset.en='Load a 5 GHz layout and compare how many points reach −65 dBm.'
  caption.textContent=tr(caption.dataset.zh,caption.dataset.en)
  exercise.append(caption,buttons,report)
  dialog.querySelector('.plan-main').prepend(exercise)
  const layout=()=>JSON.stringify([fields(),$('planBand').value,router,probe,walls])
  let active='',baseline=''
  function load(spot,fromButton=false){
   const hash=spot?'#coverage-'+spot:''
   if(baseline&&(img||pending||$('planFile').files.length||layout()!==baseline)){
    if(!window.confirm(tr('載入起始圖會取代目前的修改、牆面與底圖。要繼續嗎？','Loading this layout replaces your edits, walls and background. Continue?'))){
     if(!fromButton){
      try{history.replaceState(history.state,'',location.pathname+location.search+(active?'#coverage-'+active:''))}catch{
       setStatus('目前規劃已保留，網址未同步。','Plan kept. The address could not be restored.')
      }
     }
     return
    }
   }
   if(fromButton&&location.hash!==hash){
    try{history.pushState(null,'',hash)}catch{
     setStatus('無法切換網址，保留目前規劃。','Cannot change the address. Plan kept.')
     return
    }
   }
   changed();imageRequest++;img=null;$('planFile').value='';clearRanking()
   $('planBand').value=spot?'1':'0'
   $('planWidth').value=8;$('planHeight').value=6
   router=[spots[spot]??.25,.5];probe=[.8,.5]
   walls=spot?[{a:[.5,0],b:[.5,1],kind:'concrete',mm:150}]:[]
   // The next draw runs on an animation frame. Don't show the previous
   // measurements beside the new position for that frame.
   reportPlan('—','')
   active=spot;baseline=layout()
   exercise.hidden=!spot
   guide.hidden=!!spot
   if(spot&&!report.contains(reading)){
    value.append(label,reading)
    report.append(value,metrics)
   }else if(!spot&&report.contains(reading))side.prepend(label,reading,metrics)
   markPosition()
   if(!dialog.open)dialog.showModal()
   dialog.scrollTop=0
   size();choose('router')
  }
  for(const [id,zh,en] of [['A','靠右牆','Right'],['B','往中間','Inward'],['C','近隔牆','Partition']]){
   const b=document.createElement('button')
   b.type='button';b.dataset.spot=id
   b.dataset.zh=id+' · '+zh;b.dataset.en=id+' · '+en
   b.textContent=tr(b.dataset.zh,b.dataset.en)
   b.onclick=()=>load(id,true)
   buttons.append(b)
  }
  function markPosition(){
   if(!active)return
   const matching=!img&&layout()===baseline
   for(const b of buttons.children)b.setAttribute('aria-pressed',String(matching&&b.dataset.spot===active))
  }
  // A manual edit, a file import or a reset can leave every preset.
  new MutationObserver(markPosition).observe(metrics,{childList:true})
  load(readSpot()||'')
  window.addEventListener('hashchange',event=>{
   if(event.newURL!==location.href)return
   const spot=readSpot()
   if(spot||(!location.hash&&active))load(spot||'')
  })
  return
 }
 size();draw()
 if(startOpen)$('planOpen').click()
}
if(typeof document!=='undefined')boot()
