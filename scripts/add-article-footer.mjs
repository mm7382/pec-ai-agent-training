/* Reapply the static reader footer after adding a journal or tutorial.
 * Related reading is deliberately curated, not guessed from titles or dates.
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, relative } from 'node:path/posix';

const lessons = readdirSync('pec-training').filter(f => f.endsWith('.html')).map(f => 'pec-training/' + f);
const journals = readdirSync('.').filter(f => /^journal-.*\.html$/.test(f));
const scope = [...journals, ...lessons];
const scopes = [
  ['j:christmas-letter-behind-scenes','t:christmas-film-workflow','film','j:ai-films-human-stories','t:free-ai-creation-tools-2026'],
  ['j:api-key-security','t:ai-production-readiness','t:mcp-a2a-production-agent-skills','t:agent-harness-reliable-system'],
  ['j:claude-codex-hooks','t:claude-code-hooks-practice','t:claude-codex-cross-review','t:claude-md-agents-md'],
  ['j:answer-machine','j:ai-dopamine','j:turing-test','j:studying-with-lucy'],
  ['j:ai-cell-repair','j:turing-test','j:ai-future-uncertainty','j:is-the-future-written'],
  ['j:sculta-pc-enclosure','t:learn-sculta','t:ai-enclosure-acceptance-workflow','j:ai-schematic-review','j:astra-pcb-layout'],
  ['j:fsd-control','j:xpeng-iron-review','j:agentic-rd-robot-mind','j:ai-future-uncertainty'],
  ['j:ai-world-lab','j:ai-world-lab-adam-eve-day15','j:ai-world-lab-civilization-test','j:ai-world-lab-local-models','j:pyramid-building'],
  ['j:future-world-skybridge','j:ai-world-lab','j:dienach-3906','j:is-the-future-written','j:pyramid-building'],
  ['j:dienach-3906','j:is-the-future-written','j:pyramid-building','j:i-swear-beyond-words'],
  ['j:studying-with-lucy','j:i-swear-beyond-words','j:ai-films-human-stories','j:turing-test'],
  ['j:costume-photo-gemini','j:apps-after-launch','j:ai-films-human-stories','t:free-ai-creation-tools-2026'],
  ['j:ai-task-brief-example','t:ai-enclosure-acceptance-workflow','t:task-definition-brief','t:engineering-prompt-writing'],
  ['j:ai-transformation-lighthouse','j:ai-task-brief-example','j:models-workflow','t:ai-production-readiness','t:ai-agent-engineering-overview'],
  ['j:claude-code-writes-codex-reviews','j:ai-code-review-depth','t:claude-codex-cross-review','t:brownfield-ai-code-sop'],
  ['j:ai-agent-mac-disk-cleanup','j:mcp-server-file-descriptor-leak','j:why-claude-code-felt-dumber','j:where-the-tokens-go','t:context-headroom'],
  ['j:one-brain-many-agents','j:one-brain-many-agents-deep-dive','t:ai-brain-shared-memory-across-agents','t:ai-second-brain-knowledge-base'],
  ['j:one-brain-many-agents-deep-dive','j:pageindex-rag','t:wiki-agent-nightly-maintenance','t:ai-second-brain-knowledge-base'],
  ['j:models-workflow','j:where-the-tokens-go','j:why-claude-code-felt-dumber','t:local-vs-cloud-llm'],
  ['j:ai-agent-explain-like-im-five','t:claude-code-output-style','j:voice-brief-agent','t:task-definition-brief'],
  ['t:christmas-film-workflow','film','j:christmas-letter-behind-scenes','t:free-ai-creation-tools-2026','j:ai-films-human-stories'],
  ['t:learn-sculta','t:ai-enclosure-acceptance-workflow','j:sculta-pc-enclosure'],
  ['t:chatgpt-chrome-browser-workflow','t:human-sop-agentic-workflow','t:task-definition-brief','t:ai-production-readiness'],
];
const pathOf = key => key === 'film' ? 'christmas-letter/index.html' : key.startsWith('j:') ? `journal-${key.slice(2)}.html` : `pec-training/${key.slice(2)}.html`;
const get = f => readFileSync(f, 'utf8');
const htmlLang = s => /<html[^>]*\blang=["']en(?:-[^"']+)?["']/i.test(s) ? 'en' : 'zh-Hant';
const basenameOf = p => p.replace(/-en\.html$/, '.html');
const decode = s => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const escape = s => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const title = f => decode(get(f).match(/<title>\s*([^<]+?)\s*<\/title>/i)?.[1]?.trim() ?? basename(f))
  .replace(/\s*(?:[｜|]|\s[-–—])\s*(?:未來實驗室.*|Future Lab.*|Journal|學習日誌|Michael.*)$/iu, '');

function twin(base, lang) {
  if (base === 'christmas-letter/index.html') return lang === 'en' ? 'christmas-letter/en/index.html' : base;
  if (base === 'journal-ai-agent-mac-disk-cleanup.html') return lang === 'zh-Hant' ? 'journal-ai-agent-mac-disk-cleanup-zh.html' : base;
  const en = base.replace(/\.html$/, '-en.html');
  return lang === 'en' && existsSync(en) ? en : base;
}
function local(linkFrom, linkTo) {
  const fallback = relative(dirname(linkFrom), linkTo);
  return fallback.replace(/(^|\/)index\.html$/, '$1');
}
function matchKey(file) {
  return basenameOf(file.replace(/mac-disk-cleanup-zh\.html$/, 'mac-disk-cleanup.html'));
}
function candidates(file) {
  const groups = scopes.filter(group => group.map(pathOf).includes(matchKey(file)));
  // Keep the two project handoffs first rather than burying them in an earlier, wider topic.
  if (file.includes('christmas-film-workflow')) return ['film','j:christmas-letter-behind-scenes'].map(pathOf);
  if (file.includes('christmas-letter-behind-scenes')) return ['t:christmas-film-workflow','film'].map(pathOf);
  if (file.includes('learn-sculta')) return ['t:ai-enclosure-acceptance-workflow','j:sculta-pc-enclosure'].map(pathOf);
  if (file.includes('ai-enclosure-acceptance-workflow')) return ['t:learn-sculta','j:sculta-pc-enclosure'].map(pathOf);
  return [...new Set(groups.flat().map(pathOf))].filter(next => next !== matchKey(file));
}
const features = {share:0, added:0, existing:0, manual:0};
for (const file of scope) {
  let code = get(file);
  code = code.replace(/\n?<!-- future-lab-article-assets:start -->[\s\S]*?<!-- future-lab-article-assets:end -->\n?/, '');
  code = code.replace(/\n?<!-- future-lab-article-footer:start -->[\s\S]*?<!-- future-lab-article-footer:end -->\n?/, '');
  const lang = htmlLang(code);
  const hasRelated = /class=["'][^"']*\b(?:mal|journal)-related(?=[\s"'])/i.test(code);
  const options = hasRelated ? [] : candidates(file).filter(existsSync).sort((a,b) => {
    if (lang !== 'en') return 0;
    const english = x => htmlLang(get(twin(x,'en'))) === 'en' || /assets\/site-languages.js/.test(get(x));
    return Number(english(b)) - Number(english(a));
  }).slice(0,2);
  const intro = lang === 'en' ? 'Keep reading' : '讀完接著看';
  const attrs = lang === 'en' ? 'Share this page' : '分享這一頁';
  const related = options.length >= 2 ? `<nav class="fl-reader-related" aria-labelledby="fl-reader-heading"><h2 id="fl-reader-heading">${intro}</h2><ul>${options.map(base => {
    const zh = twin(base,'zh-Hant'), en = twin(base,'en');
    const zhTitle = base === 'christmas-letter/index.html' ? '看完整短片《聖誕襪裡的信》' : title(zh);
    const enTitle = base === 'christmas-letter/index.html' ? 'Watch A Letter in the Stocking' : (htmlLang(get(en)) === 'en' ? title(en) : '');
    const zhUrl = local(file,zh) + '?lang=zh-Hant';
    const enUrl = local(file,en) + (en === zh && htmlLang(get(en)) !== 'en' && /assets\/site-languages.js/.test(get(en)) ? '?lang=en' : '');
    const useEn = lang === 'en';
    return `<li><a href="${escape(useEn ? enUrl : zhUrl)}" data-fixed-home data-reader-href-zh="${escape(zhUrl)}" data-reader-href-en="${escape(enUrl)}" data-reader-title-zh="${escape(zhTitle)}" data-reader-title-en="${escape(enTitle || zhTitle)}">${escape((useEn && enTitle) || zhTitle)}</a></li>`;
  }).join('')}</ul></nav>` : '';
  if (!/<\/head>/i.test(code) || !/<\/body>/i.test(code)) throw new Error(`Missing document wrapper: ${file}`);
  const path = file.includes('/') ? '../' : './';
  const dynamic = /assets\/site-languages\.js|mal\.siteLanguage\.v1/.test(code);
  code = code.replace(/<\/head>/i, `\n<!-- future-lab-article-assets:start -->
<link rel="stylesheet" href="${path}article-reader-tools.css?v=20261210b">
<script defer src="${path}article-reader-tools.js?v=20261210b"></script>
<!-- future-lab-article-assets:end -->
</head>`);
  const section = `\n<!-- future-lab-article-footer:start -->
<aside class="fl-reader-tools" data-user-content data-reader-language="${lang}" data-reader-dynamic="${dynamic}" aria-label="${attrs}"><div class="fl-reader-inner">
${related}<div class="fl-reader-actions" hidden><button type="button" data-reader-share hidden>${lang === 'en' ? 'Share' : '分享'}</button><button type="button" data-reader-copy>${lang === 'en' ? 'Copy link' : '複製連結'}</button><p class="fl-reader-status" aria-live="polite"></p><input type="text" class="fl-reader-copy-field" aria-label="${lang === 'en' ? 'Page link' : '頁面連結'}" readonly hidden></div>
<a class="fl-reader-subscribe" data-reader-subscribe data-fixed-home href="${path}journal.html?lang=${lang}#subscribe">${lang === 'en' ? 'Get new articles by email' : '新文章寄給我'} <span aria-hidden="true">→</span></a>
</div></aside>
<!-- future-lab-article-footer:end -->\n`;
  const place = code.toLowerCase().lastIndexOf('</main>');
  if (hasRelated) {
    // The legacy block is outside main on older pages; attach the controls after it.
    const relatedEnd = [...code.matchAll(/class=["'][^"']*\b(?:mal|journal)-related(?=[\s"'])/ig)].at(-1);
    const classStart = relatedEnd?.index ?? -1;
    const beforeClose = code.slice(classStart).search(/<\/(?:section|aside|nav)>/i);
    const endClose = beforeClose < 0 ? -1 : code.indexOf('>', classStart + beforeClose);
    const end = endClose >= 0 && endClose > place ? endClose + 1 : place + '</main>'.length;
    code = end > 6 ? code.slice(0,end) + section + code.slice(end) : code.replace(/<\/body>/i, section + '</body>');
  } else if (place !== -1) {
    const end = place + '</main>'.length;
    code = code.slice(0,end) + section + code.slice(end);
  } else code = code.replace(/<\/body>/i, section + '</body>');
  writeFileSync(file, code);
  features.share++;
  if (related) features.added++;
  else if (hasRelated) features.existing++;
  else features.manual++;
}
console.log(features);
