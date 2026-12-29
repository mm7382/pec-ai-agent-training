import * as T from './vendor/three.module.min.js'
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js'
export const vec=(x,y,z)=>new T.Vector3(x,y,z)
export async function furnished(scene,update,textures){
 if(!textures){
  // Older cached entry scripts can still load this module without prefetching.
  const suffix=matchMedia('(max-width: 700px)').matches?'-mobile':''
  textures=['interior','garden'].map(name=>{
   const image=new Image()
   image.src=`./${name}${suffix}.webp`
   return image
  })
 }
 const [img,garden]=textures
 await Promise.all([img.decode(),garden.decode()])
 const canvas=(w,h)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
 function texture(ctx,u=1,v=1){
  let t=new T.CanvasTexture(ctx.canvas);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.repeat.set(u,v);t.anisotropy=4;return t
 }
 function surface(id,tone,u=1,v=1,b=.002){
  let c=canvas(512,512),l=img.width/2;c.drawImage(img,id%2*l+4,Math.floor(id/2)*l+4,l-8,l-8,0,0,512,512)
  let map=texture(c,u,v)
  return new T.MeshStandardMaterial({color:tone,map,bumpMap:map,bumpScale:b,roughness:.83})
 }
 let seed=47;const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 const oak=surface(0,0xdecdb7,2,1.6),wood=surface(1,0xd9d5cd),linen=surface(2,0xf7e1cf,3,2),sand=surface(2,0xd8b897,2,2),velvet=surface(2,0xc79868,2,2),wall=surface(3,0xfff9f4,3,2),rug=surface(2,0xe3c49f,6,5),walnut=surface(1,0xbca99a),leather=surface(3,0x8a5f46),stone=surface(3,0xf4eada)
 const black=0x373639,brass=0xc19259,white=0xf8f7ed
 const flat=color=>new T.MeshBasicMaterial({color}),metal=color=>new T.MeshStandardMaterial({color,roughness:.31,metalness:.35}),alu=metal(0xadb0b5)
 const paints=new Map(),geos=new Map()
 function group(x=0,y=0,z=0,p=scene){let g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
 function mesh(geo,m,x,y,z,p=scene){
  if(typeof m==='number'){if(!paints.has(m))paints.set(m,new T.MeshStandardMaterial({color:m}));m=paints.get(m)}
  let o=new T.Mesh(geo,m);o.position.set(x,y,z);p.add(o);o.receiveShadow=true;o.castShadow=true;return o
 }
 function box(x,y,z,w,h,d,m,r=0,p){
  let k=[w,h,d,r].join(',')
  if(!geos.has(k))geos.set(k,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d))
  return mesh(geos.get(k),m,x,y,z,p)
 }
 function cyl(x,y,z,r,h,m,p,b=r){return mesh(new T.CylinderGeometry(r,b,h,32),m,x,y,z,p)}
 const ball=new T.SphereGeometry(1,20,14)
 function oval(x,y,z,w,h,d,m,p){let o=mesh(ball,m,x,y,z,p);o.scale.set(w,h,d);return o}
 function rod(a,b,r,m,p){const dir=b.clone().sub(a),c=b.clone().lerp(a,.5);let o=cyl(c.x,c.y,c.z,r,dir.length(),m,p);o.quaternion.setFromUnitVectors(vec(0,1,0),dir.normalize());return o}
 const ao=canvas(128,128),gr=ao.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'#130903f0');gr.addColorStop(.55,'#1d0c0666');gr.addColorStop(1,'#24130800');ao.fillStyle=gr;ao.fillRect(0,0,128,128)
 const ambient=texture(ao)
 function shadow(x,y,z,w,d,p,opacity=.79){
  let o=mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:ambient,transparent:true,opacity,depthWrite:false}),x,y+.003,z,p)
  o.raycast=()=>{};o.rotation.x=-Math.PI/2;o.castShadow=o.receiveShadow=false
 }
 scene.add(new T.HemisphereLight(0xfff5e7,0xffe7d4,1.68))
 const sun=new T.DirectionalLight(0xffe1bc,3.38);sun.position.set(-6.2,5,2.4);scene.add(sun);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-5,right:5,top:4.6,bottom:-4.6,near:.1,far:19});sun.shadow.camera.updateProjectionMatrix()
 const shadowSize=innerWidth<700?1024:2048;sun.shadow.mapSize.set(shadowSize,shadowSize);sun.shadow.normalBias=.009;sun.shadow.bias=-.00016;sun.shadow.radius=3
 const fill=new T.DirectionalLight(0xe6f0ff,.72);fill.position.set(2,4,4);scene.add(fill)
 function light(x,y,z,power,range,p=scene){let l=new T.PointLight(0xffad50,power,range);l.position.set(x,y,z);p.add(l)}
 // Open walls on the camera side; the RF model always sees the same boundaries.
 const north=group(),east=group(),west=group(),south=group(),divider=group()
 box(0,-.108,0,7.46,.18,5.06,0x3e3026,.035)
 box(0,-.014,0,7.25,.028,4.85,oak)
 for(const [p,side] of [[north,-1],[south,1]]){
  box(0,1.33,side*2.46,7.46,2.66,.12,wall,0,p)
  box(0,.058,side*2.39,7.2,.116,.038,0xd4bda1,.006,p)
  box(0,2.667,side*2.46,7.47,.015,.124,0x936c52,0,p)
 }
 box(3.66,1.33,0,.12,2.66,4.8,wall,0,east)
 box(3.59,.05,0,.035,.1,4.8,0xd4bda1,0,east)
 box(1.1,1.315,-1.04,.14,2.63,2.72,wall.clone(),.006,divider)
 box(1.1,2.636,-1.04,.145,.012,2.72,0x996d49,0,divider)
 box(1.1,.06,-1.04,.17,.12,2.73,0xb39672,.003,divider)
 // daylight and voile curtains
 function tile(half){
  const c=canvas(1024,512)
  c.drawImage(garden,0,garden.height*.5*half+2,garden.width,garden.height*.5-4,0,0,1024,512)
  return texture(c)
 }
 const leaf=tile(0),red=tile(1)
 const brick=new T.MeshStandardMaterial({map:red,bumpMap:red,bumpScale:.013,color:0xbcaca2})
 red.repeat.set(.74,2.25)
 const backdrop=new T.MeshBasicMaterial({map:leaf,color:0xfff4ce,toneMapped:false})
 let sky=box(-3.68,1.32,0,.04,2.63,4.8,backdrop,0,west);sky.castShadow=false
 for(let z=-2.4;z<2.5;z+=1.2)box(-3.61,1.32,z,.08,2.64,.045,0x634631,0,west)
 for(let y of [.08,2.5])box(-3.61,y,0,.09,.08,4.8,0x76583d,0,west)
 let curtain=new T.PlaneGeometry(4.84,2.57,220,14),a=curtain.attributes.position
 for(let i=0;i<a.count;i++){let x=a.getX(i),y=a.getY(i),s=x*34+.28*y*Math.sin(x*6);a.setZ(i,Math.sin(s)*.058+.012*Math.sin(s*2));a.setY(i,y+Math.cos(s)*.01)}
 curtain.computeVertexNormals()
 let voil=mesh(curtain,new T.MeshStandardMaterial({color:0xfff4e7,side:T.DoubleSide,transparent:true,opacity:.23,emissive:0x8c7c6f}),-3.5,1.34,0,west);voil.rotation.y=Math.PI/2;voil.castShadow=false
 // woven rug and border
 box(-1.19,.015,.05,3.88,.03,2.78,rug,.014)
 for(let z of [-1.24,-1.21,1.31,1.34])box(-1.19,.031,z,3.67,.002,.009,0x947656)
 for(let x of [-3.025, .645])box(x,.031,.05,.01,.002,2.59,0x947656)
 const models={10:divider,11:west,12:north,13:east,14:south}
 let mark=scene.children.length
 function finish(i){
  const list=scene.children.slice(mark)
  if(!models[i])models[i]=group()
  models[i].add(...list)
  mark=scene.children.length
 }
 shadow(-1,.032,-1.49,4.25,1.43)
 // sofa
 box(-1.04,.16,-1.61,3.04,.22,.99,walnut,.05)
 box(-1.04,.299,-1.57,3.11,.25,1.09,linen,.085)
 box(-1.04,.65,-1.982,3.08,.78,.27,linen,.105)
 for(let x of [-2.46,.38])box(x,.445,-1.57,.26,.61,1.12,linen,.103)
 for(let i=-1;i<=1;i++){
  let x=-1.04+i*.851
  box(x,.427,-1.495,.848,.19,.935,linen,.08)
  box(x,.79,-1.766,.86,.665,.29,linen,.13).rotation.x=-.18
 }
 function pillow(x,y,z,m,angle){
  const geo=new RoundedBoxGeometry(.51,.5,.19,7,.069),v=geo.attributes.position
  for(let i=0;i<v.count;i++){let X=v.getX(i),Y=v.getY(i);v.setZ(i,v.getZ(i)*(1+.64*(1-15*X*X)*(1-15*Y*Y)));v.setY(i,Y*(1+.16*Math.pow(4*X,4)))}
  geo.computeVertexNormals();let o=mesh(geo,m,x,y,z);o.rotation.set(-.36,angle*.6,angle)
 }
 pillow(-2.04,.797,-1.45,sand,-.26);pillow(-1.75,.756,-1.31,velvet,.17);pillow(-.007,.8,-1.41,sand,.18)
 // A folded throw, welt seams and fringe follow the sofa.
 const weave=surface(2,0xb79172,2,3)
 const throwGeo=new T.PlaneGeometry(.58,1.18,36,34),att=throwGeo.attributes.position
 for(let i=0;i<att.count;i++){
  const u=att.getX(i),v=att.getY(i)+.59,ripple=.015*Math.sin(46*u+v*2)+.009*Math.sin(79*u)
  att.setXYZ(i,u,.526-Math.max(0,.45-v)+ripple+.085*Math.max(0,v-.61),-.994-Math.max(0,v-.45)+ripple)
 }
 throwGeo.computeVertexNormals();weave.side=T.DoubleSide;mesh(throwGeo,weave,-1.97,.018,0)
 for(let i=0;i<23;i++){let x=-2.25+i*.025;rod(vec(x,.101,-.99),vec(x+.018*rnd(),.04,-.972),.0041,weave)}
 pillow(-.29,.747,-1.28,linen,-.29)
 finish(0)
 // reading chair
 let seat=group(-2.78,0,-.09);seat.rotation.y=1.38
 shadow(0,.033,0,1.38,1.4,seat)
 for(let x of [-.397,.397]){
  for(let z of [-.32,.32])box(x,.335,z,.052,.63,.061,wood,.01,seat)
  box(x,.655,0,.093,.057,.85,wood,.025,seat)
 }
 box(0,.354,0,.78,.235,.81,leather,.1,seat)
 box(0,.639,-.335,.79,.65,.205,leather,.105,seat).rotation.x=-.21
 for(let i=0;i<5;i++)box(0,.471,-.26+i*.128,.68,.009,.004,0x754533,0,seat)
 finish(1)

 // coffee table
 shadow(-1.29,.034,.15,1.69,1.56)
 cyl(-1.29,.216,.15,.395,.37,walnut,scene,.34)
 cyl(-1.29,.404,.15,.62,.072,wood)
 for(let [x,y,z,m,r] of [[-1.52,.46,.305,0x704d37,.18],[-1.5,.5,.31,0xede1c1,.36]]){
  box(x,y,z,.26,.037,.34,m,.006).rotation.y=r
 }
 cyl(-.99,.475,.02,.094,.07,stone,scene,.05);cyl(-.99,.512,.02,.08,.004,0x56392d)
 finish(2)
 // media bench
 shadow(-1.06,0,2.01,4.2,1.05)
 for(let i=0;i<4;i++){
  const cx=-2.224+i*.778
  box(cx,.296,2.306,.762,.412,.015,wood,.006)
  box(cx,.456,2.322,.143,.014,.026,brass,.005)
 }
 box(-1.06,.29,2.04,3.12,.46,.52,wood,.012)
 box(-1.06,.536,2.04,3.14,.048,.54,wood,.008)
 for(let i=0;i<4;i++)box(-2.224+i*.778,.293,1.769,.764,.407,.024,wood,.008)
 box(-1.055,1.15,2.361,1.65,.925,.048,black,.014,south).userData.id=4
 box(-1.055,1.15,2.333,1.62,.895,.012,metal(0x101b22),.006,south).userData.id=4
 for(let x of [-2.48,.36])for(let z of [1.9,2.19])cyl(x,.039,z,.034,.085,walnut)
 for(let i=0;i<3;i++)box(-.64,.581+i*.037,2.06,.385,.036,.289,[0xd6c7ac,0x5c7265,0xc99c62][i],.003).rotation.y=.07*i
 box(-1.136,.58,2.02,.07,.028,.231,black,.014).rotation.y=-.21
 for(let i=0;i<4;i++)box(-1.156+i*.006,.595,2.108-i*.03,.043,.004,.01,0x8c8986,.002).rotation.y=-.21
 finish(3)
 // Narrow oak battens and a plant shelf in the office nook
 box(2.36,1.42,-2.369,2.33,2.36,.052,walnut,0,north)
 for(let i=0;i<37;i++)box(1.235+i*.062,1.42,-2.33,.043,2.36,.038,wood,.004,north)
 for(let y of [1.68,2.1]){
  box(2.24,y,-2.2,1.69,.043,.26,wood,.009,north)
  box(2.24,y-.026,-2.25,1.56,.009,.019,flat(0xffd892),0,north)
 }
 for(let i=0;i<5;i++)box(1.579+i*.062,1.823,-2.2,.053,.24,.147,[0xe5d9bd,0xa06d38,0x595445,0x424c4c,0xa58e69][i],.005,north)
 for(let j=0;j<3;j++)box(2.6,2.141+j*.037,-2.2,.319,.036,.166,[0x836953,0xcebf9c,0x363a37][j],.004,north)
 oval(2.86,1.804,-2.2,.087,.12,.087,stone,north)
 cyl(2.86,1.918,-2.2,.042,.081,stone,north)
 light(2.33,1.59,-2.06,.67,1.32,north)
 
 // desk and task chair
 box(2.28,.747,-1.875,1.68,.066,.79,wood,.014)
 for(let x of [1.52,3.04])box(x,.37,-1.875,.07,.74,.69,wood,.005)
 box(2.28,.654,-1.9,1.51,.13,.69,walnut,.007)
 shadow(2.28,0,-1.86,2.55,1.45)
 finish(5)
 cyl(2.25,.235,-1.2,.042,.41,alu)
 for(let i=0;i<5;i++){let f=i*1.256;rod(vec(2.25,.15,-1.2),vec(2.25+.29*Math.cos(f),.056,-1.2+.29*Math.sin(f)),.028,alu)}
 box(2.25,.448,-1.2,.543,.102,.54,black,.05)
 box(2.25,.777,-.977,.53,.54,.107,black,.052).rotation.x=.14
 box(2.25,.779,-.915,.409,.39,.032,0x504941,.016).rotation.x=.14
 for(let x of [1.98,2.52]){
  box(x,.542,-1.17,.022,.204,.043,alu,.006)
  box(x,.642,-1.18,.069,.027,.281,black,.012)
 }
 for(let i=0;i<5;i++){let f=i*1.256;oval(2.25+.29*Math.cos(f),.048,-1.2+.29*Math.sin(f),.048,.048,.029,black)}
 
 shadow(2.25,0,-1.05,.99,.99)
 finish(6)
 function lamp(x,y,z,r,h){
  cyl(x,y+.023,z,r*.69,.046,brass)
  cyl(x,y+h*.5,z,.013,h,brass)
  cyl(x,y+h,z,r*.78,r*1.38,new T.MeshStandardMaterial({color:0xffefd5,emissive:0xffb057,emissiveIntensity:.95}),scene,r)
  light(x,y+h-.065,z,1.8,1.39)
 }
 lamp(2.932,.78,-2.04,.149,.42);finish(5);lamp(.78,0,-1.89,.239,1.53);mark=scene.children.length
 // bookcase
 box(3.519,.91,-.41,.061,1.82,1.90,walnut)
 const palette=[0xcfb18c,0x55625c,0x8e492e,0x3a3a38,0xece2ce,0xc1b197]
 for(let z of [-1.34,.52])box(3.33,.918,z,.408,1.83,.042,wood)
 for(let j=0;j<6;j++){
  let y=.056+j*.35;box(3.33,y,-.41,.42,.048,1.9,wood)
  if(j===5)continue
  for(let k=0;k<2;k++){
   let start=-1.27+k*.898
   if((k+j)%3===0){oval(3.34,y+.14,start+.39,.117,.142,.122,stone);cyl(3.34,y+.265,start+.39,.065,.085,stone);continue}
   for(let i=0;i<9;i++){
    let h=.187+.101*rnd();box(3.32,y+.024+h/2,start+i*.074,.224,h,.061,palette[Math.floor(rnd()*6)],.005)
   }
  }
 }
 finish(7)
 // framed mountain print
 const art=canvas(860,390)
 art.fillStyle='#e5d1ab';art.fillRect(0,0,860,390);art.fillStyle='#c56c38';art.beginPath();art.arc(549,134,71,0,Math.PI*2);art.fill()
 for(let i=0;i<5;i++){
  art.fillStyle=['#c4a884','#a78667','#b89b7b','#d6b993','#94775c'][i]
  art.beginPath();art.moveTo(0,390)
  for(let j=0;j<=860;j++)art.lineTo(j,147+i*48+57*Math.sin(i*2+j*.008)+8*Math.sin(j*.034+i)+rnd()*4)
  art.lineTo(860,390);art.fill()
 }
 box(-.74,1.82,-2.375,1.24,.94,.05,walnut,.007,north)
 box(-.74,1.82,-2.344,1.20,.90,.015,new T.MeshStandardMaterial({map:texture(art)}),0,north)
 // indoor plants: individual bent blades
 function plant(x,y,z,h){
  shadow(x,y,z,h*.66,h*.66)
  cyl(x,y+h*.14,z,h*.134,h*.28,stone,scene,h*.098);cyl(x,y+h*.28,z,h*.119,.013,0x33231c)
  for(let i=0;i<36;i++){
   const ang=2.4*i,scale=h*(.65+.35*rnd()),base=y+h*.25,tip=base+scale*(.1+.66*i/36),l=scale*(.32-.125*i/36)
   let sx=x+Math.cos(ang)*l*.39,sz=z+Math.sin(ang)*l*.39
   rod(vec(x,base,z),vec(sx,tip,sz),h*.0032,0x51612e)
   const geo=new T.PlaneGeometry(1,1,6,9),pos=geo.attributes.position
   for(let k=0;k<pos.count;k++){
    let t=pos.getY(k)+.5,u=pos.getX(k),wide=Math.sin(t*Math.PI)**.7
    pos.setXYZ(k,u*wide*scale*.139,scale*(.095*Math.sin(t*3.6)+t*.06-.061*Math.abs(u)*wide),l*t)
   }
   geo.computeVertexNormals();let mat=new T.MeshStandardMaterial({color:[0x46612d,0x728033,0x374a25,0x668345][i%4],side:T.DoubleSide})
   mesh(geo,mat,sx,tip,sz).rotation.y=Math.PI/2-ang
  }
 }
 mark=scene.children.length; plant(-3.02,0,1.8,1.46);finish(8);plant(3.006,0,1.648,1.34);finish(9);plant(1.57,.78,-2.12,.336)
 finish(5)
 // draggable hardware
 let tx=group(),rx=group()
 shadow(0,.003,0,.65,.44,tx);shadow(0,.003,0,.69,.47,rx)
 box(0,.047,0,.36,.094,.224,white,.03,tx)
 box(0,.044,.112,.146,.008,.005,flat(0xff9710),.002,tx)
 for(let x of [-.138,.138]){cyl(x,.152,-.067,.012,.25,white,tx);oval(x,.277,-.067,.012,.013,.012,white,tx)}
 box(0,.017,0,.427,.029,.29,alu,.012,rx)
 box(0,.032,-.03,.369,.004,.146,black,.002,rx)
 for(let i=0;i<4;i++)box(0,.035,-.076+i*.034,.367,.002,.002,alu,0,rx)
 for(let i=0;i<12;i++)box(-.153+i*.028,.035,-.03,.001,.002,.145,alu,0,rx)
 box(0,.033,.088,.136,.003,.076,0x7e8183,0,rx)
 let lid=group(0,.028,-.129,rx);lid.rotation.x=-.27
 box(0,.133,0,.426,.265,.017,black,.007,lid)
 const lcd=canvas(480,270),g=lcd.createLinearGradient(0,0,480,260);g.addColorStop(0,'#11213f');g.addColorStop(1,'#048eb0');lcd.fillStyle=g;lcd.fillRect(0,0,480,270)
 lcd.strokeStyle='#8fffff';lcd.lineWidth=13;lcd.lineCap='round'
 for(let r of [7,46,85,124]){lcd.beginPath();lcd.arc(240,211,r,3.94,5.48);lcd.stroke()}
 box(0,.133,.009,.405,.236,.002,new T.MeshBasicMaterial({map:texture(lcd)}),0,lid)
 light(0,.174,.022,.048,.45,rx)
 // Soft contact darkening around static furnishings and room boundaries.
 const ceiling=group()
 const lidmat=surface(3,0xc6aa8c,3,2)
 lidmat.emissive.set(0x735743)
 box(0,2.714,0,7.34,.12,4.99,lidmat,0,ceiling)
 for(let z of [-1.39,.56,1.98])for(let x of [-2.65,-.27,2.38]){
  cyl(x,2.65,z,.095,.016,black,ceiling)
  cyl(x,2.638,z,.074,.011,flat(0xfff7df),ceiling)
 }
 box(-1.28,2.585,-2.297,4.56,.12,.172,wall,.007,ceiling)
 box(-1.28,2.521,-2.307,4.56,.011,.02,flat(0xffdc90),0,ceiling)
 ceiling.traverse(o=>o.castShadow=false)
 const partition={value:1}
 function shade(program){
  program.uniforms.hasPartition=partition
  program.vertexShader='varying vec3 aptPos;\n'+program.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\naptPos=(modelMatrix*vec4(transformed,1.)).xyz;')
  program.fragmentShader='varying vec3 aptPos; uniform float hasPartition;\n'+program.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 p=aptPos;
   float fx=max(0.,3.6-abs(p.x));
   float fz=max(0.,2.4-abs(p.z));
   float fy=max(0.,p.y);
   float joint=max(min(fx,fz),min(fy,max(fx,fz)));
   float dw=length(max(abs(p.xz-vec2(1.1,-1.04))-vec2(.071,1.36),vec2(0.)));
   float oc=1.-.43*exp(-joint*5.);
   oc*=1.-hasPartition*.42*exp(-max(dw,min(fz,fy))*6.);
   oc*=.79+.21*smoothstep(.0,1.35,fy);
   float fleck=.5+.2*sin(p.x*21.+p.z*16.+p.y*10.)+.2*sin(p.x*6.-p.z*23.+p.y*19.)+.1*cos(p.x*45.+p.z*31.);
   oc*=1.-.165*smoothstep(.36,.75,fleck)*(1.-smoothstep(-3.5,.8,p.x));
   outgoingLight*=oc;
   #include <opaque_fragment>
  `)
 }
 scene.traverse(o=>{if(o.material?.isMeshStandardMaterial)o.material.onBeforeCompile=shade})
 models[16]=ceiling
 for(const [id,g] of Object.entries(models))g.userData.id=Number(id)
 const finishes={wood,metal:metal(0x697987),glass:new T.MeshStandardMaterial({color:0x9addec,transparent:true,opacity:.42,depthWrite:false,roughness:.09,side:T.DoubleSide}),gypsum:wall,concrete:surface(3,0xb8b9b9),brick}
 function paint(o){
  const g=models[o.id]
  if(!g||o.id>10)return
  g.position.set(o.dx,0,o.dz)
  if(g.userData.kind===o.kind)return
  g.userData.kind=o.kind
  g.traverse(m=>{
   if(!m.isMesh||m.material.map===ambient)return
   const original=m.userData.original??=m.material
   if(o.id===10&&m!==g.children[0])return
   if(o.id===5&&m.position.y>.78||o.id===2&&m.position.y>.44||o.id===3&&m.position.y>.56||o.id===7&&![wood,walnut].includes(original))return
   m.material=o.kind===o.initial&&o.id!==10?original:finishes[o.kind]||original
   m.castShadow=o.kind!=='glass'
  })
 }
 return {models,paint,ceiling,partition,tx,rx,north,south,east,west,divider,sun}
}
