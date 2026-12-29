async function loadGraphics(){
 // Start the engine's dependencies alongside the scene entry point.
 const [T,{furnished,vec}]=await Promise.all([
  import('./vendor/three.module.min.js'),
  import('./room.mjs?v=20261229-parallel'),
  import('./vendor/three.core.min.js')
 ])
 return {T,furnished,vec}
}
function requestRoomTextures(){
 const suffix=matchMedia('(max-width: 700px)').matches?'-mobile':''
 return ['interior','garden'].map(name=>{
  const image=new Image()
  image.src=`./${name}${suffix}.webp`
  return image
 })
}
let T,vec,furnished,perspective,ortho,mapTex,floorMap
import {samples,quality,slab,clamp,place,signal,defaults,dist,optimize,media,items,objects,wall,shift,moveable,contains,resetRoom,engine,freq,interaction,compare} from './radio.mjs'
const $=id=>document.getElementById(id),stage=$('stage');let ctx=$('overlay').getContext('2d')
const requestedLanguage=new URLSearchParams(location.search).get('lang')
let en=requestedLanguage===null ? /^en(?:-|$)/i.test(navigator.language||'') : requestedLanguage==='en'
const tr=(zh,eng)=>en?eng:zh
let scene,renderer,world,camera,view=0,heat=false,rays=true,points=defaults(),band=1,mat=1,W,H,pixel,az=.33,el=.615,zoom=1,report,backup,heatDirty=true,frame=0,timer
// The floor plan is rendered by the same interaction controller and radio engine.
let flatMode=true,reason2d='pending',planAngle=0,planScale=1
function flatProject(p){
 const c=Math.cos(planAngle),s=Math.sin(planAngle)
 return [W/2+planScale*(p[0]*c-p[1]*s),H/2+planScale*(p[0]*s+p[1]*c)]
}
function flatGround(x,y){
 const X=(x-W/2)/planScale,Z=(y-H/2)/planScale,c=Math.cos(planAngle),s=Math.sin(planAngle)
 return {x:X*c+Z*s,z:-X*s+Z*c}
}
function flatScene(){
 const c=Math.abs(Math.cos(planAngle)),s=Math.abs(Math.sin(planAngle))
 planScale=zoom*Math.min((W-14)/(7.4*c+5*s),(H-36)/(7.4*s+5*c))
 ctx.save();ctx.translate(W/2,H/2);ctx.rotate(planAngle);ctx.scale(planScale,planScale)
 function rect(x,z,w,d,color,r=0){
  ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,z,w,d,r);else ctx.rect(x,z,w,d)
  ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='#60402277';ctx.lineWidth=.014;ctx.stroke()
 }
 rect(-3.7,-2.5,7.4,5,'#67503a')
 rect(-3.6,-2.4,7.2,4.8,'#e5c7a2')
 rect(-3.68,-2.4,.08,4.8,'#8fc3c4')
 for(let z=-2.4;z<2.39;z+=.24)rect(-3.6,z,7.2,.24,'#f9dfba44')
 rect(-3.1,-1.28,3.88,2.6,'#f1e5ce',.04)
 const fills={brick:'#bc6748',wood:'#98623a',metal:'#738088',glass:'#a7d7d6',cloth:'#e2c9ad',gypsum:'#fff8ea',concrete:'#a9a198',plant:'#668151'}
 for(const o of items.slice(0,11)){
  if(o.kind==='none')continue
  const [x,z,r,b]=o,w=r-x,h=b-z
  ctx.shadowBlur=9;ctx.shadowColor='#35240d4a';ctx.shadowOffsetY=4
  rect(x,z,w,h,fills[o.kind],o.id===2||o.id>=8&&o.id<10?w/2:.035)
  ctx.shadowBlur=0;ctx.shadowOffsetY=0
  if(o.id===0)for(let i=0;i<3;i++)rect(x+.14+.95*i,z+.18,.91,.7,'#f6e6d1',.08)
  if(o.id===1||o.id===6)rect(x+.06,z+.06,w-.12,h-.14,'#fff8e444',.05)
  if(o.id===7)for(let j=0;j<8;j++)rect(x+.04,z+.05+j*.22,.33,.17,j%2?'#b2916f':'#544638')
 }
 if(heat){ctx.globalAlpha=.67;ctx.drawImage(heatCanvas,-3.6,-2.4,7.2,4.8);ctx.globalAlpha=1}
 for(const [i,[x,z]] of points.entries()){
  rect(x-.22,z-.14,.44,.28,i?'#ddd8cf':'#35291c',.04)
  if(i)rect(x-.2,z-.11,.4,.16,'#334755')
 }
 ctx.restore()
}
function status(){
 const msg={pending:tr('平面圖可操作，正在載入 3D。','Floor plan ready. Loading 3D.'),module:tr('3D 模組未載入','3D module unavailable'),webgl:tr('WebGL 無法使用','WebGL unavailable'),scene:tr('客廳場景載入失敗','Room assets failed'),timeout:tr('場景載入逾時','Scene timed out'),lost:tr('WebGL 連線中斷','WebGL context lost')}
 $('flat').textContent=flatMode&&world?tr('回到 3D','Return to 3D'):world?tr('平面圖','Floor plan'):tr('重試 3D','Retry 3D')
 $('flat').disabled=reason2d==='pending'
 $('boot').hidden=!reason2d
 if(reason2d)$('boot').textContent=msg[reason2d]+(reason2d==='pending'?'':tr('，已切換至可操作平面圖。',' — using the interactive floor plan.'))
 $('scene').hidden=flatMode
 $('live').disabled=!world;$('orbit').disabled=!world
 $('hint').textContent=tr('拖設備或家具移動，點家具換材質。拖空白處旋轉。','Drag devices or furniture. Tap to edit. Drag empty space to rotate.')
}
const project=p=>{if(photo)return picturePoint(p);if(flatMode)return flatProject(p);let a=vec(p[0],p[2],p[1]).project(camera);return [(a.x+1)*.5*W,(1-a.y)*.5*H,a.z]}
let selected=wall,proposal=null
const wallTypes=['gypsum','brick','concrete','none','wood','metal','glass']
const labels=k=>media[k][+en],name=o=>o[7+Number(en)]
const qname=q=>tr(['無路徑','偏弱','普通','良好','極佳'][q],['No ray','Weak','Fair','Good','Strong'][q])
const number=v=>Number.isFinite(v)?v.toFixed(1).replace('-','−'):'—'
const diff=v=>!Number.isFinite(v)?'—':Math.abs(v)<.05?(v?'≈0':'0.0'):(v>0?'+':'')+number(v)
const pair=(a,b)=>'<div class="row"><span>'+a+'</span><b>'+b+'</b></div>'
const pct=v=>v>0&&v<.001?'&lt;0.1%':(Math.floor(v*1000+1e-8)/10).toFixed(1)+'%'
function selectItem(o){
 selected=o;update()
}
function bars(v){
 return '<div class="power">'+[[tr('穿透','Through'),v.T,'#70f4d5'],[tr('反射','Reflection'),v.R,'#ffbd70'],[tr('散射¹','Scatter¹'),v.S,'#85c2ff'],[tr('其餘','Other'),v.A,'#c7ced0']].map(([l,a,c])=>'<div class="row" style="--tint:'+c+'"><span>'+l+'</span><i><b style="width:'+a*100+'%"></b></i><strong>'+pct(a)+'</strong></div>').join('')+'</div>'
}
// Lesson probes include a support height. A free move can snap the laptop
// to a lower surface even if the user returns to the same plan coordinates.
let lessonSeat=0
// Only fixed seat links have a reference level. Keep the original heading
// stable and show the laptop reading beside the band controls on small screens.
let seatStart,seatReading
function showSeatReading(db){
 if(!seatReading)return
 const level=Number.isFinite(db)
  ?number(db)+' dBm · Δ '+diff(db-seatStart)+' dB'
  :tr('模型無可用路徑','No modeled path')
 const line=tr('目前 ','Now ')+(band?'5':'2.4')+' GHz · '+level
 if(seatReading.textContent!==line)seatReading.textContent=line
}
const returnSeat=document.createElement('button')
returnSeat.type='button'
returnSeat.id='returnSeat'
returnSeat.style.cssText='text-decoration:underline;min-height:44px'
function atSeat(p){return lessonSeat&&dist(p,samples[lessonSeat-1])<1e-6}
function locationOf(p){
 if(atSeat(p)){
  const label=tr(['沙發左','沙發右','書桌','窗邊單椅','右前方'],['Left sofa','Right sofa','Desk','Window chair','Front right'])[lessonSeat-1]
  return label+' P'+lessonSeat+tr('（高 '+p[2].toFixed(2)+' m）',' ('+p[2].toFixed(2)+' m)')
 }
 const found=objects.find(o=>o.id!==4&&contains(p[0],p[1],o)&&p[2]>.04)
 return found?name(found):tr('地板','Floor')
}
function showLocations(){
 const line=$('locations')
 if(!line.firstElementChild)line.append(document.createElement('b'),document.createElement('b'),returnSeat)
 line.children[0].textContent='Tx '+tr('路由器','Router')+' · '+locationOf(points[0])
 line.children[1].textContent='Rx '+tr('筆電','Laptop')+' · '+locationOf(points[1])
 returnSeat.hidden=!lessonSeat||!!atSeat(points[1])
 if(returnSeat.hidden)return
 const target=samples[lessonSeat-1],label='P'+lessonSeat
 // Never put the receiver into moved furniture or on top of the router.
 const blocked=objects.some(o=>(o.dx||o.dz)&&(contains(...target.slice(0,2),o.base)||contains(...target.slice(0,2),o)))
 const near=dist(points[0],target)<.46
 returnSeat.disabled=blocked||near
 returnSeat.textContent=blocked?tr('請先復原'+label+'的家具','Restore furniture at '+label+' first'):
  near?tr('請將路由器移離 '+label+' 至少 46 公分','Move router at least 46 cm from '+label):
  tr('只把筆電放回 '+label,'Return laptop to '+label)+' ('+target[2].toFixed(2)+' m)'
}
returnSeat.onclick=()=>{
 if(!lessonSeat||returnSeat.hidden||returnSeat.disabled)return
 moveTo(1,samples[lessonSeat-1].slice())
 showReading()
}
function recommendation(p){
 const whole=$('goal').selectedIndex===2
 const near=dist(p.tx,p.rx)
 const where=p.site?tr('★ 建議把路由器放在','★ Place router on ')+p.site[3+Number(en)]:tr('維持路由器現址','Keep the current router position')
 const label=whole?tr('六點中最弱','Weakest of six'):tr('筆電收訊','Laptop')
 const detail=whole?tr('筆電另計 ','Laptop separately ')+number(report.db)+' → '+number(signal(p.tx,p.rx,band))+' dBm':tr('建議位置距筆電 ','Suggested distance ')+near.toFixed(2)+' m'+(near<1?tr('，只優化這台筆電',' · Close to this laptop'):'')
 const delta=isFinite(p.value)&&isFinite(p.start)?' ('+diff(p.value-p.start)+' dB)':''
 const rows=p.candidates.map(c=>'<li><span>'+(c.site?c.site[3+Number(en)]:tr('現在的位置','Current position'))+'</span><b>'+number(c.value)+' dBm</b></li>').join('')
 const rank='<details><summary>'+tr('查看候選點排名','See ranked locations')+'</summary><ol>'+rows+'</ol></details>'
 return '<strong>'+where+' · '+label+' '+number(p.start)+' → '+number(p.value)+' dBm'+delta+'</strong><small>'+tr('筆電固定在','Laptop stays at ')+locationOf(points[1])+' · '+detail+' · '+p.count+tr(' 個候選點含現址',' candidates incl. current')+'</small>'+rank
}
function panel(){
 // Changing a material redraws the controls and may reorder the ranking.
 const focused=document.activeElement
 const group=focused?.closest('#material, #results, #underSamples')
 const kind=group&&focused.dataset.kind
 showLocations()
 const o=selected,hit=interaction(report,o),v=hit?.value,k=o.kind
 const options=[10,1,2,5,6,3,7,0,4,11,12,13,14,15,16,8,9].map(i=>'<option value="'+i+'">'+name(items[i])+(i>=8&&i<10?' '+(i-7):'')+'</option>').join('')
 if($('object').innerHTML!==options)$('object').innerHTML=options
 $('object').value=o.id
 const change=[1,2,3,5,6,7,10].includes(o.id)
 const mats=o===wall?['brick','wood','metal','glass','gypsum','concrete','none']:['wood','metal','glass']
 $('example').hidden=!(points.every((p,i)=>dist(p,defaults()[i])<.001)&&!objects[1].dx&&!objects[1].dz)
 const control=change?mats.map(m=>'<button data-kind="'+m+'" aria-pressed="'+(k===m)+'">'+labels(m)+'</button>').join(''):''
 if($('material').innerHTML!==control)$('material').innerHTML=control
 $('compare').hidden=!change||k==='none'
 $('swatches').hidden=$('samples').hidden=!change||k==='none'
 for(const b of $('samples').querySelectorAll('button')){b.hidden=!mats.includes(b.dataset.kind);b.setAttribute('aria-pressed',b.dataset.kind===k)}
 let rows,result='',reason='',heading=name(o)+' · '+labels(k),sub=tr('材質和訊號','Materials & signal')
 if(change&&k!=='none'){
  rows=compare(o,...points,band);const first=rows[0],top=rows.filter(x=>first.db===x.db||first.db-x.db<.5)
  const tied=top.length>1,exact=tied&&first.db===top.at(-1).db
  const keep=top.some(x=>x.kind===k)
  const preferred=labels(first.kind)
  heading=keep?tr('保留'+labels(k)+'即可','Keep '+labels(k).toLowerCase()):tr('建議選'+preferred,'Try '+preferred.toLowerCase())
  sub=name(o)+' · '+tr('只換材質，位置與厚度固定','Only the material changes')
  result='<table><tr><td>'+tr('材質','Material')+'</td><td>dBm</td><td>'+tr('品質','Quality')+'</td><td>Δ dB</td></tr>'+rows.map(r=>'<tr><td><button data-kind="'+r.kind+'" aria-pressed="'+(k===r.kind)+'">'+labels(r.kind)+(k===r.kind?' ✓':'')+'</button></td><td>'+number(r.db)+'</td><td>'+qname(r.q)+'</td><td>'+diff(r.delta)+'</td></tr>').join('')+'</table>'
  if(tied)reason=top.map(r=>labels(r.kind)).join(tr('、',', '))+tr(exact?'並列第一。':'相差不到 0.5 dB。',exact?' tie for first.':' are within 0.5 dB.')
  if(!hit)reason+=tr('目前沒有計入的路徑經過這個物件。',' No active path touches this object.')
  else if(hit.mode==='through'){
   const a=slab(first.kind,o.mm,band,hit.cos)
   reason+=tr('此角度下，'+preferred+'讓 '+pct(a.T)+' 的入射功率穿過。鐵會擋住直達波。',' At this angle, '+preferred.toLowerCase()+' transmits '+pct(a.T)+' of incident power. Iron blocks the direct ray.')
  }else reason+=tr('這裡只影響間接路徑。',' Only indirect paths change here.')
  if(!tied&&hit?.mode!=='through')reason+=tr(preferred+'的各路徑合計接收功率最高。',' '+preferred+' gives the highest total received power.')
  if(!Number.isFinite(first.db)){heading=tr('沒有可用路徑','No active rays');reason=tr('目前模型無法排名。','No modeled path. Cannot rank materials.')}
  if(rows.some(r=>r.delta==null))reason+=tr('「—」代表沒有路徑或無法比較。',' A dash means no path or no valid difference.')
 }
 $('suggestion').textContent=rows?tr(heading+'。',heading+'.'):''
 $('subtitle').textContent=rows?tr('只換材質，位置與厚度固定','Fixed position & thickness'):''
 const slots=o===wall?['brick','glass','wood','metal']:['wood','glass','metal']
 $('underSamples').innerHTML=!rows?'':slots.map(m=>rows.find(r=>r.kind===m)).filter(Boolean).map(r=>'<button data-kind="'+r.kind+'" aria-pressed="'+(k===r.kind)+'">'+labels(r.kind)+'<small>'+number(r.db)+' dBm</small></button>').join('')
 $('results').innerHTML=result
 if(kind&&!focused.isConnected){
  const next=[...group.querySelectorAll('button')].find(b=>b.dataset.kind===kind)
  next?.focus({preventScroll:true})
 }
 $('interpret').innerHTML=reason
 let details=pair(name(o)+' / '+labels(k)+(o.mm&&k!=='none'?' · '+o.mm+' mm':''),freq(band)+' GHz')
 if(!o.mm||k==='none')details+='<p>'+tr(k==='none'?'沒有隔間。':'厚度或電性資料不足，未建模，收訊計算略過。',k==='none'?'No partition.':'Missing properties. Not modeled in the link budget.')+'</p>'
 else if(!hit)details+='<p>'+tr('目前沒有路徑碰到這個物件，入射角與比例不適用。','No active ray hits this object. Angles and fractions do not apply.')+'</p>'
 if(hit){
  const mode={through:tr('直達路徑','Direct ray'),indirect:tr('間接路徑穿透','Indirect crossing'),scatter:tr('散射路徑','Scattered ray'),bounce:tr('反射路徑','Reflected ray')}[hit.mode]
  details+='<p>'+mode+' · '+tr('入射 ','Incidence ')+Math.round(Math.acos(clamp(hit.cos,0,1))*180/Math.PI)+'°'+(v?.ref!=null?' · '+tr('折射 ','Refraction ')+Math.round(v.ref)+'°':'')+'</p>'
  if(v)details+=bars(v)+'<p>'+tr('¹ 散射為假設。其餘含吸收與未追蹤功率。','¹ Assumed scattering. Other includes absorption and untracked power.')+'</p>'
 }
 if(k==='metal')details+='<p>'+tr('理想導體近似，折射未建模。','Ideal conductor. Refraction not modeled.')+'</p>'
 if(media[k][2]){
  const m=media[k]
  details+='<p>'+tr('典型值','Typical')+' · εᵣ '+m[2]+' · σ '+(m[3]*freq(band)**m[4]).toFixed(3)+' S/m</p>'
 }
 $('physics').innerHTML=details
 const ctl=moveable.includes(o.id)?'<p>'+tr('拖曳家具，或每次移 10 cm','Drag or step 10 cm')+'</p><div class="row">'+['←','↑','↓','→'].map((v,i)=>'<button data-step="'+i+'">'+v+'</button>').join('')+'</div>':''
 if($('nudge').innerHTML!==ctl)$('nudge').innerHTML=ctl
 $('proposal').hidden=!proposal
 if(proposal){
  const p=proposal
  $('advice').innerHTML=recommendation(p)
  if(!isFinite(p.value))$('advice').textContent=tr('所有候選點都沒有可用路徑。','No modeled path at any candidate.')
  $('accept').hidden=!p.site
 }
}
function invalidate(){backup=proposal=null;heatDirty=true;announce('')}
function replace(k){
 if(selected===wall&&wall.kind==='none'&&k!=='none'&&objects.some(o=>o.id!==4&&o[0]<wall[2]&&o[2]>wall[0]&&o[1]<wall[3])){announce(tr('請先移開隔間位置的家具。','Move furniture clear of the partition.'));return}
 selected.kind=k
 if(selected===wall&&k!=='none')points=points.map(p=>p[0]>.81&&p[0]<1.39&&p[1]<.52?place(...p):p)
 invalidate();update()
}
function relocate(o,x,z){
 const oldX=o.dx,oldZ=o.dz,carry=points.map(p=>contains(...p.slice(0,2),o)&&p[2]>.04)
 if(!shift(o,x,z))return false
 const next=points.map((p,i)=>carry[i]?[p[0]+o.dx-oldX,p[1]+o.dz-oldZ,p[2]]:p)
 if(dist(...next)<.46||next.some((p,i)=>!carry[i]&&contains(p[0],p[1],o))){shift(o,oldX,oldZ);return false}
 points=next;invalidate();update();return true
}
function pick(x,y){
 if(flatMode){
  const origin=flatGround(x,y),{x:X,z:Z}=origin
  const o=items.slice(0,11).find(o=>o.kind!=='none'&&contains(X,Z,o))||(Math.abs(X)>3.48&&Math.abs(X)<3.78?items[X<0?11:13]:Math.abs(Z)>2.31&&Math.abs(Z)<2.65?items[Z<0?12:14]:null)
  return o?{o,h:0,origin}:null
 }
 const ray=new T.Raycaster()
 ray.setFromCamera(new T.Vector2(x*2/W-1,1-y*2/H),camera)
 for(const h of ray.intersectObjects(Object.values(world.models).filter(g=>g.visible),true)){
  let m=h.object
  while(m&&m.userData.id==null)m=m.parent
  if(m)return {o:items[m.userData.id],h:h.point.y,origin:h.point}
 }
}

let lastMap=0
const heatCanvas=document.createElement('canvas');heatCanvas.width=528;heatCanvas.height=352
const heatCtx=heatCanvas.getContext('2d')
function heatmap(){
 const sim=engine(band)
 const grid=new Float32Array(66*44),img=heatCtx.createImageData(528,352)
 const palette=[[13,48,171],[23,177,214],[62,209,135],[255,215,39],[255,47,7]]
 for(let j=0;j<44;j++)for(let i=0;i<66;i++)grid[j*66+i]=sim(points[0],[(i+.5)*7.2/66-3.6,(j+.5)*4.8/44-2.4,.78])
 // Bilinear display interpolation only. Values, rankings and ray paths use the RF engine.
 for(let y=0;y<352;y++)for(let x=0;x<528;x++){
  const gx=clamp((x+.5)/8-.5,0,64.9999),gy=clamp((y+.5)/8-.5,0,42.9999)
  let i=gx|0,j=gy|0,k=i+j*66,dx=gx-i,dy=gy-j
  let db=(grid[k]*(1-dx)+grid[k+1]*dx)*(1-dy)+(grid[k+66]*(1-dx)+grid[k+67]*dx)*dy
  let v=clamp((db+51)/5.25,0,3.999),index=v|0,b=v-index,z=4*(y*528+x)
  const contour=isFinite(db)?Math.max(0,1-Math.abs(db-2*Math.round(db/2))/.075)*.50:0
  for(let c=0;c<3;c++)img.data[z+c]=!isFinite(db)?25:(palette[index][c]*(1-b)+palette[index+1][c]*b)*(1-contour)+255*contour
  img.data[z+3]=255
 }
 heatCtx.putImageData(img,0,0);if(mapTex)mapTex.needsUpdate=true;heatDirty=false
}
function announce(s,time=4000){clearTimeout(timer);$('notice').hidden=!s;$('notice').textContent=s;if(s)timer=setTimeout(()=>$('notice').hidden=true,time)}
function press(id,on){$(id).setAttribute('aria-pressed',on)}
function showTiming(){$('loadtime').textContent=tr('平面圖首次繪製','First floor plan render')+' · '+$('loadtime').dataset.ms+' ms'+(world&&$('loadtime').dataset.gl?' · 3D '+$('loadtime').dataset.gl+' ms':'')}
function language(){
 showTiming()
 document.documentElement.lang=tr('zh-Hant','en')
 for(const n of document.querySelectorAll('[data-en]')){n.dataset.zh??=n.textContent;n.textContent=tr(n.dataset.zh,n.dataset.en)}
 for(const n of document.querySelectorAll('[data-label]')){n.dataset.zhLabel??=n.getAttribute('aria-label');n.title=tr(n.dataset.zhLabel,n.dataset.label);n.setAttribute('aria-label',n.title)}

 translatePick?.()
 $('lang').textContent=tr('EN','繁中');document.title=document.querySelector('h1').textContent+' | Future Lab'
}
let originalPending=false
function update(){
 originalPending=false
 if(stage.classList.contains('original'))$('clearRoom').click()

 report=signal(...points,band,mat,true)
 let {db,hits,line,direct}=report
 if(world)for(let i=0;i<2;i++){
  let [x,z,y]=points[i],mesh=i?world.rx:world.tx;mesh.position.set(x,y,z);mesh.rotation.y=z>1.56&&i?Math.PI:0
 }
 let n=quality(db)
 $('db').textContent=number(db)
 showSeatReading(db)
 $('quality').textContent=qname(n)
 const tone=['#655343','#992b16','#a04c03','#486747','#336140'][n]
 $('quality').style.color=tone

 $('dist').textContent=line.toFixed(2)+' m'
 $('direct').textContent=direct?tr('透射','Through'):tr('直達','Direct')
 const names=hits.map(o=>o[7+Number(en)]).join(tr('、',', '))
 const skipped=hits.filter(o=>!o.mm)
 $('why').textContent=!isFinite(direct)?tr('直達波受阻','Direct path blocked'):hits.length?tr('經過','Via ')+names:tr('直達路徑暢通','Clear line of sight')
 $('detail').textContent=skipped.length?tr('未建模，略過','Not modeled · ')+skipped.map(name).join(', '):!isFinite(direct)?tr('僅計間接路徑','Indirect paths only'):direct?tr('直達波額外衰減約 ','Direct path loss +')+number(direct)+' dB':tr('兩台設備之間沒有遮擋','No obstacles in between')
 $('direct').textContent=!isFinite(direct)?tr('阻斷','Blocked'):direct?tr('透射','Through'):tr('直達','Direct')
 if(!n){$('why').textContent=tr('模型無可用路徑','No active modeled path');$('detail').textContent=tr('實際收訊仍需量測','Check the signal on site')}
 $('undo').hidden=!backup
 $('heatKey').hidden=!heat;$('keys').hidden=!rays||heat
 press('low',!band);press('high',!!band);press('heat',heat);press('rays',rays)
 ;['live','orbit','map'].forEach((id,i)=>press(id,view===i&&(!flatMode||i===2)))
 status();press('rToggle',rays)
 const whole=$('goal').selectedIndex===2
 press('whole',whole);press('single',!whole)
 $('metric').textContent=whole?tr('全室比較六個固定取樣點，找出最低收訊最高的路由器位置。','Room mode maximizes the weakest signal across six fixed locations.'):''
 if(world){
 floorMap.visible=heat
 mat=wallTypes.indexOf(wall.kind)
 world.partition.value=Number(wall.kind!=='none');world.divider.visible=wall.kind!=='none'
 items.forEach(world.paint)}
 panel()
 syncMode()
 schedule()
}
function setCamera(){
 const ratio=W/H,dir=vec(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el))
 const target=vec(0,view===0?.96:view===2?0:.79,0)
 const thin=W<620
 if(view===2||view===1){
  camera=ortho
  const sn=Math.abs(Math.sin(az)),cs=Math.abs(Math.cos(az));let w=Math.max(7.62*cs+5.12*sn,ratio*((5.12*cs+7.62*sn)*Math.sin(el)+2.92*Math.cos(el)))*1.025/zoom
  Object.assign(camera,{left:-w/2,right:w/2,bottom:-w/ratio/2,top:w/ratio/2})
  camera.position.copy(target).addScaledVector(dir,15)
 }else{
  camera=perspective
  camera.aspect=ratio;camera.fov=view===0?(thin?49:45):36
  // Fit room extents to the available viewport at the initial orbit.
  const ky=Math.tan(camera.fov*Math.PI/360)
  const distance=view===0?Math.max(4.28,2.05+2.58/(ky*ratio)):Math.max(4.21/(ky*ratio)+2.65,3.15/ky+1.42)
  camera.position.copy(target).addScaledVector(dir,distance/zoom)
 }
 camera.lookAt(target);camera.updateProjectionMatrix();camera.updateMatrixWorld()
 const pos=camera.position,notTop=el<1.42
 world.ceiling.visible=view===0&&pos.y<2.58
 world.west.visible=notTop&&pos.x> -3.58
 world.east.visible=notTop&&pos.x<3.58
 world.north.visible=notTop&&pos.z> -2.38
 world.south.visible=notTop&&pos.z<2.38
 world.divider.scale.y=view===2?.08:view===0?.64:1
 floorMap.position.y=view===2?.06:.035
}
const anchors=[[],[]],tags=[$('tx'),$('rx')]
function line(a,b,color,width,dash=[]){
 ctx.beginPath();ctx.moveTo(...a.slice(0,2));ctx.lineTo(...b.slice(0,2));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([])
}
function dot(a,r,color){
 ctx.fillStyle=color;ctx.beginPath();ctx.arc(a[0],a[1],r,0,Math.PI*2);ctx.fill()
}
function overlay(){
 if(flatMode)flatScene()
 const a=project(report.a),b=project(report.b)
 anchors[0]=a;anchors[1]=b
 if(rays){
  if(photo&&isFinite(report.direct)){
   wavefronts(a,b)
  }else if(view===0&&!flatMode&&isFinite(report.direct)){
   // Small spherical wavefront sections perpendicular to the direct path.
   const from=vec(report.a[0],report.a[2],report.a[1])
   const axis=vec(report.b[0],report.b[2],report.b[1]).sub(from).normalize()
   const tangent=axis.clone().cross(vec(0,1,0)).normalize()
   const up=tangent.clone().cross(axis).normalize()
   for(let i=1;i<=5;i++){
    ctx.beginPath()
    for(let k=-25;k<=25;k++){
     let angle=k*.027
     let point=axis.clone().multiplyScalar(Math.cos(angle)).addScaledVector(up,Math.sin(angle)).multiplyScalar(i*report.line*.109).add(from)
     if(point.y<.025||point.y>2.65)continue
     let pos=project([point.x,point.z,point.y])
     ctx.lineTo(pos[0],pos[1])
    }
    ctx.lineWidth=1.5;ctx.shadowColor='#ffad39';ctx.shadowBlur=6;ctx.strokeStyle='rgba(255,210,120,'+(.7-.08*i)+')';ctx.stroke()
   }
  }
  ctx.lineCap='round'
  const strongest=k=>report.paths.filter(p=>p.kind===k&&isFinite(p.db)).sort((x,y)=>y.db-x.db)
  for(const p of [...strongest('scatter').slice(0,1),...strongest('bounce').filter(p=>p.c[2]!==2.65&&project(p.c)[1]>5&&project(p.c)[1]<H-5).slice(0,1),report.paths[0]]){
   if(!isFinite(p.db)){
    line(a,b,'#ff8f69',2,[4,8]);continue
   }
   let s=p.kind==='scatter',color=s?'#ffefbf':p.c?'#78f7ff':'#ff9c12'
   let path=p.c?[a,project(p.c),b]:[a,b]
   ctx.shadowBlur=s?2:9;ctx.shadowColor=color
   for(let k=1;k<path.length;k++){
    if(!p.c)line(a,b,'#ff8a1488',6);
    line(path[k-1],path[k],color,p.c?1.6:3,s?[1,7]:p.c?[6,5]:[])
    if(!p.c)line(a,b,'#fffee2',1)
   }
   if(p.c)dot(path[1],3.6,color)
  }
 }
 ctx.shadowBlur=0
 if(!photo&&moveable.includes(selected.id)){
  const [l,n,r,s]=selected
  const a=[[l,n],[r,n],[r,s],[l,s]].map(p=>project([...p,.055]))
  a.forEach((p,i)=>line(p,a[(i+1)%4],'#8bffdf',2,[5,4]))
 }
 if(heat&&$('goal').selectedIndex===2){
  let n=0
  for(const sample of samples){
   const p=project([sample[0],sample[1],.1])
   dot(p,mini?5:9,'#182438')
   ctx.font=mini?'bold 8px Arial':'bold 12px Arial';ctx.textAlign='center';ctx.fillStyle='white';ctx.fillText(++n,p[0],p[1]+(mini?3:4))
  }
 }
 if(proposal?.site){
  const p=photo?photoDevice(proposal.site,0):project(proposal.site)
  dot(p,mini?9:13,'#13221e');dot(p,mini?7:11,'#7cffe1');ctx.fillStyle='#19312c';ctx.font=mini?'bold 12px sans-serif':'bold 17px sans-serif';ctx.textAlign='center';ctx.fillText('★',p[0],p[1]+(mini?4:6))
 }
 if(mini){
  for(const [i,p] of [a,b].entries()){
   const c=i?'#72f6ff':'#ffac29',x=clamp(p[0]+(i?-18:18),15,W-15),y=clamp(p[1]-18,28,H-11)
   dot(p,4,c);line(p,[x,y],c,1)
   ctx.fillStyle='#101719ef';ctx.fillRect(x-12,y-8,24,16);ctx.fillStyle=c;ctx.font='700 12px Arial';ctx.textAlign='center';ctx.fillText(i?'Rx':'Tx',x,y+4)
  }
  return
 }
 let last
 tags.forEach((tag,i)=>{
  const p=anchors[i],w=tag.offsetWidth,h=tag.offsetHeight,color=i?'#76f4ff':'#ffac43'
  const x=clamp(p[0]-w/2+(photo?(i&&dist(...points)<1?-1:1)*W*.037:0),8,W-w-8)
  let y=clamp(p[1]-h-(photo?Math.min(H*.19,82):20),W<540?30:42,H-h-39)
  if(y+h>p[1]-5&&y<p[1]+(mini?4:6))y=clamp(p[1]+26,38,H-h-42)
  if(last&&Math.abs(last[0]-x)<w+5&&Math.abs(last[1]-y)<h+6)y=last[1]+2*h+68<H?last[1]+h+6:last[1]-h-6
  if(proposal?.site){const q=photo?photoDevice(proposal.site,0):project(proposal.site);if(q[0]>=x-16&&q[0]<=x+w+16&&q[1]>=y-16&&q[1]<=y+h+16)y=clamp(q[1]-h-20,44,H-h-50)}
  tag.style.left=x+'px';tag.style.top=y+'px'
  last=[x,y]
  let center=[x+w/2,y+h/2]
  line(center,p,'#171513aa',3);line(center,p,color,1.7)
  ctx.shadowBlur=12;ctx.shadowColor=color;dot(p,6,color);dot(p,4,'#382218ac');dot(p,2,'#fff');ctx.shadowBlur=0
 })
}
// The front photographic composition has calibrated surface anchors. RF distances
// are always measured in metres by radio.mjs, never on this perspective image.
let photo=false,mini=false,rotated=false
const views=new Map()
function canPhoto(){return !flatMode&&canReturn()}
function canReturn(){
 // naturalWidth becomes available before a streamed photo is ready to draw.
 const photosReady=['hardware','lounge','clean'].every(id=>{
  const image=$(id)
  return image.complete&&image.naturalWidth>0
 })
 return photosReady&&wall.kind!=='none'&&![0,5,7,8,9].some(i=>items[i].dx||items[i].dz||items[i].kind!==items[i].initial)
}
function syncMode(){
 $('front').hidden=!world||!canReturn()||(!rotated&&view===0&&!flatMode)
 $('clearRoom').hidden=!flatMode&&!$('clean').naturalWidth
 const mode=flatMode?3:view
 stage.dataset.kind=mode
 stage.dataset.photo=view===0&&canPhoto()&&!rotated?'yes':'no'
 if(stage.dataset.photo==='no')stage.classList.remove('expanded')
 $('plus').textContent=stage.dataset.photo==='yes'?'⤢':'＋'
 $('minus').textContent=stage.dataset.photo==='yes'?'⤡':'−'
 $('plus').title=stage.dataset.photo==='yes'?tr('放大檢視','Expand'):'＋'
 $('minus').title=stage.dataset.photo==='yes'?tr('縮回','Collapse'):'−'
 $('twins').hidden=flatMode
 const label=i=>'<b>0'+(i+1)+'</b>'+tr(['實景視角','立體剖面','訊號熱圖','平面圖'][i],['Room','Cutaway','Heatmap','Floor plan'][i])
 $('titleView').innerHTML=label(mode)
 $('titleView').title=tr('視角回正','Reset view')
 const other=[0,1,2].filter(i=>i!==view)
 for(let j=0;j<2;j++){
  const el=$(j?'miniB':'miniA')
  el.dataset.mode=other[j];el.querySelector('.viewName').innerHTML=label(other[j])
 }
 $('range').hidden=other[1]!==2
}
const regions=[
 [3,0,.78,.297,1],[2,.397,.59,.626,.83],[6,.858,.416,.974,.73],[1,.12,.417,.293,.767],
 [5,.754,.407,.997,.505],[7,.754,0,1,.405],[10,.705,0,.754,.81],[0,.267,.356,.705,.698],
 [8,0,.065,.048,.596],[9,.93,.801,1,1],[11,.0,0,.225,.68],[12,.225,0,.93,.68],[15,0,.68,1,1]
]
// Image-space contours of the front photograph, independent of radio geometry.
const silhouettes={
 1:'M243 359 L254 359 Q254 345 274 344 Q350 351 425 342 L444 407 559 413 Q566 419 554 422 L562 597 550 597 544 530 430 546 424 575 414 575 416 548 374 555 374 627 361 627 357 551 257 541 250 611 238 611 251 429 239 423 240 417 253 417 Z M445 418 L456 455 541 460 538 423 Z M266 464 L262 516 278 517Z',
 2:'M764 515 Q772 492 850 488 L982 490 982 437 Q983 424 999 416 L999 396 1026 396 1026 416 Q1046 424 1042 448 L1042 489 Q1203 492 1203 519 L1202 535 Q1196 550 1145 562 L1145 644 1124 644 1124 671 1053 661 1053 680 985 652 841 667 819 656 819 564 Q765 551 764 535 Z',
 3:'M0 637 L571 645 571 818 0 818Z',
 6:'M1770 344 L1870 341 1855 398 1868 420 1860 421 1854 407 Q1879 464 1838 464 L1802 470 1799 484 1770 493 1771 519 1856 541 1867 561 1860 574 1847 572 1849 546 1778 531 1816 563 1824 584 1819 595 1804 594 1810 566 1769 538 1767 558 1757 558 1756 532 1701 559 1707 579 1699 586 1687 585 1690 572 1697 553 1747 525 1676 536 1681 554 1674 562 1662 559 1662 547 1675 530 1759 520 1759 493 1818 485 1704 463 1647 455 1648 442 1678 436 1673 407 1676 398 1746 409 1751 418Z M1680 400 L1683 436 1744 433 1740 411Z'
}
const parts=[6,1,2,3].map(id=>({id,path:new Path2D(silhouettes[id]),o:objects[id]}))
function offset(o){
 return [o.dx*(o.id===3?.135:.139),o.dz*(o.id===3?.07:.084)]
}
function inFrame(o,u,v){
 const [a,b]=offset(o)
 return [u-a,v-b]
}
function photoObjects(){
 const img=$('lounge'),clear=$('clean')
 const moved=parts.some(({o})=>o.dx||o.dz)
 ctx.drawImage(moved?clear:img,0,0,W,H)
 for(const {id,path,o} of parts){
  const [dx,dz]=offset(o)
  ctx.save()
  ctx.scale(W/1922,H/818);ctx.translate(dx*1922,dz*818)
  if(moved){
   const [cx,cy,r]=({1:[393,605,226],2:[983,660,315],3:[285,804,385],6:[1760,566,142]})[id]
   ctx.save();ctx.translate(cx,cy);ctx.scale(1,.148)
   const sh=ctx.createRadialGradient(0,0,0,0,0,r);sh.addColorStop(0,'#1b0e05cf');sh.addColorStop(.56,'#2c120960');sh.addColorStop(1,'#27120300')
   ctx.fillStyle=sh;ctx.fillRect(-r,-r,2*r,2*r);ctx.restore()
   if(id===2){
    // Fine stems extend outside the vase. Sample them from the original lighting.
    ctx.save();ctx.lineCap='round';ctx.lineWidth=5
    const stems=new Path2D('M1010 399L989 297 998 248 M1018 400L1065 303 1115 261 M1005 400L982 344 938 256 M1012 395L1084 334 1118 313 M1006 398L970 359 911 343 M997 367L1005 303 1023 271 M1004 344L925 287 M1050 352L1094 255')
    const film=document.createElement('canvas');film.width=250;film.height=175
    const f=film.getContext('2d');f.translate(-890,-230);f.lineWidth=2.2;f.stroke(stems);f.globalCompositeOperation='source-in';f.drawImage(img,0,0,1922,818)
    ctx.drawImage(film,890,230);ctx.restore()
   }
   ctx.save();ctx.clip(path,'evenodd');ctx.drawImage(img,0,0,1922,818);ctx.restore()
  }
  if(o.kind!==o.initial){
   ctx.save();ctx.clip(path,'evenodd')
   ctx.globalCompositeOperation='color';ctx.fillStyle=o.kind==='metal'?'#8994a0':'#8fe3ee';ctx.fillRect(0,0,1922,818)
   ctx.globalCompositeOperation='source-over';ctx.fillStyle=o.kind==='metal'?'#9fadb53a':'#c4f5ff7a';ctx.fillRect(0,0,1922,818);ctx.restore()
  }
  if(o===selected&&!mini){
   ctx.lineWidth=3;ctx.shadowColor='#45eedd';ctx.shadowBlur=5;ctx.strokeStyle='#99ffeb';ctx.stroke(path)
  }
  ctx.restore()
 }
}

function pictureHit(x,y,W,H){
 for(let part of parts.slice().reverse()){
  const [a,b]=inFrame(part.o,x/W,y/H)
  ctx.save();ctx.resetTransform()
  const yes=ctx.isPointInPath(part.path,a*1922,b*818,'evenodd')
  ctx.restore()
  if(yes)return part.o
 }

 let r=regions.find(([id,l,t,u,v])=>!silhouettes[id]&&x/W>=l&&x/W<=u&&y/H>=t&&y/H<=v)
 return r?items[r[0]]:null
}
function photoDevice(p,i,base=false){
 const [X,Z,h]=p,o=objects.find(o=>o.id!==4&&contains(X,Z,o)&&h>.04),idx=o?.id
 const x=X-(o?.dx||0),z=Z-(o?.dz||0),[dx,dz]=o?offset(o):[0,0]
 let u=.49+x*.141,v=.828+.058*z
 switch(idx){
 case 0:u=.5+(x+1.05)*.135;v=.62;break
 case 1:u=.205;v=.591;break
 case 2:u=.475+(x+1.29)*.109;v=.642+(z-.15)*.044;break
 case 3:u=.126+(x+2.27)*.042;v=.894-(x+2.27)*.018+(z-2)*.10;break
 case 5:u=.833+(x-2.22)*.097;v=.437+(z+1.85)*.035;break
 case 6:u=.893;v=.56;break
 case 7:u=.958;v=.169;break
 }
 const w=Math.min(W*(idx===3?.128:idx===5?(dist(...points)<1?.046:.08):.073),H*.39)
 return [W*(u+dx),H*(v+dz)-(base?0:w*(i?.30:.26)),w]
}
function picturePoint(p){
 if(p===report.a||p===report.b)return photoDevice(points[+(p===report.b)],+(p===report.b))
 return [W*clamp(.49+p[0]*.141,.018,.983),H*clamp(.828+.064*p[1]-.325*p[2],.02,.98)]
}
function wavefronts(a,b){
 const dir=Math.atan2(b[1]-a[1],b[0]-a[0]),dist=Math.hypot(b[1]-a[1],b[0]-a[0])
 ctx.save();ctx.globalCompositeOperation='screen'
 for(let k=1;k<=6;k++){
  const r=dist*(.061+k*.085)
  let grad=ctx.createRadialGradient(a[0],a[1],r*.86,a[0],a[1],r)
  grad.addColorStop(0,'#ff8d0b00');grad.addColorStop(1,'#ff93161f')
  ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.arc(a[0],a[1],r,dir-1.6,dir+1.55);ctx.fillStyle=grad;ctx.fill()
  ctx.beginPath();ctx.arc(a[0],a[1],r,dir-1.6,dir+1.55);ctx.shadowColor='#ff8600';ctx.shadowBlur=6;ctx.strokeStyle='rgba(255,173,50,'+(.89-.087*k)+')';ctx.lineWidth=1.6;ctx.stroke()
 }
 ctx.restore()
}
function picture(){
 photoObjects()
 // A finish cue on the visible partition edge. The cutaway shows the entire slab.
 if(wall.kind!=='brick'){
  ctx.save();ctx.globalCompositeOperation='source-atop'
  ctx.fillStyle=({metal:'#7a8b9dd9',glass:'#9effff77',wood:'#cc783435',concrete:'#a19b94bd',gypsum:'#eae1d4e6'})[wall.kind]||'transparent'
  ctx.fillRect(.705*W,0,.049*W,.76*H);ctx.restore()
 }
 if(moveable.includes(selected.id)&&!mini&&!silhouettes[selected.id]){
  const r=regions.find(a=>a[0]===selected.id)
  ctx.save();ctx.strokeStyle='#78ffe3';ctx.lineWidth=1.5;ctx.setLineDash([5,5]);ctx.strokeRect(r[1]*W,r[2]*H,(r[3]-r[1])*W,(r[4]-r[2])*H);ctx.restore()
 }
 for(const i of [0,1]){
  const [x,y,w]=photoDevice(points[i],i,true),image=$('hardware'),half=image.naturalWidth/2
  ctx.save()
  ctx.translate(x,y)
  ctx.save()
  ctx.transform(1,-.02,-.58,.13,w*.19,-w*.028)
  const cast=ctx.createRadialGradient(0,0,w*.22,0,0,w*.65)
  cast.addColorStop(0,'#2413049c');cast.addColorStop(1,'#29180200')
  ctx.fillStyle=cast;ctx.fillRect(-w,-w,2*w,2*w);ctx.restore()
  const gradient=ctx.createRadialGradient(0,0,0,0,0,w*.65)
  gradient.addColorStop(0,'#190c05e0');gradient.addColorStop(.64,'#29180890');gradient.addColorStop(1,'#30180800')
  ctx.save();ctx.scale(1,.17);ctx.fillStyle=gradient;ctx.fillRect(-w,-w,2*w,2*w);ctx.restore()
  ctx.shadowColor='#321c0a70';ctx.shadowBlur=w*.024;ctx.shadowOffsetY=w*.02
  ctx.drawImage(image,half*i,0,half,image.naturalHeight,-w*.5,-w*.904,w,w);ctx.restore()
 }
}
function roomPlate(){
 if(!view||view>2||heat!==(view===2)||az!==[0,.235,0][view]||el!==[0,.70,Math.PI/2-.0001][view]||!canReturn()||items.some(o=>o.dx||o.dz||o.kind!==o.initial))return
 const img=$(heat?'overhead':'angle')
 if(!img.naturalWidth)return
 const scale=W/(camera.right-camera.left),w=scale*(heat?7.2:12.03),h=scale*(heat?4.8:6.74),x=(W-w)/2,y=(H-h)/2
 ctx.save();ctx.fillStyle='#151211';ctx.fillRect(0,0,W,H);ctx.drawImage(img,x,y,w,h)
 if(heat){ctx.globalAlpha=.64;ctx.drawImage(heatCanvas,x,y,w,h);ctx.globalAlpha=1}
 const device=$('hardware'),half=device.naturalWidth/2
 ctx.shadowColor='#180900bb';ctx.shadowBlur=scale*.06;ctx.shadowOffsetY=scale*.035
 ;[report.a,report.b].forEach((pt,i)=>{
 const [u,v]=project(pt),size=scale*(i?.62:.53)
 ctx.drawImage(device,half*i,0,half,device.naturalHeight,u-size*.5,v-size*.56,size,size)
 })
 ctx.restore()
}
function renderSurface(surface,i,isMini){
 mini=isMini
 const canvas=mini?surface.querySelector('canvas'):$('overlay')
 ctx=canvas.getContext('2d')
 W=surface.clientWidth;H=surface.clientHeight
 if(W<2||H<2)return
 const pr=mini?Math.min(pixel,1.55):pixel
 const width=Math.round(W*pr),height=Math.round(H*pr)
 if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
 ctx.setTransform(pr,0,0,pr,0,0);ctx.imageSmoothingQuality="high";ctx.clearRect(0,0,W,H)
 view=i
 if(mini){az=[-.055,.235,0][i];el=[.14,.70,Math.PI/2-.0001][i];zoom=1;heat=i===2;rays=!heat}
 photo=!!(i===0&&canPhoto()&&(mini||!rotated))
 if(photo)picture()
 else if(!flatMode){
  setCamera();floorMap.visible=heat
  renderer.setViewport(0,0,width,height)
  renderer.render(scene,camera)
  ctx.drawImage(renderer.domElement,0,renderer.domElement.height-height,width,height,0,0,W,H)
  roomPlate()
 }
 overlay()
 photo=!!photo;views.set(surface,{groups:world?Object.values(world.models).filter(g=>g.visible):[],mode:i,photo,cam:photo||flatMode?null:camera.clone(),width:W,height:H,anchors:anchors.map(a=>a.slice())})
}
function draw(){
 frame=0
 if((heat||world)&&heatDirty&&(!drag||performance.now()-lastMap>100)){heatmap();lastMap=performance.now()}
 const saved={view,az,el,zoom,heat,rays}
 try{
  if(!flatMode){
   const w=Math.ceil(stage.clientWidth*pixel),h=Math.ceil(Math.max(stage.clientHeight,$('miniA').clientHeight,$('miniB').clientHeight)*pixel)
   if(renderer.domElement.width!==w||renderer.domElement.height!==h)renderer.setSize(w,h,false)
   for(const id of ['miniA','miniB'])renderSurface($(id),+$(id).dataset.mode,true)
  }
 }catch(err){console.warn('Secondary view',err);fallback('scene')}
 ;({view,az,el,zoom,heat,rays}=saved)
 try{renderSurface(stage,view,false)}catch(err){console.warn('Room view',err);if(!flatMode)fallback('scene')}
 if(world&&!flatMode&&!$('loadtime').dataset.gl){$('loadtime').dataset.gl=Math.round(performance.now());showTiming()}
 if(!$('loadtime').dataset.ms){$('loadtime').dataset.ms=Math.round(performance.now());showTiming()}
}
function schedule(){
 if(frame)return
 const token={}
 frame=token
 const paint=()=>{if(frame===token)draw()}
 requestAnimationFrame(paint)
 setTimeout(paint,100)
}
function resize(){
 W=stage.clientWidth;H=stage.clientHeight;pixel=Math.min(devicePixelRatio,2)

 schedule()
}
function preset(i){
 stage.classList.remove('expanded');flatMode=!world;planAngle=0;view=i;az=[-.055,.235,0][i];el=[.14,.70,Math.PI/2-.0001][i];zoom=1;rotated=false
 heat=i===2;rays=i!==2;heatDirty=true;announce('');update()
}
function changeZoom(f){
 if(photo){stage.classList.toggle('expanded',f>1);return}
 if(!flatMode&&view===0)rotated=true
 zoom=clamp(zoom*f,.7,view===0?1.52:2.65);schedule()
}
const fingers=new Map()
let drag=null,pinch=0
function local(e,el){const r=el.getBoundingClientRect();return [e.clientX-r.x,e.clientY-r.y]}
function span(){const [a,b]=fingers.values();return Math.hypot(a[0]-b[0],a[1]-b[1])}
function ground(x,y,h,v){
 if(!v.cam)return flatGround(x,y)
 const ray=new T.Raycaster()
 ray.setFromCamera(new T.Vector2(x*2/v.width-1,1-y*2/v.height),v.cam)
 return ray.ray.intersectPlane(new T.Plane(vec(0,1,0),-h),new T.Vector3())
}
function move(i,x,z){
 moveTo(i,place(x,z,mat))
}
function moveTo(i,a){
 if(dist(a,points[1-i])<.46){announce(tr('設備請相隔至少 46 公分','Keep devices 46 cm apart'),1100);return}
 points[i]=a;invalidate();update()
}
function frontMove(d,dx,dy){
 const u=(d.anchor[0]+dx)/d.v.width,v=(d.anchor[1]+dy)/d.v.height
 const from=d.start
 for(const {id,o} of parts.slice().reverse()){
  const [a,b]=inFrame(o,u,v)
  if(id===3&&a>=0&&a<.297&&b>.705&&b<.94){
   move(d.i,clamp(from[2]===.56?from[0]-o.dx+dx/d.v.width/.042:-2.27+(a-.126)/.042,-2.39,.27)+o.dx,2.02+o.dz);return
  }
  if(id===2&&a>.397&&a<.625&&b>.54&&b<.77){move(d.i,clamp(-1.29+(a-.475)*5,-1.65,-.92)+o.dx,.15+o.dz);return}
  if(id===1&&a>.12&&a<.293&&b>.43&&b<.67){move(d.i,-2.74+o.dx,-.07+o.dz);return}
  if(id===6&&a>.854&&a<.974&&b>.52&&b<.71){move(d.i,2.25+o.dx,-1.21+o.dz);return}
 }
 if(u>.74&&u<.925&&v>.28&&v<.536){move(d.i,clamp(2.22+(u-.833)/.097,1.78,2.68),-1.85);return}
 if(u>.32&&u<.70&&v>.39&&v<.68){move(d.i,-1.05+(u-.5)*6,-1.3);return}
 if(u>.93&&v<.65){move(d.i,3.32,-.4);return}
 move(d.i,(u-.49)/.141,(v-.8)/.061)
}
function hitOn(v,x,y){
 if(v.photo){
  const o=pictureHit(x,y,v.width,v.height)
  return o?{o}:null
 }
 if(!v.cam)return pick(x,y)
 const ray=new T.Raycaster()
 ray.setFromCamera(new T.Vector2(x*2/v.width-1,1-y*2/v.height),v.cam)
 const hits=ray.intersectObjects(v.groups,true)
 for(const h of hits){
  let m=h.object
  while(m&&m.userData.id==null)m=m.parent
  if(m)return {o:items[m.userData.id],h:h.point.y,origin:h.point}
 }
}
function wireSurface(surface){
 const main=surface===stage
 if(!main)surface.onclick=e=>{if(e.detail===0)preset(+surface.dataset.mode)}
 surface.onpointerdown=e=>{
  if(e.button!==0||stage.classList.contains('original'))return
  const tag=e.target.closest('.tag')
  if(!tag&&main&&e.target.closest('button,select,.viewTools'))return
  const v=views.get(surface);if(!v)return
  // Keep the camera used to start the gesture if the photo finishes mid-drag.
  if(main&&v.cam&&v.mode===0&&!rotated){rotated=true;syncMode()}
  let [x,y]=local(e,surface);fingers.set(e.pointerId,[x,y]);surface.setPointerCapture(e.pointerId)
  if(fingers.size>=2){pinch=span();drag=null;return}
  const distances=v.anchors.map(a=>Math.hypot(a[0]-x,a[1]-y))
  let i=tag?tags.indexOf(tag):Math.min(...distances)<(v.photo?10:main?19:10)?distances.indexOf(Math.min(...distances)):-1
  if(i<0&&v.photo)i=v.anchors.findIndex(([a,b,w])=>Math.abs(x-a)<w*.49&&y>=b-w*.56&&y<=b+w*.28)
  const hit=i<0?hitOn(v,x,y):null
  drag={surface,v,x,y,i,az,el,planAngle,hit,dx:hit?.o.dx,dz:hit?.o.dz,start:i>=0?[...points[i]]:null,anchor:i>=0?v.anchors[i]:null}
  announce('')
 }
 surface.onpointermove=e=>{
  if(!fingers.has(e.pointerId))return
  let [x,y]=local(e,surface);fingers.set(e.pointerId,[x,y])
  if(fingers.size===2){let n=span();if(main&&pinch>1){if(photo){rotated=true;syncMode();photo=false}changeZoom(n/pinch)};pinch=n;return}
  if(!drag||drag.surface!==surface)return
  const d=drag,{v,hit,i}=d,dx=x-d.x,dy=y-d.y
  if(!d.moved&&Math.hypot(dx,dy)<(v.photo&&i<0&&!moveable.includes(hit?.o.id)?20:4))return
  d.moved=true
  if(i>=0){
   if(v.photo){frontMove(d,dx,dy);return}
   const pos=ground(d.anchor[0]+dx,d.anchor[1]+dy,d.start[2]+(i===0?.17:.16),v)
   if(pos)move(i,pos.x,pos.z)
  }else if(hit&&moveable.includes(hit.o.id)){
   if(selected!==hit.o)selectItem(hit.o)
   let a=dx*7.2/v.width,b=dy*4.8/v.height
   if(v.photo){a=dx/v.width/(hit.o.id===3?.135:.139);b=dy/v.height/(hit.o.id===3?.07:.084)}else if(v.cam){
    const pos=ground(x,y,hit.h,v);if(!pos)return
    a=pos.x-hit.origin.x;b=pos.z-hit.origin.z
   }else if(!v.photo){
    const pos=flatGround(x,y);a=pos.x-hit.origin.x;b=pos.z-hit.origin.z
   }
   let ok=relocate(selected,d.dx+a,d.dz+b)
   if(!ok&&Math.abs(a)>.002&&Math.abs(b)>.002)ok=relocate(selected,d.dx+a,selected.dz)
   if(!ok&&Math.abs(a)>.002&&Math.abs(b)>.002)ok=relocate(selected,selected.dx,d.dz+b)
   if(!ok){
    const o=selected.base,l=o[0]+d.dx+a,r=o[2]+d.dx+a,n=o[1]+d.dz+b,s=o[3]+d.dz+b
    const stop=items.slice(0,11).find(q=>q!==selected&&q.id!==4&&q.kind!=='none'&&l<q[2]-.012&&r>q[0]+.012&&n<q[3]-.012&&s>q[1]+.012)
    announce(stop?tr('前方有'+name(stop)+'，換個方向拖','Blocked by '+name(stop).toLowerCase()+' · try another direction'):tr('位置被擋住了，請換個方向','Blocked. Try a different direction.'),1600)
   }
  }else if(main){
   rotated=true;planAngle=d.planAngle+dx*.008;az=d.az-dx*.007;el=clamp(d.el+dy*.006,.07,Math.PI/2-.0001);syncMode();schedule()
  }
 }
 function end(e){
  const d=drag
  if(e.type==='pointerup'&&d&&!d.moved){
   if(!main){preset(d.v.mode);stage.scrollIntoView({block:'nearest'})}
   else if(d.hit){selectItem(d.hit.o);announce(name(selected)+' · '+labels(selected.kind),1500)}
  }
  fingers.delete(e.pointerId);drag=null
  if(heatDirty)schedule()
 }
 surface.onpointerup=end;surface.onpointercancel=end;surface.onlostpointercapture=e=>{if(fingers.has(e.pointerId))end(e)}
 surface.addEventListener('wheel',e=>{if(!main||!e.ctrlKey&&!e.metaKey)return;e.preventDefault();changeZoom(Math.exp(-.00145*e.deltaY))},{passive:false})
}
// Furniture snaps a device to its usable surface. If the next step
// snaps back to the edge, look just beyond it in the same direction.
function arrowTarget(p,axis,sign){
 for(let step=1;step<=6;step++){
  const next=p.slice()
  next[axis]+=sign*.16*step
  const target=place(next[0],next[1])
  if((target[axis]-p[axis])*sign>=.01)return target
 }
}
tags.forEach((tag,i)=>tag.onkeydown=e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return
 const direction={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[1,-1],ArrowDown:[1,1]}[e.key]
 if(!direction)return
 e.preventDefault()
 const target=arrowTarget(points[i],...direction)
 if(!target)return
 moveTo(i,target)
})
// Reveal the result of an explicit placement action only. Dragging, loading
// the scene and changing the language must never pull the page away.
function showPlacement(){
 const card=$('proposal')
 card.scrollIntoView({block:card.offsetHeight>innerHeight?'start':'nearest'})
}
function showReading(){
 // The action that held focus has just disappeared.
 $('best').focus({preventScroll:true})
 const top=stage.getBoundingClientRect().top
 const controls=$('best').closest('.controls').getBoundingClientRect()
 // On short landscape screens keep the reading and buttons in view first.
 const start=Math.max(top,controls.bottom-innerHeight)
 if(start<0)window.scrollBy(0,Math.floor(start))
 else if(controls.bottom>innerHeight)window.scrollBy(0,Math.ceil(controls.bottom-innerHeight))
}
function wire(){
 $('front').onclick=()=>preset(0)
 $('clearRoom').onclick=async()=>{
   const img=$('clean'),button=$('clearRoom')
   if(!img.naturalWidth){
    originalPending=true;button.disabled=true
    announce(tr('正在載入原圖…','Loading room image…'))
    try{
     if(!img.hasAttribute('src')||img.complete)img.src=img.dataset.src
     await img.decode()
     if(!originalPending)return
     announce('')
    }catch{
     if(originalPending)announce(tr('原圖載入失敗，仍可操作平面圖。','Image unavailable. The floor plan still works.'))
     return
    }finally{originalPending=false;button.disabled=false}
   }
   const showing=stage.classList.toggle('original')
   $('clearRoom').textContent=showing?tr('回到模擬','Back to simulation'):tr('看原圖','Original room')
   $('clearRoom').setAttribute('aria-pressed',String(showing))
 }

 for(const el of [stage,$('miniA'),$('miniB')])wireSurface(el)
 $('titleView').onclick=()=>{if(flatMode&&world)$('flat').click();else preset(view)}
 for(let id of ['lounge','hardware','clean','angle','overhead'])$(id).addEventListener('load',()=>{syncMode();schedule()})

 ;['live','orbit','map'].forEach((id,i)=>$(id).onclick=()=>preset(i))
 ;['low','high'].forEach((id,i)=>$(id).onclick=()=>{band=i;invalidate();update()})
 $('lang').onclick=()=>{en=!en;language();announce('');update()}
 $('rays').onclick=()=>{rays=!rays;update()}
 $('heat').onclick=()=>{heat=!heat;update()}
 $('minus').onclick=()=>changeZoom(1/1.2);$('plus').onclick=()=>changeZoom(1.2)
 $('example').onclick=()=>{
  const chair=objects[1]
  if(relocate(chair,2.9,.09))selectItem(chair)
  else $('example').textContent=tr('位置受阻，請先移開其他家具。','Blocked. Move other furniture first.')
 }
 $('object').onchange=()=>selectItem(items[+$('object').value])
 $('flat').onclick=()=>{
  if(!world){initGraphics();return}
  flatMode=!flatMode;planAngle=0;zoom=1;update();resize()
 }
 $('rToggle').onclick=()=>{rays=!rays;update()}
 for(const id of ['single','whole'])$(id).onclick=()=>{$('goal').selectedIndex=id==='whole'?2:0;invalidate();update()}
 for(const id of ['samples','results','underSamples'])$(id).onclick=e=>{const k=e.target.closest('button')?.dataset.kind;if(k)replace(k)}
 
 $('model').onclick=()=>$('info').showModal()
 $('material').onclick=e=>{const k=e.target.closest('button')?.dataset.kind;if(k)replace(k)}
 $('compare').onclick=()=>{panel();if(innerWidth<=900)$('results').scrollIntoView({behavior:'smooth',block:'start'});$('results').animate?.([{background:'#e7b36977'},{background:'transparent'}],650)}
 $('nudge').onclick=e=>{
  const d=[[-.1,0],[0,-.1],[0,.1],[.1,0]][e.target.dataset.step]
  if(d&&!relocate(selected,selected.dx+d[0],selected.dz+d[1])){$('nudge').querySelector('p').textContent=tr('位置受阻，換個方向試試。','Blocked. Try another direction.')}
 }
 $('goal').onchange=()=>{invalidate();update()}
 $('best').onclick=()=>{$('panel').classList.remove('open');proposal=optimize(...points,band,mat,$('goal').selectedIndex);update();showPlacement()}
 $('dismiss').onclick=()=>{proposal=null;update();showReading()}
 $('accept').onclick=()=>{backup=points;points=[proposal.tx,proposal.rx];proposal=null;heatDirty=true;update();showReading()}
 $('undo').onclick=()=>{points=backup;invalidate();update();showReading()}
 $('help').onclick=()=>$('info').showModal();$('close').onclick=()=>$('info').close()
}

function fallback(code){
 flatMode=true;reason2d=code;world=null;planAngle=0;zoom=1
 renderer?.dispose();renderer=null;update();resize()
}
let generation=0
async function initGraphics(){
 const my=++generation
 reason2d='pending';status()
 let step='webgl'
 const timer=setTimeout(()=>{if(my===generation){generation++;fallback('timeout')}},5500)
 try{
  // A flat-only browser needs neither Three.js nor the photographic overlays.
  const c=$('scene')
  if(!c.getContext('webgl2',{alpha:true,antialias:true}))throw Error('WebGL2')
  step='module'
  const textures=requestRoomTextures()
  const lib=await loadGraphics()
  if(my!==generation)return
  ;({T,furnished,vec}=lib)
  step='webgl'
  renderer=new T.WebGLRenderer({canvas:c,alpha:true,antialias:true,powerPreference:'high-performance'})
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.28
  step='scene';scene=new T.Scene()
  perspective=new T.PerspectiveCamera(40,1,.025,85),ortho=new T.OrthographicCamera(-4,4,3,-3,.01,80)
mapTex=new T.CanvasTexture(heatCanvas);mapTex.colorSpace=T.SRGBColorSpace;mapTex.generateMipmaps=false;mapTex.minFilter=T.LinearFilter
floorMap=new T.Mesh(new T.PlaneGeometry(7.2,4.8),new T.MeshBasicMaterial({map:mapTex,transparent:true,opacity:.80,depthWrite:false,depthTest:true,toneMapped:false}))
floorMap.renderOrder=90;floorMap.rotation.x=-Math.PI/2;floorMap.position.y=.04;scene.add(floorMap)

  const loaded=await furnished(scene,schedule,textures)
  if(my!==generation)return
  world=loaded;flatMode=false;reason2d='';resize();update()
  // Keep optional photo overlays off the critical path of the timed 3D load.
  for(const id of ['lounge','hardware','clean','angle','overhead']){
   const img=$(id)
   if(img.dataset.src&&!img.hasAttribute('src'))img.src=img.dataset.src
  }
 }catch(e){if(my===generation){console.warn(step,e);fallback(step)}}
 finally{clearTimeout(timer)}
}
// Only the twelve public comparisons from the sofa experiment are valid.
// Copy P1 so that dragging a device never changes the six room samples.
const sofaExample=/^#sofa-([AB])-(brick|none|concrete)-([01])$/
function loadSofaExample(match){
 const [,spot,kind,frequency]=match
 lessonSeat=1
 wall.kind=kind
 mat=wallTypes.indexOf(kind)
 band=Number(frequency)
 points=[spot==='A'?place(1.78,-1.84):place(.17,2.02),samples[0].slice()]
}
// The shared URL carries no sender state. Score a fixed example once,
// before the visitor can move anything. The live room remains editable.
let translatePick
// The exercise survives removal of campaign tags. Never recreate those tags.
// Older shared links used the two tags alone to open this exercise.
function isChallenge(query){
 if(query.has('mode'))return query.get('mode')==='challenge'
 return query.get('utm_source')==='wifi_challenge'&&query.get('utm_medium')==='share'
}
function offerPick(){
 if(location.hash||!isChallenge(new URLSearchParams(location.search)))return
 const room=optimize(...defaults(),1,1,2).candidates
 const laptop=optimize(...defaults(),1,1,0).candidates
 const sites=['Right desk','Right console']
 const scores=list=>sites.map(name=>list.find(item=>item.site?.[4]===name)?.value)
 const weak=scores(room),desk=scores(laptop)
 if(![...weak,...desk].every(Number.isFinite)||weak[1]<=weak[0]||desk[0]<=desk[1])return
 const heading=document.querySelector('#intro h1')
 const hint=heading.nextElementSibling
 const tag=document.createElement('p')
 tag.className='spot-label'
 heading.before(tag)
 const box=document.createElement('div')
 box.id='pickSpot'
 box.innerHTML='<div class="options"><button type="button"></button><button type="button"></button></div><p role="status"></p><button id="checkRoom" type="button" hidden></button>'
 hint.after(box)
 const buttons=[...box.querySelectorAll('.options button')]
 const feedback=box.querySelector('[role=status]')
 let picked=null
 const db=n=>number(n)+' dBm'
 heading.textContent='路由器放哪裡，能改善收訊最差的地方？'
 heading.dataset.en='Where would you put the router to improve the weakest signal?'
 hint.textContent='先選一個位置，再比較預設客廳六個測點中最弱的訊號。'
 hint.dataset.en='Pick a spot. We’ll compare the lowest of six readings in the default living room.'
 translatePick=()=>{
  tag.textContent=tr('路由器挑戰　／　5 GHz 模擬','ROUTER CHALLENGE   /   5 GHz SIMULATION')
  const names=[tr('書桌右側','Desk · right end'),tr('電視櫃右側','TV unit · right end')]
  buttons.forEach((button,i)=>{
   button.setAttribute('aria-pressed',String(picked===i))
   button.textContent=names[i]
   if(picked===null)return
   const reading=document.createElement('strong')
   reading.textContent=db(weak[i])
   button.append(reading)
  })
  if(picked===null)return
  const result=tr(picked===1?'猜對了！':'再看六個點。',picked===1?'You got it! ':'Look at all six points. ')
  const gain=(weak[1]-weak[0]).toFixed(1)
  feedback.textContent=result+tr(
   '電視櫃右側讓最弱點比書桌右側強 '+gain+' dB。只看筆電，書桌右側反而更強（'+db(desk[0])+' 對 '+db(desk[1])+'）。',
   'The TV console improves the weakest reading by '+gain+' dB over the desk. For the laptop alone, the desk wins ('+db(desk[0])+' vs '+db(desk[1])+').')
  $('checkRoom').textContent=tr('用目前的房間比較全室收訊 →','Test the current room →')
  $('checkRoom').hidden=false
 }
 buttons.forEach((button,i)=>button.onclick=()=>{picked=i;translatePick()})
 $('checkRoom').onclick=()=>{
  if($('goal').selectedIndex!==2)$('whole').click()
  $('best').click()
  const next=$('accept').hidden?$('dismiss'):$('accept')
  next.focus({preventScroll:true})
 }
}
// Read only the band and two public CSV indices. Never accept room coordinates.
// Match by site name because optimize returns candidates in score order.
const seatExample=/^#seat-(5|2\.4)-([0-4])-([1-5])$/
function loadSeatExample(match){
 const [,ghz,router,seat]=match
 const frequency=Number(ghz==='5')
 const sites=[null,'Right console','Coffee table','Right desk','Bookcase']
 const choice=optimize(...defaults(),frequency,1,2).candidates.find(c=>(c.site?.[4]??null)===sites[router])
 if(!choice)return
 lessonSeat=Number(seat)
 points=[choice.tx.slice(),samples[seat-1].slice()]
 band=frequency
 const heading=document.querySelector('#intro h1'),hint=heading.nextElementSibling
 seatStart=signal(...points,band,mat)
 const label=ghz+' GHz · P'+seat+' · '+number(seatStart)+' dBm'
 heading.textContent='起始擺位：'+(choice.site?.[3]??'電視櫃左')+' · '+label
 heading.dataset.en='Starting position: '+(choice.site?.[4]??'Left console')+' · '+label
 hint.textContent='切換頻段或移動路由器。Δ 是筆電相對起點的收訊變化，以未捨入值計算。'
 hint.dataset.en='Switch bands or move the router. Δ compares the laptop’s signal with its starting level before rounding.'
 seatReading=document.createElement('strong')
 seatReading.id='seatReading'
 seatReading.setAttribute('role','status')
 seatReading.style.cssText='display:block;color:var(--ice);margin-top:6px;font-size:clamp(14px,1.2vw,20px);font-variant-numeric:tabular-nums'
 hint.before(seatReading)
}
function resetDemo(){
 seatReading?.remove()
 seatReading=seatStart=undefined
 lessonSeat=0
 resetRoom()
 $('panel').classList.remove('open')
 $('panel').scrollTop=0
 selected=wall;points=defaults();mat=band=1;$('goal').selectedIndex=0
 invalidate()
}
function watchExamples(){
 const title=document.querySelector('#intro h1')
 const intro=[title,title.nextElementSibling].map(node=>({node,zh:node.textContent,en:node.dataset.en}))
 // Keep the last recognized lesson even if an unrelated anchor is visited.
 const home=$('home'),resetLabel=[home.getAttribute('aria-label'),home.dataset.label]
 let active=''
 home.onclick=()=>{
  if(active)openExample(active,false)
  else{resetDemo();preset(0)}
 }
 function openExample(hash,initial){
  if(!hash&&!active)return
  const seat=seatExample.exec(hash),sofa=sofaExample.exec(hash)
  if(!seat&&!sofa&&hash!=='#target-room'&&hash!=='')return
  active=hash
  home.dataset.zhLabel=active?'重設至本題起點':resetLabel[0]
  home.dataset.label=active?'Reset to the start of this experiment':resetLabel[1]
  if(!initial){
   resetDemo()
   for(const {node,zh,en} of intro){node.textContent=zh;node.dataset.en=en;delete node.dataset.zh}
  }
  if(seat)loadSeatExample(seat)
  if(sofa)loadSofaExample(sofa)
  if(hash==='#target-room')$('goal').selectedIndex=2
  if(!initial){language();preset(0)}
 }
 // Two lesson URLs can differ only by fragment. The browser then reuses this
 // document, including the translated copy and the previous room settings.
 openExample(location.hash,true)
 const params=new URLSearchParams(location.search)
 if(params.get('mode')==='plan'||(isChallenge(params)&&!location.hash))return
 window.addEventListener('hashchange',event=>{
  if(event.newURL===location.href)openExample(location.hash,false)
 })
}
function run(){
 watchExamples()
 offerPick()
 language();wire()
 $('app').removeAttribute('data-inactive')
 resize();preset(0);draw();clearTimeout(window.bootWatch)
 $('scene').addEventListener('webglcontextlost',e=>{e.preventDefault();generation++;fallback('lost')})
 if(window.ResizeObserver){const watcher=new ResizeObserver(resize);for(let el of [stage,$('miniA'),$('miniB')])watcher.observe(el)}
 else window.addEventListener('resize',resize)
 // Direct planner links open a modal from the next module. Wait for it
 // before allocating a WebGL context or downloading the hidden living room.
 if(new URLSearchParams(location.search).get('mode')==='plan'){
  const plan=$('planDialog')
  function showRoom(){
   if(plan?.open)plan.addEventListener('close',showRoom,{once:true})
   // The static bedroom fallback also hides the living room.
   else if(!$('bedroomCard') || $('bedroomCard').hidden)initGraphics()
  }
  document.addEventListener('DOMContentLoaded',showRoom,{once:true})
 }else setTimeout(initGraphics,35)
}
run()
