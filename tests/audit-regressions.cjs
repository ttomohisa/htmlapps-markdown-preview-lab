// Audit regression checks using the exact application functions, without third-party packages.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { test } = require('node:test');
const variants = ['src/index.template.html', 'dist/index.html', 'dist/index.self-extract.html', 'markdown-preview-lab.html'];
function section(source, first, last) {
  const start = source.indexOf(first), end = source.indexOf(last, start);
  assert.ok(start >= 0 && end > start, 'Found source section: ' + first);
  return source.slice(start, end);
}
function storageHarness(source, stored) {
  const entries = new Map();
  if (stored !== null) entries.set('test', stored);
  const notices = [];
  const els = {
    editor: { value: 'working draft' },
    saveStatus: { textContent: '' },
    saveNotice: { hidden: true },
    saveNoticeMessage: { textContent: '' },
    retrySaveButton: { textContent: '' },
  };
  let writes = 0, confirmed = false;
  const context = vm.createContext({
    els,
    localStorage: {
      getItem: key => entries.has(key) ? entries.get(key) : null,
      setItem: (key, value) => { writes++; entries.set(key, value); },
    },
    window: { confirm: () => confirmed },
    t: key => key,
    setTimeout: () => 1,
    clearTimeout() {},
  });
  const code = "const STORAGE_KEY='test',defaultMarkdown='',defaultMarkdownEn='';let state={lang:'ja'};let initializing=true,storageBlocked='',saveError=false;let saveTimer=null;\n"
    + section(source, '    function updateStorageNotice()', '    function updateSampleStateUI()');
  vm.runInContext(code, context);
  return {
    context, els, writes: () => writes, raw: () => entries.get('test'),
    confirm() { confirmed = true; },
  };
}
// Start the app with a transient storage failure and exercise the real UI handlers.
function retryHarness(source, stored, failures = 1) {
  const nodes = {}, writes = [], confirmations = [];
  const element = () => ({
    value: '', style: {}, classList: { toggle() {}, add() {}, remove() {} },
    setAttribute() {}, focus() {}, addEventListener(type, fn) { this[type] = fn; },
  });
  const document = {
    ...element(), documentElement: {}, querySelectorAll: () => [],
    getElementById: id => nodes[id] ??= element(),
  };
  const window = { ...element(), confirm(message) { confirmations.push(message); return false; } };
  const localStorage = {
    getItem() { if (failures-- > 0) throw Error('Read unavailable'); return stored; },
    setItem(key, value) { writes.push(JSON.parse(value)); stored = value; },
  };
  vm.runInNewContext(source.match(/<script>([\s\S]*?)<\/script>/)[1], {
    document, window, localStorage, clearTimeout() {}, setTimeout: () => 1, requestAnimationFrame() {},
  });
  assert.equal(nodes.saveNotice.hidden, false);
  return { nodes, window, writes, confirmations, retry: nodes.retrySaveButton.click };
}
function fileHarness(source) {
  const readers = [], messages = [];
  const editor = { value: 'old draft' }, filenameInput = { value: 'old' };
  const context = vm.createContext({
    els: { editor, filenameInput },
    FileReader: class {
      constructor() { readers.push(this); }
      readAsText(file) { this.file = file; }
    },
    t: key => key,
    render() {},
    showToast: value => messages.push(value),
    setTimeout: () => 1,
    clearTimeout() {},
  });
  vm.runInContext("let state={samplePristine:false,outputFilename:'old'};let history=['old draft'],historyIndex=0,historyTimer=null;let editRevision=0,fileRequestId=0,filenameRevision=0;\n"
    + section(source, '    function pushHistory(', '    function setStyle(')
    + section(source, '    function readFile(', "    els.mobileDocumentToolsButton.addEventListener("), context);
  return {
    context, editor, filenameInput, readers, messages,
    history: () => JSON.parse(vm.runInContext('JSON.stringify(history)', context)),
    changeWhileLoading(value) { editor.value = value; vm.runInContext('editRevision++', context); },
  };
}
for (const variant of variants) {
  const source = fs.readFileSync(path.join(__dirname, '..', variant), 'utf8');
  test(variant + ': complete app JavaScript compiles', () => {
    const match = source.match(/<script>([\s\S]*?)<\/script>/);
    assert.ok(match);
    new vm.Script(match[1]);
  });
  test(variant + ': duplicate input notifications keep the preview current without repeating work', () => {
    let edited;
    const editor = {
      value: 'A\nB',
      addEventListener(type, handler) { if (type === 'input') edited = handler; },
      setSelectionRange() {},
    };
    const els = {
      editor, expandedEditor: { value: 'A\nB\nC' }, singlePreview: {}, singlePreviewTitle: {},
      editorStats: {}, compareA: {}, compareB: {},
    };
    const previews = [], saves = [];
    const context = vm.createContext({
      els, state: { style: 'github', compareA: 'qiita', compareB: 'zenn' }, editRevision: 0,
      t: key => key, capitalize: s => s,
      markdownToHtml: (md, style) => style + '/' + md,
      runCompatibility: md => previews.push(md), scheduleSave: () => saves.push(editor.value),
      leaveSampleMode() {}, pushHistory() {}, updateSampleStateUI() {}, updateOutline() {}, updateFindMatches() {},
    });
    vm.runInContext(
      section(source, '    function getThemeClass(', '    function capitalize(')
      + section(source, '    function syncExpandedEditor(', '    function closeExpandedEditorSync(')
      + source.split('\n').find(line => line.includes("els.editor.addEventListener('input'")), context);
    for (let i = 0; i < 5; i++) edited();
    assert.deepEqual(previews, ['A\nB']);
    assert.equal(saves.at(-1), editor.value);
    context.syncExpandedEditor();
    context.syncExpandedEditor();
    assert.deepEqual(previews, ['A\nB', 'A\nB\nC']);
    assert.equal(saves.at(-1), 'A\nB\nC');
    editor.value = 'A\nZ\nC';
    edited();
    assert.equal(els.compareB.innerHTML, 'zenn/A\nZ\nC');
    assert.equal(saves.at(-1), editor.value);
    context.state.style = 'standard';
    context.render();
    assert.equal(els.singlePreview.innerHTML, 'standard/A\nZ\nC');
    assert.deepEqual(previews, ['A\nB', 'A\nB\nC', 'A\nZ\nC', 'A\nZ\nC']);
  });
  test(variant + ': linked scroll events never move the pane that the reader scrolled', () => {
    const pending = new Set();
    const pane = (range, visible = true) => {
      let top = 0;
      const el = {
        clientHeight: visible ? 250 : 0, scrollHeight: range + 250,
        addEventListener(type, fn) { assert.equal(type, 'scroll'); this.onScroll = fn; },
        get scrollTop() { return top; },
        set scrollTop(value) {
          const px = Math.floor(Math.max(0, Math.min(range, value)));
          if (top !== px) { top = px; pending.add(el); }
        }
      };
      return el;
    };
    const els = { editor: pane(7591, false), singlePreviewScroll: pane(2983, false), compareScrollA: pane(4667), compareScrollB: pane(5453) };
    const state = { mode: 'compare', syncScroll: true };
    const frames = [];
    const context = vm.createContext({ els, state, syncing: false, requestAnimationFrame(fn) { frames.push(fn); } });
    const bindings = source.split('\n').filter(line => /els\.(editor|singlePreviewScroll|compareScrollA|compareScrollB)\.addEventListener\('scroll'/.test(line));
    assert.equal(bindings.length, 4);
    vm.runInContext(section(source, '    function scrollRatio(', '    function openExpandedEditor(') + bindings.join('\n'), context);
    function flush() {
      for (let n = 0; n < 4; n++) {
        // Delivery can occur after the next animation frame.
        frames.splice(0).forEach(fn => fn());
        const batch = [...pending];
        pending.clear();
        batch.forEach(el => el.onScroll());
      }
      assert.equal(pending.size, 0, 'linked panes should settle');
    }
    els.compareScrollB.scrollTop = 240;
    flush();
    assert.equal(els.compareScrollB.scrollTop, 240);
    assert.equal(els.compareScrollA.scrollTop, Math.floor(4667 * 240 / 5453));
    assert.equal(els.editor.scrollTop, 0);
    els.compareScrollA.scrollTop = 612;
    flush();
    assert.equal(els.compareScrollA.scrollTop, 612);
    assert.equal(els.compareScrollB.scrollTop, Math.floor(5453 * 612 / 4667));
    state.syncScroll = false;
    els.compareScrollB.scrollTop = 91;
    flush();
    assert.equal(els.compareScrollA.scrollTop, 612);
    state.syncScroll = true;
    state.mode = 'single';
    els.editor.clientHeight = els.singlePreviewScroll.clientHeight = 250;
    els.editor.scrollTop = 300;
    flush();
    assert.equal(els.editor.scrollTop, 300);
    assert.equal(els.singlePreviewScroll.scrollTop, Math.floor(2983 * 300 / 7591));
    els.singlePreviewScroll.scrollTop = 31;
    flush();
    assert.equal(els.singlePreviewScroll.scrollTop, 31);
    assert.equal(els.editor.scrollTop, Math.floor(7591 * 31 / 2983));
  });
  test(variant + ': corrupt drafts are protected on startup and require confirmation', () => {
    const h = storageHarness(source, '{invalid JSON');
    assert.equal(h.context.loadState(), false);
    vm.runInContext('initializing=false', h.context);
    assert.equal(h.context.saveState(), false);
    assert.equal(h.raw(), '{invalid JSON');
    assert.equal(h.writes(), 0);
    h.context.updateStorageNotice();
    assert.equal(h.els.saveNotice.hidden, false);
    h.context.retryStorage(); // Cancel is the default.
    assert.equal(h.writes(), 0);
    h.confirm();
    h.context.retryStorage();
    assert.equal(h.writes(), 1);
    assert.equal(JSON.parse(h.raw()).markdown, 'working draft');
  });
  test(variant + ': initialization reads valid existing work without writing', () => {
    const input = JSON.stringify({ lang: 'en', markdown: '# keep me', style: 'github' });
    const h = storageHarness(source, input);
    assert.equal(h.context.loadState(), true);
    assert.equal(h.writes(), 0);
    assert.equal(h.raw(), input);
  });
  test(variant + ': retry restores a readable draft and its settings without saving the sample', () => {
    const saved = { markdown: '# keep me', lang: 'en', style: 'zenn', compareA: 'qiita',
      outputFilename: 'notes.md', syncScroll: false, customCss: '.md { color: red; }' };
    const { nodes, retry, writes, window, confirmations } = retryHarness(source, JSON.stringify(saved), 2);
    retry();
    assert.equal(nodes.saveNotice.hidden, false);
    retry();
    assert.equal(nodes.editor.value, saved.markdown);
    assert.equal(nodes.filenameInput.value, 'notes');
    assert.equal(nodes.compareStyleA.value, saved.compareA);
    assert.equal(nodes.syncScroll.checked, false);
    assert.equal(nodes.customCssEditor.value, saved.customCss);
    assert.equal(nodes.singlePreview.className, 'md theme-zenn');
    assert.match(nodes.singlePreview.innerHTML, /<h1 id="keep-me">keep me<\/h1>/);
    assert.equal(nodes.saveNotice.hidden, true);
    assert.equal(nodes.saveStatus.textContent, 'Autosaved');
    window.pagehide();
    assert.deepEqual(writes, []);
    assert.deepEqual(confirmations, []);
    nodes.editor.value = 'later edit';
    nodes.editor.input();
    window.pagehide();
    assert.equal(writes.at(-1).markdown, 'later edit');
    nodes.undoButton.click();
    assert.equal(nodes.editor.value, saved.markdown);
  });
  test(variant + ': retry protects both drafts until an explicit overwrite after editing', () => {
    const { nodes, retry, writes, window, confirmations } = retryHarness(source, '{"markdown":"saved","lang":"en"}');
    nodes.editor.value = 'new work';
    nodes.editor.input();
    retry();
    assert.equal(nodes.editor.value, 'new work');
    assert.equal(nodes.saveNotice.hidden, false);
    assert.match(nodes.saveNoticeMessage.textContent, /下書きが見つかりました/);
    retry(); // Cancel
    window.pagehide();
    assert.equal(confirmations.length, 1);
    assert.deepEqual(writes, []);
    const exit = { preventDefault() { this.cancelled = true; } };
    window.beforeunload(exit);
    assert.ok(exit.cancelled, 'leaving with unsaved work requests confirmation');
    window.confirm = () => true;
    retry();
    assert.equal(writes.length, 1);
    assert.equal(writes[0].markdown, 'new work');
    assert.equal(writes[0].lang, 'ja');
    assert.equal(nodes.saveNotice.hidden, true);
  });
  test(variant + ': retry respects an edited filename or CSS draft but allows sample translation', () => {
    const saved = '{"markdown":"saved","lang":"en","outputFilename":"old"}';
    const pristine = retryHarness(source, saved);
    pristine.nodes.languageButton.click();
    pristine.retry();
    assert.equal(pristine.nodes.editor.value, 'saved');
    assert.deepEqual(pristine.writes, []);
    for (const id of ['filenameInput', 'customCssEditor']) {
      const { nodes, retry, writes } = retryHarness(source, saved);
      nodes.languageButton.click();
      nodes[id].value = 'new';
      nodes[id].input();
      retry();
      assert.equal(nodes[id].value, 'new');
      assert.match(nodes.saveNoticeMessage.textContent, /A saved draft was found/);
      assert.deepEqual(writes, []);
    }
  });
  test(variant + ': retry distinguishes a missing, empty or malformed draft', () => {
    const missing = retryHarness(source, null);
    missing.nodes.editor.value = 'local';
    missing.nodes.editor.input();
    missing.retry();
    assert.equal(missing.writes[0].markdown, 'local');
    const empty = retryHarness(source, '{"markdown":""}');
    empty.retry();
    assert.equal(empty.nodes.editor.value, '');
    assert.deepEqual(empty.writes, []);
    for (const raw of ['{bad', '{"markdown":3}']) {
      const broken = retryHarness(source, raw);
      broken.retry();
      assert.equal(broken.nodes.retrySaveButton.textContent, '保存データを上書き');
      broken.retry();
      assert.equal(broken.confirmations.length, 1);
      assert.deepEqual(broken.writes, []);
    }
  });
  test(variant + ': importing a file preserves immediate typing for Undo', () => {
    const h = fileHarness(source);
    h.editor.value = 'typed just now';
    h.context.pushHistory(); // Timer has not fired yet.
    h.context.readFile({ name: 'new.md', type: 'text/markdown', size: 5 });
    h.readers[0].result = '# from disk';
    h.readers[0].onload();
    assert.deepEqual(h.history(), ['old draft', 'typed just now', '# from disk']);
    h.context.undo();
    assert.equal(h.editor.value, 'typed just now');
  });
  test(variant + ': older file reads do not clobber newer edits', () => {
    const h = fileHarness(source);
    h.context.readFile({ name: 'slow.md', type: 'text/markdown', size: 5 });
    h.changeWhileLoading('new typed text');
    h.readers[0].result = 'old imported text';
    h.readers[0].onload();
    assert.equal(h.editor.value, 'new typed text');
    assert.ok(h.messages.includes('fileReadCancelled'));
  });
  test(variant + ': nested lists, escaped Markdown, URL parentheses and code pipes', () => {
    const renderer = vm.createContext({});
    vm.runInContext(section(source, '    function escapeHtml(', '    function getThemeClass('), renderer);
    assert.match(renderer.markdownToHtml('- outer\n  - inner\n- next'), /<li>outer<ul><li>inner<\/li><\/ul><\/li>/);
    assert.equal(renderer.inlineMarkdown('\\*literal\\*'), '*literal*');
    assert.match(renderer.inlineMarkdown('[wiki](https://example.com/wiki_(format))'), /href="https:\/\/example.com\/wiki_\(format\)"/);
    assert.match(renderer.markdownToHtml('| A | B |\n| --- | --- |\n| ' + String.fromCharCode(96) + 'x|y' + String.fromCharCode(96) + ' | z |'), /<td><code>x\|y<\/code><\/td>/);
  });
  test(variant + ': mobile comparison and accessibly named controls', () => {
    assert.match(source, /\.workspace\.mobile-compare \.compare-cell \.preview-scroll \{ height:calc\(100% - 42px\)/);
    for (const id of ['openButton','downloadButton','copyButton']) {
      const tag = source.match(new RegExp('<button[^>]*id="' + id + '"[^>]*>'))?.[0];
      assert.ok(tag && tag.includes('data-i18n-aria='), id);
    }
    assert.match(source, /id="cssResetDialog"/);
    assert.match(source, /id="saveNotice"[^>]*role="alert"/);
    assert.match(source, /const defaultMarkdownEn =/);
  });
}
test('Clipboard fallback reports failure if execCommand returns false', async () => {
  const source = fs.readFileSync(path.join(__dirname, '../src/index.template.html'), 'utf8');
  const messages = [];
  const editor = { value: 'abc' };
  const context = vm.createContext({
    els: { editor },
    navigator: { clipboard: { writeText: async () => { throw Error('Denied'); } } },
    document: {
      activeElement: null,
      body: { appendChild() {} },
      createElement: () => ({ style: {}, setAttribute() {}, select() {}, remove() {} }),
      execCommand: () => false,
    },
    showToast: value => messages.push(value),
    t: key => key,
  });
  vm.runInContext(section(source, '    async function copyMarkdown()', '    function normalizedFilename()'), context);
  await context.copyMarkdown();
  assert.deepEqual(messages, ['copyFailed']);
});
