// Units in mm. The panel is stationary at z=0. Socket and cable share a centreline.
export function bench(T){
const scene=new T.Scene(),cam=new T.PerspectiveCamera(24,1,.1,600);
const gpu=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
// Studio rig. Linear HDR area sources for the softbox reflections.
const {PI,sin,cos}=Math;
gpu.shadowMap.enabled=true;gpu.shadowMap.type=T.PCFSoftShadowMap;
gpu.toneMapping=T.ACESFilmicToneMapping;gpu.toneMappingExposure=.968;
function light(x,y,z,p,c,shadow){
 const l=new T.DirectionalLight(c,p);l.position.set(x,y,z);scene.add(l);
 if(shadow){l.castShadow=true;Object.assign(l.shadow.camera,{left:-137,right:95,top:120,bottom:-91,near:1,far:390});l.shadow.mapSize.set(2048,2048);l.shadow.normalBias=.032;l.shadow.bias=-.00008;l.shadow.radius=3}
}
light(-98,129,75,1.68,0xfff1d9,true);light(62,31,100,.46,0xc4dcff);light(12,45,-89,1.96,0xc8e0ff);
scene.add(new T.HemisphereLight(0xd4e6ff,0xaabcce,.14));
const data=new Float32Array(512*256*4);
const rigs=[
 // centre, half extents, falloff and radiance
 [-.72,.51,.6,.61,.17,16,7.3,7.15,6.94],
 [.74,.35,.94,.16,.85,14,5.8,6.4,7.1],
 [-.3,.85,-.8,.97,.19,12,6.4,7.9,9.4],
 [.66,.46,-.73,.31,.57,12,2.78,3.62,4.09],
 [-.94,.18,-.52,.14,1.04,14,6.7,7.3,8.6],
 [.8,-.36,.7,.86,.075,24,2.9,2.64,2.3],
 [.14,.1,.96,.78,.52,3,1.6,1.48,1.36],
 [-.03,1,.01,.32,.66,6,1.3,1.36,1.47]
].map(([x,y,z,w,h,b,r,g,bl])=>{
 const normal=new T.Vector3(x,y,z).normalize(),u=new T.Vector3(z,0,-x).normalize(),v=normal.clone().cross(u);
 return {normal,u,v,w,h,b,r,g,bl}
});
const dir=new T.Vector3();
for(let j=0;j<256;j++)for(let i=0;i<512;i++){
 const az=(i/512-.5)*PI*2,el=(j/256-.5)*PI;
 dir.set(cos(el)*cos(az),sin(el),cos(el)*sin(az));
 let l=dir.y>0?.035+.072*dir.y:.026;
 let cr=l,cg=l*1.08,cb=l*1.25;
 for(const s of rigs){
  const d=s.normal.dot(dir);if(d<.18)continue;
  const a=Math.abs(dir.dot(s.u)/d/s.w),b=Math.abs(dir.dot(s.v)/d/s.h);
  if(a>1.95||b>1.95)continue;
  const power=Math.exp(-Math.pow(a,s.b)-Math.pow(b,s.b))*(.91-.26*b);
  cr+=power*s.r;cg+=power*s.g;cb+=power*s.bl
 }
 data.set([cr,cg,cb,1],(j*512+i)*4)
}
const env=new T.DataTexture(data,512,256,T.RGBAFormat,T.FloatType);env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true;scene.environment=env;scene.environmentIntensity=.74;
function mat(c,m=0,r=.52,other={}){return new T.MeshStandardMaterial({color:c,metalness:m,roughness:r,...other})}
const flat=c=>new T.MeshBasicMaterial({color:c,toneMapped:false});
const silver=mat(0x8a8e92,.94,.30),steel=mat(0x787e82,.87,.355),dark=mat(0x292e33,.79,.37),black=mat(0x131516,.01,.52),ink=mat(0x050608,.03,.75),rubber=mat(0x151619,.03,.58),blue=mat(0x064396,.02,.39),gold=mat(0xc8963f,.91,.30),brass=mat(0xd69d4f,.935,.255),ice=mat(0x9abfcc,.03,.16,{transparent:true,opacity:.18,depthWrite:false}),poly=mat(0xabc4cd,.22,.2,{transparent:true,opacity:.64,depthWrite:false}),cyan=mat(0x07326b,.025,.51);
const plate=mat(0x898d8f,.81,.41);
function finish(material,brushed){
 // Object-space grain stays on the metal when the camera moves.
 const profile=material===plate?'panel':brushed?'tool':'plastic';
 material.onBeforeCompile=shader=>{
 const varying='varying vec3 pLocal; varying vec3 nLocal;\n';
 shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n pLocal=position;nLocal=normal;');
 shader.fragmentShader=varying+
 'float seed(vec2 p){vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}\n'+
 'float grit(vec2 p){vec2 q=floor(p);vec2 f=fract(p);f=f*f*(3.-2.*f);return mix(mix(seed(q),seed(q+vec2(1,0)),f.x),mix(seed(q+vec2(0,1)),seed(q+vec2(1,1)),f.x),f.y)-.5;}\n'+
 shader.fragmentShader.replace('#include <roughnessmap_fragment>',[
 '#include <roughnessmap_fragment>',
 'vec3 face=abs(normalize(nLocal));vec2 surf=face.y>0.6?pLocal.xz:face.x>0.6?pLocal.zy:pLocal.xy;',
 'float fine=grit(surf*vec2(13.,15.)); float dust=grit(surf*vec2(5.2,6.6));',
 'float brush=grit(surf*vec2(.13,7.3))*.75+grit(surf*vec2(.39,21.))*.41+grit(surf*vec2(.021,1.4))*.22;',
 'float grain=grit(surf*vec2(.052,.24));',
 brushed?'roughnessFactor=clamp(roughnessFactor+.101*brush+.045*fine+.06*grain,.16,.65);diffuseColor.rgb*=1.+.102*brush+.04*fine;':'roughnessFactor=clamp(roughnessFactor+.14*fine+.11*dust,.28,.78);diffuseColor.rgb*=1.+.16*fine+.09*dust;'
 ].join('\n')).replace('#include <normal_fragment_maps>',[
 '#include <normal_fragment_maps>',
 brushed?'normal=normalize(normal+vec3(.003*fine,.012*brush+.006*fine,.003*dust));':'normal=normalize(normal+vec3(.034*fine,.034*dust,0.));'
 ].join('\n')).replace('#include <opaque_fragment>',[
 profile==='panel'?'outgoingLight*=.71+.21*smoothstep(-21.,15.,surf.y)+.14*exp(-pow(abs(surf.x+surf.y*.42+72.)*.046,2.));':'',
 '#include <opaque_fragment>'
 ].join('\n'))
 };
 material.customProgramCacheKey=()=>profile
}
for(const material of [plate,silver,steel,gold,brass,dark])finish(material,true);
for(const material of [rubber,black,cyan,blue])finish(material,false);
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
const led=flat(0x6effcc),red=flat(0xff263a),amber=flat(0xffbf34),lineMat=flat(0xacdcd9);
const glow=new T.PointLight(0xff2939,0,10,1.5);scene.add(glow);
function clear(o){o.traverse(v=>{if(v.geometry)v.geometry.dispose()});o.clear()}
let L=12,recess=3.2,unit=16,last='',lastHot='',lastW=0,lastH=0;
const alloy=mat(0x52595e,.81,.46),anod=mat(0x191c1f,.76,.47),enamel=mat(0x0d3240,.32,.42),socket=mat(0x020407,.06,.86),phoenix=mat(0x156342,.13,.49),blackOx=mat(0x151719,.57,.37),jewel=mat(0x0c232a,.16,.52);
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
const graphite=mat(0x24282b,.74,.455),cut=mat(0xc2c5c8,.97,.215),oxide=mat(0x202225,.82,.44),shellmetal=mat(0x696e70,.9,.315);
for(const q of [graphite,cut,oxide,shellmetal,blackOx])finish(q,true);
const amberInk=flat(0xda9627);
function fastener(o,x,y,z,r=1){
 const a=group(o,x,y,z);a.scale.setScalar(r);
 cyl(a,ink,0,0,.013,1.98,.07,32);ring(a,shellmetal,0,0,.041,1.86,.081);
 const recess=new T.Shape();
 for(let j=0;j<=60;j++){
 const v=j*PI/30,rad=.838+.142*cos(v*6);recess[j?'lineTo':'moveTo'](cos(v)*rad,sin(v)*rad)
 }
 const head=circle(1.624);head.holes.push(recess);
 shape(a,head,oxide,0,0,.249,.39,.071);ring(a,blackOx,0,0,.392,1.53,.084);
 cyl(a,socket,0,0,.132,.998,.062,24)
}
function heatsink(A,D,mid,hi,base){
 const deck=group(frame,mid,hi,0);
 box(deck,ink,0,.32,-D/2,A+.3,.78,D+.54,.19);
 box(deck,anod,0,1.88,-D/2,A+2.24,2.91,D+2.16,.85);
 // Rounded fin edges, tapered root and relief at each end.
 for(let j=0;j<21;j++){
 const z=-5.92-j*3.28;
 const profile=new T.Shape();
 profile.moveTo(-1.37,0);profile.quadraticCurveTo(-.83,.15,-.81,.94);profile.lineTo(-.53,6.91);
 profile.quadraticCurveTo(-.5,7.22,-.25,7.22);profile.lineTo(.25,7.22);
 profile.quadraticCurveTo(.5,7.22,.53,6.91);profile.lineTo(.81,.94);profile.quadraticCurveTo(.83,.15,1.37,0);profile.closePath();
 const blade=shape(deck,profile,anod,0,3.16,z,A+.48,.087);blade.rotation.y=PI/2;blade.position.set(-(A+.48)/2+.087,3.16,z)
 }
 for(const z of [-1.64,-D+1.33]){
 box(deck,anod,0,6.04,z,A+1.81,8.36,4.48,.81);
 box(deck,graphite,0,9.93,z,A+.98,.55,3.99,.16);
 for(let x of [-A/2+5.1,A/2-5.1]){
 const t=group(deck,x,10.19,z);t.rotation.x=-PI/2;fastener(t,0,0,0,.755)
 }}
 for(let v of [-1,1]){
 const rail=group(frame,mid+v*(A*.5+1.034),0,-D*.5);rail.rotation.y=v*PI/2;
 for(let y of [hi-1.05,base+1.4]){
 box(rail,anod,0,y,0,D+1.68,2.97,2.4,.43);
 box(rail,graphite,0,y+.67,1.17,D-.51,.32,.16,.037)
 }
 }
 box(frame,ink,mid,base-.49,-D*.5,A+.35,.86,D+.3,.19);
 box(frame,anod,mid,base-2.33,-D*.5,A+2.26,3.12,D+2.14,.62);
 box(frame,graphite,mid,base-3.75,-D*.5,A+2.17,.51,D+1.6,.18);
 for(let k of [-1,1]){
 const bracket=group(frame,mid+k*(A*.5+3.53),base-4.74,-D*.5);
 const flange=rect(15.9,D-5,1.47);
 for(let z of [-D*.5+11.66,D*.5-11.66]){
 const slot=rect(4.7,9.9,2.34),path=new T.Path(slot.getPoints(22).map(t=>new T.Vector2(t.x+k*2.18,t.y+z)));
 flange.holes.push(path);
 }
 shape(bracket,flange,graphite,0,0,0,1.55,.1).rotation.x=-PI*.5;
 for(let z of [-14,14]){
 const lug=group(bracket,k*2.18,.71,z);lug.rotation.x=-PI*.5;fastener(lug,0,0,0,.7)
 }
 }
 label(deck,'FUTURE LAB',-A/2+17.25,6.5,.643,21.6,2.65,false,'#e2e2df');
 label(deck,'FL 138',A/2-13.4,6.5,.643,12.24,2.36,false,'#b6b9ba');
 for(let j=0;j<3;j++)box(deck,amberInk,A*.5-26.75+j*1.37,6.56,.658,.79,2.32,.09).rotation.z=-.37;
 box(deck,graphite,0,2.01,1.1,A-.62,.42,.11);
}
function portTrim(x,y,w,h){
 const s=rect(w+1.14,h+1.14,1.23);s.holes.push(rect(w+.32,h+.32,.88));shape(frame,s,graphite,x,y,.107,.19,.042)
}
function membrane(x){
 const y=powerY;pushcap=group(frame);
 for(const [hue,yy,rad,z] of [[ringGlow,y,3.28,1.36],[ledGlow,-3.82,2.47,.89],[amberGlow,-10.41,2.23,.89]]){
  const light=mesh(frame,new T.CircleGeometry(rad,40),hue,x,yy,z);
  light.renderOrder=8
 }
 ring(frame,blackOx,x,y,.04,4.46,.21);
 cyl(frame,ink,x,y,.19,4.36,.45);ring(frame,cut,x,y,.48,4.13,.16);
 cyl(frame,graphite,x,y,.67,3.8,.74);ring(frame,oxide,x,y,.95,3.14,.13);cyl(pushcap,oxide,x,y,1.026,2.83,.37,56,3.04);
 mesh(pushcap,new T.TorusGeometry(1.76,.19,8,56,PI*1.66),mint,x,y,1.257).rotation.z=PI*.67;
 box(pushcap,mint,x,y+1.27,1.264,.355,2.09,.113,.05);
 for(let j=0;j<2;j++){
 const yy=-3.82-6.59*j;
 cyl(frame,blackOx,x,yy,.12,1.53,.28,30);
 ring(frame,shellmetal,x,yy,.258,1.24,.124);
 cyl(frame,rub,x,yy,.3,1.18,.31);
 const lens=mesh(frame,new T.SphereGeometry(.72,22,12),j?activity:diode,x,yy,.423);lens.scale.z=.57;stamp(frame,j?'SSD':'PWR',x,yy-2.85,5,1.22);
 }
}
function stamp(o,str,x,y,w,h,z=.082){return label(o,str,x,y,z,w,h,false,'#0e1416')}
function ao(x,y,z,w,h){
 const q=mesh(frame,new T.PlaneGeometry(w,h),fadeAO,x,y,z);
 q.renderOrder=-2
}
function serial(o){
 function contour(w,h){let s=new T.Shape();s.moveTo(-w/2+1,h/2);s.lineTo(w/2-1,h/2);s.quadraticCurveTo(w/2+.3,h/2,w/2,h/2-1.6);s.lineTo(w/2-1.2,-h/2+1.2);s.quadraticCurveTo(w/2-1.5,-h/2,w/2-2.8,-h/2);s.lineTo(-w/2+2.8,-h/2);s.quadraticCurveTo(-w/2+1.5,-h/2,-w/2+1.2,-h/2+1.2);s.lineTo(-w/2,h/2-1.6);s.quadraticCurveTo(-w/2-.25,h/2,-w/2+1,h/2);return s}
 box(o,steel,0,0,.34,30,12,.6,1.3);
 const lip=contour(21.2,11.56);lip.holes.push(contour(19.61,10));shape(o,lip,silver,0,0,.69,.22,.084);shape(o,contour(19.8,10.2),ink,0,0,.78,.38);
 const s=contour(18.6,9.3);s.holes.push(contour(17.56,8.25));shape(o,s,silver,0,0,3,5,.105);
 shape(o,contour(17.6,8.3),jewel,0,0,1.03,.39);
 for(let n=0;n<9;n++){
 const a=n<5?(n-2)*2.77:(n-6.5)*2.77,b=n<5?1.4:-1.4;
 cyl(o,ink,a,b,1.307,.865,.22,16);cyl(o,brass,a,b,3.31,.437,3.86,20);cyl(o,gold,a,b,5.32,.31,.22,16,.438)
 }
 for(let sign of [-1,1]){
 const xx=sign*12.52;cyl(o,silver,xx,0,3,2.7,5.3,6);cyl(o,dark,xx,0,5.69,1.58,.13,24);cyl(o,ink,xx,0,5.8,1.1,.11,24);ring(o,steel,xx,0,5.82,1.28,.093);ring(o,cut,xx,0,5.86,1.46,.045);ring(o,blackOx,xx,0,1.36,2.59,.15)
 }

}
// Each socket has a fixed panel coordinate shared by the view, picking and fit test.
const locations=[
 [0,-9,14,16,9,'USB 1'],[0,-9,2,16,9,'USB 2'],[0,-30,14,16,9,'USB 3'],[0,-30,2,16,9,'USB 4'],
 [1,-58,13,18,8.5,'HDMI'],[2,-9,-13,17,16,'LAN 1'],[2,-30,-13,17,16,'LAN 2'],
 [3,-58,-8,18,18,'M12 A'],[4,-90,12,34,15,'COM 1'],[4,-90,-11,34,15,'COM 2'],
 [5,6,5,16.6,12.4,'DC IN']
];
const sideX=-111,sideZ=-37.85,powerX=14, powerY=12;
const board=group(scene);board.add(port,plug,alert,glow);
const diode=mat(0x054237,.14,.24),activity=mat(0x573512,.16,.22);
const pilot=new T.PointLight(0x22ffb0,0,8,1.7),busy=new T.PointLight(0xff990d,0,6,1.7);
scene.add(pilot,busy);pilot.position.set(powerX,-3.82,1.32);busy.position.set(powerX,-10.41,1.15);
function lightState(on){
 diode.emissive.setHex(on?0x1aff9e:0);diode.emissiveIntensity=3.6;
 activity.emissive.setHex(on?0xff8609:0);activity.emissiveIntensity=2.86;
 mint.color.setHex(on?0x79ffec:0x555960);led.color.setHex(on?0x51fdb8:0x103734);netAmber.color.setHex(on?0xffac20:0x473520);
 pilot.intensity=on?10:0;busy.intensity=on?5:0;
 if(pushcap)pushcap.position.z=on?-.106:.17;
 ringGlow.opacity=on?.55:0;ledGlow.opacity=on?.64:0;amberGlow.opacity=on?.51:0
}
function haloMat(rgb){return new T.MeshBasicMaterial({color:rgb,map:shade,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.6})}
const ringGlow=haloMat(0x24ebb8),ledGlow=haloMat(0x03ff93),amberGlow=haloMat(0xff7b11);
const netAmber=flat(0xffac20);let pushcap=null;
const resin=mat(0x007448,.023,.39),groove=mat(0x013e2d,.03,.55),pine=mat(0x008d57,.02,.42);
[resin,groove,pine].forEach(q=>finish(q,false));
function header(o){
 // Recessed keyed three-way shroud with a common rectangular cavity.
 const shell=rect(15.24,9.46,.38);
 const inner=new T.Path();inner.moveTo(-6.82,3.67);inner.lineTo(-6.82,-2.15);
 for(let n of [-5.08,0,5.08]){
  inner.lineTo(n-1.74,-2.48);inner.lineTo(n-1.31,-3.31);inner.quadraticCurveTo(n,-4.02,n+1.31,-3.31);inner.lineTo(n+1.74,-2.48)
 }
 inner.lineTo(6.82,3.67);inner.closePath();shell.holes.push(inner);
 shape(o,shell,resin,0,0,-3.2,6.4,.073);
 box(o,groove,0,0,-6.34,15.19,9.2,.73,.21);
 box(o,pine,0,4.85,-1.5,15.06,.39,2.76,.12);
 for(let x of [-5.08,0,5.08]){
  box(o,resin,x,-.16,-5.83,3.31,3.64,1.05,.4);
  box(o,steel,x,-.22,-3.23,1.07,1.07,5.44,.082);
  box(o,silver,x,-.22,-.59,.92,.92,.65,.19);
  box(o,pine,x,4.23,-.25,3.09,.73,.83,.11);
  for(let u of [-1,1])box(o,resin,x+u*1.77,2.97,-3.16,.39,1.46,6.06,.056)
 }
 for(let x of [-2.54,2.54])box(o,resin,x,-2.38,-3,.56,2.27,5.95,.072)
}
function housing(m,slot){
 const A=138,B=52,D=74,mid=-42,left=sideX,right=27,hi=B/2,base=-B/2;
 const outline=rect(A,B,1.87);
 const dims=locations.map(([kind,x,y,w,h],n)=>{
  const resize=n===slot?fitScale:1;
  const a=n===slot?m.W*resize:w,b=n===slot?m.H*resize:h;
  return [a,b]
 });
 const aperture=(k,w,h)=>k===3?circle(w/2):rect(w,h,Math.min(.66,w*.08,h*.08));
 const hole=(s,x,y)=>new T.Path(s.getPoints(28).map(v=>new T.Vector2(v.x+x,v.y+y)));
 const face=group(frame,mid,0,0);
 for(let n=0;n<10;n++){
  const [k,x,y]=locations[n],[w,h]=dims[n];
  outline.holes.push(hole(aperture(k,w,h),x-mid,y))
 }
 shape(face,outline,plate,0,0,-1,2,.072);
 box(frame,ink,mid,0,-10,A-1,B-.65,1.6,.5);
 box(frame,anod,mid,0,-D+.28,A-.6,B-.53,1.64,.61);
 const bezel=rect(A+2.94,B+1.87,2.01);bezel.holes.push(rect(A-.04,B-.06,1.95));
 shape(frame,bezel,anod,mid,0,-.61,2.64,.13);
 box(frame,dark,mid,0,-D/2-5,A-20,B-.9,D-10,1.4);
 for(let k of [-1,1]){
  box(frame,cut,mid+k*(A*.5-.62),0,.057,.166,B-5.32,.11);
  const side=group(frame,mid+k*A*.5,0,sideZ);side.rotation.y=k*PI/2;
  const sideface=rect(D-2.31,B-.55,1.26);
  if(k<0){
   const [w,h]=dims[10];sideface.holes.push(hole(aperture(5,w,h),6,5));
   label(side,'DC IN    9–36 V',6,15.4,.11,19,2.11);
   for(let j=-1;j<=1;j++)label(side,['−','⏚','+'][j+1],6+j*5.08,-3.12,.104,3.3,2.2);
   label(side,'INPUT',-16,10,.104,9.2,1.98)
  }
  for(let j=0;j<19;j++)sideface.holes.push(hole(rect(1.33,7,.56),(j-9)*2.7,-17));
  for(let j=0;j<9;j++)sideface.holes.push(hole(rect(.86,5.1,.35),-16+(j-4)*1.55,4.6));
  shape(side,sideface,alloy,0,0,-.57,1.14,.057);
  box(side,ink,0,0,-9.1,70,50,.6);
  for(let x of [-30,30])for(let y of [-20,20])fastener(side,x,y,.01,.74);
  for(let x of [left+3.86,right-3.86])fastener(frame,x,k*(hi-3.6),.035,.93)
 }
 heatsink(A,D,mid,hi,base);
 for(let n=0;n<locations.length;n++){
  const [k,x,y,,,name]=locations[n], [w,h]=dims[n];
  const mount=group(frame,x,y,0);
  if(k===5){mount.position.set(sideX,y,sideZ+x);mount.rotation.y=-PI/2}
  const rim=aperture(k,w+.68,h+.68);rim.holes.push(aperture(k,w,h));
  shape(mount,rim,k===5?graphite:steel,0,0,.016,.032,0);
  if(k!==5)stamp(mount,name,0,k===2?-10.46:k===4?9.57:k===3?-11.5:k===0?5.96:7.7,k===4?10:9,k===0?1.63:1.95);
  if(n===slot){
    board.position.copy(mount.position);board.rotation.copy(mount.rotation);board.scale.setScalar(fitScale);
  }else{
   const dummy=group(mount,0,0,-setback[k]);socketModel(k,dummy,n)
  }
 }
 for(let x of [-71.78,-43.2,3.45]){
  box(frame,graphite,x,0,.055,.12,42,.052);
  box(frame,silver,x+.14,0,.054,.13,42,.052)
 }
 membrane(powerX);
 stamp(frame,'POWER',powerX,19.52,10.7,2.23);
 stamp(frame,'FL 138',powerX,-19.68,11.66,2.08);
 // Gasket at the joint between the extruded rails and the end plates.
 for(const y of [-25.6,25.6])box(frame,ink,mid,y,.071,A-5,.26,.14,.067);
 const shadow=mesh(ground,new T.PlaneGeometry(A*1.48,D*1.6),occlusion,mid,base-5.57,-D*.5);shadow.rotation.x=-PI/2
}
const setback=[2.03,2.08,2.06,2.15,4.48,1.24];
function socketModel(k,o,n){
 // Mount the I/O bodies on a recessed stamped carrier behind the sheet metal.
 if(k===4){
  box(o,shellmetal,0,0,-.26,38,18,.55,.76);
  box(o,oxide,0,0,.09,32,13.4,.25,1.34)
 }else if(k===3){
  cyl(o,graphite,0,0,-2.7,10.45,1.62);
  cyl(o,shellmetal,0,0,-1.85,8.5,.72,6);
  ring(o,steel,0,0,-1.49,7.35,.19);ring(o,ink,0,0,-1.24,6.7,.31)
 }else if(k===5){
  shell(o,groove,0,0,-2.62,19.4,14.38,1.24,2.22,.36);
  shell(o,resin,0,0,-1,17.3,12.48,.77,.91,.54);
  for(let sign of [-1,1])box(o,pine,sign*7.32,-.12,-.73,.66,9.76,2.18,.1)
 }else{
  const w=[14,15.61,14.91][k],h=[6.71,6.3,13.13][k];
  shell(o,graphite,0,0,-1.98,w+4.02,h+3.92,.98,2.07,.82);
  shell(o,steel,0,0,-1.22,w+.92,h+.88,.63,.58,.36)
 }
 if(k===4)serial(o);else if(k===5)header(o);else receptacle(k,o,n)
}
function thread(o,m,r,z,turns,pitch){
 const path=[];
 for(let n=0;n<=turns*48;n++){
  const a=n/48*PI*2;path.push(new T.Vector3(r*cos(a),r*sin(a),z+n/48*pitch));
 }
 mesh(o,new T.TubeGeometry(new T.CatmullRomCurve3(path),turns*48,.154,6,false),m,0,0,0)
}
function receptacle(i,o=port,slot=0){
 if(i===0){
 shell(o,silver,0,0,-1.3,13.7,6.4,2.6,.5,.48);box(o,socket,0,0,-2.4,13,5.7,.5);
 box(o,slot>=2?black:blue,0,1,-1,11.8,1.78,1.75,.12);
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
 for(let u of [-1,1]){box(o,black,u*4.52,4.37,-.73,3.6,2.45,1.57,.15);box(o,u===1?led:netAmber,u*4.62,4.44,.09,2.36,1.02,.18,.1)}
 }else{
 cyl(o,steel,0,0,-2,7.1,1,6);cyl(o,steel,0,0,-1.22,5.68,2.39);
 thread(o,silver,5.77,-2.36,3,.75);ring(o,silver,0,0,-.016,5.56,.119);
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
  box(o,steel,4.2*a,2.26,8.9,.08,.03,4.8);
  box(o,steel,5.999*a,.04,L/2,.018,.084,L-.16);
  for(let t of [2.95,7.45]){
   box(o,dark,6.004*a,.03,t,.024,.57,1.26,.09);
   box(o,silver,6.022*a,.08,t+.09,.048,.38,1.11,.07)
  }
  for(let sign of [-1,1])box(o,steel,sign*3,2.246*a,5.87,2.17,.033,.087);
 }
 box(o,blue,0,-1.04,L/2+.18,11.4,1.71,L-.1,.14);
 for(let x of [-3.5,-1,1,3.5])box(o,gold,x,-.16,4,.86,.19,6.76,.07);
 box(o,ink,0,0,L-.22,11.5,4,.52);
 }else if(i===1){
 for(let t of [-1,1]){
  for(let x of [-3,3]){
   box(o,dark,x,t*2.315,4.7,1.56,.022,2.22,.18);
   box(o,brass,x,t*2.343,4.94,1.37,.055,1.86,.14);
   box(o,gold,x,t*2.361,4.07,1.24,.045,.14)
  }
 }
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
 for(let t of [-1,1])box(o,poly,t*2.37,4.56,6.6,.52,1.36,1.8,.18);
 for(let n=0;n<4;n++)box(o,poly,0,6.57+n*.105,12.81+n*.48,4.32,.23,.2,.07);
 box(o,ice,0,-.6,10.4,11.8,8,2.35,.38)
 }else{
 let s=circle(5.95);s.holes.push(circle(5.18));shape(o,s,silver,0,0,L/2,L,.072);
 ring(o,silver,0,0,.22,5.94,.17);ring(o,steel,0,0,4.8,5.92,.13);thread(o,steel,5.2,.35,5,.91);
 cyl(o,black,0,0,L-1.11,5,2.24);
 for(let j=0;j<5;j++){
 const x=j===4?0:2.65*cos(j*PI/2+.78),y=j===4?0:2.65*sin(j*PI/2+.78);
 cyl(o,gold,x,y,1.99,.49,3.94);cyl(o,brass,x,y,.08,.48,.3,32,.32)}
 }
}
const wire=[0xefefe9,0xf38025,0xe8f4e6,0x1075bc,0xededf2,0x0d934d,0xeae4d7,0x864324].map(c=>mat(c));

const wiresDC=[0x191b1d,0x0f7549,0x942921].map(c=>mat(c,.026,.54));wiresDC.forEach(v=>finish(v,false));
function dcCable(){
 const head=group(plug,0,0,L);
 box(head,resin,0,-.45,6.88,15.14,9.88,13.63,.36);
 for(let sign of [-1,1]){
  const x=sign*7.55;
  box(head,groove,x,2.82,7.88,.09,.27,11.44,.05);
  box(head,pine,x,2.5,7.88,.22,.31,11.44,.095);
  box(head,pine,x,-1.38,2.06,.25,6.92,.74,.14);
  box(head,pine,x,-1.38,12.96,.25,6.92,.74,.14);
  for(let j=0;j<3;j++)box(head,pine,x,-1.44,5.5+j*1.87,.16,5.17,.46,.088);
  cyl(head,groove,x,-3.56,10.96,.68,.15,30).rotation.set(0,0,PI/2);
  cyl(head,resin,x+sign*.08,-3.56,10.96,.561,.14,30).rotation.set(0,0,PI/2)
 }
 box(head,pine,0,.12,.57,15.22,10.82,1.13,.19);
 box(head,groove,0,3.92,7.85,15.16,1.27,10.94,.18);
 for(let n=0;n<3;n++){
  const x=(n-1)*5.08;
  const cell=group(head,x,0,0);
  const nose=rect(4.19,5.37,.47);nose.holes.push(rect(1.51,1.65,.24));shape(cell,nose,resin,0,-.26,-L/2,L,.09);
  box(cell,groove,0,2.72,-L/2,2.66,.54,L-.24,.17);
  box(cell,brass,0,-.22,-L+.2,1.14,1.17,.32,.16);
  const top=group(cell,0,5.22,6.84);top.rotation.x=-PI/2;
  const cap=rect(5,11.2,.21);cap.holes.push(circle(1.98));shape(top,cap,pine,0,0,-.46,1.4,.049);
  cyl(top,groove,0,0,-1.02,1.95,.42);cyl(top,steel,0,0,-.63,1.68,.4);ring(top,silver,0,0,-.42,1.51,.064);
  const screw=group(top,0,0,-.42);screw.rotation.z=[.4,-.15,1.05][n];
  box(screw,ink,0,0,.03,3.11,.46,.08,.042);box(screw,silver,0,.276,.04,2.92,.057,.085);
  box(cell,groove,0,-.46,13.76,4.22,5.37,.34,.38);box(cell,ink,0,-.47,13.99,3.63,4.81,.22,.25);
  cyl(cell,steel,0,-.39,14,1.38,1.11,28);cyl(cell,black,0,-.39,15.45,1.47,2.23,32,1.36);
  const sign=n-1,path=new T.CatmullRomCurve3([[0,-.39,16],[0,-.39,20],[sign*.8,n-2,26],[-sign*2.75,n===1?1:-2.4,40],[-sign*3.1,n===1?-1:-4.2,52]].map(v=>new T.Vector3(...v)));
  mesh(cell,new T.TubeGeometry(path,28,1.08,18,false),wiresDC[n],0,0,0);
  if(n===1)mesh(cell,new T.TubeGeometry(new T.CatmullRomCurve3(path.points.map(q=>q.clone().add(new T.Vector3(.59,.81,0)))),28,.22,8,false),matYellow,0,0,0);
  for(let a of [-1,1])box(cell,pine,a*2.33,-.36,12.86,.29,8.96,2.21,.09)
 }
 cyl(head,black,0,-2.72,50,3.56,5.4,40,4.07);
 const path=new T.CatmullRomCurve3([[0,-2.7,50],[0,-3,63],[2,-9,84],[25,-29,114],[94,-48,164]].map(v=>new T.Vector3(...v)));
 mesh(head,new T.TubeGeometry(path,40,3.42,24,false),rubber,0,0,0)
}
function serialCable(){
 const head=group(plug,0,0,L);
 box(head,rubber,0,0,9.27,32.6,13.4,18.54,2.23);
 box(head,black,0,0,1.41,32.97,13.57,1.83,1.86);
 box(head,steel,0,0,-.54,30.85,12.2,1.09,1.3);
 const body=new T.Shape();body.moveTo(-9.55,4.93);body.lineTo(9.55,4.93);body.lineTo(8.04,-4.93);body.lineTo(-8.04,-4.93);body.closePath();
 shape(head,body,steel,0,0,-3.38,5.24,.18);
 box(head,black,0,0,-6.04,15.86,8.12,.29,.81);
 for(let n=0;n<9;n++){
 const x=n<5?(n-2)*2.77:(n-6.5)*2.77,y=n<5?1.4:-1.4;
 cyl(head,brass,x,y,-6.18,.86,.17,24);cyl(head,ink,x,y,-6.32,.57,.14,24)
 }
 for(let side of [-1,1]){
 const x=12.52*side;
 cyl(head,steel,x,0,-2.98,1.19,4.75);
 thread(head,silver,1.15,-5.38,8,.51);
 cyl(head,shellmetal,x,0,19.33,1.36,3.6);
 cyl(head,graphite,x,0,25.58,2.58,10.19,32);
 for(let j=0;j<22;j++)cyl(head,rubber,x+2.6*cos(PI*j/11),2.6*sin(PI*j/11),25.54,.25,9.6,8);
 cyl(head,steel,x,0,30.74,1.92,.36,28);box(head,ink,x,0,30.96,3.3,.51,.13,.06);
 for(let j=0;j<7;j++)box(head,black,side*13.21,6.67,4.35+j*1.71,4.1,.33,.67,.14)
 }
 label(head,'RS-232',0,6.76,9.71,13,3.4,true,'#a1a6ac');
 cyl(head,black,0,0,22.07,4.18,8.44,44,5.68);
 for(let j=0;j<6;j++)cyl(head,rubber,0,0,20.21+j*1.78,5.88-.35*j,1.31,44);
 const path=new T.CatmullRomCurve3([[0,0,24],[0,0,34],[6,-2,52],[29,-16,87],[101,-17,111]].map(v=>new T.Vector3(...v)));
 mesh(head,new T.TubeGeometry(path,42,3.59,28,false),rubber,0,0,0)
}
function cable(i){
 if(i===4)serialCable();else if(i===5)dcCable();else{tip(i);grip(i)}
}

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

// Ambient occlusion in view space, dual radius for chassis edges and small ports.
const fast=matchMedia('(max-width:700px)').matches;
const canHDR=gpu.extensions.has('EXT_color_buffer_float');
const target=new T.WebGLRenderTarget(1,1,{
 samples:Math.min(4,gpu.capabilities.maxSamples),depthBuffer:true,
 depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),type:canHDR?T.HalfFloatType:T.UnsignedByteType
});
const post=new T.Scene(),flatCam=new T.OrthographicCamera(-1,1,1,-1,0,1);
const uniforms={picture:{value:target.texture},zbuf:{value:target.depthTexture},pixel:{value:new T.Vector2()},inverseProj:{value:cam.projectionMatrixInverse},strength:{value:fast?.84:1}};
const finishPass=new T.ShaderMaterial({depthWrite:false,depthTest:false,uniforms,
 vertexShader:'varying vec2 coord; void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`
 varying vec2 coord;
 uniform sampler2D picture,zbuf;
 uniform vec2 pixel;
 uniform mat4 inverseProj;
 uniform float strength;
 vec3 pos(vec2 q){
  vec4 p=inverseProj*vec4(q*2.-1.,texture2D(zbuf,q).r*2.-1.,1.);
  return p.xyz/p.w;
 }
 float noise(vec2 uv){return fract(52.982*fract(dot(uv,vec2(.06711056,.00583715))));}
 float ao(vec2 uv,vec3 p,float phase){
  vec2 u=vec2(pixel.x,0.),v=vec2(0.,pixel.y);
  vec3 dx=pos(uv+u)-p,dx0=p-pos(uv-u),dy=pos(uv+v)-p,dy0=p-pos(uv-v);
  vec3 n=normalize(cross(abs(dx.z)<abs(dx0.z)?dx:dx0,abs(dy.z)<abs(dy0.z)?dy:dy0));
  float scale=max(0.00001,-2.*p.z*inverseProj[1][1]*pixel.y);
  float reach=min(46.,max(8.,6.8/scale));
  float a=0.;
  vec2 d=vec2(cos(phase),sin(phase));
  for(int j=0;j<${fast?10:20};j++){
   float t=(float(j)+.54)/${fast?'10.0':'20.0'};
   float r=1.7+t*t*reach;
   vec3 w=pos(uv+floor(d*r+.5)*pixel)-p;
   float len=length(w);
   float strength=max(0.,dot(n,w)/(len+.0001)-.085);
   a+=strength*(1.-smoothstep(.25,7.,len));
   d=mat2(-.73737,.67549,-.67549,-.73737)*d;
  }
  return exp(-a*${fast?'.51':'.28'});
 }
 void main(){
  vec4 img=texture2D(picture,coord);if(img.a<=.001){gl_FragColor=vec4(0.);return;}
  float t=noise(gl_FragCoord.xy);
  float vis=texture2D(zbuf,coord).r>.999999?1.:ao(coord,pos(coord),t*6.283185);
  vec3 rgb=img.rgb/max(img.a,.002);
  rgb*=mix(1.,max(.27,vis),strength);rgb=rgb/(vec3(1.)+.154*rgb);
  rgb*=1.-.23*dot(coord-.5,coord-.5);
  gl_FragColor=vec4(rgb,img.a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb=clamp(gl_FragColor.rgb+(t-.5)*.012,0.,1.)*img.a;
 }
 `});
const screen=new T.Mesh(new T.PlaneGeometry(2,2),finishPass);screen.frustumCulled=false;post.add(screen);
function develop(w,h){
 if(!canHDR){gpu.render(scene,cam);return}
 if(target.width!==w||target.height!==h){target.setSize(w,h);uniforms.pixel.value.set(1/w,1/h)}
 gpu.setRenderTarget(target);gpu.render(scene,cam);gpu.setRenderTarget(null);gpu.render(post,flatCam);
}

let fitScale=1;
function paint(c,m,i,yaw,tilt,progress,zoom,slot=[0,4,5,7,8,10][i],power=true){
 const {W,H,P,Q,x,y}=m;
 const [kind,X,Y,ww,hh]=locations[slot];
 const key=[slot,i,W,H,P,Q].join('/');
 const side=i===5;
 if(last!==key){
  last=key;clear(ground);clear(frame);clear(port);clear(plug);
  unit=Math.max(W,H,P,Q,13);L=[11.8,10,15,6,6.35,6.4][i];recess=setback[i];
  fitScale=Math.min(1,(ww+1)/W,(hh+1)/H);
  housing(m,slot);socketModel(i,port,slot);cable(i);
  const sx=P/[14.6,16.6,15.6,17,33,15.24][i],sy=Q/[8.4,7.5,14.6,17,13.7,11][i];
  for(const a of [port,plug])a.scale.set(sx,sy,1)
 }
 lightState(power);
 const hot=[key,x,y].join('/');if(lastHot!==hot){warning(m);lastHot=hot}
 port.position.set(x,y,-recess);
 const start=unit*(zoom===1?(i===4?1.26:side?1.56:2.27):i===4?.72:1.12),stop=m.min<=0?0:-Math.min(recess-.2,2.1);
 const w=[12,13.9,11.68,12.2,30.85,14.35][i]*plug.scale.x,h=[4.5,4.5,10.2,12.2,12.2,6.5][i]*plug.scale.y;
 const early=m.round?Math.hypot(x,y)+w/2>=W/2:Math.abs(x)+w/2>=W/2||Math.abs(y)+h/2>=H/2;
 const target=early?0:stop-L;
 const travel=progress*progress*(3-2*progress);plug.position.set(x,y,start+(target-start)*travel);
 const width=c.width,height=c.height,aspect=width/height;
 if(lastW!==width||lastH!==height){gpu.setSize(width,height,false);lastW=width;lastH=height}
 const detail=Math.max(zoom===1?0:1,Math.min(1,progress*1.57));
 const blend=detail*detail*(3-2*detail);
 const size=Math.max(38,unit*(i===4?1.75:2.35),Math.abs(x)*2+P+8,Math.abs(y)*2+Q+8)*fitScale;
 const wide=side?Math.max(229/aspect,117):Math.max(235/aspect,116);
 const close=Math.max(size*1.7/aspect,size*.99);
 const span=wide*(1-blend)+close*blend;
 const local=(x,y,z)=>board.localToWorld(new T.Vector3(x,y,z));
 const focus=new T.Vector3(side?-65:-40,side?.6:4.2,side?-26:-16).lerp(local(x*.48,y*.33,13-progress*9),blend);
 const dist=Math.max(288,wide*1.62)*(1-blend)+Math.max(118,size*2.65)*blend;
 const theta=yaw+(side?.45-.26*blend:.176*blend),phi=tilt+.095*blend;
 Object.assign(cam,{aspect,fov:2*Math.atan(span/(dist*2))*180/PI,near:Math.max(.015,dist*.14),far:dist+wide*6});
 cam.position.set(-sin(theta)*cos(phi),sin(phi),cos(theta)*cos(phi)).multiplyScalar(dist).add(focus);
 cam.lookAt(focus);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 develop(width,height);
 const anchor=new T.Vector3(0,0,.3);
 if(m.min<=0){
 if(m.round){const alpha=Math.atan2(y,x);anchor.x=W*.5*cos(alpha);anchor.y=W*.5*sin(alpha)}
 else{const edge=m.edges.indexOf(m.min);anchor.x=[-W/2,W/2,0,0][edge];anchor.y=[0,0,H/2,-H/2][edge]}
 }
 const dot=board.localToWorld(anchor).project(cam),end=local(x,y,plug.position.z).project(cam);
 paint.pin=[(dot.x+1)/2,(1-dot.y)/2,(end.x+1)/2,(1-end.y)/2,blend];
 return gpu.domElement
}
// Project onto the actual panel planes, distinguishing a tap from an orbit in the host.
const picker=new T.Raycaster(),point=new T.Vector3();
paint.pick=(u,v)=>{
 picker.setFromCamera(new T.Vector2(2*u-1,1-2*v),cam);
 const ray=picker.ray;
 if(cam.position.z>0&&ray.direction.z<0){
  ray.at(-cam.position.z/ray.direction.z,point);
  const {x,y}=point;
  if(Math.hypot(x-powerX,y-powerY)<6.35)return 'power';
  for(let n=0;n<10;n++){
   const [,px,py,w,h]=locations[n];if(Math.abs(px-x)<w*.5+1.05&&Math.abs(py-y)<h*.5+1.15)return n
  }
 }
 if(cam.position.x<sideX&&ray.direction.x>0){
  ray.at((sideX-cam.position.x)/ray.direction.x,point);
  if(Math.abs(point.y-5)<8.7&&Math.abs(point.z-(sideZ+6))<11.2)return 10
 }
 return null
};
paint.catalog=function(nodes){
 const display=new T.Scene();display.environment=env;display.environmentIntensity=1.18;
 display.add(new T.HemisphereLight(0xf4f6ff,0xb9ccd9,.8));
 for(const p of [[-22,60,-30,2.42],[52,18,20,1.81],[-15,11,26,2.56]]){
 const l=new T.DirectionalLight(0xfff9e9,p[3]);l.position.set(...p.slice(0,3));display.add(l)
 }
 gpu.setSize(380,192,false);lastW=lastH=0;
 const lens=new T.PerspectiveCamera(16,380/192,.6,260);
 for(let i=0;i<nodes.length;i++){
 const count=plug.children.length;L=[11.8,10,15,6,6.35,6.4][i];cable(i);const o=group(display);
 for(const child of plug.children.slice(count))o.add(child);
 let range=[88,88,108,105,134,103][i],center=[14.4,14.4,14.3,14.1,18,17.8][i];
 lens.position.set(-.75,.4,-.616).normalize().multiplyScalar(range);lens.position.z+=center;lens.lookAt(0,0,center);
 gpu.render(display,lens);
 const dest=nodes[i];dest.width=380;dest.height=192;dest.getContext('2d').drawImage(gpu.domElement,0,0);clear(o);display.remove(o)
 }
 last=''
};
return paint
}