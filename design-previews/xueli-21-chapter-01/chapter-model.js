import {chapterLabel} from './chapter-names.js';
import {freshChapterEight,restoreChapterEight,chapterEightStarted,chapterEightSourceAvailable,searchChapterEight} from './chapter-eight-model.js';
import {CHAPTER_SEVEN_DOCUMENTS} from './chapter-seven-data.js';
import {freshChapterSeven,restoreChapterSeven,chapterSevenControlLocked,chapterSevenControlRestored,chapterSevenEligible,chapterSevenSourceAvailable,touchChapterSevenSource,chapterSevenAppAllowed,chapterSevenSourceAllowed,chapterSevenAppsRevealed,chapterSevenVitieScriptResult} from './chapter-seven-model.js';
import { availableChapter as priorChapter, vietyStarted, freshViety, restoreViety } from './viety-model.js';
import {matthewStarted,matthewComplete,policeWorkNoticeAvailable,caseFolderAvailable,freshMatthew,restoreMatthew,policeInstalled} from './matthew-model.js';
import { ACCESS_REVISION, INTRO_ID, chapter1Verified, chapter2Started, discoveredWebSource, discoveryStage } from './chapter-access.js';
import {freshChapterSix,restoreChapterSix,chapterSixMailAvailable} from './chapter-six-model.js';
import { freshAnnie, restoreAnnie, sanitizeAnnieDraft, ANNIE_REQUIRED_IDS, ANNIE_BACKFILL_IDS } from './annie-model.js';
import { freshNora, restoreNora, sanitizeNoraDraft, noraStarted, noraBlogAvailable } from './nora-model.js';
import { restoreChapterMail } from './chapter-mail.js';
import { freshVietyInstall, restoreVietyInstall } from './viety-installer.js';
import {freshPoliceInstall,restorePoliceInstall} from './police-installer.js';
import { publicQueryScore } from './search-rules.js';
import { blogDocumentForUrl } from './blog-address.js';
import {veraDocumentForUrl} from './vera-address.js';
import {freshVera,restoreVera,chapterSixAvailableLines,veraStarted,veraSiteAvailable,veraSiteAuthenticated,veraWarningAvailable} from './vera-model.js';
import { freshChoices, sanitizeChoices, choicesFromDraft, draftFromChoices, isSelectedName } from './notebook-choices.js';
import { ANSWER_ALIASES, BY_ID, DOCUMENTS, RETIRED_SOURCES, sourceById, PUBLIC_WEB_DOCUMENTS, PRIVATE_DOCUMENTS, UI_COPY, CONTENT_REVISION } from './chapter-data.js';

export const availableChapter=state=>chapterEightStarted(state)?8:chapterSevenEligible(state)?7:matthewComplete(state)?6:priorChapter(state);
const unlockedChapter=availableChapter;
export const SAVE_KEY = 'stillwater-xueli-sample:v1';
export const APPS = ['chat', 'files', 'mail', 'browser', 'casebook', 'notebook', 'viety', 'police'];
export const READING_APPS = ['files', 'mail', 'browser', 'viety', 'police'];
const freshReadingViews = () => Object.fromEntries(READING_APPS.map(app => [app, {doc:null, scroll:{}}]));
export const normalize = value => String(value ?? '').normalize('NFKC').toLowerCase().replace(/[\s\p{P}\p{S}]+/gu, '');
const limited = (value, size = 500) => typeof value === 'string' ? value.slice(0, size) : '';
const ids = value => Array.isArray(value) ? [...new Set(value.filter(id => typeof id === 'string' && sourceById(id)))] : [];
export function fresh() {
  return { schema: 1, contentRevision: CONTENT_REVISION, accessRevision: ACCESS_REVISION, legacyCompletion: false, deferredRead: [], deferredClippings: [], deferredNote: null, deferredAnnieReviews: {},
    lang: 'zh', introSeen: false, chatLayout: 1, clickSound: true, workspace: 'chat', remoteConnected: false, remoteOpeningRead: false, directory: false, chatSearch: '', notebookOpen: false, notebookScroll: 0, app: 'chat', read: [], doc: null, previousDoc: null,
    folder: '', appViews: freshReadingViews(), clippingsOpen: false, clippings: [], noteDraft: '', noteSource: null, query: '', searches: [], searchShown: false, draft: { person: '', place: '', purpose: '' }, choices: freshChoices(), chapterMail: {},
    annie: freshAnnie(), nora: freshNora(), viety: freshViety(), matthew:freshMatthew(), vera:freshVera(), chapterSix:freshChapterSix(), chapterSeven:freshChapterSeven(), chapterEight:freshChapterEight(), vietyInstall: freshVietyInstall(), policeInstall:freshPoliceInstall(), deferredNoraReviews: {}, casebookChapter: 1, casebookLine:'vera', hint: 0, completed: false, storyDelivered: false, scroll: {}, trail: [], readerSize: 20 };
}

export function unlockedApps(state) {
  if(chapterSevenControlLocked(state))return chapterSevenAppsRevealed(state)?['files','browser','casebook','notebook']:[];
  const list = ['chat', 'files'];
  if (state.read.includes('note')) list.push('mail', 'browser');
  if (state.read.some(id => ['profile', 'directory', 'reply'].includes(id))) list.push('casebook');
  if(vietyStarted(state))list.push('viety');
  if(policeInstalled(state))list.push('police');
  return list;
}
function sourceUnlockedAtChapter(state, doc, chapter) {
  if (!doc || !['public_web', 'local_file', 'private_message','police_record','private_web','internal_archive'].includes(doc.sourceType)) return false;
  if (!Number.isInteger(doc.chapter) || doc.chapter < 1 || doc.chapter > chapter) return false;
  if(doc.chapter===8)return chapterEightSourceAvailable(state,doc);
  if(doc.chapter===7)return chapterEightStarted(state)||chapterSevenSourceAvailable(state,doc);
  if (doc.chapter === 2 && !discoveredWebSource(state,doc.id)) return false;
  // The two Nora incidents become discoverable only after the anniversary programme is read.
  if (doc.id === 'hotel-fifth-floor' || doc.id === 'hotel-cleared-room')
    return noraStarted(state) && state.read.includes('hotel-open-day');
  if (doc.unlockRule === 'chapter-04-open') return vietyStarted(state);
  if (doc.unlockRule === 'chapter-05-open') return matthewStarted(state);
  if(doc.unlockRule==='chapter-06-vera-open')return veraStarted(state);
  if(doc.unlockRule==='chapter-06-mail')return chapterSixMailAvailable(state)&&policeInstalled(state);
  if(doc.unlockRule==='chapter-06-police')return veraStarted(state)&&policeInstalled(state);
  if(doc.unlockRule==='vera-site-link')return veraSiteAvailable(state);
  if(doc.unlockRule==='vera-site-authenticated')return veraSiteAuthenticated(state);
  if(doc.unlockRule==='vera-warning-available')return veraWarningAvailable(state);
  if(doc.unlockRule==='police-notice-available')return policeWorkNoticeAvailable(state);
  if (doc.unlockRule === 'police-terminal-installed') return policeInstalled(state);
  if (doc.unlockRule === 'always') return true;
  if (doc.unlockRule === 'note-read') return state.read.includes('note');
  if (doc.unlockRule === 'chapter-01-verified') return chapter1Verified(state);
  if (doc.unlockRule === 'chapter-02-open') return discoveredWebSource(state, doc.id);
  if (doc.unlockRule === 'chapter-03-open') return noraStarted(state);
  if (doc.unlockRule === 'nora-blog') return noraBlogAvailable(state);
  if (doc.unlockRule === 'blog-contest-read') return noraBlogAvailable(state) && state.read.includes('BLOG-04');
  return false; // Missing and future unlock policies are closed by default.
}
export function sourceUnlocked(state, doc) { return !!doc&&sourceUnlockedAtChapter(state,doc,unlockedChapter(state)); }
export function canRead(state, id) { return sourceUnlocked(state, BY_ID[id]); }
export function isInternetDocument(doc) { return doc?.sourceType === 'public_web'; }
export const isBrowserDocument=doc=>isInternetDocument(doc)||doc?.sourceType==='private_web'||doc?.chapter===8&&doc.entryPoint==='browser';
export function publicSearchDocuments(state) {
  if(chapterEightStarted(state))return [];
  const chapter=unlockedChapter(state);
  return PUBLIC_WEB_DOCUMENTS.filter(doc => doc.searchable !== false && sourceUnlockedAtChapter(state, doc, chapter)
    && (chapter!==7 || doc.id!=='CH6-NEWS-DYLAN'));
}
export function fileDocuments(state) {
  const chapter=unlockedChapter(state);
  const files=[...PRIVATE_DOCUMENTS.filter(doc => doc.chapter!==8&&sourceUnlockedAtChapter(state, doc, chapter) && (!(doc.entryPoint==='mail'||doc.sourceType==='private_web') || state.read.includes(doc.id))),
    ...PUBLIC_WEB_DOCUMENTS.filter(doc => doc.approvalStatus!=='NEEDS_APPROVED_COPY' && state.read.includes(doc.id) && sourceUnlockedAtChapter(state, doc, chapter) && (!doc.manualFiling||state.matthew.filedSources.includes(doc.id)))];
  if(chapterEightStarted(state)){
    const important=CHAPTER_SEVEN_DOCUMENTS.filter(doc=>doc.id!=='CH7-URGENT').map(doc=>({...doc,folderId:'important'}));
    const archived=DOCUMENTS.filter(doc=>doc.chapter===8&&state.read.includes(doc.id)&&sourceUnlocked(state,doc)&&(doc.sourceType==='internal_archive'||doc.kind==='chapter-eight-letter'&&state.chapterEight.letterRead));
    const included=new Set([...important,...archived].map(doc=>doc.id));return [...important,...archived,...files.filter(doc=>!included.has(doc.id))];
  }
  return files.sort((a,b)=>Number(b.id==='CH7-URGENT')-Number(a.id==='CH7-URGENT'));
}
function readingSourceAllowed(state, app, id) {
  if (!canRead(state,id)) return false;
  const doc=BY_ID[id];
  if (app==='viety') return vietyStarted(state)&&doc.chapter===4&&doc.publicationType==='official';
  if (app==='police') return policeInstalled(state)&&doc.sourceType==='police_record';
  if (app==='browser') return isBrowserDocument(doc);
  if (app==='mail') return doc.entryPoint==='mail';
  return app==='files' && fileDocuments(state).some(file=>file.id===id);
}
function readingLocation(state) {
  if(state.doc) return `doc:${state.doc}`;
  if(state.app==='files') return `folder:${state.folder}`;
  if(state.app==='browser') return state.searchShown ? `search:${state.query}` : 'home';
  if(state.app==='viety')return 'home';
  if(state.app==='police')return `section:${state.matthew.section}:${state.matthew.searchShown?state.matthew.query:''}`;
  return 'index';
}
// Each program owns its reader and positions, including folder and search lists.
// These are presentation records only; they never grant reads or chapter access.
export function rememberReadingView(state, top) {
  if(!READING_APPS.includes(state.app)) return state;
  const views=state.appViews || freshReadingViews(), view=views[state.app] || {doc:null,scroll:{}};
  const positions={...view.scroll};
  if(Number.isFinite(top) && top>=0) {
    const key=readingLocation(state);delete positions[key];positions[key]=Math.min(100000,top);
  }
  return {...state,appViews:{...views,[state.app]:{doc:state.doc,scroll:Object.fromEntries(Object.entries(positions).slice(-80))}}};
}
export function readingPosition(state) {
  return state.appViews?.[state.app]?.scroll?.[readingLocation(state)] || 0;
}
export function switchReadingApp(state, app) {
  if(!chapterSevenAppAllowed(state,app))return state;
  if(!APPS.includes(app) && app!=='desktop') return state;
  if(app==='viety'&&!vietyStarted(state))return state;
  if(app==='police'&&!policeInstalled(state))return state;
  const next=rememberReadingView(state);
  const doc=next.appViews?.[app]?.doc;
  return {...next,app,doc:readingSourceAllowed(next,app,doc)&&chapterSevenSourceAllowed(next,BY_ID[doc])?doc:null};
}
export function openDocument(state, id, requestedApp) {
  if (!canRead(state, id)||!chapterSevenSourceAllowed(state,BY_ID[id])) return state;
  if(id==='CH7-URGENT')return restoreDeferred(touchChapterSevenSource({...rememberReadingView(state),app:'files',doc:id,notebookOpen:false,clippingsOpen:false,read:[...new Set([...state.read,id])]},id));
  let next = { ...rememberReadingView(state), app: isBrowserDocument(BY_ID[id]) ? 'browser' : BY_ID[id].entryPoint === 'mail' ? 'mail' : BY_ID[id].entryPoint==='police'?'police':'files', previousDoc: state.doc, doc: id,
    read: BY_ID[id].approvalStatus==='NEEDS_APPROVED_COPY'?[...state.read]:[...new Set([...state.read, id])], trail: [...state.trail, state.doc].filter(Boolean).slice(-20) };
  if(readingSourceAllowed(next,requestedApp,id)) next.app=requestedApp;
  next=rememberReadingView(next);
  if (id === INTRO_ID && !state.read.includes(id)) { next.query = ''; next.searchShown = false; }
  return restoreDeferred(touchChapterSevenSource(next,id));
}

// Old excerpts and reviewed checkpoints are retained offscreen until their sources
// have actually been rediscovered. Historical read flags never unlock new stages.
function restoreDeferred(state) {
  const usable = n => state.read.includes(n.source) && canRead(state,n.source);
  state.clippings = [...state.clippings, ...state.deferredClippings.filter(usable)].slice(-200);
  state.deferredClippings = state.deferredClippings.filter(n=>!usable(n));
  if (state.deferredNote && usable(state.deferredNote) && !state.noteDraft) {
    state.noteDraft=state.deferredNote.text; state.noteSource=state.deferredNote.source; state.deferredNote=null;
  }
  const allReviews={...state.deferredAnnieReviews,...state.annie.reviews};
  state.annie=restoreAnnie({...state.annie,reviews:allReviews},state);
  state.deferredAnnieReviews=Object.fromEntries(Object.entries(allReviews).filter(([id])=>!state.annie.reviews[id]));
  const noraReviews={...state.deferredNoraReviews,...state.nora.reviews};
  state.nora=restoreNora({...state.nora,reviews:noraReviews},state);
  state.deferredNoraReviews=Object.fromEntries(Object.entries(noraReviews).filter(([id])=>!state.nora.reviews[id]));
  return state;
}

// One synchronous batch shares its current public scope. Nothing is cached
// across game actions, so changed reviews, reads and source gates apply at once.
function searchContext(state) {
  let documents;
  return {browser:unlockedApps(state).includes('browser'),eighth:chapterEightStarted(state),nora:noraStarted(state),seven:chapterSevenControlLocked(state),documents:()=>documents??=(publicSearchDocuments(state))};
}
function searchInContext(state, rawQuery, context) {
  const query=limited(rawQuery,120).trim();
  if(!normalize(query)||!context.browser)return [];
  if(context.eighth)return searchChapterEight(state,query);
  const scripted=chapterSevenVitieScriptResult(state,query);if(scripted&&canRead(state,scripted))return [BY_ID[scripted]];
  if(/^https?:\/\//i.test(query)) {
    const page=veraDocumentForUrl(query)||blogDocumentForUrl(query);
    return page&&isInternetDocument(page)&&canRead(state,page.id)?[page]:[];
  }
  // In chapter three, repeating the plain hotel search reveals one newly indexed programme.
  // Other existing hotel reports remain reachable by their specific established subjects.
  if (context.nora && ['静水旅馆','stillwaterhotel'].includes(normalize(query))) {
    const programme=BY_ID['hotel-open-day'];
    return canRead(state,programme.id)?[programme]:[];
  }
  // Apply source and discovery gates before matching any curated search rule.
  const farmOnly=context.seven&&/黑松|blackpine/.test(normalize(query));
  return context.documents().filter(doc=>!farmOnly||doc.chapter===7).map(doc=>({doc,score:publicQueryScore(doc,query)}))
    .filter(item=>item.score).sort((a,b)=>b.score-a.score||a.doc.date.localeCompare(b.doc.date)).map(item=>item.doc);
}
export function search(state,rawQuery) { return searchInContext(state,rawQuery,searchContext(state)); }
export function searchBatch(state,queries) { const context=searchContext(state);return queries.map(query=>searchInContext(state,query,context)); }

export const FEEDBACK = {
  person: [UI_COPY.personError.zh, UI_COPY.personError.en],
  place: [UI_COPY.placeError.zh, UI_COPY.placeError.en],
  purpose: [UI_COPY.purposeError.zh, UI_COPY.purposeError.en],
  empty: [UI_COPY.empty.zh, UI_COPY.empty.en],
  success: [UI_COPY.success.zh, UI_COPY.success.en]
};

// Check the statement before looking for an alias. A name inside a denial is
// not an answer. This deliberately remains a small, deterministic local rule,
// not a claim to understand arbitrary natural-language arguments.
function answerPart(raw) {
  const text = String(raw ?? '').normalize('NFKC').trim();
  // Simple explicit corrections are useful answers too: "not X, but Y".
  // Validate only Y, never the rejected name before it. Keep the full draft.
  const correction = text.match(/(?:不是|并非)[\s\S]*?(?:而是|[，,;；]\s*(?:是|要找的是|想看的是))\s*(.+)$/u)
    || text.match(/\bnot\b[\s\S]*?\bbut\s+(.+)$/iu);
  return correction ? correction[1] : text;
}
function isAffirmative(raw) {
  const text = String(raw ?? '').normalize('NFKC').toLowerCase().replace(/[’‘]/g, "'");
  return !/(?:不是|并非|并不是|不在|不去|不想|不看|不认识|没(?:有)?(?:见|去|看|找)|不知道|不清楚|不确定|未必|不能|不会|无法|没法|没有证据|以外|之外|其他照片|别的照片|无关照片|\b(?:not|never|no|neither|unknown|unrelated|cannot|instead of|other than|except)\b|\b(?:isn|wasn|aren|weren|don|doesn|didn|can|couldn|wouldn|shouldn|won|shan|ain|mustn)'?t\b)/iu.test(text);
}

export function validate(state, draft = state.draft) {
  const personText = answerPart(draft.person), placeText = answerPart(draft.place), purposeText = answerPart(draft.purpose);
  const person = normalize(personText);
  const place = normalize(placeText);
  const purpose = normalize(purposeText);
  const exactAlias = (field, value) => ANSWER_ALIASES[field].some(alias => normalize(alias) === value);
  const initialsMapped = state.read?.some(id => ['profile', 'reply'].includes(id));
  const isInitials = person === 'jw';
  const personAlias = exactAlias('person', person) && (!isInitials || initialsMapped);
  const fullPerson = /朱恩|沃德女士/u.test(person) || /\b(?:june(?:[\s\p{P}]*ward)?|j[\s\p{P}]*ward|ms[\s\p{P}]*ward)\b/iu.test(personText);
  const isPerson = isAffirmative(personText) && (fullPerson || personAlias);
  const isPlace = isAffirmative(placeText) && (/青鸟/.test(place) || /\bbluebird(?:[\s\p{P}]*photo(?:[\s\p{P}]*studio)?)?\b/iu.test(placeText) || exactAlias('place', place));
  const isPhoto = /合影|合照|照片|相片|团体照|集体照|photo|picture|portrait|print|negative/.test(purpose);
  const isSpecific = /合影|合照|团体照|集体照|员工|职工|周年|十九|19|旅馆|酒店|底片|原件|原片|原版|原始|staff|employee|anniversary|hotel|original|negative|group/.test(purpose);
  const isPurpose = isAffirmative(purposeText) && (exactAlias('purpose', purpose) || (isPhoto && isSpecific));
  const errors = [];
  if (!isPerson) errors.push({ field: 'person', code: person ? 'person' : 'empty' });
  if (!isPlace) errors.push({ field: 'place', code: place ? 'place' : 'empty' });
  if (!isPurpose) errors.push({ field: 'purpose', code: purpose ? 'purpose' : 'empty' });
  return { ok: errors.length === 0, errors };
}

export function submit(state) {
  const result = validate(state);
  if (!result.ok) return { state, ...result };
  return { state: { ...state, contentRevision: CONTENT_REVISION, legacyCompletion: false,
    completed: true, storyDelivered: true }, ...result };
}

// Selection edits save drafts only. This is the sole choice-review entry point.
export function submitChoices(state) {
  const draft = draftFromChoices(state.choices);
  const result = validate(state, draft);
  if (draft.person && !isSelectedName(draft) && !result.errors.some(e => e.field === 'person')) {
    result.errors.push({ field: 'person', code: 'person' }); result.ok = false;
  }
  if (!result.ok) return { state, ok: false, errors: result.errors };
  return submit({ ...state, choices: sanitizeChoices(state.choices), draft });
}

export function hydrate(value) {
  const base = fresh();
  if (!value || typeof value !== 'object' || value.schema !== 1) return base;
  const state = { ...base, introSeen: value.introSeen !== false, lang: value.lang === 'en' ? 'en' : 'zh', read: ids(value.read),
    chatLayout: value.chatLayout === 1 ? 1 : 0, clickSound: value.clickSound !== false, workspace: value.workspace === 'computer' ? 'computer' : 'chat', remoteConnected: value.remoteConnected === true || value.workspace === 'computer' || ids(value.read).length > 0 || value.completed === true, remoteOpeningRead: value.remoteOpeningRead === true, directory: value.directory === true, chatSearch: limited(value.chatSearch, 120), notebookOpen: value.notebookOpen === true, notebookScroll: Number.isFinite(value.notebookScroll) ? Math.max(0, Math.min(100000, value.notebookScroll)) : 0,
    query: limited(value.query, 120), searches: Array.isArray(value.searches) ? value.searches.filter(s => typeof s === 'string').slice(-20).map(s => s.slice(0, 120)) : [],
    draft: Object.fromEntries(['person', 'place', 'purpose'].map(key => [key, limited(value.draft?.[key], key === 'purpose' ? 500 : 160)])),
    hint: Math.min(3, Math.max(0, Math.trunc(Number(value.hint) || 0))),
    readerSize: [18, 20, 22, 24].includes(value.readerSize) ? value.readerSize : 20, searchShown: value.searchShown === true };
  state.choices = value.choices && typeof value.choices === 'object' && !Array.isArray(value.choices) ? sanitizeChoices(value.choices) : choicesFromDraft(state.draft);
  const currentValid = validate(state).ok;
  // Completion requires a saved formal review of affirmative, specific answers.
  // Older permissive approvals remain in the draft, but must be reviewed again.
  state.completed = value.completed === true && currentValid;
  state.legacyCompletion = false;
  state.storyDelivered = state.completed;
  const requestedRead=ids(value.read);
  state.read=[];
  // Reach a fixed point so restoration does not depend on array ordering.
  // Revalidate reviews between discovery passes: chapter-three reads depend on
  // Annie's formal reviews, and the blog and contest depend on Nora's earned link.
  // This restores a genuine save regardless of its read-array ordering.
  for(let pass=0;pass<48;pass++) {
    state.annie=restoreAnnie(value.annie,state);
    state.nora=restoreNora(value.nora,state);
    state.vietyInstall=restoreVietyInstall(value.vietyInstall,state);
    state.viety=restoreViety(value.viety,state);
    state.policeInstall=restorePoliceInstall(value.policeInstall,state,value.matthew);
    state.matthew=restoreMatthew(value.matthew,state);
    state.vera=restoreVera(value.vera,state);
    state.chapterSix=restoreChapterSix(value.chapterSix,state);
    state.chapterSeven=restoreChapterSeven(value.chapterSeven,state);
    state.chapterEight=restoreChapterEight(value.chapterEight,state);
    const next=requestedRead.filter(id=>canRead(state,id)&&BY_ID[id].approvalStatus!=='NEEDS_APPROVED_COPY');
    if(next.every(id=>state.read.includes(id)))break;
    state.read=[...new Set([...state.read,...next])];
  }
  state.read=requestedRead.filter(id=>state.read.includes(id));
  state.deferredRead=ids([...(Array.isArray(value.deferredRead)?value.deferredRead:[]),...requestedRead.filter(id=>!state.read.includes(id))]);
  state.annie = restoreAnnie(value.annie,state);
  const reviews={...value.deferredAnnieReviews,...value.annie?.reviews};
  state.deferredAnnieReviews=Object.fromEntries(Object.entries(reviews).filter(([id,draft])=>[...ANNIE_REQUIRED_IDS,...ANNIE_BACKFILL_IDS].includes(Number(id)) && draft && typeof draft==='object' && !state.annie.reviews[id]).map(([id,draft])=>[id,sanitizeAnnieDraft(draft)]));
  state.nora=restoreNora(value.nora,state);
  state.vietyInstall=restoreVietyInstall(value.vietyInstall,state);
  state.viety=restoreViety(value.viety,state);
  state.policeInstall=restorePoliceInstall(value.policeInstall,state,value.matthew);
  state.matthew=restoreMatthew(value.matthew,state);
  state.vera=restoreVera(value.vera,state);
    state.chapterSix=restoreChapterSix(value.chapterSix,state);
    state.chapterSeven=restoreChapterSeven(value.chapterSeven,state);
    state.chapterEight=restoreChapterEight(value.chapterEight,state);
  const noraReviews={...value.deferredNoraReviews,...value.nora?.reviews};
  state.deferredNoraReviews=Object.fromEntries(Object.entries(noraReviews).filter(([id,draft])=>[1,2,3,4].includes(Number(id)) && draft && typeof draft==='object' && !state.nora.reviews[id]).map(([id,draft])=>[id,sanitizeNoraDraft(draft)]));
  state.casebookChapter = [1,2,3,4,5,6,7,8].includes(value.casebookChapter) ? Math.min(value.casebookChapter,unlockedChapter(state)) : 1;
  state.casebookLine=chapterSixAvailableLines(state).some(line=>line.id===value.casebookLine)?value.casebookLine:'vera';
  state.chapterMail = restoreChapterMail(value.chapterMail, state);
  state.folder = ['important','internal-archive','private-letters','personal','unsorted','weekly','directory','interview','mail','north-shore','riverbend','youth','hotel','riverbend-weekly','outside-window','viety','ohio-life','snowley-evening','police-public','unresolved-cases','vera-private','commercial-weekly','entertainment','snowley-folklore','snowley-profiles','snowley-daily'].includes(value.folder) ? value.folder : '';
  if(state.folder && !fileDocuments(state).some(doc=>doc.folderId===state.folder)&&!(state.folder==='unresolved-cases'&&caseFolderAvailable(state)))state.folder='';
  state.clippingsOpen=value.clippingsOpen===true;
  const validNote = n=>n && typeof n.text==='string' && sourceById(n.source);
  const clip=n=>({text:limited(n.text,10000),source:n.source});
  const notes=[...(Array.isArray(value.clippings)?value.clippings:[]),...(Array.isArray(value.deferredClippings)?value.deferredClippings:[])].filter(validNote).slice(-200).map(clip);
  state.clippings=notes.filter(n=>canRead(state,n.source)||RETIRED_SOURCES[n.source]);
  state.deferredClippings=notes.filter(n=>!canRead(state,n.source)&&!RETIRED_SOURCES[n.source]);
  state.noteDraft=!value.noteSource || sourceById(value.noteSource) ? limited(value.noteDraft,10000) : '';
  state.noteSource=canRead(state,value.noteSource) ? value.noteSource : null;
  state.deferredNote=validNote(value.deferredNote)?clip(value.deferredNote):null;
  if(value.noteSource && sourceById(value.noteSource) && !canRead(state,value.noteSource)) {
    state.deferredNote={text:state.noteDraft,source:value.noteSource};state.noteDraft='';
  }
  state.app = value.app === 'desktop' || APPS.includes(value.app) ? value.app : 'chat';
  if(state.app==='viety'&&!vietyStarted(state))state.app='desktop';
  if(state.app==='police'&&!policeInstalled(state))state.app='desktop';
  if (state.workspace === 'computer' && state.app === 'chat') state.app = 'desktop';
  state.doc = canRead(state, value.doc) ? value.doc : null;
  if(state.doc&&BY_ID[state.doc].sourceType==='police_record')state.app='police';
  if (state.doc && state.app === 'browser' && !isBrowserDocument(BY_ID[state.doc])) state.app = BY_ID[state.doc].entryPoint === 'mail' ? 'mail' : BY_ID[state.doc].entryPoint==='police'?'police':'files';
  if (value.doc && !state.doc) { state.query=''; state.searchShown=false; }
  state.previousDoc = canRead(state, value.previousDoc) ? value.previousDoc : null;
  state.trail = ids(value.trail).filter(id => canRead(state, id)).slice(-20);
  if (value.scroll && typeof value.scroll === 'object') {
    for (const id of [...Object.keys(BY_ID), ...Object.keys(RETIRED_SOURCES)]) {
      const n = Number(value.scroll[id]);
      if (Number.isFinite(n) && n >= 0) state.scroll[id] = Math.min(100000, n);
    }
  }
  for(const app of READING_APPS) {
    const saved=value.appViews?.[app], view=state.appViews[app];
    view.doc=readingSourceAllowed(state,app,saved?.doc)?saved.doc:null;
    if(saved?.scroll && typeof saved.scroll==='object' && !Array.isArray(saved.scroll)) {
      for(const [key,raw] of Object.entries(saved.scroll).slice(-80)) {
        const allowed=key.startsWith('doc:') ? readingSourceAllowed(state,app,key.slice(4)) :
          app==='files' ? key.startsWith('folder:') && ['','important','internal-archive','private-letters','personal','unsorted','weekly','directory','interview','mail','north-shore','riverbend','youth','hotel','riverbend-weekly','outside-window','viety','ohio-life','snowley-evening','police-public','unresolved-cases','vera-private','commercial-weekly','entertainment','snowley-folklore','snowley-profiles','snowley-daily'].includes(key.slice(7)) :
          app==='browser' ? key==='home' || key.startsWith('search:') && key.length<=127 : app==='viety'?key==='home':app==='police'?key.startsWith('section:')&&key.length<160:key==='index';
        if(allowed && Number.isFinite(raw) && raw>=0) view.scroll[key]=Math.min(100000,raw);
      }
    }
  }
  // Older saves had one shared document. Preserve it in its original program.
  if(!value.appViews) {
    for(const [id,top] of Object.entries(state.scroll)) {
      const app=isBrowserDocument(BY_ID[id])?'browser':BY_ID[id]?.entryPoint==='mail'?'mail':'files';
      if(readingSourceAllowed(state,app,id)) state.appViews[app].scroll[`doc:${id}`]=top;
    }
    if(state.doc) {
      const app=READING_APPS.includes(state.app)?state.app:isBrowserDocument(BY_ID[state.doc])?'browser':BY_ID[state.doc].entryPoint==='mail'?'mail':'files';
      if(readingSourceAllowed(state,app,state.doc)) {
        state.appViews[app].doc=state.doc;
        if(Number.isFinite(state.scroll[state.doc])) state.appViews[app].scroll[`doc:${state.doc}`]=state.scroll[state.doc];
      }
    }
  }
  if(READING_APPS.includes(state.app)) state.appViews[state.app].doc=state.doc;
  if(!chapterSevenAppAllowed(state,state.app)){state.app=chapterSevenAppsRevealed(state)?'browser':'desktop';state.doc=state.app==='browser'&&state.appViews.browser.doc&&BY_ID[state.appViews.browser.doc]?.sourceType==='public_web'?state.appViews.browser.doc:null;}
  if(state.doc&&!chapterSevenSourceAllowed(state,BY_ID[state.doc]))state.doc=null;
  if(chapterSevenControlLocked(state)&&(state.chapterSeven.desktopPresented||state.chapterSeven.urgentOpened))state.workspace='computer';
  return restoreDeferred(state);
}

export function objective(state) {
  if (chapter1Verified(state)) {
    if (!chapter2Started(state)) return ['打开「文件」，进入「我的文档」里的「未整理」。','Open Files, then go to My Documents → Unsorted.'];
    if (unlockedChapter(state)>=3) return [chapterLabel(3)+'已开启，也可以回填之前的调查笔记。',chapterLabel(3,'en')+' is open. You can also revisit earlier notes.'];
    return discoveryStage(state)===2 ? ['从本地线索中找出关键词，再到「资料搜索」检索。','Take keywords from the local note and look them up in Source search.'] : ['对照读过的资料，继续调查。','Compare the sources you have read and keep investigating.'];
  }
  const key = state.completed ? 'newMessage' : !state.read.includes('note') ? 'start' :
    unlockedApps(state).includes('casebook') ? 'afterProfile' : 'afterNote';
  return [UI_COPY[key].zh, UI_COPY[key].en];
}
