import {createChapterSevenStatic} from './chapter-seven-static.js';
import {chapterEightStarted,enterChapterEight,recordChapterEightSearch,toggleChapterEightIdentity,confirmChapterEightIdentity} from './chapter-eight-model.js';
import {chapterEightNotebookView,chapterEightResultsView} from './chapter-eight-view.js';
import {createChapterEightUI} from './chapter-eight-ui.js';
import {createChapterSevenInvitationUI} from './chapter-seven-invitation-ui.js';
import {createChapterSevenVitieUI} from './chapter-seven-vitie-ui.js';
import {createChapterSevenVoice} from './chapter-seven-voice.js';
import {createInvestigationGuide} from './investigation-guide-ui.js';
import {EYE_INTRODUCTION_ID,EYE_INTRODUCTION_BATCH,shouldIntroduceEye} from './chapter-mail.js';
import {createChapterSevenUI,emergencyFileView,chapterSevenNotebookView} from './chapter-seven-ui.js';
import {beginChapterSevenEncounter,chapterSevenEntered,chapterSevenControlLocked,chapterSevenControlRestored,chapterSevenEventActive,chapterSevenAppAllowed,chapterSevenSourceAllowed,submitChapterSeven,claimChapterSevenVoice,isChapterSevenDylanQuery,chapterSevenAppsRevealed,revealChapterSevenApps,finishChapterSevenFirstVoice,CHAPTER_SEVEN_VITIE_ARCHIVE} from './chapter-seven-model.js';
import {chapterTitle} from './chapter-names.js';
import { vietyStarted, submitViety } from './viety-model.js';
import { vietyAppView, vietyCasebookView } from './viety-view.js';
import {matthewStarted,finishPoliceMail,switchPoliceSection,caseFolderAvailable,policeInstalled,installPoliceTerminal,fileChapterFiveNews,submitMatthew} from './matthew-model.js';
import {matthewCasebookView,policeTerminalView} from './matthew-view.js';
import {chapterSixAvailableLines,veraStarted,unlockVeraSite} from './vera-model.js';
import {enterChapterSix,acknowledgeChapterSixMailNotice,submitChapterSix} from './chapter-six-model.js';
import {veraCasebookView,veraSiteView} from './vera-view.js';
import { MUSIC_LIBRARY } from './music-library.js';
import { AVAILABLE_MUSIC } from './music-files.js';
import { getGlobalMusic } from './global-music.js';
import { createMusicControls } from './music-controls.js';
import { INTRO_ID, chapter2Started } from './chapter-access.js';
import { playIntro } from './opening-intro.js';
import {createStartMenu} from './start-menu.js';
import { publicSearchMarks, searchMarkPattern } from './search-rules.js';
import { visibleAnnieQuestions, annieAnswerOptions, annieChoiceId, unmappedAnnieDraft, submitAnnie, annieComplete, annieQuestionVerified } from './annie-model.js';
import { submitNora, restoreNora, noraBlogAvailable } from './nora-model.js';
import { noraCasebookView } from './nora-view.js';
import { blogView } from './blog-view.js';
import { openBrowserUrl } from './blog-router.js';
import { storyImages, createPhotoViewer } from './chapter-images.js';
import { CHOICE_OPTIONS, unmappedDraft } from './notebook-choices.js';
import { ASSETS, BY_ID, HINTS, UI_COPY, PUBLIC_WEB_DOCUMENTS, PRIVATE_DOCUMENTS, sourceById } from './chapter-data.js';
import { availableChapter as unlockedChapter, SAVE_KEY, fresh, hydrate, unlockedApps, openDocument, search, searchBatch, canRead, fileDocuments, isInternetDocument, isBrowserDocument, rememberReadingView, readingPosition, switchReadingApp, submitChoices, objective, FEEDBACK } from './chapter-model.js';
import { createDesktopClick } from './desktop-audio.js';
import { createWorkspace } from './desktop-shell.js';
import { reuseById } from './reuse/ready-icons.js';
import { DESKTOP_PROGRAM_ICONS, FOLDER_ICON_IDS } from './desktop-program-icons.js';
import { createVietyInstaller, startVietyInstall } from './viety-installer.js';
import {createPoliceInstaller,startPoliceInstall} from './police-installer.js';
import {createDownloadSound} from './download-audio.js';

import {createPopup} from './mr-popup.js';
const root = document.querySelector('#root');
const announcement = document.querySelector('#announcement');
const t = (zh, en) => state.lang === 'en' ? en : zh;
const local = value => typeof value?.[state.lang] === 'string' ? value[state.lang] : value?.[state.lang] ?? '';
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
let state = fresh();
let errors = [];
let annieFeedback = null;
let noraFeedback = null;
let vietyFeedback = null;
let matthewFeedback = null;
let veraFeedback=null,veraSiteFeedback=null;
let investigationGuide=null;
let chapterEightUI=null;
let chapterSevenUI=null,chapterSevenVitieUI=null,chapterSevenInvitationUI=null,chapterSevenFeedback=null;
const chapterSevenVoice=createChapterSevenVoice({getLanguage:()=>state.lang});
let searchRequest=0;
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

if(state.chapterSeven.voiceTriggered&&state.chapterSeven.voicePending){const query=state.chapterSeven.voicePending;state=finishChapterSevenFirstVoice(state);if(!chapterEightStarted(state)){state.query=query;state.searchShown=true;state.app='browser';state.doc=null;}delete state.chapterSeven.voicePending;}
// Explicit preview replay changes presentation only; chapter access still comes from saved reviews and reads.
const introReplay = new URLSearchParams(location.search).get('intro') === '1';
if(introReplay){state.introSeen=false;state.workspace='chat';}
// Opening a simulated link in another tab must also stay on the game host.
// Consume this navigation once so later refreshes retain the current reader.
const webRoute=new URLSearchParams(location.hash.slice(1)).get('web');
if(webRoute) {
  if(state.remoteConnected&&!introReplay) {
    const next=openBrowserUrl(state,webRoute);
    if(next!==state)state={...next,workspace:'computer'};
  }
  history.replaceState(null,'',location.pathname+location.search);
}
const music=getGlobalMusic({tracks:MUSIC_LIBRARY.map(track=>({...track,src:globalThis.XueliAssets?.[track.src]||track.src})),available:AVAILABLE_MUSIC,chapter:unlockedChapter(state)});
const musicControls=createMusicControls({manager:music,getLanguage:()=>state.lang,host:document.querySelector('#workspace-tabs')});
let workspace;
let gameStarted=false;
let photoViewer;
let vietyInstaller;
let policeInstaller;
const desktopClick = createDesktopClick({ enabled: () => gameStarted && state.workspace === 'computer' && state.clickSound, notificationsEnabled: () => gameStarted && state.clickSound });
const downloadSound=createDownloadSound({enabled:()=>state.workspace==='computer'&&state.clickSound});
const chapterSevenStatic=createChapterSevenStatic({active:()=>gameStarted&&chapterSevenEventActive(state)&&state.introSeen,enabled:()=>state.clickSound,paused:()=>document.hidden||music.getState().gamePaused});
music.subscribe(()=>chapterSevenStatic.sync());
window.addEventListener('snowley:bad-ending',()=>chapterSevenStatic.sync());
window.addEventListener('snowley:chapter-seven-timeout',()=>chapterSevenStatic.sync());
window.addEventListener('pagehide',()=>chapterSevenStatic.dispose(),{once:true});
function persist() {
  if (saveBlocked) return;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); }
  catch { storageWarning = 'write'; saveBlocked = true; }
}
function rememberScroll() {
  if(state.workspace !== 'computer' || root.hidden)return;
  const pane = root.querySelector('.window-content');
  if (pane && state.doc && ['browser', 'files', 'mail', 'viety','police'].includes(state.app)) state.scroll[state.doc] = pane.scrollTop;
  if (pane) state=rememberReadingView(state,pane.scrollTop);
}
function announce(message) { announcement.textContent = message; }
function art(id, sizeClass = '') {
  const desktopIcon=DESKTOP_PROGRAM_ICONS[id];
  if(desktopIcon){
    const upgraded=id==='app-browser'&&chapterSevenControlRestored(state);
    const label=upgraded?appName('browser'):local(desktopIcon.label);
    const star=upgraded?'<svg class="search-upgrade-star" viewBox="0 0 11 11" shape-rendering="crispEdges" aria-hidden="true"><path d="M5 0h1v3h1v1h1v1h3v1H8v1H7v1H6v3H5V8H4V7H3V6H0V5h3V4h1V3h1Z" fill="#fff0a3" stroke="#94610c" stroke-width="1" paint-order="stroke fill"/></svg>':'';
    return `<span class="art native-desktop-art icon-${escape(upgraded?'gold':desktopIcon.palette)} ${upgraded?'upgraded-search-art':''} ${sizeClass}" data-asset="${escape(id)}" role="img" aria-label="${escape(label)}"><img src="${escape(globalThis.XueliAssets?.[desktopIcon.file]||desktopIcon.file)}" width="72" height="72" alt="" draggable="false">${star}</span>`;
  }
  const approvedImage = storyImages[id];
  if (approvedImage) return `<span class="art story-art ${sizeClass}" data-asset="${escape(id)}" role="img" aria-label="${escape(local(ASSETS[id]))}"><img src="${escape(approvedImage.file)}" width="${approvedImage.width}" height="${approvedImage.height}" alt="" draggable="false" decoding="async"></span>`;
  const ready = reuseById[id];
  if (ready?.status === 'ready') return `<span class="art borrowed-art palette-${escape(ready.palette)} ${sizeClass}" data-asset="${escape(id)}" role="img" aria-label="${escape(local(ASSETS[id]))}"><img src="reuse/${escape(ready.file)}" width="48" height="48" alt=""></span>`;
  const [cols, rows] = ASSETS[id]?.tiles || [1, 1];
  return `<span class="art art-${cols}x${rows} ${sizeClass}" data-asset="${escape(id)}" role="img" aria-label="${escape(t('需要画：', 'To draw: ') + local(ASSETS[id]))}" aria-description="${escape(local(UI_COPY.pendingArt))}"><strong>${t('需要画', 'To draw')}</strong><small>${64 * cols} × ${64 * rows}</small></span>`;
}
const APP_NAMES = { chat: ['微信', 'WeChat'], files: ['文件', 'Files'], mail: ['邮件', 'Mail'], browser: ['资料搜索', 'Source search'], notebook: ['笔记本', 'Notebook'], casebook: ['调查笔记', 'Casebook'], viety:['VIETY','VIETY'],police:['警局内部终端','Police terminal'] };
const appName = app => app==='browser'&&chapterSevenControlRestored(state)?local(globalThis.SnowleyChapterEightCopy.browserName):APP_NAMES[app]?.[state.lang === 'en' ? 1 : 0] ?? '';
const sourceName = doc => local(doc.origin);
const mailParty=value=>typeof value==='string'?value:local(value);

function chatView() {
  return `<button data-app="chat">${t('返回微信','Return to WeChat')}</button>`;
}
const FOLDERS = { important: ['重要文件','Important files'], 'internal-archive':['内部档案','Internal records'], 'private-letters':['私人信件','Private letters'], personal: ['我的文档', 'My Documents'], unsorted: ['未整理', 'Unsorted'], weekly: ['雪梨镇周刊', 'Snowley Weekly'], directory: ['商户资料', 'Business directory'], interview: ['采访文档', 'Interviews'], mail: ['邮件留存', 'Saved mail'], 'north-shore': ['北岸观察', 'North Shore Observer'], riverbend: ['河湾公告', 'Riverbend Bulletin'], youth: ['雪梨青年报', 'Snowley Youth'], hotel:['静水旅馆','Stillwater Hotel'], 'riverbend-weekly':['河湾周刊','Riverbend Weekly'], 'outside-window':['隔壁老王','The Wang Next Door'],viety:['位体教公开资料','Viety public publications'],'ohio-life':['俄亥俄生活报','Ohio Life'],'snowley-evening':['雪梨镇晚报','Snowley Evening News'],'police-public':['警局公开资料','Public police notices'],'unresolved-cases':['未结案件','Unresolved cases'],'vera-private':['维拉私人网站','Vera private website'],'commercial-weekly':['雪梨镇商业周刊','Snowley Business Weekly'],entertainment:['雪梨镇娱乐报','Snowley Entertainment News'],'snowley-folklore':['雪梨镇怪谈','Snowley Strange Tales'],'snowley-profiles':['雪梨镇人物','Snowley Profiles'],'snowley-daily':['雪梨镇每日新闻','Snowley Daily News'] };
// Filing is already recorded by openDocument; this is a transient receipt only.
const filingNotice=document.createElement('aside');
filingNotice.id='file-added-notice';filingNotice.hidden=true;
filingNotice.setAttribute('role','status');filingNotice.setAttribute('aria-live','polite');filingNotice.setAttribute('aria-atomic','true');
document.body.append(filingNotice);
let filingTimer;
const mailQueryNotice=document.createElement('aside');mailQueryNotice.id='chapter-six-mail-notice';mailQueryNotice.hidden=true;mailQueryNotice.setAttribute('role','status');mailQueryNotice.setAttribute('aria-live','polite');document.body.append(mailQueryNotice);
let mailQueryNoticeTimer;
function hideMailQueryNotice(){clearTimeout(mailQueryNoticeTimer);mailQueryNotice.hidden=true;}
function showMailQueryNotice(){mailQueryNotice.textContent=t('警局内部邮件权限已经全部打开！','All police internal mail permissions are now enabled!');mailQueryNotice.hidden=false;mailQueryNoticeTimer=setTimeout(hideMailQueryNotice,4500);}

function filingMessage(folder) {
  const name=FOLDERS[folder]?.[state.lang==='en'?1:0];
  return name ? t(`已加入「${name}」文件夹`,`Added to “${name}” folder`) : '';
}
function hideFilingNotice() {
  clearTimeout(filingTimer);filingNotice.hidden=true;
  for(const animation of filingNotice.getAnimations())animation.cancel();
  filingNotice.textContent='';delete filingNotice.dataset.folder;
}
function showFilingNotice(folder) {
  const message=filingMessage(folder);
  if(!message || state.workspace!=='computer')return;
  hideFilingNotice();filingNotice.dataset.folder=folder;filingNotice.textContent=message;filingNotice.hidden=false;
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)filingNotice.animate([
    {opacity:0,transform:'translateY(-6px)'},{opacity:1,transform:'none',offset:.06},
    {opacity:1,transform:'none',offset:.88},{opacity:0,transform:'none'}
  ],{duration:3200,fill:'forwards'});
  filingTimer=setTimeout(hideFilingNotice,3200);
}
function folderCard(id,count) {
  return `<button class="folder-card" data-folder="${id}">${art(FOLDER_ICON_IDS[id]||'app-files')}<strong>${escape(FOLDERS[id][state.lang==='en'?1:0])}</strong><small>${count}</small></button>`;
}
function filesView() {
  if(chapterSevenControlLocked(state))return state.doc==='CH7-URGENT'?readerView(BY_ID['CH7-URGENT']):`<div class="file-list"><div class="file-row emergency-file-row"><h2>${escape(local(BY_ID['CH7-URGENT'].title))}</h2><button data-file="CH7-URGENT">${t('打开','Open')}</button></div></div>`;
  if (state.doc) return readerView(BY_ID[state.doc]);
  const available=fileDocuments(state),children=['unsorted','unresolved-cases'];
  const inFolder=(doc,id)=>doc.folderId===id||id==='personal'&&children.includes(doc.folderId);
  const emergency=!chapterEightStarted(state)&&available.find(doc=>doc.id==='CH7-URGENT');
  const emergencyEntry=emergency?`<div class="file-row emergency-file-row"><h2>${escape(local(emergency.title))}</h2><button data-file="CH7-URGENT">${t('打开','Open')}</button></div>`:'';
  if(!state.folder)return `${emergencyEntry}<div class="folder-grid">${Object.keys(FOLDERS).filter(id=>!children.includes(id)&&(available.some(doc=>inFolder(doc,id))||id==='personal'&&matthewStarted(state))).map(id=>folderCard(id,available.filter(doc=>inFolder(doc,id)).length)).join('')}</div>`;
  const documents=available.filter(doc=>doc.folderId===state.folder);
  const nested=state.folder==='personal'?children.filter(id=>available.some(doc=>doc.folderId===id)||id==='unresolved-cases'&&caseFolderAvailable(state)):[];
  return `<button class="text-button" data-action="folder-home">${children.includes(state.folder)?t('← 我的文档','← My Documents'):t('← 所有文件夹','← All folders')}</button><h1>${escape(FOLDERS[state.folder][state.lang==='en'?1:0])}</h1>${nested.length?`<div class="folder-grid">${nested.map(id=>folderCard(id,available.filter(doc=>doc.folderId===id).length)).join('')}</div>`:''}<div class="file-list">${documents.map(doc=>`<div class="file-row"><h2>${escape(local(doc.title))}</h2><button data-file="${doc.id}">${t('打开','Open')}</button></div>`).join('') || `<p>${t('没有可显示的文件。','No files to show.')}</p>`}</div>`;
}
function chooseCaseFolder(id){
  if(id!=='CH5-01'||!matthewStarted(state)||!state.read.includes(id)||state.matthew.filedSources.includes(id))return;
  const dialog=document.createElement('dialog');dialog.className='case-file-picker';
  const close=()=>dialog.close();
  dialog.innerHTML=`<h2>${t('放入文件夹','Place in folder')}</h2><p>${escape(local(BY_ID[id].title))}</p><button data-case-folder="personal">${t('我的文档','My Documents')}</button><div class="case-folder-destination" hidden><p>${t('我的文档 / 未结案件','My Documents / Unresolved cases')}</p><button data-confirm-case-folder>${t('放入此文件夹','Place in this folder')}</button></div><button data-cancel-case-folder>${t('取消','Cancel')}</button>`;
  dialog.querySelector('[data-case-folder]').onclick=()=>{dialog.querySelector('.case-folder-destination').hidden=false;dialog.querySelector('[data-confirm-case-folder]').focus();};
  dialog.querySelector('[data-cancel-case-folder]').onclick=close;
  dialog.querySelector('[data-confirm-case-folder]').onclick=()=>{
    rememberScroll();const next=fileChapterFiveNews(state,id,'unresolved-cases');if(next===state)return;
    state=next;workspace.completeChapter('chapter-05-terminal');state=switchReadingApp(state,'files');state.folder='unresolved-cases';state.doc=null;state=rememberReadingView(state,0);close();persist();render({focus:true});showFilingNotice('unresolved-cases');
  };
  dialog.onclose=()=>dialog.remove();document.body.append(dialog);dialog.showModal();
}
function searchToolbar() {
  return `<button class="notebook-shortcut" data-action="toggle-notebook">${t('调查笔记', 'Investigation notes')}</button><button class="text-button browser-home" data-action="browser-home">${t('首页', 'Home')}</button><div class="browser-toolbar"><form id="search-form" class="search-form" role="search"><label class="sr-only" for="query">${t('检索词', 'Search terms')}</label><input id="query" name="query" type="search" value="${escape(state.query)}" placeholder="${t('输入完整名称', 'Enter a full name')}" maxlength="120" autocomplete="off"><button type="submit">${t('检索', 'Search')}</button></form><p class="search-note">${chapterEightStarted(state)?t('内部资料检索','Internal records search'):t('互联网资料检索', 'Public web search')}</p></div>`;
}
function mailView() {
  if(state.doc) return readerView(BY_ID[state.doc]);
  const mails = PRIVATE_DOCUMENTS.filter(doc=>doc.entryPoint==='mail' && canRead(state,doc.id));
  return `<section class="local-mail"><p class="article-kicker">${t('本地邮件', 'Local mail')}</p><h1>${t('邮件留存', 'Saved mail')}</h1>${mails.map(doc=>`<article class="file-row"><div><h2>${escape(local(doc.title))}</h2><p>${escape(mailParty(doc.mail.from))} → ${escape(mailParty(doc.mail.to))} ${escape(doc.mail.sent)}</p>${doc.mail.state==='draft'?`<strong class="mail-draft-state">${escape(local(doc.status))}</strong>`:''}</div><button data-open="${doc.id}">${t('打开','Open')}</button></article>`).join('')}</section>`;
}
function searchHome() {
  if(chapterEightStarted(state))return `<section class="search-home"><h1>${escape(appName('browser'))}</h1></section>`;
  return `<section class="search-home"><h1>${t('从文章里的完整名称开始。', 'Start with a full name from an article.')}</h1><p>${t('检索公开新闻、商户资料和已发表文章。私人文件请打开「文件」查看。', 'Search public news, business listings and published articles. Open Files to view private documents.')}</p></section>`;
}
function resultsView() {
  if(chapterEightStarted(state))return chapterEightResultsView({state,results:search(state,state.query),t,local,escape});
  const results = search(state, state.query);
  return `<section class="search-results"><h1>${t('检索：', 'Search: ')}${escape(state.query)}</h1><p class="muted">${results.length} ${t('份资料', 'sources')}</p>${state.searches.length > 1 ? `<div class="search-history">${state.searches.filter(q => q !== state.query && search(state, q).length > 0).slice(-4).map(q => `<button class="text-button" data-search="${escape(q)}">${escape(q)}</button>`).join('')}</div>` : ''}${results.length ? results.map(doc => `<article class="search-result"><p class="result-meta">${escape(sourceName(doc).replace(/\s+[\/—–]\s+/g,' '))}   ${escape(doc.dateLabel ? local(doc.dateLabel) : doc.date)}${state.read.includes(doc.id) ? '   ' + t('已读', 'Read') : ''}</p><h2><button class="text-button" data-open="${doc.id}">${escape(local(doc.title))}</button></h2><p>${escape((local(doc.deck) || local(doc.paragraphs)[0] || t('正文待补充','Full text pending')).slice(0, state.lang === 'en' ? 180 : 80))}…</p><p class="result-meta">${escape(doc.file)}</p></article>`).join('') : `<p class="empty-result">${local(UI_COPY.noResults)}</p>`}</section>`;
}
let markedTermsKey = '', markedTermsPattern = null, markedTermsForRender=false;
function searchableText(value) {
  if(!markedTermsForRender){
  markedTermsForRender=true;
  const key = unlockedChapter(state) + ':' + state.lang + ':' + state.read.join(',') + ':' + state.completed + ':' + JSON.stringify([state.annie.reviews,state.nora.reviews]);
  if (markedTermsKey !== key) {
    markedTermsKey = key;
    const docs = PUBLIC_WEB_DOCUMENTS.filter(doc => canRead(state, doc.id));
    const terms=[...new Set(docs.flatMap(doc => publicSearchMarks(doc.id)))].filter(term=>term.length>=2),results=searchBatch(state,terms);
    const candidates=terms.filter((term,index)=>results[index].length>0||chapterSevenEntered(state)&&state.read.includes('CH7-NEWS-NORTH-RIDGE')&&isChapterSevenDylanQuery(term)).sort((a,b)=>b.length-a.length);
    markedTermsPattern = candidates.length ? new RegExp(candidates.map(searchMarkPattern).join('|'), 'giu') : null;
  }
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
function readerView(doc,{insideVera=false}={}) {
  if (!doc || !canRead(state, doc.id)) return `<p>${t('这份资料目前无法打开。', 'This source is not available yet.')}</p>`;
  if(doc.id==='CH7-URGENT')return emergencyFileView(doc,{t,local,escape});
  if(doc.approvalStatus==='NEEDS_APPROVED_COPY')return `<article class="reader pending-source" data-document="${doc.id}"><header class="article-heading"><p class="article-kicker">${escape(local(doc.origin))}   ${escape(local(doc.dateLabel)||doc.date)}</p><h1>${escape(local(doc.title))}</h1></header><p class="pending-copy">${t('正文待补充。','Full text pending.')}</p></article>`;
  if(!insideVera&&['vera-home','vera-note'].includes(doc.kind))return veraSiteView(doc,{state,t,local,escape,feedback:veraSiteFeedback,renderNote:note=>readerView(note,{insideVera:true})});
  if(doc.kind==='blog')return `${state.app==='files'?`<button class="text-button" data-action="back-to-index">${t('← 文件夹','← Files')}</button>`:''}${blogView(doc,{state,t,local,escape,searchableText})}`;
  const isWeekly = ['weekly','news'].includes(doc.kind);
  const photoBelowBody = doc.id === 'diary';
  const paragraphs = local(doc.paragraphs);
  const photoInline = !photoBelowBody && storyImages[doc.figure] && Number.isInteger(doc.photoAfterParagraph) && doc.photoAfterParagraph > 0 && doc.photoAfterParagraph <= paragraphs.length;
  const photoMarkup = storyImages[doc.figure] ? articlePhoto(doc) : '';
  const captionMarkup = doc.caption ? `<p class="article-caption">${searchableText(local(doc.caption))}</p>` : '';
  const bodyParagraph=(p,i)=>{
    if(doc.emphasisParagraphs?.includes(i))return `<p><strong>${escape(p)}</strong></p>`;
    if(doc.sectionHeadings?.includes(i))return `<h2>${searchableText(p)}</h2>`;
    const range=doc.listRanges?.find(([start,end])=>i>=start&&i<end);
    const text=doc.plainParagraphs?.includes(i)?escape(p):searchableText(p);
    return range?`${i===range[0]?'<ul>':''}<li>${text}</li>${i===range[1]-1?'</ul>':''}`:`<p>${text}</p>`;
  };
  return `${['files','mail'].includes(state.app) ? `<button class="notebook-shortcut" data-action="toggle-notebook">${t('打开调查笔记', 'Open investigation notes')}</button>` : ''}<nav class="browser-nav" aria-label="${t('阅读工具', 'Reading tools')}"><button class="text-button" data-action="back-to-index">${state.app === 'files' ? t('← 文件夹', '← Files') : state.app === 'mail' ? t('← 邮件列表', '← Mail') : state.app==='viety'?t('← 公开介绍','← Public information'):t('← 返回检索', '← Search')}</button><button data-app="notebook">${t("笔记本", "Notebook")}</button><div class="reading-controls"><span>${t('字号', 'Text')}</span><button data-size="-2" aria-label="${t('缩小正文', 'Smaller text')}" ${state.readerSize === 18 ? 'disabled' : ''}>A−</button><button data-size="2" aria-label="${t('放大正文', 'Larger text')}" ${state.readerSize === 24 ? 'disabled' : ''}>A+</button></div></nav><article class="reader" data-document="${doc.id}" data-kind="${doc.kind}">${isWeekly ? `<div class="masthead"><strong>${escape(sourceName(doc).split(' / ')[0])}</strong><small>${doc.kind === 'news' ? '' : t('周末慢一点，镇上也一样。', 'A little time for the town.') + '<br>'}${escape(doc.dateLabel ? local(doc.dateLabel) : doc.date)}</small></div>` : ''}<header class="article-header"><p class="article-kicker">${escape(sourceName(doc).replace(/\s+[\/—–]\s+/g,' '))}</p><div class="article-heading ${storyImages[doc.figure] ? 'article-heading-with-photo' : ''}">${doc.figure && !storyImages[doc.figure] ? art(doc.figure) : ''}<div><h1 tabindex="-1">${escape(local(doc.heading||doc.title))}</h1>${doc.deck ? `<p class="deck">${searchableText(local(doc.deck))}</p>` : ''}<p class="byline">${escape(local(doc.author))}   ${escape(doc.dateLabel ? local(doc.dateLabel) : doc.date)}</p>${doc.mail?.state==='draft'?`<p class="mail-draft-state">${escape(local(doc.status))}</p>`:''}</div></div>${!photoBelowBody && !photoInline ? photoMarkup : ''}${!photoInline ? captionMarkup : ''}</header>${doc.mail ? `<dl class="mail-headers"><div><dt>${t('发件人', 'From')}</dt><dd>${escape(mailParty(doc.mail.from))}</dd></div><div><dt>${t('收件人', 'To')}</dt><dd>${escape(mailParty(doc.mail.to))}</dd></div><div><dt>${t('日期', 'Date')}</dt><dd>${escape(doc.mail.sent)}   ${doc.mail.weekday?escape(local(doc.mail.weekday)):t('星期日', 'Sunday')}</dd></div><div><dt>${t('主题', 'Subject')}</dt><dd>${escape(local(doc.title))}</dd></div></dl>` : ''}<div class="article-body">${paragraphs.map((p,i) => `${bodyParagraph(p,i)}${photoInline && i+1 === doc.photoAfterParagraph ? photoMarkup + captionMarkup : ''}`).join('')}</div>${photoBelowBody && storyImages[doc.figure] ? articlePhoto(doc) : ''}${doc.status ? `<aside class="mail-status" aria-label="${t('本机邮件查看器状态', 'Local mail viewer status')}"><small>${t('本机留存状态', 'LOCAL COPY STATUS')}</small><p>${escape(local(doc.status))}</p></aside>` : ''}<footer class="article-end"><p>${escape(doc.file)}</p>${doc.id==='CH5-01'&&!state.matthew.filedSources.includes(doc.id)?`<button data-file-case-news="${doc.id}">${t('放入文件夹','Place in folder')}</button>`:''}${doc.id === INTRO_ID ? `<button class="text-button" data-action="minimize">${t('返回桌面','Return to desktop')}</button>` : ''}${doc.id === 'weekly' ? `<div class="related-reading"><p>${local(UI_COPY.optional)}</p><button class="text-button" data-open="letter">${escape(local(BY_ID.letter.title))}</button></div>` : ''}</footer></article>`;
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
function appointmentView() {
  const fieldError = field => errors.some(error => error.field === field);
  const select = (field, label, errorField = field) => `<div><label for="${field}">${label}</label><select id="${field}" name="${field}" aria-invalid="${fieldError(errorField)}" ${fieldError(errorField) ? 'aria-describedby="feedback"' : ''}><option value="">${t('请选择', 'Choose…')}</option>${CHOICE_OPTIONS[field].map(o => `<option value="${o.id}" ${state.choices[field] === o.id ? 'selected' : ''}>${escape(local(o.label))}</option>`).join('')}</select></div>`;
  const retained = unmappedDraft(state.draft);
  return `<section class="casebook"><h1 tabindex="-1">${chapterTitle(1,t)}</h1><h2>${local(UI_COPY.prompt)}</h2><p class="tutorial">${t('根据找到的线索，填写王楚人原本的计划。', 'Use the clues you\'ve found to fill in Wang Churen\'s original plan.')}</p>${retained.length ? `<details class="legacy-draft"><summary>${t('之前填写的答案', 'Your previous answers')}</summary>${retained.map(([field, value]) => `<p><strong>${local(UI_COPY[field])}</strong> ${escape(value)}</p>`).join('')}</details>` : ''}<form id="case-form" novalidate><div class="answer-fields"><fieldset class="choice-name wide"><legend>${local(UI_COPY.person)}</legend><div class="name-choice-fields">${select('surname', t('姓氏', 'Surname'), 'person')}${select('given', t('名字', 'Given name'), 'person')}</div></fieldset><div class="wide">${select('place', local(UI_COPY.place))}</div><div class="wide">${select('purpose', local(UI_COPY.purpose))}</div></div><div class="submit-row"><button class="primary" type="submit">${t('提交核对', 'Submit for review')}</button><p>${t('确认答案后点击提交，答错了可以重新选择。', 'Confirm your answers and click Submit. You can change any incorrect answers.')}</p></div>${errors.length ? `<div id="feedback" class="feedback" role="alert"><ul>${[...new Set(errors.map(e => e.code))].map(code => `<li>${escape(FEEDBACK[code][state.lang === 'en' ? 1 : 0])}</li>`).join('')}</ul></div>` : ''}</form>${state.completed ? `<div class="complete-note">${chapter2Started(state)?`<button class="text-button" data-case-chapter="2">${t('查看调查笔记', 'View investigation notes')}</button>`:''} <button class="text-button" data-app="chat">${t('查看消息', 'Read messages')}</button></div>` : ''}<div class="help-area"><button class="text-button" data-action="hint">${state.hint ? state.hint < 3 ? t('再给一点提示', 'Another hint') : t('已展开全部提示', 'All hints shown') : t('卡住了？查看提示', 'Stuck? Show a hint')}${state.hint ? `   ${state.hint}/3` : ''}</button>${local(HINTS).slice(0, state.hint).map((hint, i) => `<p>${i + 1}. ${escape(hint)}</p>`).join('')}</div><div class="bottom-links"><button class="text-button" data-app="browser">${t('← 回资料里继续看', '← Back to the sources')}</button><span>${t('答案会自动保存', 'Answers save automatically')}</span></div></section>`;
}
function casebookNavView(current){
  return `<nav class="chapter-tabs" aria-label="${t('调查章节','Investigation chapters')}"><button data-case-chapter="1" aria-pressed="${current===1}">${chapterTitle(1,t)}</button>${chapter2Started(state)?`<button data-case-chapter="2" aria-pressed="${current===2}">${chapterTitle(2,t)}</button>`:''}${unlockedChapter(state)>=3?`<button data-case-chapter="3" aria-pressed="${current===3}">${chapterTitle(3,t)}</button>`:''}${vietyStarted(state)?`<button data-case-chapter="4" aria-pressed="${current===4}">${chapterTitle(4,t)}</button>`:''}${matthewStarted(state)?`<button data-case-chapter="5" aria-pressed="${current===5}">${chapterTitle(5,t)}</button>`:''}${veraStarted(state)?`<button data-case-chapter="6" aria-pressed="${current===6}">${chapterTitle(6,t)}</button>`:''}${chapterSevenEntered(state)?`<button data-case-chapter="7" aria-pressed="${current===7}">${chapterTitle(7,t)}</button>`:''}${chapterEightStarted(state)?`<button data-case-chapter="8" aria-pressed="${current===8}">${chapterTitle(8,t)}</button>`:''}</nav>`;
}
function casebookView() {
  const current = state.casebookChapter <= unlockedChapter(state) ? state.casebookChapter : 1;
  const nav = casebookNavView(current);
  if(current===8&&chapterEightStarted(state))return nav+chapterEightNotebookView({state,t,local,escape});
  if(current===1 || unlockedChapter(state)<2) return nav + appointmentView();
  if(current===3 && unlockedChapter(state)>=3) return nav + noraCasebookView({state,t,local,escape,feedback:noraFeedback});
  if(current===4&&vietyStarted(state))return nav+vietyCasebookView({state,t,local,escape,feedback:vietyFeedback});
  if(current===5&&matthewStarted(state))return nav+matthewCasebookView({state,t,local,escape,feedback:matthewFeedback});
  if(current===7&&chapterSevenEntered(state))return nav+chapterSevenNotebookView({state,t,local,escape,feedback:chapterSevenFeedback});
  if(current===6&&veraStarted(state))return nav+veraCasebookView({state,t,local,escape,feedback:veraFeedback});
  const retained = unmappedAnnieDraft(state);
  const select = (field,question) => {
    const selected=annieChoiceId(state,field),raw=state.annie.draft[field];
    const isSurname=['surname','officerSurname'].includes(field),isGiven=['given','officerGiven'].includes(field);
    const label=isSurname?t('姓氏','Surname'):isGiven?t('名字','Given name'):local(question.prompt);
    return `<div><label ${isSurname||isGiven?'':'class="sr-only"'} for="annie-${field}">${escape(label)}</label><select id="annie-${field}" data-annie-field="${field}"><option value="">${question.id>=5?t('待查证','To investigate'):t('请选择','Choose…')}</option>${annieAnswerOptions(state,field).map(o=>`<option value="${escape(selected===o.id?raw:o.id)}" ${selected===o.id?'selected':''}>${escape(local(o.label))}</option>`).join('')}</select></div>`;
  };
  return nav + `<section class="casebook annie-casebook"><h1 tabindex="-1">${chapterTitle(2,t)}</h1><p>${t('从完整选项中选择，提交时统一核对。尚无把握的题目可留空。第二章先显示前四题。第三章解锁后，第5—9题才会显示，可以跨章节补选。','Choose from the full option pool and submit for review. Leave uncertain answers blank. Chapter two initially shows four questions. Questions 5–9 appear after chapter three unlocks and can be completed across chapters.')}</p>${retained.length?`<details class="legacy-annie-draft"><summary>${t('此前填写的文字（已保留）','Earlier writing (retained)')}</summary>${retained.map(([field,value])=>{const q=visibleAnnieQuestions(state).find(q=>q.fields.includes(field)||(field==='officer'&&q.id===8));return `<p><strong>${escape(q?local(q.prompt):field)}</strong> ${escape(value)}</p>`;}).join('')}</details>`:''}<form id="annie-form" novalidate>${visibleAnnieQuestions(state).map(q=>`<fieldset class="annie-question" data-question="${q.id}"><legend>${String(q.id).padStart(2,'0')} ${escape(local(q.prompt))}</legend>${q.fields.length>1?`<div class="name-choice-fields">${q.fields.map(field=>select(field,q)).join('')}</div>`:select(q.fields[0],q)}${q.id>=5&&annieQuestionVerified(state,q.id)?`<span class="reviewed-answer">${t('已核对','Reviewed')}</span>`:''}</fieldset>`).join('')}<button class="primary" type="submit">${t('提交核对','Submit for review')}</button>${annieFeedback?`<div id="annie-feedback" role="status"><p>${annieFeedback.errors.length?t('本次提交还需查证的题目：','Questions to investigate further: ')+annieFeedback.errors.map(id=>String(id).padStart(2,'0')).join(t('、',', ')):t('前四题已核对。','The first four questions have been reviewed.')}</p><p>${t('其他记录已保存，可以之后补完。','Your other notes are saved and can be completed later.')}</p></div>`:''}</form>${annieComplete(state)?`<div class="complete-note">${t('可以继续下一章了。','You can continue to the next chapter.')} <button data-case-chapter="3">${t('进入','Enter ')+chapterTitle(3,t)}</button></div>`:''}</section>`;
}
function render({ focus = false, restore = true } = {}) {
  markedTermsForRender=false;
  photoViewer?.close();
  const chapterEightEntry=enterChapterEight(state);if(chapterEightEntry!==state){state=chapterEightEntry;persist();}
  music.setChapter(unlockedChapter(state));
  if(!chapterSevenEntered(state)&&state.workspace==='computer'&&((state.app==='casebook'||state.notebookOpen)&&state.casebookChapter===6||BY_ID[state.doc]?.chapter===6)){
    const entered=enterChapterSix(state);if(entered!==state){state=entered;persist();}
  }
  let showMailUnlock=false;
  if(!chapterSevenEntered(state)&&state.workspace==='computer'){
    const acknowledged=acknowledgeChapterSixMailNotice(state);if(acknowledged!==state){state=acknowledged;persist();showMailUnlock=true;}
  }

  if(startVietyInstall(state))persist();
  if(startPoliceInstall(state))persist();
  if(state.workspace==='computer'&&vietyStarted(state)&&!state.viety.launchSeen){state=switchReadingApp(state,'viety');state.viety.launchSeen=true;state.vietyInstall.open=false;persist();}
  const unlocked = chapterSevenControlLocked(state)?(chapterSevenAppsRevealed(state)?['files','browser','casebook','notebook']:[]):['files',...(vietyStarted(state)?['viety']:[]),...(policeInstalled(state)?['police']:[]),'mail','browser','casebook','notebook'];
  const names = { chat: chatView, files: filesView, mail: mailView, browser: browserView, notebook: clippingsView, casebook: casebookView, viety:()=>vietyAppView({state,t,local,escape,readerView}),police:()=>policeTerminalView({state,t,local,escape}) };
  document.documentElement.lang = state.lang === 'en' ? 'en' : 'zh-CN';
  document.body.className = state.lang === 'en' ? 'en' : '';
  const activeBlog = state.app !== 'desktop' && BY_ID[state.doc]?.kind === 'blog' ? BY_ID[state.doc] : null;
  const activeObjective=chapterEightStarted(state)?['无敌搜索','Invincible Search']:chapterSevenEntered(state)?['紧急.txt','Emergency.txt']:matthewStarted(state)?['查看本地文件与警局内部终端，继续调查。','Open Files and the Police terminal to continue investigating.']:vietyStarted(state)?['查阅位体教公开资料与独立新闻，核对调查笔记。','Read the Viety Church publications and independent reports to review your investigation notes.']:objective(state);
  document.title = (chapterEightStarted(state)?chapterTitle(8,t):chapterSevenEntered(state)?chapterTitle(7,t):activeBlog ? local(activeBlog.title) + (activeBlog.blogPage === 'home' ? '' : ' ' + local(BY_ID['blog-home'].title)) : state.app==='police'?t('警局内部终端','Police terminal'):state.casebookChapter===6&&veraStarted(state)?chapterTitle(6,t):state.casebookChapter===5&&matthewStarted(state)?chapterTitle(5,t):state.app==='viety'?'VIETY':state.casebookChapter===4&&vietyStarted(state)?chapterTitle(4,t):state.casebookChapter===3&&unlockedChapter(state)>=3?chapterTitle(3,t):chapter2Started(state) && state.casebookChapter === 2 ? chapterTitle(2,t) : chapterTitle(1,t)) + ' ' + t('雪梨镇','Snowley');
  root.innerHTML = `<header class="sample-strip"><p>${t('STILLWATER 2.1   独立章节样本', 'STILLWATER 2.1   CHAPTER SAMPLE')}</p><div><button data-action="language">${t('English', '中文')}</button></div></header>${storageWarning ? `<div class="storage-warning" role="status">${storageWarning === 'restore' ? t('样本存档暂时无法读取，原始内容已保留。现在可以临时试玩；如需重新保存，请用底部的“重开样本”确认。正式游戏存档未动。', 'The sample save could not be read and has been kept intact. You can play without saving, or confirm “Restart sample” to start a new sample save. Production saves are untouched.') : t('浏览器未能保存这个样本。可以继续试玩，但刷新后可能回到之前的进度。', 'The browser could not save this sample. You can continue, but a refresh may return to earlier progress.')}</div>` : ''}<div class="desktop ${chapterSevenControlLocked(state)?'linear-chapter-seven':''}"><header class="desk-header"><div><p class="desk-brand pixel">${t('远程控制','Remote control')}</p></div><p class="objective"><small>${t('正在想的事', 'THE QUESTION')}</small>${escape(activeObjective[state.lang === 'en' ? 1 : 0])}</p></header><div class="desktop-layout"><nav class="desktop-icons" aria-label="${t('已发现的程序', 'Available apps')}">${unlocked.map(app => `<button class="desktop-icon" data-app="${app}" aria-label="${escape(t('打开', 'Open ') + appName(app))}">${art(`app-${app}`)}<span class="icon-label">${escape(appName(app))}</span></button>`).join('')}</nav>${state.app === 'desktop' ? `<main class="desktop-rest" aria-label="${t('桌面', 'Desktop')}"></main>` : `<main class="window"><header class="window-title" data-app="${state.app}"><p>${appName(state.app)}</p><div class="title-controls"><button data-action="minimize" aria-label="${t('最小化窗口', 'Minimize window')}">—</button><button data-action="close-window" aria-label="${t('关闭窗口', 'Close window')}">×</button></div></header><div class="window-content" tabindex="-1">${names[state.app]?.() || chatView()}</div></main>`}</div></div><nav class="taskbar" aria-label="${t('程序切换', 'Switch apps')}"><span class="task-label pixel">X</span>${unlocked.map(app => `<button data-app="${app}" aria-pressed="${state.app === app}">${escape(appName(app))}</button>`).join('')}<span class="clock">${t('2026年11月','November 2026')}</span><button class="text-button" title="${t('点击、打字与消息提示音', 'Click, typing and message sounds')}" data-action="click-sound" aria-pressed="${state.clickSound}">${state.clickSound ? t('交互音效：开', 'Interaction sounds: on') : t('交互音效：关', 'Interaction sounds: off')}</button><button class="text-button" data-action="reset">${t('重开样本', 'Restart sample')}</button></nav><dialog class="reset-dialog"><h2>${t('从这段调查的开头重来？', 'Restart this sample?')}</h2><p>${t('只重开本试玩的调查与聊天，不会清除正式游戏或原版微信记录。', 'This restarts this sample investigation and chat. Production game and messenger records are retained.')}</p><button data-action="cancel-reset">${t('继续当前调查', 'Keep investigating')}</button><button class="primary" data-action="confirm-reset">${t('重开这个样本', 'Restart this sample')}</button></dialog>`;
  const reader = root.querySelector('.reader');
  if (reader) reader.style.setProperty('--reading-size', `${state.readerSize}px`);
  const pane = root.querySelector('.window-content');
  if (state.notebookOpen && state.app !== 'casebook') {
    const panel = document.createElement('aside'); panel.className = 'notebook-panel'; panel.setAttribute('aria-label', t('调查笔记', 'Investigation notes'));
    panel.innerHTML = `<header><strong>${chapterTitle(state.casebookChapter,t)}</strong><button data-action="toggle-notebook" aria-label="${t('收起调查笔记', 'Close notes')}">×</button></header>${casebookView()}`;
    root.querySelector('.desktop-layout').append(panel);
  }
  if (state.clippingsOpen && ['browser', 'files', 'mail', 'viety','police'].includes(state.app)) {
    const panel = document.createElement('aside'); panel.className = 'notebook-panel';
    panel.innerHTML = `<header><strong>${t('笔记本', 'Notebook')}</strong><button data-app="notebook" aria-label="${t('关闭笔记本', 'Close notebook')}">×</button></header>${clippingsView()}`;
    root.querySelector('.desktop-layout').append(panel);
  }
  if(chapterSevenControlLocked(state))for(const button of root.querySelectorAll('[data-open]'))if(!chapterSevenSourceAllowed(state,BY_ID[button.dataset.open])){button.disabled=true;button.title=t('第七章暂不可用','Locked during Chapter Seven');}
  if(chapterSevenControlLocked(state))for(const button of root.querySelectorAll('[data-action=reset],[data-action=confirm-reset]'))button.disabled=true;
  workspace?.sync();popup.sync();investigationGuide?.sync();musicControls.sync();vietyInstaller?.sync();policeInstaller?.sync();chapterSevenUI?.sync();chapterSevenVitieUI?.sync();chapterSevenInvitationUI?.sync();chapterEightUI?.sync();chapterSevenStatic.sync();
  requestAnimationFrame(checkPoliceMailEnd);
  if(showMailUnlock)showMailQueryNotice();
  if(!mailQueryNotice.hidden)mailQueryNotice.textContent=t('警局内部邮件权限已经全部打开！','All police internal mail permissions are now enabled!');
  if(state.workspace!=='computer'){hideFilingNotice();hideMailQueryNotice();}
  else if(!filingNotice.hidden)filingNotice.textContent=filingMessage(filingNotice.dataset.folder);
  if(state.workspace==='computer') {
    if(pane && restore) pane.scrollTop=readingPosition(state);
    const notes=root.querySelector('.notebook-panel');if(notes && state.notebookOpen)notes.scrollTop=state.notebookScroll;
  }
  if (focus) {
    const target = pane?.querySelector('h1') || pane;
    target?.focus({ preventScroll: true });
  }
}
function checkPoliceMailEnd(){
  if(state.workspace!=='computer'||root.hidden||state.app!=='police'||state.doc!=='CH5-MAIL-0711'||state.matthew.mail0711Read)return;
  const pane=root.querySelector('.window-content');if(!pane||pane.scrollTop+pane.clientHeight<pane.scrollHeight-12)return;
  const next=finishPoliceMail(state);if(next===state)return;state=next;persist();workspace?.completeChapter('chapter-05-work-notice');
}
function openViety(){
  if(!chapterSevenAppAllowed(state,'viety'))return;
  if(!vietyStarted(state))return;
  rememberScroll();state=switchReadingApp(state,'viety');state.viety.launchSeen=true;state.vietyInstall.open=false;persist();render({focus:true});
}
function openPolice(){
  if(!chapterSevenAppAllowed(state,'police'))return;
  if(!policeInstalled(state)){policeInstaller.open();return;}
  rememberScroll();state=switchReadingApp(state,'police');persist();render({focus:true});
}
function switchApp(app) {
  if(!chapterSevenAppAllowed(state,app))return;
  if (app === 'chat') { workspace.openMessages(); return; }
  if (app === 'notebook' && ['browser', 'files', 'mail', 'viety','police'].includes(state.app)) { state.clippingsOpen = !state.clippingsOpen; state.notebookOpen = false; persist(); render(); return; }
  if (app === 'casebook' && ['browser', 'files', 'mail', 'viety','police'].includes(state.app)) { state.notebookOpen = !state.notebookOpen; state.clippingsOpen = false; persist(); render(); return; }
  if (!['chat', 'files', 'mail', 'browser', 'casebook', 'notebook','viety','police'].includes(app)||app==='viety'&&!vietyStarted(state)||app==='police'&&!policeInstalled(state)) return;
  rememberScroll();
  state = switchReadingApp(state,app);
  persist(); render({ focus: true });
}
function goDocument(id, app) {
  if(!chapterSevenSourceAllowed(state,BY_ID[id]))return;
  const wasRead=state.read.includes(id);
  rememberScroll();
  if(BY_ID[id]?.policeSection&&canRead(state,id))state=switchPoliceSection(state,BY_ID[id].policeSection);
  const newlyFiled=(!chapterEightStarted(state)&&isBrowserDocument(BY_ID[id])||chapterEightStarted(state)&&BY_ID[id]?.chapter===8&&BY_ID[id].sourceType==='internal_archive') && BY_ID[id].approvalStatus!=='NEEDS_APPROVED_COPY' && !BY_ID[id].manualFiling && !state.read.includes(id);
  const next = openDocument(state, id, app==='files'?'files':state.app==='viety'&&BY_ID[id]?.publicationType==='official'?'viety':undefined);
  if (next === state) return;
  state = next;
  popup.observe('read',id);
  if(shouldIntroduceEye(state,id,wasRead))workspace.completeChapter(EYE_INTRODUCTION_ID);
  persist(); render({ focus: true });
  if(id==='CH7-URGENT')return;
  announce(t('已打开：', 'Opened: ') + local(BY_ID[id]?.title));
  if(newlyFiled)showFilingNotice(BY_ID[id].folderId);
}
function goWebsite(url,{connect=false}={}) {
  rememberScroll();
  const idBefore=state.doc,next=openBrowserUrl(state,url);
  if(next===state){announce(t('这份网页目前无法打开。','This page is not available.'));return false;}
  const newlyFiled=!state.read.includes(next.doc);
  state=connect?{...next,workspace:'computer'}:next;persist();render({focus:true});
  if(newlyFiled)showFilingNotice(BY_ID[next.doc].folderId);
  if(idBefore!==next.doc)announce(t('已打开：','Opened: ')+local(BY_ID[next.doc].title));
  return true;
}
window.addEventListener('hashchange',()=>{
  const url=new URLSearchParams(location.hash.slice(1)).get('web');
  if(!url)return;
  history.replaceState(null,'',location.pathname+location.search);
  if(workspace&&state.remoteConnected)goWebsite(url,{connect:true});
});
function doSearch(query) {
  if(chapterSevenEventActive(state)&&state.chapterSeven.vitie.inputStarted&&!state.chapterSeven.vitie.inputComplete)return;
  if(!chapterSevenAppAllowed(state,'browser'))return;
  rememberScroll();
  state.query = String(query).trim().slice(0, 120);
  state.searches = [...state.searches.filter(s => s !== state.query), state.query].filter(Boolean).slice(-20);
  state=switchReadingApp(state,'browser');
  const request=++searchRequest;
  const claimed=claimChapterSevenVoice(state,state.query),playVoice=claimed!==state;
  state=claimed;
  const finishSearch=()=>{
    if(request!==searchRequest)return;
    state.searchShown=true;state.doc=null;
    state=rememberReadingView(state,0);
    state=beginChapterSevenEncounter(state,state.query);
    state=recordChapterEightSearch(state,state.query);
    persist();render({focus:true,restore:false});
    if(chapterEightStarted(state))workspace.completeChapter('chapter-08-'+state.chapterEight.guidance);
    if(state.query)popup.observe('search',search(state,state.query).length);
    announce(`${search(state,state.query).length} ${t('份检索结果','search results')}`);
  };
  if(playVoice){state.chapterSeven.voicePending=state.query;persist();chapterSevenVoice.play().finally(()=>{state=finishChapterSevenFirstVoice(state);delete state.chapterSeven.voicePending;if(chapterSevenEventActive(state))finishSearch();else persist();});return;}
  finishSearch();
}

root.addEventListener('click', event => {
  const control = event.target.closest('button, a, summary, select, input[type=checkbox], input[type=radio]');
  if (event.isTrusted && control && !control.disabled && control.getAttribute('aria-disabled') !== 'true') desktopClick.play();
}, true);
root.addEventListener('click', event => {
  if(event.target.closest('[data-viety-open]')){if(vietyStarted(state))openViety();else vietyInstaller.open();return;}
  if(event.target.closest('[data-police-open]')){openPolice();return;}
  const web=event.target.closest('[data-web-url]');
  if(web){event.preventDefault();goWebsite(web.dataset.webUrl);return;}
  const button = event.target.closest('button');
  if (!button || button.disabled) return;
  if(button.dataset.fileCaseNews){chooseCaseFolder(button.dataset.fileCaseNews);return;}
  if(button.dataset.policeSection&&policeInstalled(state)){rememberScroll();state=switchPoliceSection(state,button.dataset.policeSection);persist();render();return;}
  if(button.dataset.policeRecord){goDocument(button.dataset.policeRecord,'police');return;}
  if(button.hasAttribute('data-police-back')){rememberScroll();state.doc=null;state=rememberReadingView(state);persist();render();return;}
  if(button.hasAttribute('data-viety-home')){rememberScroll();state.doc=null;state=rememberReadingView(state,0);persist();render({restore:false});return;}
  if(button.hasAttribute('data-viety-casebook')&&vietyStarted(state)){rememberScroll();state.casebookChapter=4;state=switchReadingApp(state,'casebook');persist();render({focus:true,restore:false});return;}
  if(button.dataset.caseLine&&chapterSixAvailableLines(state).some(line=>line.id===button.dataset.caseLine)){rememberScroll();state.casebookLine=button.dataset.caseLine;persist();render();root.querySelector('#chapter-six-question-'+(button.dataset.caseLine==='hotel'?4:1))?.scrollIntoView({block:'start'});return;}
  if (button.dataset.caseChapter) { const chapter = Number(button.dataset.caseChapter); if (chapter >= 1 && chapter <= Math.min(8,unlockedChapter(state))) { rememberScroll(); state.casebookChapter = chapter; persist(); render({focus:true,restore:false}); } return; }
  if (button.dataset.folder) { rememberScroll(); state.folder = button.dataset.folder; state.doc = null; state=rememberReadingView(state); persist(); render(); return; }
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
  if(chapterSevenControlLocked(state)&&['reset','confirm-reset'].includes(action))return;
  if (action === 'click-sound') { rememberScroll(); state.clickSound = !state.clickSound; persist(); render(); return; }
  if (action === 'folder-home') { rememberScroll(); state.folder = ['unsorted','unresolved-cases'].includes(state.folder)?'personal':''; state.doc = null; state=rememberReadingView(state); persist(); render(); return; }
  if (action === 'save-clipping') {
    const source = state.noteSource;
    if (!state.noteDraft.trim()) return;
    if (!source || !state.read.includes(source)) { announce(t('请先从文章复制内容，再粘贴到笔记本。', 'Copy text from an article before pasting it here.')); return; }
    state.clippings.push({ text: state.noteDraft.trim().slice(0, 10000), source });
    popup.observe('notes',state.clippings.length);
    state.clippings = state.clippings.slice(-200); state.noteDraft = ''; state.noteSource = null; persist(); render(); return;
  }
  if (action === 'browser-home') { rememberScroll(); state.doc = null; state.searchShown = false; state.query = ''; state=rememberReadingView(state,0); persist(); render({restore:false}); return; }
  if (action === 'toggle-notebook') { rememberScroll(); state.notebookOpen = !state.notebookOpen; state.clippingsOpen = false; persist(); render(); return; }
  if (action === 'language') { rememberScroll(); state.lang = state.lang === 'zh' ? 'en' : 'zh'; persist(); render(); }
  if (action === 'minimize' || action === 'close-window') { rememberScroll(); state=switchReadingApp(state,'desktop'); persist(); render(); }
  if (action === 'back-to-index') { rememberScroll(); state.doc = null; state=rememberReadingView(state); persist(); render({ focus: true }); }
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
    const {lang,clickSound} = state;
    try { localStorage.removeItem(SAVE_KEY); saveBlocked = false; storageWarning = ''; }
    catch { saveBlocked = true; storageWarning = 'write'; }
    state = fresh(); popup.reset(); Object.assign(state,{lang,clickSound}); errors = []; annieFeedback = null; noraFeedback = null; vietyFeedback=null; matthewFeedback=null;veraFeedback=null;veraSiteFeedback=null; hideMailQueryNotice(); workspace.reset(); investigationGuide?.reset();chapterSevenUI?.reset(); persist(); startIntro();
  }
});
root.addEventListener('keydown', desktopClick.keydown);
root.addEventListener('input', event => {
  const input = event.target;
  if (input.dataset.annieField && Object.hasOwn(state.annie.draft,input.dataset.annieField)) { state.annie.draft[input.dataset.annieField] = input.value.slice(0,500); annieFeedback = null; root.querySelector('#annie-feedback')?.remove(); persist(); }
  if (input.id === 'note-draft') { state.noteDraft = input.value.slice(0, 10000); persist(); }
  if(input.name==='policeQuery'){state.matthew.query=input.value.slice(0,120);persist();}
  if (input.name === 'query') { state.query = input.value.slice(0, 120); persist(); }
});
root.addEventListener('change', event => {
  const field = event.target;
  if(field.dataset.ch8Identity){state=toggleChapterEightIdentity(state,field.dataset.ch8Identity);persist();const submit=root.querySelector('#chapter-eight-identity-form button[type=submit]');if(submit)submit.disabled=!state.chapterEight.selection.length||!!state.chapterEight.decision;return;}
  if(field.dataset.chapterSevenField&&Object.hasOwn(state.chapterSeven.draft,field.dataset.chapterSevenField)){state.chapterSeven.draft[field.dataset.chapterSevenField]=field.value.slice(0,500);chapterSevenFeedback=null;root.querySelector('#chapter-seven-feedback')?.remove();persist();return;}
  if(field.dataset.chapterSixField&&Object.hasOwn(state.chapterSix.draft,field.dataset.chapterSixField)){state.chapterSix.draft[field.dataset.chapterSixField]=field.value.slice(0,500);veraFeedback=null;root.querySelector('#vera-feedback')?.remove();persist();return;}
  if(field.dataset.veraField&&Object.hasOwn(state.vera.draft,field.dataset.veraField)){state.vera.draft[field.dataset.veraField]=field.value.slice(0,500);veraFeedback=null;root.querySelector('#vera-feedback')?.remove();persist();return;}
  if(field.dataset.matthewField&&Object.hasOwn(state.matthew.draft,field.dataset.matthewField)){state.matthew.draft[field.dataset.matthewField]=field.value.slice(0,120);matthewFeedback=null;root.querySelector('#matthew-feedback')?.remove();persist();return;}
  if(field.dataset.vietyField&&Object.hasOwn(state.viety.draft,field.dataset.vietyField)){state.viety.draft[field.dataset.vietyField]=field.value.slice(0,500);vietyFeedback=null;root.querySelector('#viety-feedback')?.remove();persist();return;}
  if(field.dataset.noraField&&Object.hasOwn(state.nora.draft,field.dataset.noraField)){
    state.nora.draft[field.dataset.noraField]=field.value.slice(0,500);
    state.nora=restoreNora(state.nora,state);
    noraFeedback=null;root.querySelector('#nora-feedback')?.remove();persist();
    if(noraBlogAvailable(state))workspace.verifiedMilestone({id:'nora-blog',verified:true});
    return;
  }
  if (field.dataset.annieField && Object.hasOwn(state.annie.draft,field.dataset.annieField)) { state.annie.draft[field.dataset.annieField] = field.value.slice(0,500); annieFeedback = null; root.querySelector('#annie-feedback')?.remove(); persist(); return; }
  if (field.form?.id !== 'case-form' || !Object.hasOwn(CHOICE_OPTIONS, field.name)) return;
  state.choices[field.name] = field.value;
  persist();
  // Remove the previous submission's verdict without judging the new choice.
  if (errors.length) { rememberScroll(); errors = []; render(); root.querySelector('#' + field.id)?.focus({preventScroll:true}); }
});
root.addEventListener('submit', event => {
  event.preventDefault();
  if(event.target.id==='chapter-eight-identity-form'){rememberScroll();const next=confirmChapterEightIdentity(state);if(next===state)return;state=next;persist();workspace.completeChapter('chapter-08-'+state.chapterEight.decision);render();workspace.openMessages('wcr_new',{scripted:true});return;}
  if(event.target.id==='chapter-seven-form'){rememberScroll();const result=submitChapterSeven(state);state=result.state;chapterSevenFeedback=result;persist();render();root.querySelector('#chapter-seven-feedback')?.scrollIntoView({block:'nearest'});return;}
  if(event.target.id==='vera-case-form'){rememberScroll();const result=submitChapterSix(state);popup.observe('answer',result.ok);state=result.state;veraFeedback=result;persist();render();root.querySelector('#vera-feedback')?.scrollIntoView({block:'nearest'});return;}
  if(event.target.id==='vera-site-login'){rememberScroll();const result=unlockVeraSite(state,new FormData(event.target).get('veraPassword'));state=result.state;veraSiteFeedback={ok:result.ok};persist();render({focus:true,restore:false});return;}
  if(event.target.id==='matthew-case-form'){rememberScroll();const result=submitMatthew(state);popup.observe('answer',result.ok);state=result.state;matthewFeedback=result;persist();render();root.querySelector('#matthew-feedback')?.scrollIntoView({block:'nearest'});return;}
  if(event.target.id==='police-search-form'){rememberScroll();state.matthew.query=String(new FormData(event.target).get('policeQuery')||'').trim().slice(0,120);state.matthew.searchShown=true;state.doc=null;state=rememberReadingView(state,0);persist();render({focus:true,restore:false});return;}
  if(event.target.id==='viety-case-form'){rememberScroll();const result=submitViety(state);popup.observe('answer',result.ok);state=result.state;vietyFeedback=result;if(result.ok&&!state.viety.endPromptShown){state.viety.endPromptShown=true;announce(t('下一位调查人物：马修·里德','Next person to investigate: Matthew Reed'));}if(result.ok)workspace.completeChapter('chapter-05');persist();render();root.querySelector(result.ok?'#viety-complete':'#viety-feedback')?.scrollIntoView({block:'nearest'});return;}
  if (event.target.id === 'search-form') return doSearch(new FormData(event.target).get('query'));
  if(event.target.id==='nora-form') {
    rememberScroll();const result=submitNora(state);popup.observe('answer',result.ok);state=result.state;noraFeedback=result;
    for(const milestone of result.milestones)workspace.verifiedMilestone(milestone);
    if(result.ok)workspace.completeChapter('chapter-03');
    persist();render();root.querySelector('#nora-feedback')?.scrollIntoView({block:'nearest'});return;
  }
  if (event.target.id === 'annie-form') {
    rememberScroll(); const result = submitAnnie(state);popup.observe('answer',result.ok); state = result.state; annieFeedback = result;
    for (const milestone of result.milestones) workspace.verifiedMilestone(milestone);
    if (result.ok) workspace.completeChapter('chapter-02');
    persist(); render(); root.querySelector('#annie-feedback')?.scrollIntoView({block:'nearest'}); return;
  }
  if (event.target.id !== 'case-form') return;
  const result = submitChoices(state);popup.observe('answer',result.ok);
  if(result.errors.some(e=>e.code==='person')&&state.choices.surname&&state.choices.given)popup.observe('personMismatch');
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
  if(state.workspace !== 'computer' || root.hidden)return;
  if (event.target.matches('.window-content')) { rememberScroll();checkPoliceMailEnd(); persist(); }
  if (event.target.matches('.notebook-panel')) { state.notebookScroll = event.target.scrollTop; persist(); }
}, true);
window.addEventListener('pagehide', () => { rememberScroll(); persist(); });
function initializeGameUI() {
vietyInstaller=createVietyInstaller({root,getState:()=>state,persist,t,escape,onCompleted:()=>downloadSound.play(),onInstalled:openViety});
policeInstaller=createPoliceInstaller({root,getState:()=>state,persist,t,escape,onCompleted:()=>downloadSound.play(),onInstalled(){state=installPoliceTerminal(state);openPolice();}});
photoViewer = createPhotoViewer({ root, t, escape, getPhoto(id) {
  const doc = BY_ID[id], image = storyImages[doc?.figure];
  if (state.doc !== id || !canRead(state, id) || !image) return null;
  return { title: local(doc.title), markup: art(doc.figure), width: image.width, height: image.height };
} });
investigationGuide=createInvestigationGuide({getState:()=>state,eyeIntroductionReady:()=>workspace?.storyDelivered(EYE_INTRODUCTION_BATCH)===true,onEyeIntroductionReady:()=>workspace?.returnAfterEyeIntroduction(),onChapterSevenEyeClick(){desktopClick.play();const next=revealChapterSevenApps(state);if(next!==state){state=next;persist();render();}}});
chapterSevenUI=createChapterSevenUI({getState:()=>state,setState:next=>{state=next;},persist,openSource:goDocument,showComputer(app='browser'){state=switchReadingApp(state,app);state.workspace='computer';state.remoteConnected=true;persist();render();},opening:()=>workspace?.chapterSevenOpening(),presentOpening:()=>workspace?.openMessages('wcr_new',{scripted:true}),announceCountdown:()=>workspace?.chapterSevenCountdown(),onAutomaticClick:()=>desktopClick.play(),onAutomaticTyping:()=>desktopClick.type({emphasized:true}),casebookNavigation:()=>casebookNavView(7)});
chapterSevenVitieUI=createChapterSevenVitieUI({getState:()=>state,setState:next=>{state=next;},persist,voice:chapterSevenVoice,onAutomaticTyping:()=>desktopClick.type(),renderSearch(){render({restore:false});},openArchive(){state=openDocument(state,CHAPTER_SEVEN_VITIE_ARCHIVE);persist();render({restore:false});}});
chapterSevenInvitationUI=createChapterSevenInvitationUI({getState:()=>state,setState:next=>{state=next;},persist,voice:chapterSevenVoice,render:()=>render({restore:false}),onRecovery:()=>workspace?.openMessages('wcr_new',{scripted:true})});
chapterEightUI=createChapterEightUI({getState:()=>state,setState:next=>{state=next;},persist,render:()=>render(),rememberScroll,music,workspace:()=>workspace});
}
function startWorkspace() {
  music.setChapter(unlockedChapter(state));
  music.start();
  state.introSeen = true; persist();
  if(introReplay){const url=new URL(location.href);url.searchParams.delete('intro');history.replaceState(null,'',url.pathname+url.search+url.hash);}
  document.querySelector('#workspace-tabs').hidden=false;
  if(!workspace)workspace = createWorkspace({ getState: () => state, persist, render, rememberScroll, openSource: goDocument, openWebsite:goWebsite, installPolice:openPolice, notify: desktopClick.notify, chapterNotice:popup.chapterNotice });
  render();
}
function startIntro() {
  photoViewer?.close();
  music.setChapter(unlockedChapter(state));
  hideFilingNotice();
  root.querySelector('dialog[open]')?.close();
  root.hidden=true;root.replaceChildren();
  const host=document.querySelector('#wechat-host');host.hidden=true;host.replaceChildren();
  document.querySelector('#workspace-tabs').hidden=true;
  document.querySelector('#chapter-mail-notice')?.setAttribute('hidden','');
  announcement.textContent='';document.body.className='intro-pending';document.body.dataset.site='intro';investigationGuide?.sync();chapterSevenUI?.sync();musicControls.sync();
  playIntro({lang:state.lang,onFirstText:()=>music.restart(),onLanguageChange(lang){state.lang=lang;document.documentElement.lang=lang==='en'?'en':'zh-CN';persist();musicControls.sync();},onFinish(){desktopClick.notify();startWorkspace();}});
}
const popup=createPopup(()=>state,unlockedChapter,SAVE_KEY,{
 transitions:document.documentElement.hasAttribute('data-mr-transitions'),
 reconnected:()=>chapterSevenControlRestored(state)&&workspace?.storyDelivered('xueli.chapter-08-reconnect')
});
createStartMenu({music,popup,getState:()=>state,
  onLanguageChange(lang){state.lang=lang;persist();musicControls.sync();},
  onSoundChange(enabled){state.clickSound=enabled;persist();},
  onStart(){gameStarted=true;initializeGameUI();if(state.introSeen)startWorkspace();else startIntro();},
});
