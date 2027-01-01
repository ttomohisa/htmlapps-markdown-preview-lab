// Dependency-free checks of the real scanner, renderer and language-switch functions.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { test } = require('node:test');
const root = path.join(__dirname, '..');
const variants = process.env.SOURCE_ONLY ? ['src/index.template.html'] : ['src/index.template.html', 'dist/index.html', 'dist/index.self-extract.html', 'markdown-preview-lab.html'];
function section(source, a, b) {
  const start = source.indexOf(a), end = source.indexOf(b, start);
  assert.ok(start >= 0 && end > start, a);
  return source.slice(start, end);
}
function harness(source) {
  const nodes = [...source.matchAll(/<[^/!][^>]*>/g)].map(([tag]) => {
    const attrs = Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map(m => [m[1], m[2]]));
    const dataset = Object.fromEntries(Object.entries(attrs).filter(([key]) => key.startsWith('data-')).map(([key, value]) => [key.slice(5).replace(/-([a-z])/g, (_, letter) => letter.toUpperCase()), value]));
    return { attrs, dataset, style: {}, textContent: '', innerHTML: '', title: attrs.title, setAttribute(key, value) { this.attrs[key] = value; } };
  });
  const byId = id => nodes.find(node => node.attrs.id === id);
  const context = vm.createContext({
    document: { documentElement: {}, getElementById: byId, querySelectorAll: selector => nodes.filter(node => Object.hasOwn(node.attrs, selector.slice(1, -1))) },
    els: { issues: byId('issues') }, render() {}, saveState() {},
  });
  vm.runInContext(section(source, '    const I18N =', '    const els =')
    + "let state={lang:'ja',samplePristine:false}; let initializing=false,editRevision=0,fileRequestId=0,historyTimer=null; const history=[]; function updateStorageNotice(){}\n" + section(source, '    function t(', '    function showToast(')
    + section(source, '    function escapeHtml(', '    function render(')
    + section(source, '    function capitalize(', '    function updateStorageNotice(')
    + section(source, '    function setLanguage(', '    function selectLine('), context);
  return { context, nodes, byId, scan: text => JSON.parse(JSON.stringify(context.analyzeCompatibility(text))) };
}
for (const variant of variants) {
  const source = fs.readFileSync(path.join(root, variant), 'utf8');
  for (const [label, input] of [
    ['browser fixture', '# QA 日本語 English\n\n**太字 bold** and _italic_.\n\n- 一つ\n- two\n\n[QA link](https://example.com/a_b?q=test%20value)\n\n```text\n<not-html>\n```'],
    ['tilde fence', '~~~html\n<div>example</div>\n~~~'],
    ['long fence with shorter interior', '````text\n```\n<b>x</b>\n````'],
    ['unclosed fence', '```text\n<img src="x">'],
    ['different closing character', '```text\n~~~\n<b>x</b>\n```'],
    ['inline code', '`![image](https://example.com/a.png)`'],
    ['multi-backtick span', '``one ` ![image](https://example.com/a.png) two``'],
    ['fenced extensions', '```text\n:::message\n$$\n- [x] Task\n![image](https://example.com/a.png)\n---\nname: value\n---\n```'],
  ]) test(`${variant}: ignores code syntax (${label})`, () => {
    const result = harness(source).scan(input);
    assert.deepEqual(result, { issues: [], scores: { github: 100, qiita: 100, zenn: 100 } });
  });
  test(`${variant}: real HTML after code keeps warnings, scores and source lines`, () => {
    const h = harness(source), result = h.scan('```text\n<ignored>\n```\n\n<div>actual</div>');
    assert.equal(result.issues.length, 3);
    assert.deepEqual(result.issues.map(issue => issue.line), [5, 5, 5]);
    assert.deepEqual(result.scores, { github: 95, qiita: 95, zenn: 92 });
    h.context.runCompatibility('```text\n<ignored>\n```\n\n<div>actual</div>');
    assert.equal((h.byId('issues').innerHTML.match(/data-line="5"/g) || []).length, 3);
  });
  test(`${variant}: standalone autolinks render like inline links without HTML warnings`, () => {
    const h = harness(source);
    for (const url of ['https://example.com', 'http://example.com/a_b?q=one&lang=ja']) {
      const escaped = url.replace('&', '&amp;');
      const anchor = `<a href="${escaped}" target="_blank" rel="noopener noreferrer">${escaped}</a>`;
      const md = `<${url}>\n\nsee <${url}> now`;
      assert.equal(h.context.markdownToHtml(md), `<p>${anchor}</p>\n<p>see ${anchor} now</p>`);
      assert.deepEqual(h.scan(md), { issues: [], scores: { github: 100, qiita: 100, zenn: 100 } });
    }
  });
  test(`${variant}: inline HTML is escaped and reported once per line outside code`, () => {
    const h = harness(source);
    const md = '`<i>code</i>`\nhello <b>x</b> <br/>\n\n~~~html\n<p>code</p>\n~~~\n<https://example.com> <i>real</i>';
    const result = h.scan(md);
    assert.deepEqual(result.issues.map(x => x.line), [2, 2, 2, 7, 7, 7]);
    assert.deepEqual(result.scores, { github: 90, qiita: 90, zenn: 84 });
    assert.match(h.context.markdownToHtml(md), /hello &lt;b&gt;x&lt;\/b&gt;/);
    assert.deepEqual(h.scan('a < b > c and <https://example.com>').issues, []);
  });
  test(`${variant}: all rendered list markers get the same task diagnostics`, () => {
    const h = harness(source);
    for (const task of ['- [ ] Task', '* [ ] Task', '+ [x] Task', '1. [ ] Task', '  2) [X] Task', '* [ ]', '+ [x]', '1. [ ]']) {
      const md = 'Intro\n' + task;
      assert.match(h.context.markdownToHtml(md), /type="checkbox"/);
      const result = h.scan(md);
      assert.deepEqual(result.issues.map(x => [x.platform, x.severity, x.line]), [['qiita','info',2], ['zenn','info',2]]);
      assert.deepEqual(result.scores, { github: 100, qiita: 98, zenn: 98 });
    }
    assert.deepEqual(h.scan('- [ ]joined\n:::message\n* [x] literal\n:::').issues.filter(x => x.severity === 'info'), []);
  });
  test(`${variant}: the details report the display limit in both languages and score every finding`, () => {
    const h = harness(source);
    const issues = h.byId('issues');
    for (const lang of ['ja', 'en']) {
      h.context.setLanguage(lang);
      h.context.runCompatibility(':::message\ntext\n:::\n'.repeat(20));
      assert.equal((issues.innerHTML.match(/data-issue-index=/g) || []).length, 24);
      assert.match(issues.innerHTML, lang === 'ja' ? /全40件中24件.*残り16件/ : /Showing 24 of 40.*remaining 16/);
      h.context.runCompatibility('* [ ] task\n'.repeat(20));
      assert.equal(h.byId('scoreQiita').textContent, '60%');
      assert.equal(h.byId('fillZenn').style.width, '60%');
      h.context.runCompatibility('- [ ] task\n'.repeat(12));
      assert.doesNotMatch(issues.innerHTML, /件中|Showing/);
    }
  });
  test(`${variant}: code fence metadata remains reportable without scanning its body`, () => {
    const h = harness(source), result = h.scan('```js title=example\n<div>code</div>\n```');
    assert.equal(result.issues.length, 3);
    assert.deepEqual(result.issues.map(issue => issue.line), [1, 1, 1]);
    assert.deepEqual(result.scores, { github: 98, qiita: 98, zenn: 98 });
    assert.match(h.context.markdownToHtml('```js title=example\n<div>code</div>\n```'), /<pre>[\s\S]*&lt;div&gt;code&lt;\/div&gt;[\s\S]*<\/pre>/);
  });
  test(`${variant}: matched code spans preserve literal inner backticks`, () => {
    const h = harness(source);
    assert.equal(h.context.inlineMarkdown('``one ` <b> two``'), '<code>one ` &lt;b&gt; two</code>');
  });
  test(`${variant}: front matter cannot hide real HTML after it`, () => {
    const h = harness(source), md = '---\nexample: |\n  ```\n---\n<div>actual</div>';
    const result = h.scan(md);
    assert.equal(result.issues.length, 5);
    assert.equal(result.issues.filter(issue => issue.line === 5).length, 3);
    assert.deepEqual(result.scores, { github: 92, qiita: 92, zenn: 92 });
    assert.equal(h.context.markdownToHtml(md), '<p class="raw-html">&lt;div&gt;actual&lt;/div&gt;</p>');
  });
  test(`${variant}: many inline code spans stay responsive`, () => {
    const h = harness(source), count = 64000, md = '`x` '.repeat(count);
    const start = performance.now();
    assert.equal(h.context.inlineMarkdown(md), '<code>x</code> '.repeat(count));
    assert.ok(performance.now() - start < 2000, 'A 256 KB line should render in under two seconds');
  });
  test(`${variant}: fence metadata does not reorder earlier HTML warnings`, () => {
    const result = harness(source).scan('<div>real</div>\n\n```js file=test\ncode\n```');
    assert.deepEqual(result.issues.map(issue => issue.line), [1, 1, 1, 3, 3, 3]);
  });
  test(`${variant}: escaped first backtick still allows the rest of a run to open code`, () => {
    const h = harness(source), md = '\\``![image](https://example.com/a.png)`';
    assert.equal(h.scan(md).issues.length, 0);
    assert.match(h.context.inlineMarkdown(md), /<code>!\[image\]/);
    assert.doesNotMatch(h.context.inlineMarkdown(md), /image-placeholder/);
  });
  test(`${variant}: multiline code spans do not produce HTML warnings`, () => {
    const h = harness(source), md = '`start\n<div>example</div>\nend`';
    assert.equal(h.scan(md).issues.length, 0);
    assert.equal(h.context.markdownToHtml(md), '<p><code>start &lt;div&gt;example&lt;/div&gt; end</code></p>');
  });
  test(`${variant}: inline code does not cross a new paragraph or heading`, () => {
    for (const separator of ['\n\n', '\n# Heading\n']) {
      const h = harness(source), md = '`start' + separator + '<div>real</div>\nend`';
      assert.equal(h.scan(md).issues.length, 3);
    }
  });
  test(`${variant}: literal fence text in math or message blocks cannot hide later HTML`, () => {
    for (const [open, close] of [['$$', '$$'], [':::message', ':::']]) {
      const h = harness(source), result = h.scan(open + '\n```\n' + close + '\n<div>real</div>');
      assert.equal(result.issues.filter(issue => issue.line === 4).length, 3);
    }
  });
  test(`${variant}: inline code masking does not cross table cells`, () => {
    const h = harness(source), md = '| a | b |\n| --- | --- |\n| `x | ![image](https://example.com/a.png)` |';
    assert.doesNotMatch(h.context.markdownToHtml(md), /image-placeholder/);
    const result = h.scan(md);
    assert.equal(result.issues.length, 0);
  });
  test(`${variant}: unmatched escaped delimiter runs stay responsive`, () => {
    const h = harness(source), md = '\\``x '.repeat(64000), start = performance.now();
    const html=h.context.inlineMarkdown(md);
    assert.ok(html.length > 0 && html.length < md.length * 2);
    assert.ok(performance.now() - start < 2000, 'A 320 KB escaped-delimiter line should render in under two seconds');
  });
  test(`${variant}: every warning is localized and survives language changes`, () => {
    const h = harness(source), md = '---\ntitle: Test\n---\n:::message\nmessage text\n:::\n$$\nx = 1\n$$\n<div>real</div>\n![image](https://example.com/a.png)\n- [x] Task\n```js file=test\ncode\n```';
    const ja = h.scan(md);
    assert.ok(ja.issues.length >= 15);
    for (const issue of ja.issues) assert.match(issue.message, /[\u3040-\u30ff\u4e00-\u9fff]/);
    h.context.setLanguage('en');
    const en = h.scan(md);
    assert.equal(en.issues.length, ja.issues.length);
    assert.deepEqual(en.scores, ja.scores);
    for (const issue of en.issues) assert.doesNotMatch(issue.message, /[\u3040-\u30ff\u4e00-\u9fff]/);
    assert.ok(en.issues.some(issue => issue.message.includes('HTML')));
    h.context.setLanguage('ja');
    assert.deepEqual(h.scan(md), ja);
  });
  test(`${variant}: desktop and mobile privacy copy and accessible header switch together`, () => {
    const h = harness(source);
    for (const [lang, badge, next, aria, help] of [
      ['ja', '完全ローカル処理', 'EN', '英語に切り替え', '使い方と注意事項'],
      ['en', 'Fully local processing', 'JA', 'Switch to Japanese', 'How to use & notes'],
      ['ja', '完全ローカル処理', 'EN', '英語に切り替え', '使い方と注意事項'],
    ]) {
      h.context.setLanguage(lang);
      const badges = h.nodes.filter(node => ['localOnly', 'mobileLocal'].includes(node.dataset.i18n));
      assert.equal(badges.length, 2);
      badges.forEach(node => assert.equal(node.textContent, badge));
      assert.equal(h.byId('languageButton').textContent, next);
      assert.equal(h.byId('languageButton').attrs['aria-label'], aria);
      assert.equal(h.byId('helpButton').attrs['aria-label'], help);
      assert.equal(h.byId('helpButton').title, help);
    }
  });
  test(`${variant}: dialog, workspace and editor names follow the selected language`, () => {
    const h = harness(source);
    const names = {
      workspace: ['Markdown編集エリア', 'Markdown editor workspace'],
      filenameInput: ['出力ファイル名', 'Output file name'],
      compareStyleA: ['比較スタイル A', 'Comparison style A'],
      compareStyleB: ['比較スタイル B', 'Comparison style B'],
      editor: ['Markdown入力欄', 'Markdown input'],
      expandedEditor: ['拡大表示のMarkdown入力欄', 'Expanded Markdown input'],
      customCssEditor: ['カスタムCSS', 'Custom CSS'],
    };
    const closeButtons = h.nodes.filter(node => node.dataset.closeDialog);
    const toolbar = h.nodes.find(node => node.attrs.class === 'format-bar');
    assert.equal(closeButtons.length, 4);
    for (const lang of ['ja', 'en', 'ja']) {
      h.context.setLanguage(lang);
      for (const [id, labels] of Object.entries(names)) {
        assert.equal(h.byId(id).attrs['aria-label'], labels[lang === 'ja' ? 0 : 1], id);
      }
      for (const button of closeButtons) assert.equal(button.attrs['aria-label'], lang === 'ja' ? '閉じる' : 'Close');
      assert.equal(toolbar.attrs['aria-label'], lang === 'ja' ? '書式ツールバー' : 'Formatting toolbar');
    }
  });
  test(`${variant}: the title truncates cleanly without a version badge`, () => {
    assert.match(source, /<span class="brand-title">Markdown Preview Lab<\/span>/);
    assert.match(source, /\.brand-title\s*\{[^}]*overflow:hidden;[^}]*text-overflow:ellipsis;/);
    assert.doesNotMatch(source, /version-badge/);
  });
  test(`${variant}: release metadata stays at 1.1.5 without a header badge`, () => {
    const app = JSON.parse(fs.readFileSync(path.join(root, 'app.config.json'), 'utf8'));
    assert.equal(app.version, '1.1.5');
    assert.doesNotMatch(source, /v1\.0\.4|version-badge/);
    assert.ok(source.includes("helpSyntaxTitle:'Supported syntax'"));
    assert.ok(source.includes("helpSyntaxTitle:'主な対応記法'"));
    assert.match(fs.readFileSync(path.join(root, 'CHANGELOG.md'), 'utf8'), /^## 1\.0\.2\b/m);
  });
}
