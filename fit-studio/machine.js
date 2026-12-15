// Units in mm. The panel is stationary at z=0. Socket and cable share a centreline.
export function bench(T){
const scene=new T.Scene(),cam=new T.PerspectiveCamera(24,1,.1,600);
const gpu=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
gpu.shadowMap.enabled=true;gpu.shadowMap.type=T.PCFSoftShadowMap;
gpu.toneMapping=T.ACESFilmicToneMapping;gpu.toneMappingExposure=1.15;
const {PI,sin,cos}=Math;
function light(x,y,z,p,c,shadow){
 const l=new T.DirectionalLight(c,p);l.position.set(x,y,z);scene.add(l);
 if(shadow){l.castShadow=true;Object.assign(l.shadow.camera,{left:-136,right:122,top:110,bottom:-110,near:1,far:380});l.shadow.mapSize.set(2048,2048);l.shadow.normalBias=.025;l.shadow.bias=-.00015;l.shadow.radius=4}
}
light(-52,137,104,3.06,0xfff4df,true);light(48,15,29,1.23,0xc6e6ff);light(-10,24,-55,3.4,0xccedff);
scene.add(new T.HemisphereLight(0xdbe7ff,0x717989,.37));
const data=new Float32Array(256*128*4);
for(let j=0;j<128;j++)for(let i=0;i<256;i++){
 const az=i/256*PI*2,el=(j/128-.5)*PI,strip=(a,b)=>Math.exp(-((az-a)**2/b+(el-.38)**2/.5));
 const t=.056+.35*Math.max(0,sin(el))+5.4*strip(2,.08)+9*strip(4.9,.035)+4*strip(.45,.036)+2.8*Math.exp(-((el-.96)**2/.045))+1.9*Math.exp(-((el+.5)**2/.014));
 data.set([t*.94,t,t*1.09,1],(j*256+i)*4)
}
const env=new T.DataTexture(data,256,128,T.RGBAFormat,T.FloatType);env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true;scene.environment=env;scene.environmentIntensity=.68;
function mat(c,m=0,r=.52,other={}){return new T.MeshStandardMaterial({color:c,metalness:m,roughness:r,...other})}
const flat=c=>new T.MeshBasicMaterial({color:c,toneMapped:false});
const silver=mat(0xb6c2d0,.98,.23),steel=mat(0x93a0ac,.94,.32),dark=mat(0x22272f,.66,.38),black=mat(0x11141b,.08,.61),ink=mat(0x07090d,.1,.74),rubber=mat(0x191c21,.05,.58),blue=mat(0x0055bd,.08,.32),gold=mat(0xfbb343,.8,.24),brass=mat(0xe4a856,.97,.24),ice=mat(0x99c2d5,.1,.23,{transparent:true,opacity:.20,depthWrite:false}),poly=mat(0x95b5ca,.32,.23,{transparent:true,opacity:.72,depthWrite:false}),cyan=mat(0x054397,.09,.45),snow=mat(0xf5f8f9,.12,.5);
function rough(m,brushed){
 const a=new Uint8Array(256*256);for(let j=0;j<256;j++){const n=Math.random();for(let i=0;i<256;i++)a[256*j+i]=(brushed?.74*n+.26*Math.random():Math.random())*255}
 const b=new T.DataTexture(a,256,256,T.RedFormat);b.wrapS=b.wrapT=T.RepeatWrapping;b.magFilter=T.LinearFilter;b.minFilter=T.LinearMipmapLinearFilter;b.generateMipmaps=true;b.needsUpdate=true;m.bumpMap=b;m.bumpScale=brushed?.032:.017
}
const plate=mat(0xa1a9ae,.71,.4);rough(plate,true);rough(rubber,false);
function finish(m,brush){
 m.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 localP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalP=position;');
 shader.fragmentShader='varying vec3 localP;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',[
  'float speckle=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));',
  'float grain=sin(localP.y*64.0+cos(localP.y*127.0))*.06+sin(localP.y*155.0)*.05;',
  brush?'float band=0.46+0.57*smoothstep(-19.0,15.0,localP.y)+.41*exp(-pow(abs(localP.x+localP.y*.6+18.)*.07,2.));':'float band=.92;',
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
const alloy=mat(0xb8bec0,.74,.46),anod=mat(0x171a20,.72,.39),enamel=mat(0x0d3240,.32,.42),socket=mat(0x020407,.06,.86),phoenix=mat(0x00905c,.19,.4),blackOx=mat(0x151719,.57,.37),jewel=mat(0x084e4d,.4,.44);
finish(alloy,true);finish(anod,true);
const white=flat(0xeafaff),mint=flat(0x68ffe4),rub=mat(0x080c10,.05,.75);
const shadowSheet=document.createElement('canvas');shadowSheet.width=shadowSheet.height=256;
const sc=shadowSheet.getContext('2d');const mask=sc.createImageData(256,256);
for(let y=0;y<256;y++)for(let x=0;x<256;x++){
 const q=Math.max(0,Math.abs(x-128)-76)**2+Math.max(0,Math.abs(y-128)-71)**2;
 mask.data[(y*256+x)*4+3]=Math.round(245*Math.exp(-q/492))
}
sc.putImageData(mask,0,0);
const shade=new T.CanvasTexture(shadowSheet),occlusion=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false,opacity:.86});
const ground=group(scene);const fadeAO=occlusion.clone();fadeAO.opacity=.58;
function screwAt(o,x,y,z,r=1){
 const q=group(o,x,y,z);q.scale.setScalar(r);
 cyl(q,ink,0,0,.015,1.97,.18,32);ring(q,steel,0,0,.09,1.92,.07);cyl(q,blackOx,0,0,.22,1.7,.31,32,1.81);
 ring(q,dark,0,0,.37,1.52,.085);cyl(q,socket,0,0,.41,.94,.1,6);cyl(q,ink,0,0,.477,.77,.057,6)
}
function stamp(o,str,x,y,w,h,z=.082){return label(o,str,x,y,z,w,h,false,'#12191e')}
function ao(x,y,z,w,h){
 const q=mesh(frame,new T.PlaneGeometry(w,h),fadeAO,x,y,z);
 q.renderOrder=-2
}
function serial(x,y,num){
 ao(x,y-.31,.075,45,20.7);
 const o=group(frame,x,y,.02);
 function contour(w,h){let s=new T.Shape();s.moveTo(-w/2+1,h/2);s.lineTo(w/2-1,h/2);s.quadraticCurveTo(w/2+.3,h/2,w/2,h/2-1.6);s.lineTo(w/2-1.2,-h/2+1.2);s.quadraticCurveTo(w/2-1.5,-h/2,w/2-2.8,-h/2);s.lineTo(-w/2+2.8,-h/2);s.quadraticCurveTo(-w/2+1.5,-h/2,-w/2+1.2,-h/2+1.2);s.lineTo(-w/2,h/2-1.6);s.quadraticCurveTo(-w/2-.25,h/2,-w/2+1,h/2);return s}
 box(o,steel,0,0,.34,30,12,.6,1.3);shape(o,contour(19.8,10.2),ink,0,0,.78,.38);
 const s=contour(18.6,9.3);s.holes.push(contour(17.56,8.25));shape(o,s,silver,0,0,3,5,.105);
 shape(o,contour(17.6,8.3),jewel,0,0,1.03,.39);
 for(let n=0;n<9;n++){
 const a=n<5?(n-2)*2.77:(n-6.5)*2.77,b=n<5?1.4:-1.4;
 cyl(o,brass,a,b,3.38,.46,4.5,15);cyl(o,gold,a,b,5.63,.37,.25,12,.47)
 }
 for(let sign of [-1,1]){
 const xx=sign*12.52;cyl(o,silver,xx,0,3,2.7,5.3,6);cyl(o,dark,xx,0,5.69,1.58,.13,24);cyl(o,ink,xx,0,5.8,1.1,.11,24);ring(o,steel,xx,0,5.82,1.28,.093)
 }
 stamp(o,'COM '+num,0,7.69,9,1.99)
}
function ioStack(x,num){
ao(x,0,.07,26,48);
 const o=group(frame,x,0,.01);
 box(o,ink,0,0,.25,17.2,33.5,.5,.85);box(o,steel,0,0,.59,16.42,32.79,.45,.58);
 for(let y of [12,4.17]){
  box(o,ink,0,y,1,14.83,6.8,.94,.3);
  shell(o,silver,0,y,1.46,14.58,6.52,1.22,.37,.54);
  box(o,num===1?blue:dark,0,y+1.05,1.89,11.91,1.86,.53,.18);
  for(let j of [-3.57,-1.15,1.15,3.57])box(o,gold,j,y+.14,2.18,.83,.22,.28);
  for(let j of [-3,3])box(o,steel,j,y-2.72,2.05,1.68,.6,.23)
 }
 const jack=group(o,0,-8.8,2.64);receptacle(2,jack);
 stamp(o,'LAN '+num,0,-18.42,8,1.84);
 stamp(o,num===1?'SS   USB':'USB',0,18.4,8,1.93)
}
function housing(m,i){
 const {W,H,round}=m;
 const A=122+Math.max(0,W-22),B=Math.max(43,H+23),D=74;
 const mid=-36,left=mid-A/2,right=mid+A/2,hi=B/2,base=-B/2;
 const s=rect(A,B,1.9),aperture=round?circle(W/2):rect(W,H,.24);
 // The shape is centred on the variable test opening, with a fixed I/O bank on its left.
 const outline=new T.Shape(s.getPoints(10).map(v=>new T.Vector2(v.x+mid,v.y)));outline.holes.push(aperture);
 shape(frame,outline,plate,0,0,-1,2,.12);
 const rim=round?circle(W/2+.36):rect(W+.72,H+.72,.35);rim.holes.push(round?circle(W/2):rect(W,H,.21));shape(frame,rim,steel,0,0,.025,.05,0);
 box(frame,ink,mid,0,-9,A-1,B-.65,1.6,.5);
 box(frame,dark,mid,0,-D/2-4,A-1,B-.9,D-8,1.4);
 for(let k of [-1,1]){
 const side=group(frame,mid+k*(A/2-.49),0,-D/2-.85);
 side.rotation.y=k*PI/2;
 box(side,alloy,0,0,0,D-2.31,B-.55,.9,1.26);
 for(let x of [-30,30])for(let y of [-16,16])screwAt(side,x,y,.44,.74);
 for(let j=0;j<19;j++)box(side,blackOx,(j-9)*2.64,-16,.51,1.23,4.75,.17,.48);
 box(side,ink,-13.6,8,.45,23,11,.5,.68);
 box(side,phoenix,-13.6,8,2,20.63,9.59,3.36,.53);
 for(let j=-1;j<=1;j++){
 let xx=-13.6+j*6.15;box(side,ink,xx,7.6,3.72,4.22,5.13,.13,.25);cyl(side,brass,xx,7.6,3.89,1.27,.33,16);cyl(side,rub,xx,7.6,4.07,.83,.1,18)
 }
 stamp(side,'DC IN   9–36 V',-13.6,15.21,17,2.03,.6);
 for(let x of [left+3.86,right-3.86])screwAt(frame,x,k*(hi-3.6),.035,.93)
 }
 box(frame,blackOx,mid,base-1.75,-D/2,A+.28,3.55,D+1,1.03);
 box(frame,anod,mid,hi+1.4,-D/2,A+.73,3.09,D+.7,1.12);
 box(frame,anod,mid,hi+4.22,-3.55,A+.3,4.89,7.81,1.34);
 box(frame,anod,mid,hi+4.22,-D+1.1,A+.3,4.89,2.74,.87);
 for(let k=0;k<20;k++){
 const z=-8.5-k*3.23;box(frame,anod,mid,hi+4.33,z,A+.12,4.8,1.25,.53);
 box(frame,dark,mid,hi+6.72,z,A-.89,.045,.7)
 }
 for(let x of [left+8,right-8])for(let z of [-8,-D+8])cyl(frame,ink,x,base-4.6,z,4.8,2.3,24).rotation.x=0;
 ioStack(left+14,1);ioStack(left+33,2);
 serial(left+59,9.39,1);serial(left+59,-9.43,2);
 box(frame,dark,left+76.5,0,.1,.18,B-5,.14);
 const powX=right-6.44;ao(powX,7.3,.07,13,13);
 box(frame,ink,powX,7.49,.37,8.2,8.2,.65,1.22);box(frame,steel,powX,7.49,.97,6.6,6.6,.84,.88);
 ring(frame,mint,powX,7.49,1.45,2.06,.24);box(frame,blackOx,powX,9.39,1.53,1.28,2.41,.17);box(frame,mint,powX,9.31,1.68,.45,2.2,.16);
 for(let n=0;n<2;n++){
 let y=-2.7-n*6.52;cyl(frame,ink,powX,y,.23,1.43,.51);cyl(frame,n===0?led:amber,powX,y,.5,.82,.25);stamp(frame,n===0?'PWR':'SSD',powX,y-2.61,5.3,1.38)
 }
 stamp(frame,['SS   USB 3.0','HDMI','LAN  3','M12   A'][i],0,H/2+3.14,13,2.16);
 stamp(frame,'FUTURE LAB',.54,-hi+4.41,18.3,2.57);
 for(let k=0;k<3;k++)box(frame,enamel,-12.7+1.26*k,-hi+4.41,.125,.83,2.22,.16).rotation.z=-.34;
 label(frame,'FL – 120',left+14,hi+4.41,.41,17.7,2.32,false,'#c9cfd4');
 const shadow=mesh(ground,new T.PlaneGeometry(A*1.48,D*1.6),occlusion,mid,base-5.83,-D*.5);shadow.rotation.x=-PI/2;
}
function receptacle(i,o=port){
 if(i===0){
 shell(o,silver,0,0,-1.3,13.7,6.4,2.6,.5,.48);box(o,socket,0,0,-2.4,13,5.7,.5);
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
 box(o,socket,0,0,-1.35,13.2,11,.32);box(o,black,0,4.3,-.6,5.9,1.41,.44);
 for(let n=0;n<8;n++){box(o,gold,(n-3.5)*1.04,-3.95,-.58,.31,1.79,1.42).rotation.x=-.6;box(o,ink,(n-3.5)*1.04,-2.54,-1.06,.61,.71,.15)}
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
 const len=[18.6,19.9,13,11.7][i],cableR=[2.55,3.12,2.85,2.62][i];
 if(i<2){
 const hd=i===1;
 const rad=hd?2.35:1.16;
 box(a,rubber,0,0,len/2,w,h,len,rad);
 box(a,black,0,0,.58,w-.36,h-.29,1.05,.81);
 box(a,black,0,0,len-.22,w-.8,h-.66,1.56,rad);
 for(let side of [-1,1]){
  const x=side*(w/2-.02);
  box(a,black,x,0,len*.54,.085,.09,len*.85);
  for(let j=0;j<(hd?5:8);j++){
   let z=hd?10+j*1.65:6.8+j*.94;
   box(a,black,x,0,z,.1,h*.62,hd?.84:.55,.05);
   box(a,rubber,x,0,z+.21,.26,h*.61,hd?.64:.4,.116);
   if(hd)for(let t of [-1,1])box(a,black,t*(w/2-1.7),h/2-.06,z,1.06,.16,.52,.08)
  }
 }
 const badge=group(a,0,h/2+.022,len*.47);badge.rotation.x=-PI/2;
 box(badge,ink,0,0,0,w*.62,len*.72,.087,.82);box(badge,black,0,0,.043,w*.59,len*.695,.09,.74);
 if(i===0){
 const logo=group(badge,0,0,.13);const emboss=matStamp;
 box(logo,emboss,0,0,0,.35,8.7,.14);cyl(logo,emboss,0,-4,.05,.81,.14);
 for(let s of [-1,1]){
  box(logo,emboss,s*.88,s*.79-1,0,.33,2.55,.12).rotation.z=-s*.76;
  box(logo,emboss,s*1.75,s*.79+.75,0,.34,1.76,.15)
 }
 cyl(logo,emboss,-1.75,.86,.04,.64,.16);box(logo,emboss,1.75,2.38,.02,1.19,1.19,.16);
 cyl(logo,emboss,0,4.35,.02,.94,.18,3)
 }else label(badge,'HDMI',0,0,.135,10.4,3,false,'#686c72').rotation.z=PI/2;
 cyl(a,rubber,0,0,len+1.74,cableR+1.16,3.7,32,cableR+1.66)
 }else if(i===2){
 box(a,cyan,0,-1,len*.48,15.53,10.76,len,1.87);
 for(let u of [-1,1]){
  box(a,cyan,u*6.82,3.46,5.6,1.89,7.46,11.34,.91);
  box(a,cyan,u*6.11,3.7,1.32,2.41,6.46,5.69,1.08).rotation.x=.31;
  box(a,cyan,u*6.97,2.82,10.27,1.65,5.33,4.13,.7).rotation.x=.61;
  for(let j=0;j<4;j++)box(a,cyan,u*7.68,-1.25,3+j*2.1,.28,5.27,1.06,.114)
 }
 cyl(a,cyan,0,0,14.6,4.55,5.3,38,6.14);
 label(a,'CAT 6',0,4.49,7.1,7.76,2.06,true,'#84beee')
 }else{
 cyl(a,steel,0,0,len/2,8.16,len);
 cyl(a,silver,0,0,.59,8.38,1.1);ring(a,silver,0,0,1.25,8.09,.19);
 for(let j=0;j<76;j++){
 const u=j/76*PI*2;
 const g=group(a,8.24*sin(u),8.24*cos(u),4.82);g.rotation.z=-u;
 for(let k of [-1,1])box(g,silver,0,0,0,.24,.27,7.1).rotation.y=k*.24
 }
 for(let j of [1.65,8.55,9.37])ring(a,dark,0,0,j,8.16,.12);
 cyl(a,silver,0,0,10.43,8.4,2.41,6);
 cyl(a,black,0,0,12.63,6.6,2.56);cyl(a,rubber,0,0,22.04,5.38,17.5,64,6.7);
 for(let j=0;j<20;j++){
 let u=j/20*PI*2,b=box(a,black,6.27*sin(u),6.27*cos(u),18.18,.66,.51,7.8,.18);b.rotation.z=-u;b.rotateX(.077)
 }
 for(let j of [13.89,22.4,28.89])ring(a,black,0,0,j,6.58-(j-13.89)*.079,.24)
 }
 const end=i===3?30:i===2?16:len+3.5,body=i===2?cyan:rubber;
 cyl(a,i===2?cyan:ink,0,0,end+4.57,cableR+.18,9.44,48,cableR+1.1);
 for(let n=0;n<5;n++)cyl(a,body,0,0,end+.87+n*1.67,cableR+1.34-n*.21,1.15,48,cableR+1.54-n*.21);
 if(i===2)cyl(a,matYellow,0,0,end+10.41,cableR+.13,2.31);
 const path=new T.CatmullRomCurve3([[0,0,end+8],[0,0,end+13],[3,-2,end+26],[15,-4,end+46],[61,-3,end+80],[114,0,end+98]].map(v=>new T.Vector3(...v)));
 mesh(a,new T.TubeGeometry(path,64,cableR,28,false),body,0,0,0)
}
const matYellow=mat(0xfdb631,.04,.41);
const matStamp=mat(0x282b30,.04,.4);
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
 shape(o,hdmi(13.9,4.5,.38),black,0,0,L/2+.63,L-1.07,.04);
 let inner=hdmi(13.9,4.5,.45);inner.holes.push(rect(10.7,1.65,.26));shape(o,inner,black,0,0,.6,.94,.03);box(o,ink,0,.11,1.11,10.48,1.63,.18,.12);
 for(let j=0;j<19;j++)box(o,gold,(j-9)*.5,j%2?-1.36:1.32,.11,.34,.34,.17);
 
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
 ring(o,silver,0,0,.22,5.94,.17);ring(o,steel,0,0,4.8,5.92,.13);
 cyl(o,black,0,0,L-1.11,5,2.24);
 for(let j=0;j<5;j++){
 const x=j===4?0:2.65*cos(j*PI/2+.78),y=j===4?0:2.65*sin(j*PI/2+.78);
 cyl(o,gold,x,y,1.99,.49,3.94);cyl(o,brass,x,y,.08,.48,.3,32,.32)}
 }
}
const wire=[0xefefe9,0xf38025,0xe8f4e6,0x1075bc,0xededf2,0x0d934d,0xeae4d7,0x864324].map(c=>mat(c));

function warning(m){
 const {W,H,x,y,P,Q,min,round}=m;clear(alert);
 const c=min<0?red:amber;
 glow.intensity=0;
 if(min>0)return;
 glow.color.setHex(min<0?0xff1a27:0xffaa1e);
 glow.intensity=36;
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

function paint(c,m,i,yaw,tilt,progress,zoom){
 const {W,H,P,Q,x,y}=m;
 const key=[i,W,H,P,Q].join('/');
 if(last!==key){
  last=key;clear(ground);clear(frame);clear(port);clear(plug);
  unit=Math.max(W,H,P,Q,13);L=[11.8,10,15,6][i];recess=3.2;
  housing(m,i);receptacle(i);tip(i);grip(i);
  const sx=P/[14.6,16.6,15.6,17][i],sy=Q/[8.4,7.5,14.6,17][i];
  for(const a of [port,plug])a.scale.set(sx,sy,1);
 }
 const hot=[key,x,y].join('/');if(lastHot!==hot){warning(m);lastHot=hot}
 port.position.set(x,y,-recess);
 const start=unit*(zoom===1?2.17:.85),stop=m.min<=0?0:-2.1;
 const w=[12,13.9,11.68,12.2][i]*P/[14.6,16.6,15.6,17][i],h=[4.5,4.5,10.2,12.2][i]*Q/[8.4,7.5,14.6,17][i];
 const early=m.round?Math.hypot(x,y)+w/2>=W/2:Math.abs(x)+w/2>=W/2||Math.abs(y)+h/2>=H/2;
 const target=early?0:stop-L;
 const travel=progress*progress*(3-2*progress);plug.position.set(x,y,start+(target-start)*travel);
 const width=c.width,height=c.height,aspect=width/height;
 if(lastW!==width||lastH!==height){gpu.setSize(width,height,false);lastW=width;lastH=height}
 const detail=Math.max(zoom===1?0:1,Math.min(1,progress*1.57)); 
 const blend=detail*detail*(3-2*detail);
 const size=Math.max(40,unit*2.35,Math.abs(x)*2+P+8,Math.abs(y)*2+Q+8);
 const wide=Math.max(205/aspect,100,unit*3.6,Math.abs(x)*2+P+22,Math.abs(y)*2+Q+22);
 const close=Math.max(size*1.67/aspect,size*.97);
 const span=wide*(1-blend)+close*blend;
 const focus=new T.Vector3((-25)*(1-blend)+blend*x*.48,1.4*(1-blend)+blend*y*.33,(-10)*(1-blend)+(13-progress*9)*blend);
 const dist=Math.max(242,wide*1.52)*(1-blend)+Math.max(117,size*2.53)*blend;
 const theta=yaw+blend*.186,phi=tilt+.05*blend;
 Object.assign(cam,{aspect,fov:2*Math.atan(span/(dist*2))*180/PI,near:1,far:dist+wide*6});
 cam.position.set(-sin(theta)*cos(phi),sin(phi),cos(theta)*cos(phi)).multiplyScalar(dist).add(focus);
 cam.lookAt(focus);cam.updateProjectionMatrix();
 gpu.render(scene,cam);
 const anchor=new T.Vector3(0,0,1);
 if(m.min<=0){
 if(m.round){const alpha=Math.atan2(y,x);anchor.x=W*.5*cos(alpha);anchor.y=W*.5*sin(alpha)}
 else{const edge=m.edges.indexOf(m.min);anchor.x=[-W/2,W/2,0,0][edge];anchor.y=[0,0,H/2,-H/2][edge]}
 }
 const dot=anchor.project(cam),end=new T.Vector3(x,y,plug.position.z).project(cam);
 paint.pin=[(dot.x+1)/2,(1-dot.y)/2,(end.x+1)/2,(1-end.y)/2,blend];
 return gpu.domElement
}
paint.catalog=function(nodes){
 const display=new T.Scene();display.environment=env;display.environmentIntensity=1.18;
 display.add(new T.HemisphereLight(0xf4f6ff,0xb9ccd9,.8));
 for(const p of [[-22,60,-30,2.42],[52,18,20,1.81],[-15,11,26,2.56]]){
 const l=new T.DirectionalLight(0xfff9e9,p[3]);l.position.set(...p.slice(0,3));display.add(l)
 }
 gpu.setSize(380,192,false);lastW=lastH=0;
 const lens=new T.PerspectiveCamera(16,380/192,.6,260);
 for(let i=0;i<4;i++){
 const count=plug.children.length;L=[11.8,10,15,6][i];tip(i);grip(i);const o=group(display);
 for(const child of plug.children.slice(count))o.add(child);
 let range=[88,88,108,105][i],center=[14.4,14.4,14.3,14.1][i];
 lens.position.set(-.75,.4,-.616).normalize().multiplyScalar(range);lens.position.z+=center;lens.lookAt(0,0,center);
 gpu.render(display,lens);
 const dest=nodes[i];dest.width=380;dest.height=192;dest.getContext('2d').drawImage(gpu.domElement,0,0);clear(o);display.remove(o)
 }
 last=''
};
return paint
}