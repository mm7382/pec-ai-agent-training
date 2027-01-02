/* Future Lab’s shared bilingual navigation. */
(()=>{
 'use strict';
 function addLabNavigation(){
  const header=document.querySelector('header.lab-header');
  const previous=header?.querySelector(':scope > nav:not([data-language-control])');
  if(!previous||header.classList.contains('future-lab-header'))return;
  const base='/pec-ai-agent-training/';
  const pagePath=location.pathname;
  const page=pagePath.slice(base.length)||'index.html';
  const groups=[{"title":["作品集","Portfolio"],"pages":["works.html","connector-offset-clearance-calculator.html","uwb-lab/","uwb-lab/index.html","wifi-lab/","wifi-lab/index.html","journal-one-message.html","journal-one-message-en.html","christmas-letter/","christmas-letter/index.html","worlds.html","yijian-app.html","ziwei-app.html","costume.html","cable-drawing/","cable-drawing/index.html"],"items":[["查看全部作品","View all projects","works.html"]],"sections":[{"label":["故事與影像","Stories & Film"],"image":"assets/letters/bridge.webp","items":[["回來以後","Upon Returning","https://mm7382.github.io/future-world/",null,"2026-11-30"],["聖誕襪裡的信","A Letter in the Stocking","christmas-letter/",null,"2026-12-03"],["古裝留影","Period Costume Portraits","costume.html"]]},{"label":["AI 互動","Interactive AI"],"image":"assets/letters/lucy-2150.webp","items":[["你是哪一種未來人？","What kind of future human are you?","journal-one-message.html","journal-one-message-en.html","2026-12-15"],["AI 世界","AI Worlds","worlds.html"]]},{"label":["工程工具","Engineering Tools"],"image":"assets/learning/sculta/tray-isometric.png","items":[["3D 接頭試裝台","3D Connector Lab","connector-offset-clearance-calculator.html",null,"2026-12-15"],["Wi-Fi 放哪裡最好？","Wi-Fi Lab","wifi-lab/",null,"2026-12-16"],["波形製造所","Pulse Studio","uwb-lab/",null,"2026-12-15"],["線材圖面產生工具","Cable Drawing Tool","cable-drawing/"]]},{"label":["App Store 下載","App Store Downloads"],"image":"assets/campaign/ziwei-chart-real.webp","items":[["易見","YiJian","https://apps.apple.com/tw/app/id6816324095","https://apps.apple.com/us/app/id6816324095"],["時來・紫微","Shilai Zi Wei","https://apps.apple.com/tw/app/id6821574290","https://apps.apple.com/us/app/id6821574290"]]}]},{"title":["教學分享","Learning Resources"],"pages":["learning.html","tutorial-library.html"],"items":[["資源總覽","Learning overview","learning.html"],["最新教材","Latest lessons","learning.html#reading-latest"],["教材目錄","Lesson catalog","learning.html#reading-catalog"],["AI 學習雷達","AI Learning Radar","learning.html#learningRadar",null,"2026-12-02","ai-agent-daily.json"]]},{"title":["學習日誌","Learning Journal"],"pages":["journal.html"],"items":[["日誌總覽","Journal overview","journal.html"],["全部文章","All articles","journal.html#topic-all",null,"2026-11-30","journal.html"],["人與 AI","People & AI","journal.html#topic-people"],["未來科技","Future Tech","journal.html#topic-future"],["工程現場","Engineering in Practice","journal.html#topic-engineering"],["創作幕後","Behind the Scenes","journal.html#topic-making"]]},{"title":["關於本站","About this site"],"pages":["about.html","privacy.html"],"items":[["本站介紹","About Future Lab","about.html"],["隱私說明","Privacy","privacy.html"]]},{"title":["技術合作","Technical Collaboration"],"pages":["services.html"],"items":[["合作介紹","Collaboration overview","services.html"],["聯絡方式","Contact","services.html#project-contact"]]}];
  const activeLink=previous.querySelector('a[aria-current]');
  const activePage=activeLink ? new URL(activeLink.href).pathname.slice(base.length) : page;
  const style=document.createElement('style');
  style.textContent=".lab-header.future-lab-header {\n  position:relative; z-index:3; isolation:isolate; display:grid;\n  grid-template-columns:minmax(0,1fr) auto; align-items:center; gap:.75rem 1rem;\n  padding:1rem 4vw; background:#0c141f !important; color:#f6e9d5 !important;\n  border-bottom:1px solid #755b38 !important; overflow:visible;\n}\n.future-lab-header > .lab-brand {grid-column:1;grid-row:1;color:inherit;text-decoration:none;}\n.future-lab-header > .site-language-bar {\n  grid-column:2;grid-row:1;justify-self:end;color:inherit;background:transparent;\n}\nheader.lab-header.future-lab-header > .site-language-bar button[aria-pressed=true] {background:#ead5ac;color:#0c141f;}\nheader.lab-header.future-lab-header > .lab-main-nav {\n  grid-column:1/-1;grid-row:2;position:relative;display:flex;align-items:center;\n  flex-wrap:wrap;min-width:0;gap:.25rem 1.35rem;\n}\n.future-lab-header .lab-main-nav :is(a,summary) {\n  color:inherit;font-size:.86rem;font-weight:550;line-height:1.5;text-decoration:none;\n}\n.future-lab-header .lab-main-nav :is(a,summary):is(:hover,[aria-current]) {\n  color:#ecc989;text-decoration:underline;text-underline-offset:.25em;\n}\n.future-lab-header .lab-main-nav .lab-nav-search {\n  display:inline-flex;align-items:center;min-height:36px;gap:.36rem;\n}\n.future-lab-header .lab-main-nav .lab-nav-subscribe { display:inline-flex;align-items:center;min-height:36px;padding-inline:.65rem;border:1px solid #a58b5d;border-radius:.2rem;color:#f3d9a9; }\n.future-lab-header .lab-main-nav .lab-nav-subscribe:hover {background:#233044;}\n.future-lab-header .lab-nav-search::before {content:\"\";width:.58em;height:.58em;border:1px solid currentColor;border-radius:50%;box-shadow:.2em .25em 0 -.16em currentColor;margin-inline-end:.15em;}\n.future-lab-header .lab-nav-dropdown {position:relative;}\n.future-lab-header .lab-nav-dropdown summary {\n  display:flex;align-items:center;gap:.35rem;min-height:36px;cursor:pointer;list-style:none;\n}\n.future-lab-header .lab-nav-dropdown summary::-webkit-details-marker {display:none;}\n.future-lab-header .lab-nav-dropdown[open] summary {color:#ecc989;}\n.future-lab-header .lab-nav-options {\n  position:absolute;inset-block-start:100%;inset-inline-start:0;z-index:1;\n  width:max-content;min-width:12rem;max-width:min(19rem, 90vw);max-height:65vh;overflow-y:auto;margin:0;padding:.35rem;\n  list-style:none;background:#0c141f;border:1px solid #a58b5d;border-radius:.45rem;\n  box-shadow:0 .5rem 1.25rem #0007;\n}\n.future-lab-header .lab-nav-dropdown:nth-last-child(3) .lab-nav-options {inset-inline:auto 0;}\n.future-lab-header .lab-main-nav .lab-nav-options a {\n  font-size:.81rem;\n  display:flex;align-items:center;gap:.4rem;min-height:40px;padding:.2rem .65rem;border-radius:.25rem;\n}\n.future-lab-header .lab-nav-options a:is(:hover,:focus-visible) {background:#1d2a39;}\n.future-lab-header :is(a,summary,button):focus-visible {outline:2px solid #ecc989;outline-offset:2px;}\n.future-lab-header .lab-work-update {color:#ff8f91;font-size:.55rem;font-weight:700;white-space:nowrap;}\n.future-lab-header summary .lab-work-update {align-self:flex-start;}\nbody.journal-page:has(.future-lab-header) :is(.journal-press-index,.journal-contents > details:not([open])) {display:none;}\n@media(max-width:900px){\n  .future-lab-header .lab-nav-dropdown {position:static;}\n  .future-lab-header .lab-nav-dropdown .lab-nav-options {inset-inline-start:0;inset-inline-end:auto;}\n}\n@media(max-width:620px){\n  .lab-header.future-lab-header {padding:.65rem .85rem;gap:.45rem .65rem;}\n  header.lab-header.future-lab-header > .lab-main-nav {gap:.15rem .75rem;}\n  .future-lab-header .lab-main-nav :is(a,summary) {font-size:.82rem;}\n  .future-lab-header .lab-main-nav .lab-nav-options a {font-size:.78rem;}\n  .future-lab-header .lab-nav-dropdown .lab-nav-options {width:auto;max-width:none;inset-inline:0;}\n  .future-lab-header .lab-nav-dropdown summary,.future-lab-header .lab-main-nav .lab-nav-options a,.future-lab-header .lab-main-nav :is(.lab-nav-search,.lab-nav-subscribe) {min-height:44px;}\n}";
  style.textContent += `/* One portfolio, with a category rail and a shared film marquee. */
html body header.lab-header.future-lab-header .lab-portfolio-dropdown #fl-gallery {
  width:min(720px,calc(100vw - 36px)) !important;min-width:0!important;max-width:calc(100vw - 26px)!important;
  max-height:min(80vh,calc(100dvh - 125px));overflow:auto;overscroll-behavior:contain;
  grid-template-columns:30% minmax(0,1fr);grid-template-rows:auto auto 1fr auto;
  transform:translateX(var(--gallery-x,0px));inset-block-start:var(--gallery-y,100%)!important;
  gap:0;margin:0;padding:0;background:#fff9ed!important;color:#402122!important;
  border:1px solid #bb925d;border-radius:8px;box-shadow:0 18px 45px #19090466;
  text-align:left;white-space:normal;box-sizing:border-box;
}
.lab-portfolio-dropdown[open] #fl-gallery {display:grid!important}
#fl-gallery *,#fl-gallery *::before,#fl-gallery *::after {box-sizing:border-box}
#fl-gallery [hidden]{display:none!important}
#fl-gallery button {cursor:pointer;margin:0;border:none;box-shadow:none;font:inherit;text-align:start;text-transform:none;letter-spacing:normal;min-width:0}
#fl-gallery .fl-rail {
  grid-area:1/1/5/2;padding:26px 13px 100px;
  background:linear-gradient(#390c14 0%,#390c14 57%,#390c14cf 71%,transparent 87%),url("/pec-ai-agent-training/assets/campaign/ram-night-2027.webp") center bottom/198% auto no-repeat #390c14;
}
#fl-gallery .fl-year{display:block;margin:0 0 6px 12px;font:600 13px/1.3 Georgia,serif;color:#f7ce84;letter-spacing:.09em}
#fl-gallery .fl-rail strong{margin-bottom:10px}
@media(max-width:700px){
 #fl-gallery .fl-year{margin:0;text-align:center;padding:4px}

}
#fl-gallery .fl-rail strong {display:block;font:700 30px/1.22 Georgia,"Songti TC",serif;color:#fff5dd;letter-spacing:.06em;margin:0 0 22px 12px}
#fl-gallery [role=tab] {width:100%;display:flex;align-items:center;justify-content:space-between;gap:6px;min-height:50px;background:none;padding:10px 12px;color:#fff7e6;font:650 16px/1.3 -apple-system,"PingFang TC",sans-serif;white-space:normal;border-radius:3px}
#fl-gallery [role=tab]:hover {background:#345749;color:#fff7dc}
#fl-gallery [role=tab][aria-selected=true] {background:#f3d397;color:#391b12}
#fl-gallery [role=tab][aria-selected=true]::after {content:"›";font:24px/1 Georgia,serif}
#fl-gallery button:focus-visible {outline:3px solid #ffce69!important;outline-offset:-4px}
#fl-gallery [role=tab][aria-selected=true]:focus-visible {outline-color:#632431!important}
#fl-gallery .fl-feature {
  grid-area:1/2;isolation:isolate;position:relative;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;
  width:100%;min-height:206px;gap:9px;padding:20px 5%;background:#231312;overflow:hidden;
  color:#fff7de;border-radius:0;white-space:normal;
}
#fl-gallery .fl-feature img {position:absolute;inset:0 0 0 auto;z-index:-2;width:78%;height:100%;object-fit:cover;object-position:var(--crop,50% 48%);border:none;border-radius:0}
#fl-gallery .fl-feature::before {position:absolute;inset:0;content:"";background:linear-gradient(90deg,#200f0fff 15%,#200e0fcd 34%,#1c0c0e40 69%,transparent 86%);z-index:-1}
#fl-gallery .fl-feature strong {max-width:69%;text-wrap:balance;font:700 28px/1.23 Georgia,"Songti TC",serif;color:inherit;text-shadow:0 1px 5px #12090b}
#fl-gallery .fl-feature small {font-size:13px;font-weight:650;color:#ffda9b;letter-spacing:.08em}
#fl-gallery .fl-feature span {font-size:15px;color:#fff1ce;font-weight:700;border-bottom:1px solid #ddb370;padding-bottom:4px}
#fl-gallery .lab-portfolio-category {grid-area:2/2;background:transparent!important;margin:0;padding:10px 12px 6px;list-style:none;border:0}
#fl-gallery .lab-portfolio-category li {list-style:none;margin:0;padding:0}
#fl-gallery .lab-portfolio-category li+li {margin-top:3px}
html body header.lab-header.future-lab-header .lab-main-nav #fl-gallery a {
  display:flex;align-items:center;justify-content:flex-start;min-height:54px;gap:12px;line-height:1.3;padding:5px 12px;
  font:650 16px/1.3 -apple-system,"PingFang TC",sans-serif;white-space:normal;text-decoration:none;border:0;
}
#fl-gallery .fl-machine{display:flex;align-items:center;gap:12px;padding:5px 12px;min-height:54px;color:#43201b;font:650 16px/1.3 -apple-system,"PingFang TC",sans-serif}
#fl-gallery .fl-machine small{display:block;font:500 13px/1.4 -apple-system,sans-serif;color:#775448}
#fl-gallery .fl-model-art{width:74px;height:44px;flex:none;border-radius:3px;background:url("/pec-ai-agent-training/assets/ipc-exhibition.webp") var(--model) var(--height) / 300% auto no-repeat #351916}
#fl-gallery .art-slot{--model:0%;--height:35%}
#fl-gallery .art-robot{--model:50%;--height:14%}
#fl-gallery .art-ev{--model:100%;--height:83%}
#fl-gallery .art-server,#fl-gallery .art-glasses{background-image:url("/pec-ai-agent-training/assets/ipc-exhibition-five.jpg");background-size:594.8% auto;background-position:var(--thumb-x) 73.85%}
#fl-gallery .art-server{--thumb-x:72.35%}
#fl-gallery .art-glasses{--thumb-x:94.58%}
#fl-gallery .art-exo{background:url("/pec-ai-agent-training/assets/journal/exoskeleton-human-limits/cover.webp") center 45%/cover no-repeat #351916}
#fl-gallery .art-projection{display:grid;place-items:center;background:linear-gradient(135deg,#1d1a2a,#422c20);color:#f9dba0;font:700 10px/1.2 system-ui;letter-spacing:.06em}
#fl-gallery .fl-machine>div{min-width:0;overflow-wrap:anywhere}

@media(max-width:700px){
 #fl-gallery .fl-machine{padding:5px 8px;gap:7px;font-size:15px}
 #fl-gallery .fl-studio{grid-column:1/-1}
}
#fl-gallery a img {flex:none;width:74px;height:44px;border-radius:3px;object-fit:cover;background:#eadcc7;object-position:var(--crop,center);border:none}
#fl-gallery a::after {content:"→";position:static;display:inline-block;flex:none;margin-inline-start:auto;font:normal 20px/1 Georgia;color:inherit}
#fl-gallery .lab-portfolio-overview {grid-area:4/2;border-top:1px solid #d8bd93;margin:0 12px;padding:0}
html body header.lab-header.future-lab-header .lab-main-nav #fl-gallery .lab-portfolio-overview a {justify-content:center;min-height:46px;font-size:15px}
#fl-gallery .lab-portfolio-overview a::after {margin:0}
body.home-issue:has(.lab-portfolio-dropdown[open]) main {filter:brightness(.56);pointer-events:none}
@media(max-width:900px){
 html body.home-issue header.lab-header.future-lab-header.street-header > nav.lab-main-nav {grid-column:1/-1!important;width:100%}
 html body header.lab-header.future-lab-header .lab-portfolio-dropdown #fl-gallery {inset-inline:0;margin-inline:auto}
}
@media(max-width:700px){
 html body header.lab-header.future-lab-header .lab-portfolio-dropdown #fl-gallery {
  grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto auto auto;
  width:calc(100vw - 24px)!important;max-width:calc(100vw - 24px)!important;max-height:min(78dvh,580px);
 }
 #fl-gallery .fl-rail {grid-area:1/1;padding:6px;background:linear-gradient(#340611ad,#340611d9),url("/pec-ai-agent-training/assets/campaign/ram-night-2027.webp") center bottom/135% auto no-repeat #390c14}
 #fl-gallery .fl-rail strong {display:none}
 #fl-gallery [role=tablist] {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2px}
 #fl-gallery [role=tab] {justify-content:center;line-height:1.2;font-size:14px;min-height:44px;padding:4px;text-align:center;text-wrap:balance}
 #fl-gallery [role=tab][aria-selected=true]::after {display:none}
 #fl-gallery .fl-feature {grid-area:2/1;min-height:clamp(142px,42vw,190px);gap:6px;padding:12px 5%}
 #fl-gallery .fl-feature strong {font-size:clamp(20px,5.4vw,26px);max-width:74%}
 #fl-gallery .fl-feature span {font-size:14px}
 #fl-gallery .fl-feature img {width:86%}
 #fl-gallery .lab-portfolio-category {grid-area:3/1;padding:7px}
 html body header.lab-header.future-lab-header .lab-main-nav #fl-gallery a {gap:7px;font-size:15px;padding:5px 8px;min-height:48px}
 #fl-gallery a img {width:52px;height:36px}
 #fl-gallery .lab-portfolio-overview {grid-area:4/1}
}
@media(max-height:620px){#fl-gallery .fl-feature {min-height:126px}#fl-gallery .fl-rail {padding-bottom:8px}}
`;
  style.textContent += "\n/* Keep foreground and background paired across light and dark page headers. */\nhtml body header.lab-header.future-lab-header .lab-main-nav .lab-portfolio-dropdown .lab-portfolio-options {\n  background:#fcf4e5 !important;color:#402122 !important;\n}\nhtml body .future-lab-header .lab-portfolio-options .lab-portfolio-category {\n  background:#fffaf1 !important;border-color:#d7c29f;\n}\nhtml body .future-lab-header .lab-portfolio-category p,\nhtml body .future-lab-header .lab-portfolio-category p span {color:#5a1826 !important}\nhtml body header.lab-header.future-lab-header .lab-main-nav .lab-portfolio-options a {\n  color:#402122 !important;background:transparent !important;\n}\nhtml body header.lab-header.future-lab-header .lab-main-nav .lab-nav-options a:is(:hover,:focus-visible,:active,[aria-current=\"page\"]) {\n  background:#103f36 !important;color:#fff9e9 !important;\n  text-decoration:none !important;box-shadow:inset 4px 0 #e3b352;\n}\nhtml body header.lab-header.future-lab-header .lab-main-nav .lab-nav-options a:focus-visible {\n  outline:2px solid #ffcf6d !important;outline-offset:-3px;\n}\nhtml body header.lab-header.future-lab-header .lab-main-nav .lab-nav-options a:is(:hover,:focus-visible,:active,[aria-current=\"page\"]) > span {\n  color:#fff9e9 !important;text-decoration:none !important;\n}\nhtml body header.lab-header.future-lab-header .lab-main-nav .lab-nav-options a .lab-work-update:not([hidden]) {\n  color:#651321 !important;background:#ffe29d !important;font-size:.68rem;line-height:1.35;padding:.12em .38em;border-radius:3px;\n}\nhtml body .future-lab-header .lab-nav-options a ::selection {background:#ffdb82;color:#251814}\n";
  document.head.append(style);
  const nav=document.createElement('nav');
  nav.className='lab-main-nav';
  nav.dataset.userContent='';
  const home=document.createElement('a');
  nav.append(home);
  if(activePage==='index.html')home.setAttribute('aria-current','page');
  const texts=[];
  const listLabels=[];
  const links=[];
  const badges=[];
  function addBadge(parent){
   const badge=document.createElement('span');
   badge.className='lab-work-update';
   badge.hidden=true;
   parent.append(badge);
   badges.push(badge);
   return badge;
  }
  function registerLink(link,zh,en,path,englishPath){
   const label=document.createElement('span');
   link.append(label);
   texts.push([label,zh,en]);
   links.push([link,path,englishPath]);
   link.href=new URL(path,new URL(base,location.origin)).href;
  }
  registerLink(home,'首頁','Home','index.html');
  const now=Date.now();
  const newBadgeDays=7;
  const isRecent=(date)=>{
   if(!date)return false;
   const age=now-Date.parse(date.length===10?date+'T00:00:00+08:00':date);
   return age>=0&&age<newBadgeDays*86400000;
  };
  // Artwork is keyed by destination so a reordered list cannot show the wrong cover.
  const galleryArt = {
   'https://mm7382.github.io/future-world/':['assets/letters/bridge.webp','互動小說','Interactive novel','開始閱讀','Read the story','68% 50%'],
   'christmas-letter/':['christmas-letter/cover.webp','平安夜短片','Christmas Eve short','播放完整版','Watch the film'],
   'costume.html':['assets/campaign/costume.webp','影像作品','Portraits','欣賞造型','View portraits'],
   'journal-one-message.html':['assets/letters/lucy-2150.webp','七題人格測驗','Personality quiz','開始測驗','Take the quiz','50% 43%'],
   'worlds.html':['assets/campaign/eden.webp','模擬世界','Simulation','探索世界','Explore worlds'],
   'connector-offset-clearance-calculator.html':['fit-studio/cover.svg','互動實驗','Interactive lab','立即試裝','Try a fit'],
   'wifi-lab/':['wifi-lab/cover.webp','無線網路實驗','Wireless lab','測試訊號','Test the signal'],
   'uwb-lab/':['uwb-lab/pulse-scope.svg','互動實驗','Interactive lab','調整波形','Shape a pulse'],
   'cable-drawing/':['cable-drawing/cover.webp','工程繪圖','Engineering','查看作品','View project','75% 32%'],
   'https://apps.apple.com/tw/app/id6816324095':['assets/campaign/yijian-v107-monthly.webp','易經入門','I Ching','前往 App Store','Open App Store','50% 24%'],
   'https://apps.apple.com/tw/app/id6821574290':['assets/campaign/ziwei-v105-annual.webp','紫微斗數','Zi Wei','前往 App Store','Open App Store','50% 36%']
  };
  let syncGallery;
  function buildGallery(list,group,batches,details) {
   const el=(tag,cls,parent)=>{
    const node=document.createElement(tag);
    node.className=cls;parent.append(node);return node;
   };
   details.classList.add('lab-portfolio-dropdown');
   list.classList.add('lab-portfolio-options');
   list.id='fl-gallery';
   const rail=el('div','fl-rail',list);
   texts.push([el('div','fl-year',rail),'2027 ✦ 丁未羊年','2027 ✦ Year of the Ram']);
   texts.push([el('strong','',rail),...group.title]);
   const studio=document.createElement('a');
   registerLink(studio,'工業電腦設計室','IPC Design Studio','ipc-exhibition.html');
   if(page==='ipc-exhibition.html')studio.setAttribute('aria-current','page');
   const tabs=el('div','',rail);
   tabs.setAttribute('role','tablist');listLabels.push([tabs,...group.title]);
   const feature=el('button','fl-feature',list);
   feature.type='button';
   const cover=el('img','',feature);cover.alt='';
   const genre=el('small','',feature);
   const title=el('strong','',feature);
   const action=el('span','',feature);
   const sections=[],records=new Map();
   let current,selected,english=false;
   function show(record){
    if(!record)return;
    current=record;
    const {link,art}=record;
    const [src,zh,en,go,goEn,crop]=art;
    if(cover.getAttribute('src')!==base+src)cover.src=base+src;
    cover.style.setProperty('--crop',crop||'center');
    title.textContent=link.querySelector("span").textContent;
    genre.textContent=english?en:zh;
    action.textContent=(english?goEn:go)+'  →';
   }
   const studioFeature={link:studio,art:['assets/ipc-exhibition.webp','研發焦點','Design spotlight','進入展廳','Enter the gallery','50% 28%']};

   feature.addEventListener('click',()=>current?.link.click());
   function activate(index,focus=false){
    const section=sections[index];
    sections.forEach(({tab,panel},i)=>{
     tab.setAttribute('aria-selected',String(i===index));
     tab.tabIndex=i===index?0:-1;
     panel.hidden=i!==index;
    });
    if(selected!==section){
     selected=section;
     for(const image of section.panel.querySelectorAll('img:not([src])'))image.src=image.dataset.src;
     const first=section.panel.querySelector('[aria-current="page"]')||
      section.panel.querySelector('[data-film]')||section.panel.querySelector('a');
     show(index===0?studioFeature:records.get(first));
    }
    if(focus)section.tab.focus();
   }
   batches.length=0;
   const studioCategory={label:['工業電腦設計室','IPC Design Studio']};
   [studioCategory,...group.sections].forEach((category,index)=>{
    const tab=el('button','',tabs);
    tab.type='button';tab.id='fl-tab-'+index;
    tab.setAttribute('role','tab');texts.push([tab,...category.label]);
    const panel=el('ul','lab-portfolio-category',list);
    panel.id='fl-group-'+index;panel.hidden=true;
    panel.setAttribute('role','tabpanel');
    panel.setAttribute('aria-labelledby',tab.id);
    tab.setAttribute('aria-controls',panel.id);
    sections.push({tab,panel});
    if(category===studioCategory){
     tab.classList.add('fl-studio');
     const models=[
      ['拉霸機','Slot cabinet','可試用 · 3D 導覽','Open now · 3D tour','ipc-design-studio.html?tour=1',null,'slot'],
      ['人形機器人','Humanoid robot','可試用 · 3D 拆解','Open now · 3D teardown','/work/optimus-3d.html?lang=zh-Hant','/work/optimus-3d.html?lang=en','robot'],
      ['外骨骼機器人','Exoskeleton robot','研究中 · 研究介紹','In research · Read the introduction','ipc-exhibition.html#exoskeleton',null,'exo'],
      ['電動車','Electric vehicle','可試用 · 互動預覽','Open now · Interactive preview','/work/ev-design-studio.html?lang=zh-Hant','/work/ev-design-studio.html?lang=en','ev'],
      ['AI 伺服器','AI server','可試用 · 開發預覽','Open now · Development preview','ipc-exhibition.html#ai-server',null,'server'],
      ['智慧眼鏡','Smart glasses','可試用 · 開發預覽','Open now · Development preview','ipc-exhibition.html#smart-glasses',null,'glasses'],
      ['3D 立體投影','3D volumetric display','可試用 · 研究預覽','Open now · Research preview','ipc-exhibition.html#volumetric-projection',null,'projection']
     ];
     models.forEach(([zh,en,status,statusEn,path,englishPath,art])=>{
      const row=el('a','fl-machine',el('li','',panel));
      links.push([row,path,englishPath]);
      const image=el('span','fl-model-art art-'+art,row);
      image.setAttribute('aria-hidden','true');
      if(art==='projection')image.textContent='RGB · 3D';
      const copy=el('div','',row);
      texts.push([el('span','',copy),zh,en],[el('small','',copy),status,statusEn]);
     });
    }else batches.push([panel,category.items,category.image]);
    tab.addEventListener('click',()=>activate(index));
    tab.addEventListener('keydown',event=>{
     const next={ArrowUp:index-1,ArrowLeft:index-1,ArrowDown:index+1,ArrowRight:index+1,Home:0,End:sections.length-1}[event.key];
     if(next===undefined)return;
     event.preventDefault();activate((next+sections.length)%sections.length,true);
    });
   });
   batches.push([el('div','lab-portfolio-overview',list),group.items]);
   const compact=matchMedia('(max-width:700px)');
   const orientation=()=>tabs.setAttribute('aria-orientation',compact.matches?'horizontal':'vertical');
   orientation();compact.addEventListener('change',orientation);
   syncGallery=isEnglish=>{english=isEnglish;if(current)show(current);if(details.open)requestAnimationFrame(placeGallery)};
   function placeGallery(){
    if(!details.open||!list.offsetParent)return;
    list.style.removeProperty('--gallery-x');
    list.style.removeProperty('--gallery-y');
    const rect=list.getBoundingClientRect();
    const vw=document.documentElement.clientWidth;
    const x=vw<=900?(vw-rect.width)/2:Math.max(10,Math.min(rect.left,vw-rect.width-10));
    list.style.setProperty('--gallery-x',(x-rect.left)+'px');
    if(vw<=900){
     const bottom=details.querySelector('summary').getBoundingClientRect().bottom;
     list.style.setProperty('--gallery-y',(bottom-list.offsetParent.getBoundingClientRect().top+3)+'px');
    }
   }
   window.addEventListener('resize',placeGallery);
   details.addEventListener('toggle',()=>{
    if(!details.open)return;
    activate(0);
    show(studioFeature);
    list.scrollTop=0;
    placeGallery();
   });
   return (link,path,fallback)=>{
    const art=galleryArt[path]||[fallback,'作品','Project','查看作品','View project'];
    const image=document.createElement('img');
    image.alt='';image.dataset.src=base+art[0];
    image.style.setProperty('--crop',art[5]||'center');
    link.firstElementChild.before(image);
    if(path==='christmas-letter/')link.dataset.film='';
    const record={link,art};records.set(link,record);
    link.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse')show(record)});
    link.addEventListener('focus',()=>show(record));
   };
  }
  for(const group of groups){
   const details=document.createElement('details');
   details.className='lab-nav-dropdown';
   const summary=document.createElement('summary');
   const label=document.createElement('span');
   summary.append(label);
   texts.push([label,...group.title]);
   const sectionBadge=addBadge(summary);
   if(group.pages.includes(activePage)||group.pages.includes(page)||group.pages[0]==='journal.html'&&page.startsWith('journal-')&&!/^journal-one-message(-en)?\.html$/.test(page)){
    summary.setAttribute('aria-current','location');
   }
   const list=document.createElement(group.sections?'div':'ul');
   list.className='lab-nav-options';
   details.append(summary,list);
   nav.append(details);
   const batches = [[list, group.items]];
   const addPreview=group.sections?buildGallery(list,group,batches,details):null;
   for (const [destination, items, fallback] of batches) for(const [zh,en,path,englishPath,date,feed] of items){
    const option=destination.classList.contains('lab-portfolio-overview') ? destination : document.createElement('li');
    const link=document.createElement('a');
    registerLink(link,zh,en,path,englishPath);
    if(zh==='回來以後')link.dataset.returningLink='';
    if(englishPath===page||path===page||(path.endsWith('/')&&path+'index.html'===page))link.setAttribute('aria-current','page');
    if(fallback)addPreview(link,path,fallback);
    option.append(link);
    if(option!==destination)destination.append(option);
    if(!date)continue;
    const badge=addBadge(link);
    const showUpdate=()=>{sectionBadge.hidden=false;badge.hidden=false;};
    if(isRecent(date)){showUpdate();continue;}
    if(!feed)continue;
    fetch(base+feed).then(response=>{
     if(!response.ok)return;
     if(feed.endsWith('.json'))return response.json().then(data=>{
      if(isRecent(data.updatedAt)||isRecent(data.generatedAt))showUpdate();
     });
     return response.text().then(html=>{
      const entries=new DOMParser().parseFromString(html,'text/html').querySelectorAll('main time[datetime]');
      if([...entries].some(entry=>isRecent(entry.dateTime)))showUpdate();
     });
    }).catch(()=>{});
   }
  }
  const search=document.createElement('a');
  search.className='lab-nav-search';
  nav.append(search);
  registerLink(search,'全站搜尋','Search','search.html');
  if(page==='search.html')search.setAttribute('aria-current','page');
  const subscribe=document.createElement('a');
  subscribe.className='lab-nav-subscribe';
  nav.append(subscribe);
  registerLink(subscribe,'訂閱日誌','Journal updates','journal.html#subscribe');
  function renderLanguage(){
   const language=window.SiteLanguage?.language||new URLSearchParams(location.search).get('lang')||document.documentElement.lang;
   const english=/^en/i.test(language);
   nav.setAttribute('aria-label',english?'Main navigation':'主要分頁');
   for(const [element,zh,en] of texts)element.textContent=english?en:zh;
   for(const [element,zh,en] of listLabels)element.setAttribute('aria-label',english?en:zh);
   syncGallery?.(english);
   for(const badge of badges){
    badge.textContent=english?'New':'新';
    badge.title=english?`Updated in the past ${newBadgeDays} days`:`近 ${newBadgeDays} 天有更新`;
   }
   for(const [link,path,englishPath] of links){
    const url=new URL(english&&englishPath?englishPath:path,new URL(base,location.origin));
    if(url.origin===location.origin&&url.pathname.startsWith(base))url.searchParams.set('lang',english?'en':'zh-Hant');
    if(link.href!==url.href)link.href=url.href;
   }
  }
  const closeMenus=(keep)=>{
   for(const menu of nav.querySelectorAll('details[open]'))if(menu!==keep)menu.open=false;
  };
  nav.addEventListener('toggle',event=>{
   if(event.target.matches('details[open]'))closeMenus(event.target);
  },true);
  nav.addEventListener('keydown',event=>{
   if(event.key!=='Escape')return;
   const menu=event.target.closest('details[open]');
   if(!menu)return;
   closeMenus();
   menu.querySelector('summary').focus();
  });
  document.addEventListener('click',event=>{
   if(!nav.contains(event.target)||event.target.closest('a'))closeMenus();
  });
  document.addEventListener('focusin',event=>{
   closeMenus(nav.contains(event.target)?event.target.closest('details'):null);
  });
  renderLanguage();
  previous.replaceWith(nav);
  header.classList.add('future-lab-header');
  document.addEventListener('site-language-change',renderLanguage);
 }

 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addLabNavigation,{once:true});
 else addLabNavigation();
})();

