(() => {
  'use strict';
  const params = new URLSearchParams(location.search);
  const lang = params.get('lang') === 'en' ? 'en' : 'zh-Hant';
  const en = lang === 'en';
  const words = en ? {
    brand:'Future Lab', subscribe:'Get new articles by email', kicker:'Future Lab · Winter Post　 /　SITE SEARCH', heading:'Send me a keyword',
    explore:'Start exploring', film:'A Letter in the Stocking ↗', quiz:'What kind of future human are you? ↗', test:'Am I talking to a human or AI? ↗',
    intro:'Find a past article, or follow an idea from a journal to a project or tutorial.',
    keyword:'Search keyword', submit:'Search', try:'Try:', results:'Search results',
    filter:'Filter by category', all:'All', journal:'Learning Journal', lesson:'Learning Resources',
    work:'Works', site:'Site pages', more:'Show more', placeholder:'Try Christmas, enclosure, or AI Agent',
    idle:'Enter a keyword to get started.', loading:'Loading the search index…',
    error:'Search is temporarily unavailable. You can browse the sections below.',
    empty:q=>`No results for “${q}” in this category. Try another keyword or choose All.`,
    count:(n,q)=>`${n} ${n===1?'result':'results'} for “${q}”`, other:'In Traditional Chinese', first:'BEST MATCH', open:'Open result'
  } : {
    brand:'未來實驗室', subscribe:'新文章寄給我', kicker:'未來實驗室・冬日郵局　 /　全站搜尋', heading:'寄給我一個關鍵字',
    explore:'也可以從這裡開始', film:'聖誕襪裡的信 ↗', quiz:'你是哪一種未來人？ ↗', test:'跟我說話的是人，還是 AI？ ↗',
    intro:'找回想讀的舊文，或從一個關鍵字逛到作品與教學。',
    keyword:'搜尋關鍵字', submit:'搜尋', try:'試試：', results:'搜尋結果',
    filter:'顯示類別', all:'全部', journal:'學習日誌', lesson:'教學分享',
    work:'作品', site:'網站頁面', more:'顯示更多', placeholder:'例如：聖誕、機殼、AI Agent',
    idle:'輸入關鍵字開始搜尋。', loading:'正在載入搜尋索引…',
    error:'暫時無法搜尋。你可以從下方直接逛各分頁。',
    empty:q=>`這個類別沒有符合「${q}」的結果。可以換個關鍵字，或選「全部」。`,
    count:(n,q)=>`找到 ${n} 筆「${q}」相關結果`, other:'英文文章', first:'最相關', open:'打開看看'
  };
  const picks = en ? {christmas:'Christmas',enclosure:'Enclosure',agent:'AI Agent'} :
    {christmas:'聖誕',enclosure:'機殼',agent:'AI Agent'};
  const input = document.querySelector('#query');
  const typeInputs = [...document.querySelectorAll('#types input')];
  const state = () => typeInputs.find(x=>x.checked)?.value || 'all';
  const matches = document.querySelector('#matches');
  const status = document.querySelector('#search-status');
  const more = document.querySelector('#more');
  const discover = document.querySelector('#discover');
  const heading = document.querySelector('#results-heading');
  for(const link of discover.querySelectorAll('[data-story]')){
    link.href = './' + link.dataset.story + (en ? '-en' : '') + '.html?lang=' + lang;
  }
  const PAGE = 16;
  let loaded, limit = PAGE, updateID = 0;
  document.documentElement.lang = lang;
  document.title = en ? 'Search | Future Lab' : '全站搜尋｜未來實驗室';
  document.querySelector('#search-lang').value = lang;
  input.placeholder = words.placeholder;
  for(const el of document.querySelectorAll('[data-i18n]')) el.textContent = words[el.dataset.i18n];
  for(const a of document.querySelectorAll('[data-site-page]')) a.href = `./${a.dataset.sitePage}?lang=${lang}${a.dataset.siteFragment ? '#' + a.dataset.siteFragment : ''}`;
  for(const a of document.querySelectorAll('[data-pick]')){
    a.textContent = picks[a.dataset.pick];
    a.href = '?' + new URLSearchParams({lang, q:a.textContent});
  }
  const switcher = document.querySelector('#lang-switch');
  const otherLang = en ? 'zh-Hant' : 'en';
  switcher.textContent = en ? '繁體中文' : 'English';
  switcher.lang = otherLang;
  switcher.hreflang = otherLang;
  function loc(q, type, language=lang) {
    const parts = new URLSearchParams({lang:language});
    if(q) parts.set('q',q);
    if(type!=='all') parts.set('type',type);
    return '?' + parts;
  }
  function readLocation(){
    const p = new URLSearchParams(location.search);
    input.value = (p.get('q') || '').trim().slice(0,120);
    const selected = typeInputs.find(x=>x.value===p.get('type')) || typeInputs[0];
    selected.checked = true;
  }
  function norm(value) {
    return value.normalize('NFKC').toLowerCase().replace(/\bwi[\s‐‑–-]+fi\b/gu,'wifi').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  }
  function rank(record, q) {
    const query = norm(q), terms = query.split(/\s+/).filter(Boolean);
    if(!terms.length) return 0;
    const primary = record.versions[lang], alternate = record.versions[otherLang];
    const title = norm(primary?.title || alternate?.title || '');
    const alias = norm(record.aliases);
    const summaries = norm([primary?.summary, alternate?.summary, alternate?.title].filter(Boolean).join(' '));
    const detail = norm([primary?.terms,alternate?.terms,primary?.path,alternate?.path].filter(Boolean).join(' '));
    const text = [title,alias,summaries,detail].join(' ');
    if(!terms.every(term=>text.includes(term))) return 0;
    return (title.includes(query)?18:0) + (alias.includes(query)?12:0) + (summaries.includes(query)?8:0)
      + terms.reduce((score,term)=>score+(title.includes(term)?8:alias.includes(term)?5:summaries.includes(term)?3:1),0);
  }
  function renderItem(record, index) {
    const v = record.versions[lang] || record.versions[otherLang];
    const li = document.createElement('li');
    const featured = index === 0;
    li.className = 'result ' + (featured ? 'result-lead ' : '') + 'result-' + record.kind;
    const a = document.createElement('a');
    const url = new URL(v.path,location.href);
    if(url.origin!==location.origin || !/^https?:$/.test(url.protocol)) return li;
    url.searchParams.set('lang',record.versions[lang] ? lang : otherLang);
    a.href = url.href;
    a.className = 'result-link';
    a.setAttribute('aria-labelledby', 'result-title-' + index);
    const visual = document.createElement('div');
    visual.className = 'result-visual';
    visual.setAttribute('aria-hidden','true');
    const number = document.createElement('span');
    number.className = 'result-number';
    number.textContent = String(index + 1).padStart(2,'0');
    visual.append(number);
    const image = v.image || record.versions[otherLang]?.image;
    // Use original article artwork only. A typographic ticket is the fallback.
    if(image && /^[\p{L}\p{N}_.\/-]+\.(?:jpe?g|png|webp|avif)$/iu.test(image) && !image.startsWith('/') && !image.split('/').includes('..') && index < 4){
      const img = document.createElement('img');
      img.src = new URL(image,location.href).href;
      img.alt = '';
      img.loading = featured ? 'eager' : 'lazy';
      img.decoding = 'async';
      img.addEventListener('error',()=>img.remove(),{once:true});
      visual.append(img);
    }
    const body = document.createElement('div');
    body.className = 'result-body';
    const kind = document.createElement('div');
    kind.className = 'result-kind';
    kind.textContent = words[record.kind] + (record.versions[lang] ? '' : ' · '+words.other);
    if(featured){
      const label = document.createElement('span');
      label.className = 'result-pick';
      label.textContent = words.first;
      body.append(label);
    }
    const h = document.createElement('h3');
    h.id = 'result-title-' + index;
    h.lang = record.versions[lang] ? lang : otherLang;
    h.textContent = v.title;
    body.append(kind,h);
    if(v.summary){
      const p = document.createElement('p');
      p.lang = h.lang;
      p.textContent = v.summary;
      body.append(p);
    }
    const arrow = document.createElement('span');
    arrow.className = 'result-arrow';
    arrow.setAttribute('aria-hidden','true');
    arrow.textContent = featured ? words.open + ' ↗' : '↗';
    body.append(arrow);
    a.append(visual,body);
    li.append(a);
    return li;
  }
  async function update(push=false){
    const id = ++updateID;
    const q = input.value.trim().slice(0,120), type = state();
    switcher.href = loc(q,type,otherLang);
    if(push && location.search!==loc(q,type)) history.pushState(null,'',loc(q,type));
    more.hidden = true;
    matches.replaceChildren();
    discover.hidden = Boolean(q);
    heading.textContent = q ? words.results : words.explore;
    if(!q){status.textContent='';return;}
    status.textContent=words.loading;
    if(!loaded) loaded=fetch('./search-index.json').then(r=>{if(!r.ok)throw new Error();return r.json();});
    let records;
    try{records=await loaded;}
    catch{loaded=null;if(id===updateID)status.textContent=words.error;return;}
    if(id!==updateID)return;
    const results = records.filter(r=>type==='all'||r.kind===type)
      .map(r=>({r,score:rank(r,q)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score);
    status.textContent=results.length?words.count(results.length,q):words.empty(q);
    matches.append(...results.slice(0,limit).map((x,index)=>renderItem(x.r,index)));
    more.hidden=results.length<=limit;
  }
  function search(){
    limit=PAGE;
    update(true);
  }
  input.addEventListener('input',()=>{if(!input.value.trim())search()});
  document.querySelector('form').addEventListener('submit',event=>{event.preventDefault();search();});
  document.querySelector('#types').addEventListener('change',search);
  for(const a of document.querySelectorAll('[data-pick]')){
    a.addEventListener('click',event=>{
      if(event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
      event.preventDefault();input.value=a.textContent;
      typeInputs[0].checked=true;search();
    });
  }
  more.addEventListener('click',()=>{
    const old = limit;
    limit+=PAGE;
    update().then(()=>matches.children[old]?.querySelector('a')?.focus());
  });
  addEventListener('popstate',()=>{limit=PAGE;readLocation();update();});
  readLocation();
  update();
})();
