import { storyImages, createPhotoViewer } from './chapter-images.js';
import { CHOICE_OPTIONS, unmappedDraft } from './notebook-choices.js';
import { ASSETS, OPENING, ENDING, BY_ID, HINTS, UI_COPY, PUBLIC_WEB_DOCUMENTS, sourceById } from './chapter-data.js';
import { SAVE_KEY, fresh, hydrate, unlockedApps, openDocument, search, canRead, fileDocuments, isInternetDocument, submitChoices, objective, FEEDBACK } from './chapter-model.js';
import { createDesktopClick } from './desktop-audio.js';
import { createWorkspace } from './desktop-shell.js';
import { reuseById } from './reuse/ready-icons.js';

const root = document.querySelector('#root');
const announcement = document.querySelector('#announcement');
const t = (zh, en) => state.lang === 'en' ? en : zh;
const local = value => value?.[state.lang] ?? '';
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
let state = fresh();
let errors = [];
let storageWarning = '';
let saveBlocked = false;
try {
  const raw = localStorage.getItem(SAVE_KEY);
  if (raw) {
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.schema !== 1) throw new Error('Unsupported sample save');
    state = hydrate(parsed);
  }
} catch {
  saveBlocked = true;
  storageWarning = 'restore';
}

let workspace;
let photoViewer;
const desktopClick = createDesktopClick({ enabled: () => state.workspace === 'computer' && state.clickSound, notificationsEnabled: () => state.clickSound });
function persist() {
  if (saveBlocked) return;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); }
  catch { storageWarning = 'write'; saveBlocked = true; }
}
function rememberScroll() {
  const pane = root.querySelector('.window-content');
  if (pane && state.doc && ['browser', 'files'].includes(state.app)) state.scroll[state.doc] = pane.scrollTop;
}
function announce(message) { announcement.textContent = message; }
function art(id, sizeClass = '') {
  const approvedImage = storyImages[id];
  if (approvedImage) return `<span class="art story-art ${sizeClass}" data-asset="${escape(id)}" role="img" aria-label="${escape(local(ASSETS[id]))}"><img src="${escape(approvedImage.file)}" width="${approvedImage.width}" height="${approvedImage.height}" alt="" draggable="false" decoding="async"></span>`;
  const ready = reuseById[id];
  if (ready?.status === 'ready') return `<span class="art borrowed-art palette-${escape(ready.palette)} ${sizeClass}" data-asset="${escape(id)}" role="img" aria-label="${escape(local(ASSETS[id]))}"><img src="reuse/${escape(ready.file)}" width="48" height="48" alt=""></span>`;
  const [cols, rows] = ASSETS[id]?.tiles || [1, 1];
  return `<span class="art art-${cols}x${rows} ${sizeClass}" data-asset="${escape(id)}" role="img" aria-label="${escape(t('需要画：', 'To draw: ') + local(ASSETS[id]))}" aria-description="${escape(local(UI_COPY.pendingArt))}"><strong>${t('需要画', 'To draw')}</strong><small>${64 * cols} × ${64 * rows}</small></span>`;
}
const APP_NAMES = { chat: ['微信', 'WeChat'], files: ['文件', 'Files'], browser: ['资料搜索', 'Source search'], notebook: ['笔记本', 'Notebook'], casebook: ['调查笔记', 'Casebook'] };
const appName = app => APP_NAMES[app]?.[state.lang === 'en' ? 1 : 0] ?? '';
const sourceName = doc => local(doc.origin);

function chatLine(message, index, ending = false) {
  return `<div class="chat-line">${index === 0 ? art('avatar-gg') : '<span class="art-spacer" aria-hidden="true"></span>'}<div>${index === 0 ? '<p class="chat-sender">GGbond</p>' : ''}<div class="chat-bubble"><p>${escape(local(message))}</p></div></div></div>`;
}
function chatView() {
  return `<div class="chat-layout"><aside class="chat-sidebar"><div class="contact">${art('avatar-gg')}<div><p>GGbond</p><small>${t('私聊   旧电脑这件事', 'Private chat   The old PC')}</small></div></div><p>${t('GG 分享的旧盘副本可以从文件夹打开。', 'The drive copy GG shared is in Files.')}</p></aside><section class="chat-main" aria-label="${t('GGbond 的消息', 'Messages from GGbond')}"><p class="chat-date">2026 / 11</p>${OPENING.map((message, index) => chatLine(message, index)).join('')}<button class="attachment" data-open="note">${t('附件   拍照备忘.txt', 'Attachment   photo-notes.txt')}<small>${t('W.C. / 2023.10.15   点击阅读', 'W.C. / 2023.10.15   Open to read')}</small></button>${state.completed ? `<div class="complete-note">${local(UI_COPY.success)}</div>${ENDING.map((message, index) => chatLine(message, index, true)).join('')}<button class="attachment" data-open="back">${t('新附件   合影背面扫描', 'New attachment   Scan of the photograph’s back')}<small>${t('来自外接盘   打开扫描与转录', 'From the external drive   View scan and transcript')}</small></button>` : ''}<p class="chat-foot">${state.completed ? t('新附件收到了。之前的资料也都还在。', 'The new attachment is here. The earlier sources are still available, too.') : t('先看看附件。切换程序不会丢掉正在读的文章。', 'Start with the attachment. Switching apps keeps your place in an article.')}</p></section></div>`;
}
const FOLDERS = { personal: ['个人文档', 'Personal documents'], weekly: ['雪梨镇周刊', 'Snowley Weekly'], directory: ['商户资料', 'Business directory'], interview: ['采访文档', 'Interviews'], scan: ['扫描件', 'Scans'] };
const folderOf = doc => doc.folderId;
function filesView() {
  if (state.doc) return readerView(BY_ID[state.doc]);
  const available = fileDocuments(state).map(doc => doc.id);
  if (!available.length) return `<p>${t('从本地备忘开始查看资料。', 'Start with the local photo notes.')}</p><button data-file="note">${escape(local(BY_ID.note.title))}</button>`;
  if (!state.folder) return `<div class="folder-grid">${Object.entries(FOLDERS).filter(([id]) => available.some(key => folderOf(BY_ID[key]) === id)).map(([id, label]) => `<button class="folder-card" data-folder="${id}">${art('app-files')}<strong>${escape(label[state.lang === 'en' ? 1 : 0])}</strong><small>${available.filter(key => folderOf(BY_ID[key]) === id).length}</small></button>`).join('')}</div>`;
  const documents = available.filter(id => folderOf(BY_ID[id]) === state.folder);
  return `<button class="text-button" data-action="folder-home">${t('← 所有文件夹', '← All folders')}</button><h1>${escape(FOLDERS[state.folder][state.lang === 'en' ? 1 : 0])}</h1><div class="file-list">${documents.map(id => `<div class="file-row"><h2>${escape(local(BY_ID[id].title))}</h2><button data-file="${id}">${t('打开', 'Open')}</button></div>`).join('') || `<p>${t('还没有收藏的文章。', 'No saved articles yet.')}</p>`}</div>`;
}
function searchToolbar() {
  return `<button class="notebook-shortcut" data-action="toggle-notebook">${t('调查笔记', 'Investigation notes')}</button><div class="browser-toolbar"><form id="search-form" class="search-form" role="search"><label class="sr-only" for="query">${t('检索词', 'Search terms')}</label><input id="query" name="query" type="search" value="${escape(state.query)}" placeholder="${t('输入人名、店名或文章里的词…', 'A name, a shop, a phrase from an article…')}" maxlength="120" autocomplete="off"><button type="submit">${t('检索', 'Search')}</button></form><p class="search-note">${t('互联网资料检索', 'Public web search')}</p></div>`;
}
function searchHome() {
  return `<section class="search-home"><p class="pixel">SNOWLEY / WEB INDEX</p><h1>${t('从文章里的一个名字开始。', 'Start with a name in an article.')}</h1><p>${t('检索公开新闻、商户资料和已发表文章。私人文件请到文件夹中查看。', 'Search public news, business listings and published articles. Private files are in Files.')}</p></section>`;
}
function resultsView() {
  const results = search(state, state.query);
  return `<section class="search-results"><p class="article-kicker">WEB INDEX</p><h1>${t('检索：', 'Search: ')}${escape(state.query)}</h1><p class="muted">${results.length} ${t('份资料', 'sources')}</p>${state.searches.length > 1 ? `<div class="search-history">${state.searches.filter(q => q !== state.query && search(state, q).length > 0).slice(-4).map(q => `<button class="text-button" data-search="${escape(q)}">${escape(q)}</button>`).join('')}</div>` : ''}${results.length ? results.map(doc => `<article class="search-result"><p class="result-meta">${escape(sourceName(doc))}   ${escape(doc.dateLabel ? local(doc.dateLabel) : doc.date)}${state.read.includes(doc.id) ? '   ' + t('已读', 'Read') : ''}</p><h2><button class="text-button" data-open="${doc.id}">${escape(local(doc.title))}</button></h2><p>${escape((local(doc.deck) || local(doc.paragraphs)[0]).slice(0, state.lang === 'en' ? 180 : 80))}…</p><p class="result-meta">${escape(doc.file)}</p></article>`).join('') : `<p class="empty-result">${local(UI_COPY.noResults)}</p>`}</section>`;
}
let markedTermsKey = '', markedTermsPattern = null;
function searchableText(value) {
  const key = state.lang + ':' + state.read.join(',') + ':' + state.completed;
  if (markedTermsKey !== key) {
    markedTermsKey = key;
    const docs = PUBLIC_WEB_DOCUMENTS.filter(doc => canRead(state, doc.id));
    const candidates = [...new Set(docs.flatMap(doc => [...doc.keywords, local(doc.author), doc.date.slice(0, 4)]))]
      .filter(term => term.length >= 2 && search(state, term).length > 0).sort((a, b) => b.length - a.length);
    markedTermsPattern = candidates.length ? new RegExp(candidates.map(term => Array.from(term, c => '\\^$.*+?()[]{}|'.includes(c) ? '\\' + c : c).join('')).join('|'), 'giu') : null;
  }
  const text = String(value ?? '');
  if (!markedTermsPattern) return escape(text);
  markedTermsPattern.lastIndex = 0;
  let cursor = 0, result = '';
  for (const match of text.matchAll(markedTermsPattern)) {
    result += escape(text.slice(cursor, match.index)) + `<strong class="search-term">${escape(match[0])}</strong>`;
    cursor = match.index + match[0].length;
  }
  return result + escape(text.slice(cursor));
}
function articlePhoto(doc) {
  return `<figure class="article-photo"><button type="button" class="article-photo-open" data-photo="${doc.id}" aria-label="${escape(t('放大图片：', 'Enlarge image: ') + local(ASSETS[doc.figure]))}">${art(doc.figure)}</button></figure>`;
}
function readerView(doc) {
  const isWeekly = doc.kind === 'weekly';
  const photoBelowBody = doc.id === 'diary';
  return `${state.app === 'files' ? `<button class="notebook-shortcut" data-action="toggle-notebook">${t('打开调查笔记', 'Open investigation notes')}</button>` : ''}<nav class="browser-nav" aria-label="${t('阅读工具', 'Reading tools')}"><button class="text-button" data-action="back-to-index">${state.app === 'files' ? t('← 文件夹', '← Files') : t('← 返回检索', '← Search')}</button><button data-app="notebook">${t("笔记本", "Notebook")}</button><div class="reading-controls"><span>${t('字号', 'Text')}</span><button data-size="-2" aria-label="${t('缩小正文', 'Smaller text')}" ${state.readerSize === 18 ? 'disabled' : ''}>A−</button><button data-size="2" aria-label="${t('放大正文', 'Larger text')}" ${state.readerSize === 24 ? 'disabled' : ''}>A+</button></div></nav><article class="reader" data-document="${doc.id}">${isWeekly ? `<div class="masthead"><strong>${t('雪梨镇周刊', 'Snowley Weekly')}</strong><small>${t('周末慢一点，镇上也一样。', 'A little time for the town.')}<br>${escape(doc.dateLabel ? local(doc.dateLabel) : doc.date)}</small></div>` : ''}<header class="article-header"><p class="article-kicker">${escape(sourceName(doc))}</p><div class="article-heading ${storyImages[doc.figure] ? 'article-heading-with-photo' : ''}">${doc.figure && !storyImages[doc.figure] ? art(doc.figure) : ''}<div><h1 tabindex="-1">${escape(local(doc.title))}</h1>${doc.deck ? `<p class="deck">${searchableText(local(doc.deck))}</p>` : ''}<p class="byline">${escape(local(doc.author))}   ${escape(doc.dateLabel ? local(doc.dateLabel) : doc.date)}</p></div></div>${!photoBelowBody && storyImages[doc.figure] ? articlePhoto(doc) : ''}${doc.caption ? `<p class="article-caption">${searchableText(local(doc.caption))}</p>` : ''}</header>${doc.mail ? `<dl class="mail-headers"><div><dt>${t('发件人', 'From')}</dt><dd>${escape(doc.mail.from)}</dd></div><div><dt>${t('收件人', 'To')}</dt><dd>${escape(doc.mail.to)}</dd></div><div><dt>${t('日期', 'Date')}</dt><dd>${escape(doc.mail.sent)}   ${t('星期日', 'Sunday')}</dd></div><div><dt>${t('主题', 'Subject')}</dt><dd>${escape(local(doc.title))}</dd></div></dl>` : ''}<div class="article-body">${local(doc.paragraphs).map(p => `<p>${searchableText(p)}</p>`).join('')}</div>${photoBelowBody && storyImages[doc.figure] ? articlePhoto(doc) : ''}${doc.status ? `<aside class="mail-status" aria-label="${t('本机邮件查看器状态', 'Local mail viewer status')}"><small>${t('本机留存状态', 'LOCAL COPY STATUS')}</small><p>${escape(local(doc.status))}</p></aside>` : ''}<footer class="article-end"><p>${escape(doc.file)}</p>${doc.id === 'weekly' ? `<div class="related-reading"><p>${local(UI_COPY.optional)}</p><button class="text-button" data-open="letter">${escape(local(BY_ID.letter.title))}</button></div>` : ''}${doc.id === 'back' ? `<div class="complete-note">${t('她是谁？', 'Who is she?')}</div>` : ''}</footer></article>`;
}
function savedReadings() {
  const read = state.read.filter(id => isInternetDocument(BY_ID[id]) && canRead(state, id));
  if (!read.length) return '';
  return `<details class="saved-readings"><summary>${t('读过的资料', 'Reading history')}   ${read.length}</summary><ul>${read.map(id => `<li><button class="text-button" data-open="${id}">${escape(local(BY_ID[id].title))}</button></li>`).join('')}</ul></details>`;
}
function browserView() {
  return `${searchToolbar()}${state.doc ? readerView(BY_ID[state.doc]) : state.searchShown ? resultsView() : searchHome()}`;
}
function clippingsView() {
  return `<section class="clipping-notebook"><h2>${t('摘录笔记本', 'Clipping notebook')}</h2><label for="note-draft">${t('粘贴文章摘录或写下笔记', 'Paste an excerpt or write a note')}</label><textarea id="note-draft" maxlength="10000">${escape(state.noteDraft)}</textarea><button data-action="save-clipping">${t('保存笔记', 'Save note')}</button>${state.clippings.map((n, i) => `<article class="clipping"><p>${escape(n.text)}</p>${sourceById(n.source)?.retired ? `<span>${t('来源：', 'Source: ')}${escape(local(sourceById(n.source).title))} ${t('（资料已移除）', '(source removed)')}</span>` : `<button class="text-button" data-open="${n.source}">${t('来源：', 'Source: ')}${escape(local(sourceById(n.source).title))}</button>`}<button data-remove-clipping="${i}" aria-label="${t('删除这条笔记', 'Delete this note')}">×</button></article>`).join('')}</section>`;
}
let copiedSource = null; let copiedText = '';
root.addEventListener('copy', event => {
  const selection = window.getSelection();
  const reader = selection?.anchorNode?.parentElement?.closest('.reader');
  if (!reader || !selection.toString() || !reader.contains(selection.focusNode)) return;
  copiedSource = reader.dataset.document; copiedText = selection.toString();
  event.clipboardData?.setData('text/plain', selection.toString());
  event.clipboardData?.setData('application/x-xueli-source', copiedSource);
  if (event.clipboardData) event.preventDefault();
});

root.addEventListener('paste', event => {
  if (event.target.id !== 'note-draft') return;
  const source = event.clipboardData?.getData('application/x-xueli-source') || (event.clipboardData?.getData('text/plain') === copiedText ? copiedSource : null);
  state.noteSource = source && state.read.includes(source) ? source : null; persist();
});
function casebookView() {
  const fieldError = field => errors.some(error => error.field === field);
  const select = (field, label, errorField = field) => `<div><label for="${field}">${label}</label><select id="${field}" name="${field}" aria-invalid="${fieldError(errorField)}" ${fieldError(errorField) ? 'aria-describedby="feedback"' : ''}><option value="">${t('请选择', 'Choose…')}</option>${CHOICE_OPTIONS[field].map(o => `<option value="${o.id}" ${state.choices[field] === o.id ? 'selected' : ''}>${escape(local(o.label))}</option>`).join('')}</select></div>`;
  const retained = unmappedDraft(state.draft);
  return `<section class="casebook"><p class="chapter-no pixel">NOTE 01 / A PHOTOGRAPH</p><h1 tabindex="-1">${t('调查笔记 01   照片背面', 'Investigation notes 01   A photograph')}</h1><h2>${local(UI_COPY.prompt)}</h2><p class="tutorial">${t('根据本地备忘与公开报道，分别选择姓氏、名字、地点和所找资料。选择会自动保存，点击提交后才核对。', 'Use the local notes and public reports to choose the surname, given name, place and source. Selections save automatically; only Submit checks them.')}</p><span class="plan-tag">${t('这页只核对计划，不代表人已经到场。', 'This page checks a plan, not proof of arrival.')}</span>${retained.length ? `<details class="legacy-draft"><summary>${t('此前填写的文字（已保留）', 'Earlier writing (retained)')}</summary>${retained.map(([field, value]) => `<p><strong>${local(UI_COPY[field])}</strong> ${escape(value)}</p>`).join('')}</details>` : ''}<form id="case-form" novalidate><div class="answer-fields"><fieldset class="choice-name wide"><legend>${local(UI_COPY.person)}</legend><div class="name-choice-fields">${select('surname', t('姓氏', 'Surname'), 'person')}${select('given', t('名字', 'Given name'), 'person')}</div></fieldset><div class="wide">${select('place', local(UI_COPY.place))}</div><div class="wide">${select('purpose', local(UI_COPY.purpose))}</div></div><div class="submit-row"><button class="primary" type="submit">${t('提交核对', 'Submit for review')}</button><p>${t('四项需要一起核对。未通过时保留当前选择，可以继续检索再提交。', 'All four fields are reviewed together. A mismatch keeps your selections so you can investigate and submit again.')}</p></div>${errors.length ? `<div id="feedback" class="feedback" role="alert"><ul>${[...new Set(errors.map(e => e.code))].map(code => `<li>${escape(FEEDBACK[code][state.lang === 'en' ? 1 : 0])}</li>`).join('')}</ul></div>` : ''}</form>${state.completed ? `<div class="complete-note">${local(UI_COPY.success)} <button class="text-button" data-app="chat">${t('查看消息', 'Read messages')}</button></div>` : ''}<div class="help-area"><button class="text-button" data-action="hint">${state.hint ? state.hint < 3 ? t('再给一点提示', 'Another hint') : t('已展开全部提示', 'All hints shown') : t('卡住了？查看提示', 'Stuck? Show a hint')}${state.hint ? `   ${state.hint}/3` : ''}</button>${local(HINTS).slice(0, state.hint).map((hint, i) => `<p>${i + 1}. ${escape(hint)}</p>`).join('')}</div><div class="bottom-links"><button class="text-button" data-app="browser">${t('← 回资料里继续看', '← Back to the sources')}</button><span>${t('选择自动保存', 'Selections save automatically')}</span></div></section>`;
}
function render({ focus = false, restore = true } = {}) {
  photoViewer?.close();
  const unlocked = ['files', 'browser', 'casebook', 'notebook'];
  const names = { chat: chatView, files: filesView, browser: browserView, notebook: clippingsView, casebook: casebookView };
  document.documentElement.lang = state.lang === 'en' ? 'en' : 'zh-CN';
  document.body.className = state.lang === 'en' ? 'en' : '';
  document.title = local(UI_COPY.chapter) + '   Stillwater 2.1';
  root.innerHTML = `<header class="sample-strip"><p>${t('STILLWATER 2.1   独立章节样本', 'STILLWATER 2.1   CHAPTER SAMPLE')}</p><div><button data-action="language">${t('English', '中文')}</button></div></header>${storageWarning ? `<div class="storage-warning" role="status">${storageWarning === 'restore' ? t('样本存档暂时无法读取，原始内容已保留。现在可以临时试玩；如需重新保存，请用底部的“重开样本”确认。正式游戏存档未动。', 'The sample save could not be read and has been kept intact. You can play without saving, or confirm “Restart sample” to start a new sample save. Production saves are untouched.') : t('浏览器未能保存这个样本。可以继续试玩，但刷新后可能回到之前的进度。', 'The browser could not save this sample. You can continue, but a refresh may return to earlier progress.')}</div>` : ''}<div class="desktop"><header class="desk-header"><div><p class="desk-brand pixel">SNOWLEY / FILE COPY</p><p class="desk-sub">${local(UI_COPY.shared)}</p></div><p class="objective"><small>${t('正在想的事', 'THE QUESTION')}</small>${escape(objective(state)[state.lang === 'en' ? 1 : 0])}</p></header><div class="desktop-layout"><nav class="desktop-icons" aria-label="${t('已发现的程序', 'Available apps')}">${unlocked.map(app => `<button class="desktop-icon" data-app="${app}" aria-label="${escape(t('打开', 'Open ') + appName(app))}">${art(`app-${app === 'notebook' ? 'casebook' : app}`)}<span class="icon-label">${escape(appName(app))}</span></button>`).join('')}</nav>${state.app === 'desktop' ? `<main class="desktop-rest" aria-label="${t('桌面', 'Desktop')}"></main>` : `<main class="window"><header class="window-title" data-app="${state.app}"><p>${appName(state.app)} / ${state.app === 'chat' ? 'GGbond' : state.app === 'browser' ? 'WEB INDEX' : state.app === 'files' ? 'W.C. / NOTES' : 'WANG CHUREN'}</p><div class="title-controls"><button data-action="minimize" aria-label="${t('最小化窗口', 'Minimize window')}">—</button></div></header><div class="window-content" tabindex="-1">${names[state.app]?.() || chatView()}</div></main>`}</div></div><nav class="taskbar" aria-label="${t('程序切换', 'Switch apps')}"><span class="task-label pixel">X /</span>${unlocked.map(app => `<button data-app="${app}" aria-pressed="${state.app === app}">${escape(appName(app))}</button>`).join('')}<span class="clock">${'2026 / 11'}</span><button class="text-button" title="${t('点击、打字与消息提示音', 'Click, typing and message sounds')}" data-action="click-sound" aria-pressed="${state.clickSound}">${state.clickSound ? t('交互音效：开', 'Interaction sounds: on') : t('交互音效：关', 'Interaction sounds: off')}</button><button class="text-button" data-action="reset">${t('重开样本', 'Restart sample')}</button></nav><dialog class="reset-dialog"><h2>${t('从这段调查的开头重来？', 'Restart this sample?')}</h2><p>${t('只重开本试玩的调查与聊天，不会清除正式游戏或原版微信记录。', 'This restarts this sample investigation and chat. Production game and messenger records are retained.')}</p><button data-action="cancel-reset">${t('继续当前调查', 'Keep investigating')}</button><button class="primary" data-action="confirm-reset">${t('重开这个样本', 'Restart this sample')}</button></dialog>`;
  const reader = root.querySelector('.reader');
  if (reader) reader.style.setProperty('--reading-size', `${state.readerSize}px`);
  const pane = root.querySelector('.window-content');
  if (pane && state.doc && restore) pane.scrollTop = state.scroll[state.doc] || 0;
  if (state.notebookOpen && state.app !== 'casebook') {
    const panel = document.createElement('aside'); panel.className = 'notebook-panel'; panel.setAttribute('aria-label', t('调查笔记', 'Investigation notes'));
    panel.innerHTML = `<header><strong>${t('调查笔记 01', 'Investigation notes 01')}</strong><button data-action="toggle-notebook" aria-label="${t('收起调查笔记', 'Close notes')}">×</button></header>${casebookView()}`;
    root.querySelector('.desktop-layout').append(panel); panel.scrollTop = state.notebookScroll;
  }
  if (state.clippingsOpen && ['browser', 'files'].includes(state.app)) {
    const panel = document.createElement('aside'); panel.className = 'notebook-panel';
    panel.innerHTML = `<header><strong>${t('笔记本', 'Notebook')}</strong><button data-app="notebook" aria-label="${t('关闭笔记本', 'Close notebook')}">×</button></header>${clippingsView()}`;
    root.querySelector('.desktop-layout').append(panel);
  }
  workspace?.sync();
  if (focus) {
    const target = pane?.querySelector('h1') || pane;
    target?.focus({ preventScroll: true });
  }
}
function switchApp(app) {
  if (app === 'chat') { workspace.openMessages(); return; }
  if (app === 'notebook' && ['browser', 'files'].includes(state.app)) { state.clippingsOpen = !state.clippingsOpen; state.notebookOpen = false; persist(); render(); return; }
  if (app === 'casebook' && ['browser', 'files'].includes(state.app)) { state.notebookOpen = !state.notebookOpen; state.clippingsOpen = false; persist(); render(); return; }
  if (!['chat', 'files', 'browser', 'casebook', 'notebook'].includes(app)) return;
  if (app === 'files' && !state.read.length && !state.completed) return goDocument('note', 'files');
  rememberScroll();
  if (app === 'files') { state.doc = null; state.folder = ''; }
  if (app === 'browser' && state.doc && !isInternetDocument(BY_ID[state.doc])) state.doc = null;
  state.app = app;
  persist(); render({ focus: true });
}
function goDocument(id, app) {
  rememberScroll();
  const next = openDocument(state, id);
  if (next === state) return;
  state = next;
  if (app === 'files') state.app = 'files';
  persist(); render({ focus: true });
  announce(t('已打开：', 'Opened: ') + local(BY_ID[id]?.title));
}
function doSearch(query) {
  rememberScroll();
  state.query = String(query).trim().slice(0, 120);
  state.searches = [...state.searches.filter(s => s !== state.query), state.query].filter(Boolean).slice(-20);
  state.searchShown = true; state.doc = null; state.app = 'browser';
  persist(); render({ focus: true, restore: false });
  announce(`${search(state, state.query).length} ${t('份检索结果', 'search results')}`);
}

root.addEventListener('click', event => {
  const control = event.target.closest('button, a, summary, select, input[type=checkbox], input[type=radio]');
  if (event.isTrusted && control && !control.disabled && control.getAttribute('aria-disabled') !== 'true') desktopClick.play();
}, true);
root.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button || button.disabled) return;
  if (button.dataset.folder) { state.folder = button.dataset.folder; state.doc = null; persist(); render(); return; }
  if (button.dataset.file) return goDocument(button.dataset.file, 'files');
  if (button.dataset.removeClipping !== undefined) { state.clippings.splice(Number(button.dataset.removeClipping), 1); persist(); render(); return; }
  if (button.dataset.app) return switchApp(button.dataset.app);
  if (button.dataset.open) return goDocument(button.dataset.open, 'browser');
  if (button.dataset.search !== undefined) return doSearch(button.dataset.search);
  if (button.dataset.size) {
    rememberScroll(); state.readerSize = Math.max(18, Math.min(24, state.readerSize + Number(button.dataset.size)));
    persist(); render(); root.querySelector(`[data-size="${button.dataset.size}"]`)?.focus({ preventScroll: true }); return;
  }
  const action = button.dataset.action;
  if (action === 'click-sound') { rememberScroll(); state.clickSound = !state.clickSound; persist(); render(); return; }
  if (action === 'folder-home') { state.folder = ''; state.doc = null; persist(); render(); return; }
  if (action === 'save-clipping') {
    const source = state.noteSource;
    if (!state.noteDraft.trim()) return;
    if (!source || !state.read.includes(source)) { announce(t('请先从文章复制内容，再粘贴到笔记本。', 'Copy text from an article before pasting it here.')); return; }
    state.clippings.push({ text: state.noteDraft.trim().slice(0, 10000), source });
    state.clippings = state.clippings.slice(-200); state.noteDraft = ''; state.noteSource = null; persist(); render(); return;
  }
  if (action === 'toggle-notebook') { rememberScroll(); state.notebookOpen = !state.notebookOpen; state.clippingsOpen = false; persist(); render(); return; }
  if (action === 'language') { rememberScroll(); state.lang = state.lang === 'zh' ? 'en' : 'zh'; persist(); render(); }
  if (action === 'minimize') { rememberScroll(); state.app = 'desktop'; persist(); render(); }
  if (action === 'back-to-index') { rememberScroll(); state.doc = null; persist(); render({ focus: true, restore: false }); }
  if (action === 'hint' && state.hint < 3) {
    const scroll = root.querySelector('.window-content')?.scrollTop || 0;
    state.hint++; persist(); render();
    root.querySelector('.window-content').scrollTop = scroll;
    root.querySelector('.help-area p:last-child')?.scrollIntoView({ block: 'nearest' });
    root.querySelector('[data-action="hint"]')?.focus({ preventScroll: true });
  }
  if (action === 'reset') root.querySelector('dialog').showModal();
  if (action === 'cancel-reset') root.querySelector('dialog').close();
  if (action === 'confirm-reset') {
    const lang = state.lang;
    try { localStorage.removeItem(SAVE_KEY); saveBlocked = false; storageWarning = ''; }
    catch { saveBlocked = true; storageWarning = 'write'; }
    state = fresh(); state.lang = lang; errors = []; workspace.reset(); persist(); render();
  }
});
root.addEventListener('keydown', desktopClick.keydown);
root.addEventListener('input', event => {
  const input = event.target;
  if (input.id === 'note-draft') { state.noteDraft = input.value.slice(0, 10000); persist(); }
  if (input.name === 'query') { state.query = input.value.slice(0, 120); persist(); }
});
root.addEventListener('change', event => {
  const field = event.target;
  if (field.form?.id !== 'case-form' || !Object.hasOwn(CHOICE_OPTIONS, field.name)) return;
  state.choices[field.name] = field.value;
  persist();
  // Remove the previous submission's verdict without judging the new choice.
  if (errors.length) { rememberScroll(); errors = []; render(); root.querySelector('#' + field.id)?.focus({preventScroll:true}); }
});
root.addEventListener('submit', event => {
  event.preventDefault();
  if (event.target.id === 'search-form') return doSearch(new FormData(event.target).get('query'));
  if (event.target.id !== 'case-form') return;
  const result = submitChoices(state);
  errors = result.errors;
  if (result.ok) {
    state = result.state; workspace.completeSample(); persist(); render({ focus: true, restore: false });
    root.querySelector('.complete-note')?.scrollIntoView({ block: 'start' });
    announce(local(UI_COPY.newMessage));
  } else {
    const scroll = root.querySelector('.window-content').scrollTop;
    render({ restore: false });
    root.querySelector('.window-content').scrollTop = scroll;
    root.querySelector('#feedback')?.scrollIntoView({ block: 'nearest' });
    root.querySelector('[aria-invalid="true"]')?.focus({ preventScroll: true });
  }
});
root.addEventListener('scroll', event => {
  if (event.target.matches('.window-content')) { rememberScroll(); persist(); }
  if (event.target.matches('.notebook-panel')) { state.notebookScroll = event.target.scrollTop; persist(); }
}, true);
window.addEventListener('pagehide', () => { rememberScroll(); persist(); });
photoViewer = createPhotoViewer({ root, t, escape, getPhoto(id) {
  const doc = BY_ID[id], image = storyImages[doc?.figure];
  if (state.doc !== id || !canRead(state, id) || !image) return null;
  return { title: local(doc.title), markup: art(doc.figure), width: image.width, height: image.height };
} });
workspace = createWorkspace({ getState: () => state, persist, render, rememberScroll, openSource: goDocument, notify: desktopClick.notify });
render();
