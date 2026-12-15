// Units in mm. The panel is stationary at z=0. Socket and cable share a centreline.
export function bench(T){
const scene=new T.Scene(),cam=new T.PerspectiveCamera(24,1,.1,600);
const gpu=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
gpu.shadowMap.enabled=true;gpu.shadowMap.type=T.PCFSoftShadowMap;
gpu.toneMapping=T.ACESFilmicToneMapping;gpu.toneMappingExposure=1.15;
const {PI,sin,cos}=Math;
function light(x,y,z,p,c,shadow){
 const l=new T.DirectionalLight(c,p);l.position.set(x,y,z);scene.add(l);
 if(shadow){l.castShadow=true;Object.assign(l.shadow.camera,{left:-47,right:47,top:47,bottom:-47,near:1,far:195});l.shadow.mapSize.set(1024,1024);l.shadow.normalBias=.025;l.shadow.bias=-.00015;l.shadow.radius=4}
}
light(-28,68,45,2.55,0xfff4df,true);light(48,15,29,.86,0xc6e6ff);light(-10,24,-55,3.4,0xccedff);
scene.add(new T.HemisphereLight(0xdbe7ff,0x717989,.37));
const data=new Float32Array(256*128*4);
for(let j=0;j<128;j++)for(let i=0;i<256;i++){
 const az=i/256*PI*2,el=(j/128-.5)*PI,strip=(a,b)=>Math.exp(-((az-a)**2/b+(el-.38)**2/.5));
 const t=.075+.35*Math.max(0,sin(el))+5.4*strip(2,.08)+9*strip(4.9,.035)+4*strip(.45,.036)+2.8*Math.exp(-((el-.96)**2/.045))+1.9*Math.exp(-((el+.5)**2/.014));
 data.set([t*.94,t,t*1.09,1],(j*256+i)*4)
}
const env=new T.DataTexture(data,256,128,T.RGBAFormat,T.FloatType);env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true;scene.environment=env;scene.environmentIntensity=.68;
function mat(c,m=0,r=.52,other={}){return new T.MeshStandardMaterial({color:c,metalness:m,roughness:r,...other})}
const flat=c=>new T.MeshBasicMaterial({color:c,toneMapped:false});
const silver=mat(0xb6c2d0,.98,.23),steel=mat(0x93a0ac,.94,.32),dark=mat(0x22272f,.66,.38),black=mat(0x11141b,.08,.61),ink=mat(0x07090d,.1,.74),rubber=mat(0x191c21,.05,.58),blue=mat(0x0055bd,.08,.32),gold=mat(0xfbb343,.8,.24),brass=mat(0xe9ac45,.93,.27),ice=mat(0x99c2d5,.1,.23,{transparent:true,opacity:.28,depthWrite:false}),poly=mat(0xabc6cf,.22,.25),cyan=mat(0x055787,.28,.33),snow=mat(0xf5f8f9,.12,.5);
function rough(m,brushed){
 const a=new Uint8Array(256*256);for(let j=0;j<256;j++){const n=Math.random();for(let i=0;i<256;i++)a[256*j+i]=(brushed?.74*n+.26*Math.random():Math.random())*255}
 const b=new T.DataTexture(a,256,256,T.RedFormat);b.wrapS=b.wrapT=T.RepeatWrapping;b.magFilter=T.LinearFilter;b.minFilter=T.LinearMipmapLinearFilter;b.generateMipmaps=true;b.needsUpdate=true;m.bumpMap=b;m.bumpScale=brushed?.032:.017
}
const plate=mat(0x414c5b,.83,.38);rough(plate,true);rough(rubber,false);
function finish(m,brush){
 m.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 localP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalP=position;');
 shader.fragmentShader='varying vec3 localP;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',[
  'float speckle=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));',
  'float grain=sin(localP.y*64.0+cos(localP.y*127.0))*.06+sin(localP.y*155.0)*.05;',
  brush?'float band=0.53+0.5*smoothstep(-15.0,11.0,localP.y)+.36*exp(-pow(abs(localP.x+localP.y*.6+12.)*.09,2.));':'float band=.92;',
  'outgoingLight*=band*(.89+.22*speckle'+(brush?'+grain':'')+');',
  '#include <opaque_fragment>'].join('\n'))
 };
 m.customProgramCacheKey=()=>brush?'brushed':'moulded'
}
finish(plate,true);finish(rubber,false);finish(silver,true);finish(brass,true);
const group=(parent,x=0,y=0,z=0)=>{const o=new T.Group();parent.add(o);o.position.set(x,y,z);return o};
const frame=group(scene),port=group(scene),plug=group(scene),alert=group(scene);
function mesh(o,geo,m,x,y,z){const b=new T.Mesh(geo,m);o.add(b);b.position.set(x,y,z);b.castShadow=b.receiveShadow=!m.transparent&&!m.isMeshBasicMaterial;return b}
function rect(w,h,r=0){
 const a=w/2,b=h/2,s=new T.Shape();r=Math.min(r,a*.97,b*.97);
 if(!r){s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);s.closePath();return s}
 s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);return s
}
function shape(o,s,m,x,y,z,d,b=.04){
 b=Math.min(b,d*.42);return mesh(o,new T.ExtrudeGeometry(s,{depth:d-2*b,curveSegments:s.curves.some(v=>v.isEllipseCurve)||s.holes.some(h=>h.curves.some(v=>v.isEllipseCurve))?44:7,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:3}),m,x,y,z-d/2+b)
}
function box(o,m,x,y,z,w,h,d,r=0){
 if(!r)return mesh(o,new T.BoxGeometry(w,h,d),m,x,y,z);
 const b=Math.min(w*.2,h*.2,r*.45,d*.23);return shape(o,rect(w-2*b,h-2*b,r-b),m,x,y,z,d,b)
}
function cyl(o,m,x,y,z,r,l,n=56,r2=r){
 const b=mesh(o,new T.CylinderGeometry(r,r2,l,n),m,x,y,z);b.rotation.x=PI/2;return b
}
function ring(o,m,x,y,z,r,t){return mesh(o,new T.TorusGeometry(r,t,10,72),m,x,y,z)}
function circle(r){const p=new T.Shape();p.absarc(0,0,r,0,PI*2,false);return p}
function shell(o,m,x,y,z,w,h,d,f=.32,r=.48){
 let s=rect(w,h,r);s.holes.push(rect(w-2*f,h-2*f,Math.max(.04,r-f)));return shape(o,s,m,x,y,z,d,.032)
}
function hdmi(w,h,k=0){
 const a=w/2-k,b=h/2-k,v=new T.Shape();v.moveTo(-a,b);v.lineTo(a,b);v.lineTo(a,1.1);v.lineTo(a-1.5,-b+.85);v.lineTo(a-1.5,-b);v.lineTo(-a+1.5,-b);v.lineTo(-a+1.5,-b+.85);v.lineTo(-a,1.1);v.closePath();return v
}
const labels=new Map();
function label(o,str,x,y,z,w,h,top=false,col='#edf4f6'){
 const key=[str,col,w,h].join('/');
 if(!labels.has(key)){
 const c=document.createElement('canvas');c.width=512;c.height=Math.max(48,Math.round(512*h/w));const g=c.getContext('2d');
 g.fillStyle=col;g.font='bold '+Math.round(c.height*.89)+'px Arial,sans-serif';g.textBaseline='middle';g.textAlign='center';g.fillText(str,c.width/2,c.height*.55,c.width*.98);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 labels.set(key,new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,toneMapped:false}))}
 const p=mesh(o,new T.PlaneGeometry(w,h),labels.get(key),x,y,z);if(top)p.rotation.x=-PI/2;return p
}
function screw(x,y){
 const o=group(frame,x,y,.08);
 cyl(o,ink,0,0,0,1.72,.12);ring(o,steel,0,0,.06,1.65,.045);cyl(o,silver,0,0,.14,1.37,.21);cyl(o,steel,0,0,.3,1.17,.19,48,1.36);ring(o,silver,0,0,.38,1.12,.04);
 cyl(o,ink,0,0,.404,.65,.025,6);cyl(o,dark,0,0,.42,.49,.02,6)
}
const led=flat(0x6effcc),red=flat(0xff263a),amber=flat(0xffbf34),lineMat=flat(0xacdcd9);
const glow=new T.PointLight(0xff2939,0,10,1.5);scene.add(glow);
function clear(o){o.traverse(v=>{if(v.geometry)v.geometry.dispose()});o.clear()}
let L=12,recess=3.2,unit=16,last='',lastHot='',lastW=0,lastH=0;
function housing(m,i){
 const {W,H,round}=m,A=Math.max(W+30,48),B=Math.max(H+20,32),s=rect(A,B,1.7);
 s.holes.push(round?circle(W/2):rect(W,H,.14));
 shape(frame,s,plate,0,0,-.91,1.82,.11);
 const rim=round?circle(W/2+.22):rect(W+.44,H+.44,.24);rim.holes.push(round?circle(W/2):rect(W,H,.12));shape(frame,rim,silver,0,0,.025,.05,0);
 box(frame,ink,0,0,-7.8,A-.5,B-.6,1.4,1);
 box(frame,dark,0,0,-16,A-.6,B-.6,16,1.2);
 for(let side of [-1,1]){
  box(frame,dark,side*(A/2-1),0,-5.4,1.6,B-.6,7);
  for(let y of [-1,1])screw(side*(A/2-3.4),y*(B/2-3.5))
 }
 box(frame,black,0,-B/2+.68,-12,A-.3,1.35,22,.35);
 box(frame,black,0,B/2-.8,-13,A-.3,1.6,22,.45);
 for(let k=0;k<21;k++){
 const x=(k-10)*(A-2.2)/20;
 box(frame,dark,x,B/2+1.85,-13,1.04,4.6,22,.42);
 box(frame,steel,x,B/2+4.16,-13,.68,.025,21.8)
 }
 for(let k=0;k<5;k++)box(frame,ink,-A/2+3.5+k*1.47,0,.01,.81,9,.05,.36);
 const off=H/2;
 label(frame,['USB 3.0','HDMI','LAN 1','M12   A'][i],0,off+3.1,.06,10,2.1);
 label(frame,'FUTURE LAB',0,-off-4,.05,13,1.56,false,'#cad5db');
 const xx=W/2+3.6;
 cyl(frame,ink,xx,off+3,.08,.86,.24);cyl(frame,led,xx,off+3,.26,.5,.25);
 label(frame,'PWR',xx,off+5.2,.1,4,1.25);
 for(let k=0;k<3;k++)box(frame,steel,-8.8+k*1.25,-off-4,.055,.54,1.2,.055).rotation.z=-.28;
}

function receptacle(i){
 const o=port;
 if(i===0){
 shell(o,silver,0,0,-1.3,13.7,6.4,2.6,.5,.48);box(o,ink,0,0,-2.4,13,5.7,.5);
 box(o,blue,0,1,-1,11.8,1.78,1.75,.12);
 for(let n=-2;n<=2;n++)box(o,gold,n*2, .19,-.5,.62,.21,1.15);
 for(let u of [-1,1])for(let k of [-1,1])box(o,steel,k*3,u*2.62,-.49,1.56,.34,1,.06)
 }else if(i===1){
 const s=hdmi(15.2,5.8);s.holes.push(hdmi(15.2,5.8,.47));shape(o,s,silver,0,0,-1,2,.045);shape(o,hdmi(15.2,5.8,.51),ink,0,0,-2,.22);
 box(o,black,0,.26,-1.1,10.6,1.45,1.65,.14);
 for(let j=0;j<19;j++)box(o,gold,(j-9)*.51,j%2?-.46:.97,-.69,.29,.19,.94);
 }else if(i===2){
 shell(o,silver,0,0,-1.3,14.8,13,2.6,.52,.5);
 shell(o,black,0,0,-1.05,13.8,11.9,2.1,.79,.23);
 box(o,ink,0,0,-2.5,13.2,11,.5);
 for(let n=0;n<8;n++)box(o,gold,(n-3.5)*1.04,-3.9,-1.07,.38,1.85,2.19).rotation.x=-.6;
 for(let u of [-1,1]){box(o,black,u*4.52,4.37,-.73,3.6,2.45,1.57,.15);box(o,u===1?led:amber,u*4.62,4.44,.09,2.36,1.02,.18,.1)}
 }else{
 cyl(o,steel,0,0,-2,7.1,1,6);cyl(o,dark,0,0,-1,6,2);
 for(let n=0;n<4;n++)ring(o,silver,0,0,-n*.42,5.77,.25);
 cyl(o,ink,0,0,.015,5.3,.14);ring(o,steel,0,0,.12,4.9,.16);
 for(let j=0;j<5;j++){let x=j===4?0:2.65*cos(j*PI/2+.78),y=j===4?0:2.65*sin(j*PI/2+.78);cyl(o,gold,x,y,.17,.69,.18);cyl(o,ink,x,y,.28,.46,.06)}
 box(o,black,0,4.3,.29,1.55,1.74,.37,.23)
 }
}
function grip(i){
 const w=[14.6,16.6,15.6,17][i],h=[8.4,7.5,14.6,17][i],a=group(plug,0,0,L);
 const len=[18,17,13,11][i],cableR=[2.48,2.97,2.85,2.6][i];
 if(i!==3){
 const body=i===2?cyan:rubber;
 box(a,body,0,0,len/2,w,h,len,1.13);
 box(a,ink,0,0,.53,w*.986,h*.984,.95,.65);
 box(a,body,0,0,.39,w*.985,h*.973,.66,.55);
 box(a,i===2?dark:rubber,0,0,len-.35,w*.96,h*.945,1.42,.76);
 for(let side of [-1,1]){
  box(a,black,side*(w/2-.03),0,len/2,.095,h*.63,len*.7,.035);
  for(let j=0;j<7;j++)box(a,body,side*(w/2+.035),0,len*(.24+.087*j),.19,h*.52,.52,.085);
  box(a,ink,side*(w/2+.013),-.01,len*.52,.045,.085,len*.94)
 }
 if(i===0){
  const logo=group(a,0,h/2+.022,len*.51);logo.rotation.x=-PI/2;
  const emboss=matStamp;
  box(logo,emboss,0,0,0,.25,8.7,.05);cyl(logo,emboss,0,-4,.02,.78,.07);
  for(let s of [-1,1]){
   box(logo,emboss,s*.88,s*.79-1,0,.26,2.55,.05).rotation.z=-s*.76;
   box(logo,emboss,s*1.75,s*.79+.75,0,.25,1.76,.05)
  }
  cyl(logo,emboss,-1.75,.86,.04,.59,.07);box(logo,emboss,1.75,2.38,.02,1.14,1.14,.06);
  cyl(logo,emboss,0,4.35,.02,.91,.07,3)
 }else label(a,i===1?'HDMI':'CAT 6',0,h/2+.04,len*.5,w*.68,2.55,true,i===1?'#adb3be':'#eaffff')
 }else{
 cyl(a,steel,0,0,len/2,8.19,len);
 cyl(a,silver,0,0,.59,8.4,1.1);ring(a,silver,0,0,1.25,8.09,.19);
 for(let j=0;j<88;j++){
 const u=j/88*PI*2;
 const g=group(a,8.25*sin(u),8.25*cos(u),5.06);g.rotation.z=-u;
 const tooth=box(g,silver,0,0,0,.32,.32,6.86);tooth.rotation.z=.76
 }
 for(let j of [1.65,8.55,9.37])ring(a,dark,0,0,j,8.16,.12);
 cyl(a,steel,0,0,10,8.4,1.54,12);cyl(a,rubber,0,0,17,6.3,12);
 for(let j=0;j<6;j++)ring(a,black,0,0,12+j*1.49,6.3,.31);
 ring(a,cyan,0,0,22,6.24,.39)
 }
 const end=i===3?23:len;
 cyl(a,black,0,0,end+4.5,cableR+.18,9,48,cableR+1);
 for(let n=0;n<6;n++)cyl(a,rubber,0,0,end+.85+n*1.37,cableR+1.15-n*.14,.92,52,cableR+1.29-n*.14);
 let path=new T.CatmullRomCurve3([new T.Vector3(0,0,end+8),new T.Vector3(0,0,end+13),new T.Vector3(1.8,-3,end+26),new T.Vector3(8,-5,end+46),new T.Vector3(20,-6,end+90)]);
 mesh(a,new T.TubeGeometry(path,45,cableR,28,false),i===2?cyan:rubber,0,0,0)
}
const matStamp=mat(0x434750,.05,.45);
function tip(i){
 const o=plug;
 if(i===0){
 // Folded metal sleeve with two punched retention holes per broad side.
 for(let a of [-1,1]){
  const s=rect(11.94,L,.14);
  for(let x of [-3,3]){const h=new T.Path();h.moveTo(x-1,-1.83);h.lineTo(x+1,-1.83);h.lineTo(x+1,-.16);h.lineTo(x-1,-.16);h.closePath();s.holes.push(h)}
  const p=shape(o,s,silver,0,2.12*a,L/2,.24,.035);p.rotation.x=PI/2;
  box(o,silver,5.86*a,0,L/2,.26,4.22,L,.1);
  box(o,ink,3*a,1.75,4.91,2.3,.2,2.1);
  box(o,steel,4.2*a,2.26,8.9,.08,.03,4.8)
 }
 box(o,blue,0,-1.04,L/2+.18,11.4,1.71,L-.1,.14);
 for(let x of [-3.5,-1,1,3.5])box(o,gold,x,-.16,4,.86,.19,6.76,.07);
 box(o,ink,0,0,L-.22,11.5,4,.52);
 }else if(i===1){
 let s=hdmi(13.9,4.5);s.holes.push(hdmi(13.9,4.5,.34));shape(o,s,brass,0,0,L/2,L,.06);
 shape(o,hdmi(13.9,4.5,.38),black,0,0,L/2+.11,L-.04,.04);
 box(o,ink,0,.11,.096,10.48,1.63,.18,.12);
 for(let j=0;j<19;j++)box(o,gold,(j-9)*.5,j%2?-.61:.88,.06,.28,.22,.14);
 for(let x of [-4.7,4.7])box(o,dark,x,2.32,3.48,1.24,.05,1.14,.022);
 }else if(i===2){
 shell(o,poly,0,-1,.21,11.68,8.12,.36,.44,.42);shell(o,poly,0,-1,L-1.35,11.68,8.12,.64,.51,.44);
 for(let j=-1;j<=1;j+=2)for(let n=-1;n<=1;n+=2)box(o,poly,j*5.64,n*3.89-1,L/2,.35,.36,L,.08);
 for(let s of [-1,1]){box(o,ice,5.58*s,-1,L/2,.42,7.64,L,.18);box(o,ice,0,-1+s*3.89,L/2,11,.33,L,.08)}
 for(let j=0;j<8;j++){
 let x=(j-3.5)*1.31;
 box(o,gold,x,-3.3,2.92,.79,3.9,5.74,.15);
 cyl(o,wire[j],x,-1,L/2+2,.55,L-2,14);
 box(o,gold,x,-2.65,.027,.8,3.9,.15,.055);
 box(o,poly,x-.61,-3.2,2.88,.21,3.86,5.8)
 }
 box(o,poly,0,3.33,3.7,5.4,1.2,4,.2);
 box(o,poly,0,5.07,9.25,4.7,.92,11.35,.23).rotation.x=-.245;
 box(o,poly,0,6.42,14.64,5.7,.78,1.9,.26);
 box(o,ice,0,-.6,10.4,11.8,8,2.35,.38)
 }else{
 let s=circle(5.95);s.holes.push(circle(5.18));shape(o,s,silver,0,0,L/2,L,.072);
 for(let j=0;j<5;j++)ring(o,steel,0,0,j*.93+.42,5.92,.18);
 cyl(o,black,0,0,L-1.11,5,2.24);
 for(let j=0;j<5;j++){
 const x=j===4?0:2.65*cos(j*PI/2+.78),y=j===4?0:2.65*sin(j*PI/2+.78);
 cyl(o,gold,x,y,2.36,.49,3.6);cyl(o,brass,x,y,.53,.48,.47,32,.32)}
 }
}
const wire=[0xefefe9,0xf38025,0xe8f4e6,0x1075bc,0xededf2,0x0d934d,0xeae4d7,0x864324].map(c=>mat(c));

function warning(m){
 const {W,H,x,y,P,Q,min,round}=m;clear(alert);
 const c=min<0?red:amber;
 glow.intensity=0;
 if(min>0)return;
 glow.color.setHex(min<0?0xff1a27:0xffaa1e);
 glow.intensity=18;
 if(round){
 const r=W/2,d=Math.hypot(x,y),u=Math.atan2(y,x),arc=d?Math.max(.085,Math.acos(Math.min(1,Math.max(-1,(r*r+d*d-P*P/4)/(2*r*d))))):PI;
 mesh(alert,new T.TorusGeometry(r+.18,.21,8,80,arc*2),c,0,0,.23).rotation.z=u-arc;glow.position.set(r*cos(u),r*sin(u),1.1)
 }else{
 m.edges.forEach((v,n)=>{
 if(v>0)return;const k=n<2,a=(n===1||n===2)?1:-1;
 const lo=Math.max(k?-H/2:-W/2,k?y-Q/2:x-P/2),hi=Math.min(k?H/2:W/2,k?y+Q/2:x+P/2);
 const t=hi>lo?(hi+lo)/2:0,l=hi>lo?hi-lo:k?H:W;
 const cx=k?(W/2+.18)*a:t,cy=k?t:(H/2+.18)*a;
 box(alert,c,cx,cy,.21,k?.38:l,k?l:.38,.39,.12);if(v===min)glow.position.set(cx,cy,1.45)
 })
 }
}

return function paint(c,m,i,yaw,tilt,progress,zoom){
 const {W,H,P,Q,x,y}=m;
 const key=[i,W,H,P,Q].join('/');
 if(last!==key){
  last=key;clear(frame);clear(port);clear(plug);
  unit=Math.max(W,H,P,Q,13);L=[11.8,10,15,6][i];recess=3.2;
  housing(m,i);receptacle(i);tip(i);grip(i);
  const sx=P/[14.6,16.6,15.6,17][i],sy=Q/[8.4,7.5,14.6,17][i];
  for(const a of [port,plug])a.scale.set(sx,sy,1);
 }
 const hot=[key,x,y].join('/');if(lastHot!==hot){warning(m);lastHot=hot}
 port.position.set(x,y,-recess);
 const start=unit*.73,stop=m.min<=0?0:-2.1;
 const w=[12,13.9,11.68,12.2][i]*P/[14.6,16.6,15.6,17][i],h=[4.5,4.5,10.2,12.2][i]*Q/[8.4,7.5,14.6,17][i];
 const early=m.round?Math.hypot(x,y)+w/2>=W/2:Math.abs(x)+w/2>=W/2||Math.abs(y)+h/2>=H/2;
 const target=early?0:stop-L;
 plug.position.set(x,y,start+(target-start)*progress);
 const width=c.width,height=c.height,aspect=width/height;
 if(lastW!==width||lastH!==height){gpu.setSize(width,height,false);lastW=width;lastH=height}
 let size=Math.max(40,unit*2.36,Math.abs(x)*2+P+8,Math.abs(y)*2+Q+8),span=Math.max(size*1.55/aspect,size)/zoom;
 let focus=new T.Vector3(x*.33,y*.33,(13-progress*7)*Math.min(1,Math.abs(yaw)*1.7)/zoom);
 Object.assign(cam,{aspect,fov:2*Math.atan(span/(size*5.5))*180/PI,near:size*.02,far:size*10});
 cam.position.set(-sin(yaw)*cos(tilt),sin(tilt),cos(yaw)*cos(tilt)).multiplyScalar(size*2.75).add(focus);cam.lookAt(focus);cam.updateProjectionMatrix();
 gpu.render(scene,cam);
 return gpu.domElement
}
}
