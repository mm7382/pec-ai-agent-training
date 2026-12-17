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
  style.textContent += "\n.future-lab-header .lab-portfolio-dropdown .lab-portfolio-options {\n  width:min(35rem, calc(100vw - 2rem));\n  max-width:calc(100vw - 2rem);\n  max-height:min(65dvh,31rem);\n  overflow:auto;\n  padding:12px;\n  color:#fff1d4;\n  background:linear-gradient(#6c2329,#391419);\n  border:1px solid #c89955;\n  box-shadow:0 13px 33px #0b0608b3;\n}\n.future-lab-header .lab-portfolio-dropdown[open] .lab-portfolio-options {\n  display:grid;\n  grid-template-columns:repeat(2,minmax(0,1fr));\n  gap:10px;\n}\n.future-lab-header .lab-portfolio-options .lab-portfolio-category {\n  padding:6px;\n  border:1px solid #b7774966;\n  border-radius:5px;\n  background:#38121780;\n}\n.future-lab-header .lab-portfolio-category p {\n  color:#ffe3a8;\n  display:flex;\n  align-items:center;\n  gap:9px;\n  font-weight:750;\n  margin:0 0 4px;\n}\n.future-lab-header .lab-portfolio-category img {width:42px;height:42px;object-fit:cover;border:1px solid #dbb578;border-radius:4px}\n.future-lab-header .lab-portfolio-category ul {list-style:none;padding:0;margin:0}\n.future-lab-header .lab-portfolio-options a {white-space:normal;line-height:1.3}\n.future-lab-header .lab-portfolio-overview {grid-column:1/-1;border-top:1px solid #c89955;padding-top:5px}\n.future-lab-header .lab-portfolio-overview a {justify-content:center;color:#ffe3a8}\nbody.home-issue:has(.lab-portfolio-dropdown[open]) main {filter:brightness(.56);pointer-events:none}\n@media(max-width:620px){\n  .future-lab-header .lab-portfolio-dropdown .lab-portfolio-options {width:auto;max-width:100%;padding:8px;gap:6px}\n  .future-lab-header .lab-portfolio-category p {font-size:.83rem;gap:5px;overflow-wrap:anywhere}\n  .future-lab-header .lab-portfolio-category img {width:30px;height:30px}\n}\n";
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
   const list=document.createElement('ul');
   list.className='lab-nav-options';
   details.append(summary,list);
   nav.append(details);
   const batches = [[list, group.items]];
   if (group.sections) {
    details.classList.add('lab-portfolio-dropdown');
    list.classList.add('lab-portfolio-options');
    const overview = document.createElement('li');
    overview.className = 'lab-portfolio-overview';
    list.append(overview);
    batches.length = 0;
    for (const category of group.sections) {
     const entry = document.createElement('li');
     entry.className = 'lab-portfolio-category';
     const heading = document.createElement('p');
     const picture = document.createElement('img');
     const title = document.createElement('span');
     picture.src = base + category.image;
     picture.alt = '';
     picture.width = 42;
     picture.height = 42;
     picture.loading = 'lazy';
     texts.push([title, ...category.label]);
     heading.append(picture, title);
     const sublist = document.createElement('ul');
     sublist.setAttribute('aria-label', category.label[0]);
     listLabels.push([sublist, ...category.label]);
     entry.append(heading, sublist);
     list.insertBefore(entry, overview);
     batches.push([sublist, category.items]);
    }
    batches.push([overview, group.items]);
   }
   for (const [destination, items] of batches) for(const [zh,en,path,englishPath,date,feed] of items){
    const option=destination.classList.contains('lab-portfolio-overview') ? destination : document.createElement('li');
    const link=document.createElement('a');
    registerLink(link,zh,en,path,englishPath);
    if(zh==='回來以後')link.dataset.returningLink='';
    if(path===page||(path.endsWith('/')&&path+'index.html'===page))link.setAttribute('aria-current','page');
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

