import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path/posix';

const paths = [
  ...readdirSync('.').filter(f => /^journal-.*\.html$/.test(f)),
  ...readdirSync('pec-training').filter(f => f.endsWith('.html')).map(f => 'pec-training/' + f),
];
const get = f => readFileSync(f, 'utf8');

test('journal and tutorial articles ship one localized reader footer, with existing reading preserved or two curated links', () => {
  for (const path of paths) {
    const html = get(path);
    assert.equal([...html.matchAll(/<!-- future-lab-article-footer:start -->/g)].length, 1, path);
    assert.match(html, /data-reader-share hidden>/, path);
    assert.match(html, /data-reader-copy>/, path);
    const related = html.match(/<nav class="fl-reader-related"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
    if (related) {
      const hrefs = [...related.matchAll(/\bhref="([^"]+)"/g)].filter(m => !m.input.slice(Math.max(0,m.index-12), m.index).endsWith('data-reader-')).map(m => m[1]);
      assert.equal(hrefs.length, 2, path);
      assert.notEqual(hrefs[0], hrefs[1], path);
      assert.doesNotMatch(html, /class="(?:mal|journal)-related["\s]/, path);
      for (const href of hrefs) {
        const target = href.split(/[?#]/)[0];
        assert.ok(existsSync(join(dirname(path), target.endsWith('/') ? target + 'index.html' : target)), path + ' -> ' + href);
      }
    } else {
      assert.match(html, /class="(?:mal|journal)-related["\s]/, path);
    }
  }
});

test('film tutorial leads to its original film and behind-the-scenes story in both languages', () => {
  const zh = get('pec-training/christmas-film-workflow.html');
  const en = get('pec-training/christmas-film-workflow-en.html');
  assert.match(zh, /data-reader-href-zh="\.\.\/christmas-letter\/\?lang=zh-Hant"/);
  assert.match(zh, /data-reader-href-zh="\.\.\/journal-christmas-letter-behind-scenes\.html\?lang=zh-Hant"/);
  assert.match(en, /data-reader-href-en="\.\.\/christmas-letter\/en\/"/);
  assert.match(en, /data-reader-href-en="\.\.\/journal-christmas-letter-behind-scenes-en\.html"/);
});
