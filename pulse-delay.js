(()=>{
'use strict';
const $=id=>document.getElementById(id), en=document.documentElement.lang==='en';
const tr=(zh,eng)=>en?eng:zh;
const dial=$('delay'), init=110;
function readDelay(){
const start=Number((location.hash.match(/^#ps=(0|[1-9]\d{0,2})$/)||[])[1]);
dial.value=Number.isInteger(start)&&start<=360?start:init;
}
readDelay();
window.addEventListener('hashchange',()=>{readDelay();update()});
// Pulse Studio's five default pulses. Only the delay of the second pulse varies.
// Apply the mask to all 601 samples before averaging the 301 in-band values.
function model(t){
  const pulses=[[0,45,1],[t,62,.42],[60,37,-.38],[230,37,.5],[310,44,-.24]];
  let peak=0,sum=0;const inside=[];
  for(let k=0;k<=600;k++){
    const w=Math.PI*k/20000, band=k>=124&&k<=424;
    let re=0,im=0;
    for(const [delay,width,amp] of pulses){
      const x=w*width,y=amp*width*x*x*x*Math.exp(-.5*x*x);
      re+=y*Math.cos(w*delay); im+=y*Math.sin(w*delay);
    }
    const power=re*re+im*im;
    peak=Math.max(peak,power/(band?1:.025));
    if(band){sum+=power;inside.push(power)}
  }
  return {score:100*sum/(301*peak),d:inside.map((p,k)=>(k?'L':'M')+k+' '+(100-100*p/peak).toFixed(3)).join('')};
}
const reference=model(init);
$('baseline').setAttribute('d',reference.d);
const link=t=>location.href.split('#')[0].split('?')[0]+'#ps='+t;
function update(){
  const t=Number(dial.value),{score,d}=model(t);
  $('current').setAttribute('d',d);$('fill').setAttribute('d',d+'L300 100H0Z');
  $('time').textContent=t+' ps';$('score').textContent=score.toFixed(2)+'%';
  const diff=score-reference.score;
  $('delta').textContent=(diff>0?'+':'')+diff.toFixed(2);
  $('status').textContent=score>=30?tr('達標！再往右調，分數會一直升高嗎？','Target reached! Will a longer delay always score higher?'):tr('目標 30%。試試看，往哪個方向調才會更接近？','Target 30%. Which way should you move the slider?');
  $('chart').setAttribute('aria-label',tr('3.1 至 10.6 GHz 的功率曲線，平均利用率 ','Power across 3.1 to 10.6 GHz, average utilization ')+score.toFixed(2)+'%');
  dial.setAttribute('aria-valuetext',t+' ps');
  $('other').hash='ps='+t;
  for(const b of document.querySelectorAll('[data-ps]'))b.setAttribute('aria-pressed',String(Number(b.dataset.ps)===t));
  $('sharemsg').textContent='';$('shareurl').hidden=true;
  if(location.hash.startsWith('#ps=')&&location.hash!=='#ps='+t)history.replaceState(null,'','#ps='+t);
}
dial.addEventListener('input',update);
for(const b of document.querySelectorAll('[data-ps]'))b.onclick=()=>{dial.value=b.dataset.ps;update()};
$('share').onclick=async()=>{
 const t=dial.value,url=link(t);
 try{await navigator.clipboard.writeText(url);
   if(dial.value===t)$('sharemsg').textContent=tr('已複製。朋友打開就會看到 ','Link copied. It opens at ')+t+' ps'+tr('。','.');
 }catch{
   if(dial.value!==t)return;
   $('sharemsg').textContent=tr('請手動複製這個連結。','Copy this link manually.');
   $('shareurl').value=url;$('shareurl').hidden=false;$('shareurl').select();
 }
};
update();
})();
