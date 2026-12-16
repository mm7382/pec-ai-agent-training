(() => {
 'use strict';
 const en=document.documentElement.lang==='en';
 const tr=(zh,eng)=>en?eng:zh;
 const $=id=>document.getElementById(id);
 const words=[
  ['pencil','鉛筆','I write with a ____ and rub out mistakes with an eraser.'],
  ['ruler','尺','I use a ____ to draw a straight line.'],
  ['scissors','剪刀','I cut the paper with a pair of ____.'],
  ['glue','膠水','I use ____ to stick the pictures together.'],
  ['school','學校','Our teacher meets us at the ____ gate.'],
  ['library','圖書館','I borrow books from the ____.'],
  ['rain','雨','Drops of ____ fell from the clouds.'],
  ['umbrella','雨傘','I held an ____ over my head to stay dry.'],
  ['puddle','水坑','I jumped in a ____ and splashed my boots.'],
  ['thunder','雷聲','We saw lightning and heard ____.'],
  ['rainbow','彩虹','After the storm, a ____ of seven colours appeared.'],
  ['weather','天氣','Will it be sunny? Let’s check the ____ forecast.'],
  ['kitchen','廚房','We cook our meals in the ____.'],
  ['breakfast','早餐','My first meal of the day is ____.'],
  ['bread','麵包','I need two slices of ____ for my sandwich.'],
  ['plate','盤子','I put my sandwich on a round ____.'],
  ['spoon','湯匙','I stir my tea with a ____.'],
  ['cheese','乳酪','Milk can be made into yellow ____ with holes in it.']
 ];
 const groups=[tr('教室','School'),tr('雨天','Rainy day'),tr('廚房','Kitchen')];
 const names=[tr('自己拼對','On my own'),tr('提示後拼對','With a hint'),tr('再練一次','Review')];
 const form=$('practice'), field=$('word');
 let ids=[], marks=[], hint=false, checked=false, review=[];
 const canonical=document.querySelector('link[rel=canonical]').href;
 const code=list=>'#set='+list.map(n=>n.toString(36)).join('');
 const six=g=>Array.from({length:6},(_,i)=>g*6+i);
 const clue=i=>words[i][2]+(en?'':'　'+words[i][1]);
 const count=n=>tr(n+' 個字母',n+' letters');
 function fromHash(){
   const raw=/^#set=([0-9a-h]{1,6})$/.exec(location.hash);
   const list=raw?Array.from(raw[1],c=>parseInt(c,36)):[];
   return new Set(list).size===list.length && list.length?list:six(0);
 }
 const printReview=document.createElement('input');
 printReview.type='checkbox';
 printReview.autocomplete='off';
 printReview.id='review-only';
 const reviewLabel=document.createElement('label');
 reviewLabel.hidden=true;
 const labelText=document.createTextNode('');
 reviewLabel.append(printReview,labelText);
 $('print').after(reviewLabel);
 const other=document.createElement('a');
 other.id='review-language';
 other.href=$('lang').href;
 other.lang=$('lang').lang;
 other.textContent=tr('Practise these words in English →','用中文提示重練這些字 →');
 $('result').append(other);
 function worksheet(){
   const list=printReview.checked && review.length?review:ids;
   $('sheet').replaceChildren();
   $('sheet-link').textContent=canonical+code(list);
   for(const id of list){
     const row=document.createElement('li');
     row.textContent=clue(id)+'  ('+count(words[id][0].length)+')';
     $('sheet').append(row);
   }
   $('key').textContent=list.map((id,i)=>(i+1)+'. '+words[id][0]).join('   ·   ');
   $('answers').checked=false;
   $('key').classList.remove('included');
 }
 printReview.onchange=worksheet;
 function start(list,focus=true){
   ids=list;marks=[];review=[];
   const group=groups.findIndex((_,i)=>code(six(i))===code(list));
   $('topic').textContent=group<0?tr('複習組','Review set'):groups[group];
   document.querySelectorAll('[data-group]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.group)===group)));
   $('lang').hash=code(list);
   $('result').hidden=true;form.hidden=false;
   $('copy-note').textContent='';$('manual').hidden=true;
   $('manual').value='';
   printReview.checked=false;
   reviewLabel.hidden=true;
   worksheet();
   ask(focus);
 }
 function ask(focus){
   hint=false;checked=false;
   const i=marks.length, id=ids[i];
   $('number').textContent=(i+1)+' / '+ids.length;
   $('bar').value=i;$('bar').max=ids.length;
   $('clue').textContent=clue(id);
   $('size').textContent=count(words[id][0].length);
   $('feedback').textContent='';$('feedback').className='';
   field.value='';field.readOnly=false;
   $('hint').disabled=false;$('show').disabled=false;
   $('check').textContent=tr('對答案','Check');
   if(focus)field.focus();
 }
 function grade(reveal){
   const word=words[ids[marks.length]][0];
   const entered=field.value.trim().toLowerCase();
   if(!reveal && !/^[a-z]+$/.test(entered)){
    $('feedback').textContent=tr('請填一個英文單字，或按「看答案」。','Type one word using A–Z, or choose “Show answer”.');field.focus();return;
   }
   const mark=reveal||entered!==word?2:hint?1:0;
   marks.push(mark); checked=true;
   field.readOnly=true;$('hint').disabled=true;$('show').disabled=true;
   $('feedback').className=mark===0?'right':'again';
   $('feedback').textContent=names[mark]+'  ·  '+word+(mark===2?tr('　跟著拼一次。','  Spell it aloud once.'):'');
   $('bar').value=marks.length;
   $('check').textContent=marks.length===ids.length?tr('看結果 →','See results →'):tr('下一題 →','Next →');
   $('check').focus();
 }
 $('hint').onclick=()=>{
   hint=true;$('hint').disabled=true;
   $('size').textContent=tr('開頭字母 ','Starts with ')+words[ids[marks.length]][0][0].toUpperCase()+' · '+count(words[ids[marks.length]][0].length);
   field.focus();
 };
 $('show').onclick=()=>grade(true);
 form.onsubmit=e=>{
   e.preventDefault();
   if(!checked){grade(false);return}
   if(marks.length===ids.length)finish();else ask(true);
 };
 function finish(){
   form.hidden=true;$('result').hidden=false;
   review=ids.filter((id,i)=>marks[i]!==0);
   $('score').textContent=tr('自己拼對 ','On my own  ')+(ids.length-review.length)+' / '+ids.length;
   $('list').replaceChildren();
   ids.forEach((id,i)=>{
     const row=document.createElement('li'),strong=document.createElement('strong');
     strong.textContent=words[id][0];
     row.append(strong,document.createTextNode(names[marks[i]]));$('list').append(row);
   });
   $('summary').textContent=review.length?tr('把需要提示和還沒拼對的字留到明天，再試一次。','Try the words you missed or needed help with again tomorrow.'):tr('這組都自己拼對了。明天再試，或換一組。','All correct without hints. Try a new set or come back tomorrow.');
   $('retry').textContent=review.length?tr('只重練這 '+review.length+' 題','Retry '+review.length+(review.length===1?' word':' words')):tr('打亂再練','Shuffle and replay');
   other.hash=code(review.length?review:ids);
   reviewLabel.hidden=!review.length || review.length===ids.length;
   labelText.data=tr('只印複習題（'+review.length+' 題）','Print only review words ('+review.length+')');
   $('score').focus();
 }
 function navigate(list){
   const hash=code(list);
   if(location.hash!==hash)history.replaceState(null,'',hash);
   start(list);
 }
 $('retry').onclick=()=>{
   const list=(review.length?review:ids).slice();
   for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
   navigate(list);
 };
 $('copy').onclick=async()=>{
   const selection=review;
   const url=canonical+code(selection.length?selection:ids);
   try{await navigator.clipboard.writeText(url);if(selection!==review)return;$('copy-note').textContent=tr('已複製，可存進備忘錄。','Link copied. Save it in your notes.')}
   catch{if(selection!==review)return;$('manual').value=url;$('manual').hidden=false;$('manual').select();$('copy-note').textContent=tr('請手動複製連結。','Select and copy the link.')}
 };
 $('answers').onchange=()=>$('key').classList.toggle('included',$('answers').checked);
 $('print').onclick=()=>window.print();
 document.querySelectorAll('[data-group]').forEach(b=>b.onclick=()=>navigate(six(Number(b.dataset.group))));
 window.addEventListener('hashchange',()=>start(fromHash()));
 start(fromHash(),false);
 $('desk').hidden=false;
})();
