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
function nearWall(p,walls,w,h){
 const a=xy(p,w,h)
 return walls.some(o=>{const b=xy(o.a,w,h),c=xy(o.b,w,h),v=[c[0]-b[0],c[1]-b[1]],l=v[0]**2+v[1]**2,t=l?clamp(((a[0]-b[0])*v[0]+(a[1]-b[1])*v[1])/l,0,1):0;return Math.hypot(a[0]-b[0]-t*v[0],a[1]-b[1]-t*v[1])<.25})
}
export function score(tx,w,h,walls,band){
 const points=grid(10,8).filter(p=>!nearWall(p,walls,w,h))
 const values=points.map(p=>Math.max(-130,estimate(tx,p,w,h,walls,band).db)).sort((a,b)=>a-b)
 if(!values.length)return null
 return {p10:values[Math.floor((values.length-1)*.1)],coverage:values.filter(x=>x>=-65).length/values.length,min:values[0],samples:values.length}
}
export function optimize(tx,w,h,walls,band){
 const candidates=grid(5,5).filter(p=>!nearWall(p,walls,w,h))
 if(!nearWall(tx,walls,w,h)&&!candidates.some(p=>p[0]===tx[0]&&p[1]===tx[1]))candidates.push(tx)
 return candidates.map(p=>({p,...score(p,w,h,walls,band)})).filter(r=>Number.isFinite(r.p10)).sort((a,b)=>b.p10-a.p10||b.coverage-a.coverage).slice(0,3)
}
function boot(){
 const $=id=>document.getElementById(id),dialog=$('planDialog'),canvas=$('planCanvas'),ctx=canvas?.getContext('2d')
 if(!dialog||!ctx)return
 const en=()=>document.documentElement.lang==='en',tr=(zh,x)=>en()?x:zh
 let walls=[],router=[.25,.5],probe=[.8,.5],mode='router',pending=null,img=null,best=[],frame=0,imageRequest=0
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
 function draw(){
  cancelAnimationFrame(frame)
  const invalid=!valid()
  $('planOptimize').disabled=$('planExport').disabled=invalid
  if(invalid){
   ctx.clearRect(0,0,canvas.width,canvas.height)
   $('planReading').textContent='—'
   $('planMetrics').textContent=tr('請輸入有效的長寬。','Enter valid dimensions.')
   $('planWallCount').textContent=tr('牆面 ','Walls ')+walls.length+'/40'
   ready()
   return
  }
  frame=requestAnimationFrame(()=>{
   const [w,h]=fields(),band=+$('planBand').value
   ctx.fillStyle='#14232a';ctx.fillRect(0,0,canvas.width,canvas.height)
   if(img)ctx.drawImage(img,0,0,canvas.width,canvas.height)
   else{for(let i=0;i<=w;i++)line([i/w,0],[i/w,1],'#3d5058',1);for(let j=0;j<=h;j++)line([0,j/h],[1,j/h],'#3d5058',1)}
   const nx=40,ny=Math.max(8,Math.min(40,Math.round(nx*h/w)))
   for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const p=[(x+.5)/nx,(y+.5)/ny];ctx.fillStyle=color(estimate(router,p,w,h,walls,band).db);ctx.fillRect(x*canvas.width/nx,y*canvas.height/ny,canvas.width/nx+1,canvas.height/ny+1)}
   walls.forEach(o=>line(o.a,o.b,'#f3d6a1',Math.max(3,canvas.width*.006)))
   if(pending)dot(pending,'1','#ffa521')
   line(router,probe,'#ffffffb0',2);dot(router,'Tx','#79f3d6');dot(probe,'Rx','#ffa521')
   if(best.length)dot(best[0].p,tr('建議','Best'),'#afadff')
   const r=estimate(router,probe,w,h,walls,band),s=score(router,w,h,walls,band)
   $('planReading').textContent=number(r.db)
   $('planMetrics').textContent=s?tr('穿牆 ','Walls crossed ')+r.hits+' · '+tr('取樣 ≥ −65 dBm ','Samples ≥ −65 dBm ')+Math.round(s.coverage*100)+'% · '+tr('低端 10% ','10th percentile ')+number(s.p10):tr('無有效取樣點','No valid sampling points')
   $('planWallCount').textContent=tr('牆面 ','Walls ')+walls.length+'/40'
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
 $('planReset').onclick=()=>{imageRequest++;walls=[];pending=null;img=null;router=[.25,.5];probe=[.8,.5];$('planFile').value='';$('planWidth').value=8;$('planHeight').value=6;size();invalidate();choose('router')}
 $('planFile').onchange=()=>{
  const request=++imageRequest,f=$('planFile').files[0];if(!f)return
  if(f.size>8*1024*1024||!['image/png','image/jpeg','image/webp'].includes(f.type)){setStatus('請選擇不超過 8 MB 的 PNG、JPG 或 WebP。','Choose PNG, JPG or WebP up to 8 MB.');return}
  const u=URL.createObjectURL(f),picture=new Image()
  picture.onload=()=>{URL.revokeObjectURL(u);if(request!==imageRequest)return;if(picture.naturalWidth*picture.naturalHeight>25000000){setStatus('圖片解析度過大。','Image resolution is too large.');return}img=picture;walls=[];invalidate();setStatus('圖片只存於此頁。請設定整張圖的實際長寬，再描繪牆面。','Image stays on this page. Set the physical size of the whole image, then trace the walls.')}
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
  const a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify(r,null,2)],{type:'application/json'}));a.href=u;a.download='futurelab-wifi-plan.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)
 }
 $('planClose').onclick=()=>dialog.close()
 $('planOpen').onclick=()=>{dialog.showModal();size();choose('router')}
 new MutationObserver(()=>{if(dialog.open){choose(mode);draw()}}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 size();draw();if(new URLSearchParams(location.search).get('mode')==='plan')$('planOpen').click()
}
if(typeof document!=='undefined')boot()
