// Metres. Points use [x, z, height]. Each obstacle has an axis-aligned footprint,
// height, reserved slots, labels. Radio materials below use SI units.
export const objects=[
 [-2.58,-1.99,.51,-.98,1.08,4,6,'沙發','Sofa'],
 [-3.18,-.53,-2.24,.43,.87,3,5,'單椅','Chair'],
 [-1.91,-.47,-.67,.77,.44,2,4,'茶几','Coffee table'],
 [-2.62,1.78,.5,2.3,.56,3,5,'電視櫃','Console'],
 [-1.88,2.327,-.23,2.39,1.61,7,11,'電視','TV'],
 [1.44,-2.27,3.12,-1.48,.78,2,4,'書桌','Desk'],
 [1.98,-1.47,2.53,-.92,1.05,2,3,'辦公椅','Desk chair'],
 [3.13,-1.36,3.55,.54,1.83,5,8,'書櫃','Bookcase'],
 [-3.43,1.38,-2.87,2.08,1.4,1,3,'植栽','Plant'],
 [2.72,1.32,3.33,1.94,1.29,1,3,'植栽','Plant']
]
export const wall=[1.03,-2.4,1.17,.32,2.55,0,0,'隔間','Partition']
export const clamp=(n,l,h)=>Math.min(h,Math.max(n,l))
export const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
export const defaults=()=>[[-2.27,2.02,.56],[2.22,-1.85,.78]]
// ITU-R P.2040-4 table 3, eps_r, c, d for sigma=c*f_GHz^d.
export const media={
 wood:['木頭','Wood',1.99,.0047,1.0718],glass:['玻璃','Glass',6.31,.0036,1.3394],
 metal:['鐵','Iron'],brick:['磚牆','Brick',3.91,.0238,.16],concrete:['混凝土','Concrete',5.24,.0462,.7822],
 gypsum:['石膏板','Drywall',2.73,.0085,.9395],cloth:['布面','Fabric'],plant:['植栽','Plant'],none:['無隔間','Open']
}
export const items=[...objects,wall,[-3.6,-2.4,-3.6,2.4,2.65,0,0,'落地窗','Window'],[-3.6,-2.4,3.6,-2.4,2.65,0,0,'後牆','Back wall'],[3.6,-2.4,3.6,2.4,2.65,0,0,'右牆','Right wall'],[-3.6,2.4,3.6,2.4,2.65,0,0,'前牆','Front wall'],[-3.6,-2.4,3.6,2.4,0,0,0,'地板','Floor'],[-3.6,-2.4,3.6,2.4,2.65,0,0,'天花板','Ceiling']]
const kinds=['cloth','wood','wood','wood','metal','wood','wood','wood','plant','plant','brick','glass','brick','brick','brick','wood','concrete']
const thick=[null,35,72,24,2,66,32,24,null,null,140,8,120,120,120,20,150]
export function resetRoom(){items.forEach((o,i)=>{
 o.base??=o.slice();o.id=i;o.kind=o.initial=kinds[i];o.mm=thick[i];o.dx=o.dz=0
 for(let j=0;j<4;j++)o[j]=o.base[j]
})}
resetRoom()
export const moveable=[0,1,2,3,5,6,7,8,9]
export function shift(o,x,z){
 const b=o.base
 const dx=clamp(x,-3.56-b[0],3.56-b[2]),dz=clamp(z,-2.31-b[1],2.31-b[3])
 const l=b[0]+dx,r=b[2]+dx,n=b[1]+dz,s=b[3]+dz
 if(!moveable.includes(o.id)||items.slice(0,11).some(q=>q!==o&&q.kind!=='none'&&q.id!==4&&l<q[2]-.012&&r>q[0]+.012&&n<q[3]-.012&&s>q[1]+.012))return false
 Object.assign(o,{0:l,1:n,2:r,3:s,dx,dz});return true
}
export const contains=(x,z,o)=>x>=o[0]&&x<=o[2]&&z>=o[1]&&z<=o[3]
export function place(x,z){
 x=clamp(x,-3.32,3.32);z=clamp(z,-2.11,2.11)
 if(wall.kind!=='none'&&z<.52&&x>.81&&x<1.39)x=x<1.1?.81:1.39
 for(let o of objects){
  if(!contains(x,z,o)||o.id===4)continue
  let i=o.id
  if(i>=8){z=o[1]-.17;continue}
  let X=x-o.dx,Z=z-o.dz
  if(i===0){Z=clamp(Z,-1.42,-1.18);X=clamp(X,-2.1,.05)}
  if(i===1){X=-2.74;Z=clamp(Z,-.22,.09)}
  if(i===2){let d=Math.hypot(X+1.29,Z-.15);if(d>.62)continue;if(d>.38){X=-1.29+.38*(X+1.29)/d;Z=.15+.38*(Z-.15)/d}}
  if(i===3){X=clamp(X,-2.39,.27);Z=clamp(Z,1.98,2.10)}
  if(i===5){X=clamp(X,1.78,2.68);Z=clamp(Z,-2.02,-1.685)}
  if(i===6){X=2.25;Z=-1.21}
  if(i===7){X=3.32;Z=clamp(Z,-1.11,.33)}
  return [X+o.dx,Z+o.dz,[.523,.476,.44,.56,0,.78,.5,1.83][i]]
 }
 return [x,clamp(z,-2.11,2.11),.032]
}
export const freq=b=>b?5.18:2.437
// Real-index Fresnel boundaries; lossy bulk; no coherent internal echoes.
// A user-visible sensitivity assumption diverts 8% of reflected power to diffuse.
export function slab(kind,mm,band,cos){
 const f=freq(band),m=media[kind],metal=kind==='metal'
 if(!metal&&(!m?.[2]||!mm))return null
 cos=clamp(Math.abs(cos),.000001,1)
 let inc=Math.acos(cos)*180/Math.PI
 if(metal)return {inc,ref:null,T:0,R:.92,S:.08,A:0}
 const er=m[2],sigma=m[3]*f**m[4],n=Math.sqrt(er),st=Math.sqrt(1-cos*cos)/n,ct=Math.sqrt(1-st*st)
 const rs=((cos-n*ct)/(cos+n*ct))**2,rp=((n*cos-ct)/(n*cos+ct))**2
 const delta=sigma/(2*Math.PI*f*1e9*8.8541878128e-12*er)
 const alpha=2*Math.PI*f/.299792458*Math.sqrt(er/2*(Math.sqrt(1+delta*delta)-1))
 const bulk=Math.exp(-2*alpha*mm*.001/ct)
 const reflect=(rs+rp)/2,T=((1-rs)**2+(1-rp)**2)/2*bulk
 return {inc,ref:Math.asin(st)*180/Math.PI,T,R:reflect*.92,S:reflect*.08,A:Math.max(0,1-reflect-T)}
}
function box(o){
 let i=o.id,lo=[o[0],o[1],0],hi=[o[2],o[3],o[4]]
 if(i===2||i===5)lo[2]=hi[2]-o.mm*.001
 if(i===6){lo[1]=o[3]-.107;lo[2]=.50}
 if(i===4)lo[2]=.67
 if(i===16)lo[2]=2.65
 return {lo,hi,o}
}
function cross(a,b,g){
 let s=0,t=1,axis=-1,exitAxis=-1
 for(let j=0;j<3;j++){
  const d=b[j]-a[j],l=g.lo[j],h=g.hi[j]
  if(Math.abs(d)<1e-9){if(a[j]<=l||a[j]>=h)return -1;continue}
  const u=(l-a[j])/d,v=(h-a[j])/d
  if(Math.min(u,v)>s){s=Math.min(u,v);axis=j}
  if(Math.max(u,v)<t){exitAxis=j;t=Math.max(u,v)}
  if(t-s<1e-7)return -1
 }
 if(axis<0){if(t>=1)return -1;return exitAxis}
 return axis
}
export function engine(band){
 const all=items.filter(o=>o.kind!=='none').map(box)
 const blocks=all.filter(g=>g.o.id<=10)
 const faces=[]
 for(const g of all){
  const i=g.o.id
  if(i===8||i===9)continue
  const axes=i<11?(i===2||i===5?[2]:i===10?[0]:[0,1,2]):[[0],[1],[0],[1],[2],[2]][i-11]
  for(let j of axes){
   for(let sign of i<11?[-1,1]:[i===11||i===12||i===15?1:-1]){
    let k=sign===1?g.hi[j]:g.lo[j]
    if(j===2&&k===0&&i<11)continue
    const center=g.lo.map((x,d)=>d===j?k:(x+g.hi[d])/2)
    faces.push({g,j,sign,k,center})
   }
  }
 }
 const base=16-20*Math.log10(4*Math.PI*freq(band)/.299792458)
 return function run(tx,rx,detail=false){
  const a=[tx[0],tx[1],tx[2]+.17],b=[rx[0],rx[1],rx[2]+.16]
  const paths=[],hits=[],line=dist(a,b)
  function through(p,q,skip,contacts){
   let factor=1,len=dist(p,q)
   for(let g of blocks){
    if(g===skip||p[2]>=g.hi[2]&&q[2]>=g.hi[2])continue
    let axis=cross(p,q,g);if(axis<0)continue
    let value=slab(g.o.kind,g.o.mm,band,(p[axis]-q[axis])/len)
    if(contacts)contacts.push({o:g.o,value,cos:Math.abs(p[axis]-q[axis])/len})
    if(value)factor*=value.T
   }
   return factor
  }
  let mw=0
  function add(kind,c,factor,len,contacts,o,value,cos){
   const power=factor/Math.max(.4,len)**2
   mw+=power
   if(detail)paths.push({kind,c,db:power?base+10*Math.log10(power):-Infinity,contacts,o,value,cos})
  }
  const straight=[],D=through(a,b,null,detail?straight:null)
  if(detail)for(let c of straight)hits.push(c.o)
  add(hits.length?'through':'direct',null,D,line,straight)
  for(let face of faces){
   const {g,j,sign,k,center}=face,u=(a[j]-k)*sign,v=(b[j]-k)*sign
   if(u<.00001||v<.00001)continue
   const t=u/(u+v)
   const c=[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),a[2]+t*(b[2]-a[2])]
   c[j]=k
   const inside=c.every((x,d)=>x>=g.lo[d]&&x<=g.hi[d])
   const one=(point,scatter)=>{
    const r=dist(a,point),s=dist(point,b),cos=u/r
    const value=slab(g.o.kind,g.o.mm,band,cos)
    if(!value)return
    const contacts=detail?[]:null
    const trans=through(a,point,g,contacts)*through(point,b,g,contacts)
    const factor=value?scatter?value.S*(v/s)*.12:value.R:0
    add(scatter?'scatter':'bounce',point,trans*factor,r+s,contacts,g.o,value,cos)
   }
   if(inside)one(c,false)
   if(g.o.id<11)one(center,true)
  }
  const db=mw?base+10*Math.log10(mw):-Infinity
  return detail?{a,b,db,paths,hits,line,direct:D?-10*Math.log10(D):Infinity}:db
 }
}
export function signal(tx,rx,band,mat,detail=false){return engine(band)(tx,rx,detail)}
export function interaction(r,o){
 for(const p of [...r.paths].sort((a,b)=>a.c===null?-1:b.c===null?1:b.db-a.db)){
  if(p.c&&!Number.isFinite(p.db)&&p.value)continue
  if(p.o===o)return {...p,mode:p.kind}
  let hit=p.contacts.find(h=>h.o===o)
  if(hit)return {...p,...hit,mode:p.c?'indirect':'through'}
 }
 return null
}
export const quality=db=>!Number.isFinite(db)?0:db>=-50?4:db>=-60?3:db>=-70?2:1
export function compare(o,tx,rx,band){
 if(!o.mm||o.kind==="none")return []
 const prior=o.kind,base=engine(band)(tx,rx)
 const rows=[]
 try{
  for(let kind of new Set(['wood','metal','glass',prior])){
   o.kind=kind
   const db=engine(band)(tx,rx)
   rows.push({kind,db,delta:Number.isFinite(db)&&Number.isFinite(base)?db-base:null,q:quality(db)})
  }
 }finally{o.kind=prior}
 return rows.sort((a,b)=>b.db-a.db)
}
const spots=[
 [3,-2.27,2.02,'電視櫃左','Left console'],[3,.17,2.02,'電視櫃右','Right console'],
 [2,-1.29,.15,'茶几','Coffee table'],[5,1.78,-1.84,'書桌左','Left desk'],
 [5,2.68,-1.83,'書桌右','Right desk'],[7,3.32,-.4,'書櫃頂','Bookcase'],
 [0,-.13,-1.35,'沙發右','Right sofa'],[0,-1.48,-1.35,'沙發左','Left sofa']
]
export const samples=[[-1.7,-1.32,.75],[-.1,-1.3,.75],[2.22,-1.85,.78],[-2.75,-.12,.68],[2.18,1.19,.9],[-1.29,.15,.44]]
export function optimize(tx,rx,band,mat,goal){
 const sim=engine(band)

 const score=(t,r)=>goal===2?Math.min(...samples.map(p=>sim(t,p))):sim(t,r)
 const start=score(tx,rx)
 const candidates=[{tx,rx,start,value:start,site:null}]
 let best=candidates[0],count=1
 for(const [i,x,z,zh,en] of spots){
  if(goal!==1&&i===0||goal===1&&i===7)continue
  const o=objects[i],p=place(x+o.dx,z+o.dz)
  const t=goal===1?tx:p,r=goal===1?p:rx
  if(dist(t,r)<.46||dist(p,goal===1?rx:tx)<.01||!contains(p[0],p[1],o))continue
  const value=score(t,r);count++
  const candidate={tx:t,rx:r,start,value,site:[...p,zh,en]}
  candidates.push(candidate)
  if(value>best.value+.001)best=candidate
 }
 return {...best,count,candidates:candidates.sort((a,b)=>b.value-a.value)}
}
