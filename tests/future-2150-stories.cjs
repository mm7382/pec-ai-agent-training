// Run with node tests/future-2150-stories.cjs. No network or dependencies.
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const read = name => readFileSync(join(__dirname, '..', name), 'utf8');
const script = read('assets/letters/2150/quiz.js');
const keys = [[],[2,4,7],[4,5,7],[2,6,7],[1,6,7],[2,4,7],[1,4,7],[3,6,7]];
// Independent checks for selected cues and the gift, in addition to route lookup.
const cues = [
 [/座標|把河|水源|coordinates|showed Eve/i, /再|一次|自己|try|attempt|waited|gave Eve time/i],
 [/錄|聲音|record|sav|kept|sound/i, /敲|節奏|回應|tap|rhythm/i],
 [/廣播|broadcast|radio to gather/i,/接收器|遠方|listen|receiver/i],
 [/舊版|換回|保留|restor|kept|brought back/i,/教|暗號|暫停|teach|cue|signal|timing/i],
 [/溫室|greenhouse/i,/種子|seeds/i],
 [/繞路|改道|detour|rerout|changed course/i,/雷達|radar/i],
 [/合唱|歌|錄音|song|recording|choir/i,/鑰匙|key/i]
];
const themes = [/廣場|圖書館|square|library/i,/時光|時間|回到|穿越|通道|traveled|time|portal/i,
 /校規|規定|規則|辦法|提議|rule|policy|propos|school agreed/i,
 /星|太陽系|飛船|衛星|太空|star|planet|orbit|moon|solar system/i,
 /孩子|小女孩|校車|小手|children|child|girl|hands|bus/i,
 /錄音|校史館|存|archive|record|file|song/i,/Lucy/,/預測|預估|[點分]|forecast|three|six|four|4:|predict/i];

function app(source,hash=''){
 const options=[{},{}], els={};
 const get=k=>els[k]??={focus(){},remove(){},replaceChildren(){},querySelector:()=>null,
  querySelectorAll:()=>options,parentElement:{previousElementSibling:{}},getContext:()=>({})};
 const context={document:{querySelector:get,getElementById:get},location:{hash,origin:'',pathname:''},
  navigator:{},window:{addEventListener(){},scrollTo(){}},Image:class{ decode(){ return new Promise(()=>{}); }}};
 vm.runInNewContext(source,context);
 return {get,options,html:()=>get('main').innerHTML};
}
for(const lang of ['zh','en']){
 const html=read('journal-one-message'+(lang==='zh'?'':'-en')+'.html');
 const data=html.split('<script>')[1].split('</script>')[0];
 const profiles=JSON.parse(data.split('const profiles=')[1].split(';\n')[0]);
 const source=data+'\n'+script;
 const letters=new Set(), counts=Array(8).fill(0);
 const quiz=app(source);
 const colors='red blue white black gold silver indigo teal lime pink jade amber violet rose pearl copper'.split(' ');
 const skies='sun moon star comet nova sky mars dawn'.split(' ');
 for(let i=0;i<128;i++){
  const bits=i.toString(2).padStart(7,'0'), a=[...bits].map(Number);
  const id=[[0,2,5],[1,3,6],[2,4,6]].reduce((n,axis)=>n*2+Number(axis.filter(q=>a[q]).length>=2),0);
  const [name,trait,blind,move,bank]=profiles[id];
  const msg=lang+' '+bits+' '+name;
  counts[id]++;
  quiz.get('start').onclick();
  for(const bit of a) quiz.options[bit].onclick();
  const page=quiz.html();
  assert(!/undefined|NaN|\[object Object\]/.test(page),msg);
  for(const item of [name+' · '+trait,'<h2>'+name+'</h2>',blind,move]) assert(page.includes(item),msg);
  const article=page.split('<article')[1].split('</article>')[0];
  const letter=[...article.matchAll(/<p>(.*?)<\/p>/g)].map(m=>m[1]);
  assert.equal(letter.length,3,msg);
  const body=letter.join(' ');
  assert.match(body,themes[id],msg);
  assert.match(body,cues[6][a[6]],msg);
  assert.doesNotMatch(body,a[6]?/寄.{0,9}合唱|song you sent/i:/鑰匙|the key/i,msg);
  letters.add(body);
  const insight=page.split('class="insight">')[1].split('<p>')[1].split('</p>')[0];
  if(id===0) assert.deepEqual(letter,bank[a[6]],msg);
  else{
   assert.deepEqual(bank.questions,keys[id],msg);
   const route=keys[id].map(q=>'AB'[a[q-1]]).join('');
   const expected=bank.stories[route];
   assert(expected,msg);
   assert.deepEqual(letter,expected.letter,msg);
   assert.equal(insight,expected.insight,msg);
   for(const q of keys[id].slice(0,2)) assert.match(insight,cues[q-1][a[q-1]],msg+' Q'+q);
   if(id===6) assert.match(body,a[3]?/新版|new Lucy/i:/舊版|old Lucy/i,msg);
  }
  const code=colors[i>>3]+'-'+skies[i%8];
  const pair=app(source,'#pair='+code+'.red-sun').html();
  assert(pair.includes(article)&&pair.includes(insight),msg+' pair');
  quiz.get('previous').onclick();
  quiz.options[a[6]].onclick();
  assert.equal(quiz.html(),page,msg+' back');
  quiz.get('reset').onclick();
 }
 assert.deepEqual(counts,[24,8,16,16,16,16,8,24]);
 assert.equal(letters.size,32);
 console.log(lang,counts.join('/'),'128 routes, 32 letters, pair and back passed');
}
