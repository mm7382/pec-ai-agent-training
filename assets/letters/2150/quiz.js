const panel=document.querySelector('section'),answers=[],l=c.labels,main=document.querySelector('main'),scene=document.getElementById('scene');
// An invitation carries only the ending number, never a name or free text.
let peerCode = '';
function readInvitation(){
 const invitation = /^#letter=([1-8])$/.exec(location.hash);
 peerCode = invitation ? (Number(invitation[1])-1).toString(2).padStart(3,'0').replaceAll('0','A').replaceAll('1','B') : '';
 document.querySelector('nav a:last-child').hash = peerCode ? location.hash : '';
}
readInvitation();
window.addEventListener('hashchange',()=>{
 location.reload();
});
function stage(){
 const n=answers.length,q=c.qs[n];
 main.dataset.step=n;
 scene.src='assets/letters/'+['eden','bridge','lucy','bridge'][n]+'.webp';
 if(q){
 panel.innerHTML='<div class="arrive"><div class="label">'+c.title+'</div><div class="hint"><svg width="19" height="15" viewBox="0 0 20 16" fill="none" stroke="currentColor"><rect x="1" y="1" width="18" height="14" rx="2"/><path d="M1 2L10 9L19 2"/></svg>'+(peerCode && !n ? c.greeting : l[0])+'</div><div class="track">'+[0,1,2].map(k=>'<i class="'+(k<=n?'lit':'')+'"></i>').join('')+'<span>0'+(n+1)+' / 03　'+q[0]+'</span></div><h2 tabindex="-1">'+q[2]+'<em>'+q[3]+'</em></h2></div><p>'+q[4]+'</p>'+q[5].map((a,i)=>'<button class="option"><b>'+('AB'[i])+'</b>'+a+'</button>').join('')+(n===0?'<small>'+l[9]+'</small>':'');
 panel.querySelectorAll('.option').forEach((b,i)=>b.onclick=()=>{answers.push(i);stage()});
 }else{
 const code=answers.map(i=>'AB'[i]).join('');
 panel.innerHTML='<article class="letter arrive"><div class="row"><small>FUTURE LAB　 /　✉</small><strong>0'+(parseInt(code.replaceAll("A","0").replaceAll("B","1"),2)+1)+' / 08</strong></div><h2 tabindex="-1">'+l[3]+'</h2>'+l[4]+c.qs.map((q,i)=>'<p>'+q[6][answers[i]]+'</p>').join('')+'<p>— '+l[5]+'</p></article>'+ `
 ` +sharing()+'<button class="back" id="reset">'+c.reset+'</button>';
 bindShare('#letter='+(parseInt(answers.join(''),2)+1));
 document.getElementById('reset').onclick=()=>{answers.length=0;stage()};
 function compare(v){
 const out=panel.querySelector('#answer');
 if(!/^[AB]{3}$/.test(v)){out.textContent=c.err;return}
 const k=answers.findIndex((a,i)=>v[i]!==code[i]),q=c.qs[k];
 if(k<0)out.textContent=c.same;
 else out.innerHTML='<p>'+c.diff+' · '+q[0]+'</p><p>'+c.you+' — '+q[5][answers[k]]+'<br>'+c.friend+' — '+q[5][1-answers[k]]+'</p><b>'+q[7]+'</b>';
 }
 if(peerCode) compare(peerCode);
 }
 if(n){let b=document.createElement('button');b.className='back';b.textContent='← '+c.back;b.onclick=()=>{answers.pop();stage()};panel.append(b)}
 if(stage.ready){panel.querySelector('h2').focus({preventScroll:true});window.scrollTo(0,0)}
 stage.ready=true
}
const en=c.lang==='en',tr=(zh,eng)=>en?eng:zh;
const other=document.querySelector('nav a:last-child');
const root=location.origin+location.pathname;
const colors='red blue white black gold silver indigo teal lime pink jade amber violet rose pearl copper'.split(' ');
const skies='sun moon star comet nova sky mars dawn'.split(' ');
function key(a){
 const v=parseInt(a.join(''),2);
 return colors[v>>3]+'-'+skies[v%8];
}
function decodeKey(s){
 const [a,b,...rest]=s.split('-'),x=colors.indexOf(a),y=skies.indexOf(b);
 return x<0||y<0||rest.length?'':(8*x+y).toString(2).padStart(7,'0');
}
const pair=location.hash.slice(1).split('=')[0]==='pair'?location.hash.slice(6).split('.').map(decodeKey):[];
const paired=pair.length===2&&pair.every(Boolean);
function sharing(reply=false){
 return `<div class="postscript"><div id="answer" role="status"></div>
 <h3>${tr('你們會在哪一題分岔？','Where will your paths split?')}</h3>
 <div class="actions"><button id="copy-invite">${tr('複製邀請連結','Copy invite link')}</button><button id="send">${tr('分享連結 ↗','Share link ↗')}</button></div>
 ${reply?'<button id="reply">'+tr('複製雙人結果，傳回朋友','Copy both results for your friend')+'</button>':''}
 <div id="share-status" role="status"></div>
 <small>${tr('邀請連結包含你的選擇，朋友答完才會看到比對。','Your invite includes your choices. Friends see the comparison after playing.')}
 ${reply?tr('拿到雙人連結的人可直接看比對。','Anyone with the results link can view the comparison.') : ''}</small></div>`;
}
function bindShare(hash,both){
 const get=id=>document.getElementById(id),url=root+hash,status=get('share-status');
 async function copy(link){
  try{await navigator.clipboard.writeText(link);status.textContent=tr('已複製連結，貼給朋友就可以了。','Link copied. Paste it to a friend.')}
  catch{const box=document.createElement('textarea');box.readOnly=true;box.value=link;box.setAttribute('aria-label',tr('分享連結','Share link'));status.replaceChildren(tr('請複製下方連結','Copy this link'),box);box.select()}
 }
 get('copy-invite').onclick=()=>copy(url);
 if(both)get('reply').onclick=()=>copy(root+both);
 if(!navigator.share)get('send').remove();
 else get('send').onclick=async()=>{try{await navigator.share({url})}catch(e){if(e.name!=='AbortError')await copy(url)}};
}

const readCode=()=>/^#future=([01]{7})$/.exec(location.hash)?.[1]||'';
const invite=paired?pair[1]:readCode()||(location.hash.startsWith('#with=')?decodeKey(location.hash.slice(6)):'');
const choices=[];
const classic=!!peerCode||location.hash==='#classic';
if(classic){
 other.hash=location.hash;
 stage();
 const again=document.createElement('a');
 again.href=location.pathname;
 again.textContent=tr('試試七題未來人格測驗 →','Try the seven-choice quiz →');
 document.querySelector('footer').prepend(again);
}else{
 main.id='future';
 main.replaceChildren();
 other.hash=invite?location.hash:'';
 const theme=tr('未來實驗室','Future Lab');
 document.querySelector('nav b').textContent=theme;
 const accents=['#f6b565','#bfa8ff','#fd7146','#86caff','#85e3aa','#ffbfcb','#59e8e6','#ffe48a'];
 const axes=[[0,2,5],[1,3,6],[2,4,6]];
 const type=a=>axes.reduce((v,keys)=>2*v+Number(keys.reduce((s,i)=>s+Number(a[i]),0)>=2),0);
 const title=tr('你是哪一種未來人？','What kind of future human are you?');
 const swap=()=>{window.scrollTo(0,0);main.querySelector('h2,h1,canvas')?.focus({preventScroll:true})};
 const btn=(id,text,cls='back')=>`<button type="button" id="${id}" class="${cls}">${text}</button>`;
 const el=id=>document.getElementById(id);

 const resultName=a=>profiles[type(a)][0];
 function reading(){
  const dimensions=en?[
   ['When time is short','Set things in motion','Wait for a clearer signal'],
   ['When the world changes','Keep what still matters','Try another way'],
   ['When others are involved','Create a shared space','Give each person room']
  ]:[
   ['時間緊迫時','先採取行動','先觀察訊號'],
   ['面對改變時','保留珍惜的事物','試一條新路'],
   ['和別人相處時','建立共同經驗','留給彼此空間']
  ];
  return axes.map((keys,i)=>{
   const b=keys.filter(k=>choices[k]).length;
   const [label,left,right]=dimensions[i];
   const examples=keys.filter(k=>choices[k]===Number(b>=2));
   return `<div class="axis"><small>${label} · ${Math.max(b,3-b)}/3</small><br><strong>${b>=2?right:left}</strong><br>${examples.map(k=>tr('第 '+(k+1)+' 題','Q'+(k+1))+' · '+prompts[k][3+choices[k]]).join('<br>')}</div>`;
  }).join('');
 }
 const old=tr('回到三題短篇《留給未來的一句話》','Play the original three-choice story');
 function cover(){
  main.innerHTML=`<div class="screen intro2150"><div class="cover">
   <h1 tabindex="-1">${tr('你是哪一種<b>未來人？</b>','What kind of<b>future human</b>are you?')}</h1>
   <div class="portrait"><img alt="" src="assets/letters/lucy-2150.png"></div>
   <div class="start"><p class="${invite?'invite':''}">${invite?tr('朋友已經選好了。完成七題，再看你們在哪裡分岔。','A friend has chosen. Make seven choices to see where you differ.'):tr('七個選擇，換一張人格海報和一封信。','Seven choices. A poster and a letter from 2150.')}</p>
   ${btn('start',tr('開始測驗 →','Start the quiz →'),'primary')}
   <small style="display:block;margin-top:16px">${tr('約 2 分鐘 ・ 8 種人格 ・ 娛樂體驗','2 min · 8 profiles · Just for fun')}</small>
   <a href="#classic" class="back" style="display:inline-block">${old}</a></div></div></div>`;
  el('start').onclick=question;warm(0);
 }

 function question(){
  const n=choices.length,q=prompts[n];
  if(!q)return finish();warm(n+1);
  main.innerHTML=`<div class="screen quiz"><img class="art" alt="" src="assets/letters/2150/scene-${n}.webp">
   <div><div class="label">0${n+1} / 07　${q[0]}</div><div class="steps" aria-hidden="true">${prompts.map((_,i)=>'<i class="'+(i<=n?'on':'')+'"></i>').join('')}</div>
   <h2 tabindex="-1">${q[1]}</h2><p>${q[2]}</p>
   ${[0,1].map(i=>`<button class="option">${icon(n*2+i)}${q[i+3]}</button>`).join('')}
   ${btn('previous','← '+c.back)}</div></div>`;
  main.querySelectorAll('.option').forEach((b,i)=>b.onclick=()=>{if(n!==choices.length)return;choices.push(i);question()});
  el('previous').onclick=()=>{if(n){choices.pop();question()}else{cover();swap()}};
  swap();
 }
 function warm(n){if(n<7)new Image().src='assets/letters/2150/scene-'+n+'.webp'}
 function icon(i){
 const paths=[
 'M12 2a7 7 0 0 0-7 7q0 5 7 13 7-8 7-13a7 7 0 0 0-7-7M12 7a2 2 0 1 0 .01 0',
 'M3 5h18L15 15l-3 7-3-7ZM9 15l3-7 3 7',
 'M3 12v1m4-6v10m5-14v18m5-14v10m4-5v1',
 'M3 12h5l3-9 4 18 2-9h4',
 'M12 10v11M8 21l4-11 4 11M8 5q-5 5 0 10M16 5q5 5 0 10M5 2q-8 8 0 16M19 2q8 8 0 16',
 'M3 9h18v12H3ZM5 9l12-7M8 13a2 2 0 1 0 .01 0M14 14h4m-4 3h4',
 'M4 12a8 8 0 1 1 2 6M4 5v7h7M12 7v5l4 2',
 'M11 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2zM19 2v5m-2-3h5',
 'M3 21V10l9-7 9 7v11ZM12 21v-7m0 3q-6 0-6-5 6 0 6 5 6 0 6-5-6 0-6 5',
 'M12 22V12Q3 12 3 4q9 0 9 8 0-10 9-10 0 10-9 10M6 22h12',
 'M4 21V9l6-6m-6 6 6 6M4 17q14 0 14-12m-4 4 4-5 4 5',
 'M12 12l7-7a10 10 0 1 1-7-3M12 6a6 6 0 1 0 6 6',
 'M9 17V5l11-3v12M9 17a3 3 0 1 1-3-3h3m11 0a3 3 0 1 1-3-3h3',
 'M12 11a5 5 0 1 1 2 2l-9 9-3-3zM5 16l3 3'];
 return '<svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.55"><path d="'+paths[i]+'"/></svg>';
 }
 async function poster(id){
 const canvas=el('poster'),g=canvas.getContext('2d'),save=el('download'),img=new Image(),ink=accents[id];
 const [name,trait]=profiles[id];
 save.disabled=true;
 img.src='assets/letters/2150/portrait-'+id+'.webp';
 try{await img.decode()}catch{
 save.textContent=tr('重新載入海報','Reload poster');save.disabled=false;save.onclick=()=>poster(id);return;
 }
 const s=Math.max(1080/img.width,1350/img.height);
 g.drawImage(img,(1080-img.width*s)/2,(1350-img.height*s)/2,img.width*s,img.height*s);
 const fade=g.createLinearGradient(0,0,0,1350);
 for(const [k,c] of [[0,'#000b'],[.18,'#0000'],[.52,'#0000'],[.79,'#02090ce8'],[1,'#02090c']])fade.addColorStop(k,c);
 g.fillStyle=fade;g.fillRect(0,0,1080,1350);
 g.fillStyle='#fff6e5';g.font='bold 31px system-ui';g.fillText('F U T U R E   L A B',60,80);g.textAlign='right';g.fillText('2150    /    0'+(id+1),1020,80);g.textAlign='left';
 let size=114;do{g.font='bold '+size--+'px system-ui'}while(g.measureText(name).width>955);
 g.fillText(name,60,1080);g.fillStyle=ink;g.fillRect(64,1126,112,6);
 g.font='44px system-ui';g.fillStyle='#fff6e5';
 let line='',y=1212;
 for(const word of (en?trait.split(' '):[...trait])){
 const next=line+(line&&en?' ':'')+word;
 if(g.measureText(next).width>944){g.fillText(line,60,y);line=word;y+=60}else line=next
 }
 g.fillText(line,60,y);
 save.disabled=false;save.textContent=tr('下載我的人格海報 ↓','Save my poster ↓');
 save.onclick=()=>{const a=document.createElement('a');a.download='Future-Lab-2150-'+name+'.png';a.href=canvas.toDataURL();a.click()};
 }
 // Cite two actual choices supporting the profile, never an assumed answer.
 function architectEvidence(){
  // At least two of the broadcast, greenhouse and recording choices are shared.
  if(!choices[2] && !choices[4]) return tr(
   '停電時，你用廣播召集鄰居。花園搬遷時，你選了共用溫室。把這兩個選擇畫成一張設計圖，你會把溫室蓋在幾條街的交會處，門前留一座廣場。平時大家來這裡種菜，停電時，就算廣播只說「老地方見」，鄰居也知道往哪裡走。',
   'You called the neighbors together during the blackout and chose a shared greenhouse. Put those choices on a city plan and you might draw a greenhouse where several streets meet, with a square out front. People grow food there every day. When the power goes out, everyone knows what “Meet at the usual spot” means.');
  if(!choices[2]) return tr(
   '停電時，你用廣播召集鄰居。寄禮物時，你想讓全班再聽一次合唱。假如由你設計街區廣場，你會把舞台旁的空地留給大家集合，把看台做成平時也能坐下聊天的長椅。就算沒有演出，這座廣場每天都有人來。',
   'You broadcast a meeting point during the blackout and sent your class a song you sang together. Imagine designing a neighborhood square. You might leave an open meeting space beside the stage and shape the seating into benches where neighbors can talk. Even on days without a concert, people have a reason to come.');
  return tr(
   '你選了共用溫室，也把合唱錄音寄給全班。假如由你設計這座溫室，你會在花圃旁留一間能打開整面拉門的教室。白天大家在長桌上分苗，傍晚把桌子收起來，隔壁的孩子就有地方練唱。你讓同一棟建築容得下兩種生活。',
   'You chose a shared greenhouse and sent your class a recording of the choir. Imagine adding a classroom beside the planting beds, with a sliding wall that opens onto the garden. Neighbors pot seedlings at long tables by day. In the evening, the tables fold away and the children next door have a place to rehearse.');
 }
 function evidence(id){
  if(id===0)return architectEvidence();
  const actions=en?[
   ['sent Eve the coordinates','gave Eve one more try'],
   ['saved the sound of the taps','tapped a new rhythm back'],
   ['broadcast a meeting point','listened for a distant signal'],
   ['restored Lucy’s familiar pause','let the child invent a cue for Lucy'],
   ['chose a shared greenhouse','gave each household seeds to try'],
   ['led the group on a detour','waited for fresh radar data'],
   ['sent the class its song','sent your younger self the key']
  ]:[
   ['直接告訴夏娃水源在哪裡','多給夏娃一次自己找水的機會'],
   ['錄下對岸的敲擊聲','敲出新節奏，等對岸回應'],
   ['用廣播通知大家集合','先用接收器聽遠方的訊號'],
   ['換回會等孩子接話的舊版 Lucy','讓孩子跟新版 Lucy 約定暫停的暗號'],
   ['讓大家一起照顧同一座溫室','把種子分給各家自己試種'],
   ['提早帶隊繞路','等下一張雷達圖再決定'],
   ['把合唱錄音寄給全班','把教室鑰匙寄給年少的自己']
  ];
  const order=[[2,0],[1,0],[1,2],[0,1],[0,2],[1,0],[1,2],[0,1]][id];
  const examples=order.map(axis=>axes[axis].filter(k=>choices[k]===((id>>(2-axis))&1)));
  const pairs=examples[0].flatMap(a=>examples[1].filter(b=>a!==b).map(b=>[a,b]));
  const preferred=[[4,2,0,5],[3,1,5,0],[3,4,1,2],[1,5,0,3],[0,2,4,5],[1,3,2,0],[3,4,2,1],[5,2,1,3]][id];
  const rank=pair=>pair.reduce((v,k)=>v+(preferred.includes(k)?preferred.indexOf(k):6),0);
  const [a,b]=pairs.sort((x,y)=>rank(x)-rank(y))[0].sort((x,y)=>x-y);
  const meaning=(en?[
   null,
   'You take action while keeping something familiar to guide you.',
   'When a routine changes, you try a new way to bring people together.',
   'You would rather try a new idea now and see where it leads.',
   'You take time to understand what is happening before deciding for the group.',
   'You pause to notice what you would miss if it disappeared.',
   'You try new ways to let different people have a say.',
   'You wait for clues and stay open to a different approach.'
  ]:[
   null,
   '你願意馬上處理問題，也會留住過去對你有用的經驗。',
   '你想換個做法，也希望大家還能一起參與。',
   '有了新點子，你傾向先試一次，看看會發生什麼。',
   '事情牽涉到一群人時，你願意先看清楚狀況，再替大家做決定。',
   '你願意多停一會兒，留意哪些熟悉的細節值得留下來。',
   '你願意讓不同的人參與，也樂意調整彼此合作的方式。',
   '你習慣多看一點線索，再試試原本沒想過的做法。'
  ])[id];
  return (en?'You '+actions[a][choices[a]]+' and '+actions[b][choices[b]]+'.':'你選擇'+actions[a][choices[a]]+'，也選擇'+actions[b][choices[b]]+'。')+(en?' ':'')+meaning;
 }
 function finish(){
 const id=type(choices),[name,trait,blind,move,letters]=profiles[id];

 const k=invite?choices.findIndex((v,i)=>v!==+invite[i]):-1;
 const q=prompts[k];
 const compare=!invite?'':`<div class="match"><small>${tr('雙人比對','YOUR TWO PATHS')}</small><h2>${name} × ${resultName(invite)}</h2>
 ${k<0?tr('七次選擇，你們都一樣。哪一題讓你猶豫最久？','All seven choices match. Which one took you longest?'):
 tr('第一次分岔在第 '+(k+1)+' 題','Your first split was at choice '+(k+1))+' · '+q[0]+'<p>'+tr('你','You')+' — '+q[3+choices[k]]+'<br>'+tr('朋友','Friend')+' — '+q[3+Number(invite[k])]+'</p>'}</div>`;
 main.innerHTML=`<div class="screen outcome" style="--ink:${accents[id]}"><div>
 <canvas id="poster" tabindex="-1" width="1080" height="1350" role="img" aria-label="${name} · ${trait}"></canvas>
 ${btn('download',tr('海報製作中…','Preparing poster…'),'primary')}</div>
 <div>${compare}<details class="mail"><summary><span>2150.12.31　 ✦　 FUTURE LAB</span><b aria-hidden="true">✧</b><strong>${tr('拆開來自 2150 年的信','Open your letter from 2150')}</strong></summary>
 <article class="letter arrive"><small>2150.12.31　 /　 ${tr('寄給今天的你','TO YOU, TODAY')}</small>
 ${(letters?letters[choices[6]]:[evidence(id),trait,blind]).map(paragraph=>`<p>${paragraph}</p>`).join("")}
 <p style="text-align:right">— ${tr('來自 2150 年的你','Your future self')}</p></article></details>
 <div class="insight"><small>${tr('你的未來人格','YOUR FUTURE SELF')}　 /　0${id+1}</small><h2>${name}</h2>
 <p>${evidence(id)}</p>
 <p><b>${tr('給你的提醒','Keep in mind')}</b>　${blind}</p>${letters?`<p><b>${tr('可以這樣做','Try this')}</b>　${move}</p>`:''}
 <details><summary>${tr('這個結果怎麼算出來的？','Which choices shaped my profile?')}</summary>${reading()}<small>${tr('每個面向各看三題，其中兩題以上選擇的方向決定該面向。部分題目會重複計入。結果僅供娛樂。','Two or more matching choices out of three decide each theme. Some questions count twice. Just for fun.')}</small></details></div>
 ${sharing(invite&&!paired)}
 ${btn('previous','← '+c.back)} ${btn('reset',c.reset)}</div></div>`;
 poster(id);
 bindShare('#with='+key(choices),invite&&!paired?'#pair='+key([...invite].map(Number))+'.'+key(choices):'');
 if(invite)el('copy-invite').parentElement.previousElementSibling.textContent=tr('再邀一位朋友','Invite another friend');
 el('previous').onclick=()=>{choices.pop();question()};
 el('reset').onclick=()=>{if(paired)location.hash='';else{choices.length=0;cover();swap()}};
 swap();
 }
 if(paired){choices.push(...pair[0].split('').map(Number));finish()}else cover();
}
