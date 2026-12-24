import {veraStarted,veraSiteAvailable,veraWarningAvailable} from './vera-model.js';
import {rewindChapterEightChat,chapterEightChatBatchAllowed} from './chapter-eight-chat.js';
import {chapterSevenEntered,chapterSevenControlLocked,chapterSevenControlRestored,chapterEightReconnectPending,chapterSevenCountdownStarted,chapterSevenDisconnected} from './chapter-seven-model.js';
import {CHAPTER_SEVEN_OPENING} from './chapter-seven-data.js';
import {VERA_SITE_URL} from './chapter-six-data.js';
import {matthewStarted,policeWorkNoticeAvailable,policeAttachmentAvailable,policeInstalled} from './matthew-model.js';
import {CHAPTER_FIVE_NEWS} from './chapter-five-data.js';
import { chapter1Verified } from './chapter-access.js';
import { CHAPTER_MAIL, announceChapter, chapterVerified,EYE_INTRODUCTION_ID,EYE_INTRODUCTION_BATCH } from './chapter-mail.js';
import { annieQuestionVerified } from './annie-model.js';
import { noraBlogAvailable, noraComplete } from './nora-model.js';
import { advanceVietyGuideClock, vietyGuideReady,vietyHomicideGuideReady } from './viety-model.js';
export const CHAT_KEY = 'stillwater-xueli-chat:v1';
const REMOTE_OPENING_BATCH='xueli.accepted';
// Existing formally completed investigations keep their access. A connection
// flag or an opened file alone must never skip the opening conversation.
export const remoteOpeningAllowed=state=>state.remoteOpeningRead===true||chapter1Verified(state);
export function restoreRemoteOpening(record,keys){
  if(record.story?.request!=='accepted'||!record.story.delivered.includes(REMOTE_OPENING_BATCH)||keys.every(key=>record.messages.some(message=>message.key===key)))return;
  record.story.delivered=record.story.delivered.filter(id=>id!==REMOTE_OPENING_BATCH);
  const opening=record.story.opening;
  if(!opening.queue.includes(REMOTE_OPENING_BATCH)){opening.queue.unshift(REMOTE_OPENING_BATCH);opening.remaining=650;}
}

export function createWorkspace({ getState, persist, render, rememberScroll, openSource, openWebsite, installPolice, notify = () => {}, chapterNotice }) {
  const host = document.querySelector('#wechat-host');
  const root = document.querySelector('#root');
  const tabs = document.querySelector('#workspace-tabs');
  const t = (zh, en) => getState().lang === 'en' ? en : zh;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const notice = document.createElement('aside'); notice.id = 'chapter-mail-notice'; notice.hidden = true; notice.setAttribute('role', 'status'); notice.setAttribute('aria-live', 'polite'); tabs.after(notice);
  const dismissed = new Set();
  let mounted = false, badge = '', lastLang = '', lastDirectory = null;
  let chatWritable = true,chapterSevenQueued=false,eyeReturnTimer=null;
  let connecting = false, connectionAttempt = 0, latestIncoming = null, messageDismissed = false;
  try { const raw = localStorage.getItem(CHAT_KEY); if (raw && JSON.parse(raw)?.schema !== 1) chatWritable = false; } catch { chatWritable = false; }
  function restrictStory(record) {
    const state=getState();
    const blocked=['xueli.old-lake',...(!chapterSevenControlRestored(state)?['xueli.chapter-08-reconnect']:[]),...(!chapterSevenEntered(state)?['xueli.chapter-07-opening','xueli.chapter-07-countdown']:[]),...(!chapter1Verified(state)?['xueli.local-file']:[]),...(!annieQuestionVerified(state,1)?['xueli.annie-01']:[]),...(!chapterVerified(state,'chapter-02')?['xueli.chapter-02']:[]),...(!noraBlogAvailable(state)?['xueli.nora-blog']:[]),...(!noraComplete(state)?['xueli.chapter-03']:[]),...(!vietyGuideReady(state)?['xueli.chapter-04-company']:[]),...(!vietyHomicideGuideReady(state)?['xueli.chapter-04-homicide']:[]),...(!matthewStarted(state)?['xueli.chapter-05']:[]),...(!policeAttachmentAvailable(state)?['xueli.chapter-05-terminal']:[]),...(!policeWorkNoticeAvailable(state)?['xueli.chapter-05-work-notice']:[]),...(!veraStarted(state)?['xueli.chapter-06-opening']:[]),...(!veraSiteAvailable(state)?['xueli.chapter-06-vera-site']:[]),...(!veraWarningAvailable(state)?['xueli.chapter-06-vera-draft']:[])];
    for(const id of ['chapter-08-tutorial','chapter-08-praise','chapter-08-true','chapter-08-bad2'])if(!chapterVerified(state,id))blocked.push(CHAPTER_MAIL[id].batch);
    if(!state.chapterMail?.[EYE_INTRODUCTION_ID]?.announced||!chapterVerified(state,EYE_INTRODUCTION_ID))blocked.push(EYE_INTRODUCTION_BATCH);
    const future=key=>typeof key==='string' && blocked.some(id=>key===id||key.startsWith(id+'.'));
    const list=v=>Array.isArray(v)?v:[];
    const removed=list(record.messages).filter(m=>future(m.key));
    record.messages=list(record.messages).filter(m=>!future(m.key));
    record.story ||= {};
    record.story.delivered=list(record.story.delivered).filter(id=>!future(id));
    if(record.story.opening)record.story.opening.queue=list(record.story.opening.queue).filter(id=>!future(id));
    for(const m of removed)if(record.ui?.unread?.[m.conversation])record.ui.unread[m.conversation]=Math.max(0,record.ui.unread[m.conversation]-1);
  }
  // Enforce the same gate in memory even when storage is read-only or full.
  const opening=globalThis.StillwaterChatOpening, hydrateOpening=opening.hydrate;
  opening.hydrate=(record,raw)=>{hydrateOpening(record,raw);if(!remoteOpeningAllowed(getState()))restoreRemoteOpening(record,globalThis.StillwaterStoryData.batches[REMOTE_OPENING_BATCH].keys);restrictStory(record);};
  // Preserve an isolated backup before writing any migrated chat record.
  try {
    const original=localStorage.getItem(CHAT_KEY), raw=original && JSON.parse(original);
    if(raw?.schema===1) {
      restrictStory(raw);
      const repaired=JSON.stringify(raw);
      if(repaired!==original) {
        if(!localStorage.getItem(CHAT_KEY+':before-progressive-discovery'))localStorage.setItem(CHAT_KEY+':before-progressive-discovery',original);
        localStorage.setItem(CHAT_KEY,repaired);
      }
    }
  } catch { /* The in-memory gate still applies, and the original is preserved. */ }
  globalThis.SnowleyChapterSevenChatOffline=()=>chapterSevenDisconnected(getState());
  globalThis.SnowleyChapterEightChatBatchAllowed=id=>chapterEightChatBatchAllowed(getState(),id);
  globalThis.SnowleyStoryFocus=()=>{
    const state=getState();
    return !state.introSeen||chapterSevenEntered(state)||state.vietyInstall?.open===true||state.policeInstall?.open===true;
  };
  const chat = globalThis.StillwaterChat.create({ t, esc, storageKey: CHAT_KEY,
    assetBase: '../../', canPersist: () => chatWritable,followUnreadOnOpen:true,
    getRoute: () => mounted ? 'chat' : 'computer', isConversationVisible: () => !getState().directory,
    audio: { effect() {} }, onIncoming: messages => { if(messages.length){latestIncoming=messages.at(-1);messageDismissed=false;} updateBadge(); },
  });
  const entryPending=()=>chapterEightReconnectPending(getState(),chat.storyState().delivered)||!!getState().chapterEight?.decision&&['messages','cut'].includes(getState().chapterEight.endingPhase);
  const computerLinks='[data-connect-remote],[data-ch6-opening-vera],[data-ch6-opening-price],[data-vera-site-link],[data-ch6-vera-draft],[data-ch5-notice],[data-ch5-news],[data-ch5-install]';
  const remoteAvailable = () => getState().remoteConnected || chat.storyState().delivered.includes('xueli.remote-ready');
  const canConnect = () => remoteOpeningAllowed(getState())&&remoteAvailable();
  function connectionCard() {
    if(!mounted)return;
    const log=host.querySelector('.chat-messages');if(!log)return;
    let card=log.querySelector('.remote-connection-card');
    if(chat.storyState().conversation !== 'gg' || !remoteAvailable()){card?.remove();return;}
    if(!card){
      const atBottom=log.scrollHeight-log.scrollTop-log.clientHeight<80;
      card=document.createElement('article');card.className='remote-connection-card';
      card.innerHTML=`<h2>${t('远程连接：旧电脑','Remote connection: old computer')}</h2><dl><div><dt>${t('设备名称','Device')}</dt><dd>SNOWLEY-PC</dd></div><div><dt>${t('连接状态','Status')}</dt><dd>${t('可连接','Available')}</dd></div></dl><p>${t('GGbond 家中的电脑','Computer at GGbond’s home')}</p><button data-connect-remote>${t('连接','Connect')}</button>`;
      log.append(card);if(atBottom)log.scrollTop=log.scrollHeight;
    }
    card.querySelector('button').disabled=connecting||!canConnect()||chapterSevenControlLocked(getState())||entryPending();
  }
  function chapterFiveAttachments(){
    if(!mounted)return;
    const log=host.querySelector('.chat-messages');if(!log)return;
    const state=getState(),snapshot=chat.storyState();
    const specs=[
      {kind:'annie-vera',batch:'xueli.chapter-06-opening',available:veraStarted(state),title:t('关于雪梨镇失踪人员的线索','Leads About Missing People in Snowley'),label:t('安妮写给维拉的邮件','Annie’s email to Vera'),action:t('打开','Open'),anchor:'xueli.chapter-06-opening.0',attr:'data-ch6-opening-vera'},
      {kind:'annie-price',batch:'xueli.chapter-06-opening',available:veraStarted(state),title:t('关于我妹妹露西的失踪案','About My Sister Lucy’s Disappearance'),label:t('安妮写给普莱斯的邮件','Annie’s email to Price'),action:t('打开','Open'),anchor:'xueli.chapter-06-opening.0',attr:'data-ch6-opening-price'},
      {kind:'vera-draft',batch:'xueli.chapter-06-vera-draft',available:veraWarningAvailable(state),title:t('请先不要联系普莱斯副局长！',"Please Don't Contact Deputy Chief Price Yet!"),label:t('邮件草稿','Email draft'),action:t('打开','Open'),anchor:'xueli.chapter-06-vera-draft.0',attr:'data-ch6-vera-draft'},
      {kind:'work-notice',batch:'xueli.chapter-05-work-notice',available:policeWorkNoticeAvailable(state),title:t('雪梨镇警察局｜内部工作通知','Snowley Police Department | Internal work notice'),label:t('文件附件','Document attachment'),action:t('打开','Open'),anchor:'xueli.chapter-05-work-notice.5',attr:'data-ch5-notice'},
      {kind:'news',batch:'xueli.chapter-05',available:matthewStarted(state),title:CHAPTER_FIVE_NEWS[0].title[state.lang],label:t('新闻附件','News attachment'),action:t('打开','Open'),anchor:'xueli.chapter-05.2',attr:'data-ch5-news'},
      {kind:'terminal',batch:'xueli.chapter-05-terminal',available:policeAttachmentAvailable(state),title:t('警局内部终端','Police terminal'),label:t('程序附件','Program attachment'),action:policeInstalled(state)?t('打开','Open'):t('安装','Install'),anchor:'xueli.chapter-05-terminal.0',attr:'data-ch5-install'},
    ];
    for(const spec of specs){
      let card=log.querySelector(`[data-ch5-attachment="${spec.kind}"]`);
      const anchor=log.querySelector(`[data-story-key="${spec.anchor}"] .chat-message-content`);
      if(snapshot.conversation!=='wcr_new'||!spec.available||!anchor){card?.remove();continue;}
      const key=state.lang+':'+spec.action;if(card?.dataset.key===key)continue;
      const atBottom=log.scrollHeight-log.scrollTop-log.clientHeight<80;
      if(!card){card=document.createElement('article');card.className='chapter-five-attachment';card.dataset.ch5Attachment=spec.kind;card.dataset.storyAnchor=spec.anchor;}
      if(card.parentElement!==anchor)anchor.append(card);
      card.dataset.key=key;card.innerHTML=`<p>${spec.label}</p><h2>${esc(spec.title)}</h2><button ${spec.attr}>${spec.action}</button>`;
      if(atBottom)log.scrollTop=log.scrollHeight;
    }
  }
  function connectRemote() {
    if(connecting || !canConnect()||chapterSevenControlLocked(getState())||entryPending())return;
    const attempt=++connectionAttempt;connecting=true;
    const overlay=document.createElement('section');overlay.className='remote-connecting';overlay.setAttribute('role','status');overlay.setAttribute('aria-live','polite');
    overlay.innerHTML=`<strong>${t('正在连接','Connecting')} SNOWLEY-PC</strong><div class="connection-progress" aria-hidden="true"><i></i></div>`;
    document.body.append(overlay);connectionCard();
    setTimeout(()=>{
      overlay.remove();if(attempt!==connectionAttempt)return;
      connecting=false;if(!canConnect()||chapterSevenControlLocked(getState())||entryPending())return;
      getState().remoteConnected=true;switchTo('computer');
    },450);
  }
  function completeChapter(id, audible = true) {
    const spec = CHAPTER_MAIL[id], state = getState();
    if (!spec || !chapterVerified(state, id)) return false;
    const first = announceChapter(state, id);
    // A player may solve the sample before accepting the request. Keep the
    // notice, then enqueue the guide's report only after explicit acceptance.
    if (id === 'chapter-01') chat.deliverStory('xueli.appointment-confirmed');
    if (chat.storyState().request === 'accepted'||id.startsWith('chapter-08-')) chat.deliverStory(spec.batch);
    if (first) { persist(); if (audible) notify(); }
    updateBadge();
    return first;
  }
  function chapterSevenPresence(){
    if(!mounted)return;
    const state=getState(),snapshot=chat.storyState();
    const last=host.querySelector('[data-story-key="xueli.chapter-07-opening.8"] .chat-message-content');
    if(chapterSevenCountdownStarted(state)&&last&&!last.querySelector(".chapter-seven-disconnected")){const status=document.createElement("p");status.className="chapter-seven-disconnected";status.textContent=CHAPTER_SEVEN_OPENING.disconnected[state.lang];last.append(status);}
    const heading=host.querySelector(".chat-heading");let presence=heading?.querySelector(".chapter-seven-presence");
    if(snapshot.conversation!=="wcr_new"||!chapterSevenDisconnected(state)){presence?.remove();return;}
    if(!presence&&heading){presence=document.createElement("span");presence.className="chapter-seven-presence";heading.append(presence);}
    if(presence)presence.textContent=CHAPTER_SEVEN_OPENING.disconnected[state.lang];
  }
  function updateBadge() {
    const state = getState(), snapshot = chat.storyState();
    if(!remoteOpeningAllowed(state)&&snapshot.request==='accepted'&&snapshot.delivered.includes(REMOTE_OPENING_BATCH)&&mounted&&state.workspace==='chat'&&!state.directory&&!document.hidden&&snapshot.conversation==='wcr_new'&&chat.unread('wcr_new')===0){
      const key=globalThis.StillwaterStoryData.batches[REMOTE_OPENING_BATCH].keys.at(-1),last=host.querySelector(`[data-story-key="${key}"]`),log=host.querySelector('.chat-messages');
      if(last?.getClientRects().length&&log?.getClientRects().length){
        const line=last.getBoundingClientRect(),area=log.getBoundingClientRect();
        if(line.top>=area.top&&line.bottom<=area.bottom){state.remoteOpeningRead=true;persist();}
      }
    }
    const pending = snapshot.request === 'pending';
    const guideVisible = mounted && state.workspace === 'chat' && !state.directory && snapshot.conversation === 'wcr_new';
    for (const [id, mail] of Object.entries(state.chapterMail || {})) {
      if (!mail.read && guideVisible && chat.unread('wcr_new') === 0 && snapshot.delivered.includes(CHAPTER_MAIL[id]?.batch)) {
        mail.read = true; persist();
      }
    }
    const unreadChapters = Object.entries(state.chapterMail || {}).filter(([, mail]) => !mail.read);
    const count = chat.unread() + (pending ? 1 : 0);
    const value = count ? String(count) : unreadChapters.length ? t('新', 'NEW') : '';
    if (value !== badge) { tabs.querySelector('[data-wechat-unread]').textContent = value; badge = value; }
    tabs.querySelector('[data-workspace=chat]').classList.toggle('has-chapter-mail', unreadChapters.length > 0);
    const reminder = unreadChapters.find(([id]) => !dismissed.has(id));
    const generic = unreadChapters.length === 0 && latestIncoming && !messageDismissed && chat.unread(latestIncoming.room)>0;
    notice.hidden = (!reminder && !generic) || state.workspace === 'chat';
    const id=reminder?.[0];
    const accepted=snapshot.request==='accepted';
    const delivered=accepted&&snapshot.delivered.includes(CHAPTER_MAIL[id]?.batch);
    const result=chapterNotice&&!notice.hidden&&id&&chapterVerified(state,id)?chapterNotice(id,delivered):null;
    const noticeKey = `${state.lang}:${id}:${snapshot.request}:${generic?latestIncoming.room:''}:${result?.key??''}`;
    if (!notice.hidden && notice.dataset.key !== noticeKey) {
      notice.dataset.key = noticeKey;
      notice.classList.toggle('mr-notice',!!result?.render);
      if(generic){
        notice.innerHTML=`<strong>${esc(latestIncoming.name)}${t(' 发来一条新消息。',' sent a new message.')}</strong><p>${t('可以继续调查，稍后再查看。','You can keep investigating and read it later.')}</p><button data-read-incoming>${t('返回微信','Return to WeChat')}</button> <button data-keep-investigating>${t('继续调查','Keep investigating')}</button>`;
      }else{
        const title=CHAPTER_MAIL[id].title[state.lang];
        const ready=result?delivered:accepted;
        const message=ready?t('？？？发来了新的留言。回微信看看。','？？？ has a new message. Check WeChat.'):t('微信有新的动态。回去查看。','There is something new in WeChat.');
        // Delivery can finish while either action has keyboard focus. Update only
        // the copy, keeping the original targets and delegated click handlers.
        if(!result||!notice.querySelector('[data-open-chapter-mail]')){
          notice.innerHTML='<strong></strong><p></p><button data-open-chapter-mail></button> <button data-dismiss-chapter-mail></button>';
        }
        notice.firstElementChild.outerHTML=result?.render?`<div>${result.render()}</div>`:`<strong>${esc(result?.attachment&&!ready?result.status:title)}</strong>`;
        notice.querySelector('p').textContent=result?.render&&result.attachment&&ready?title:message;
        notice.querySelector('[data-open-chapter-mail]').textContent=t('查看微信留言 →','Read WeChat messages →');
        notice.querySelector('[data-dismiss-chapter-mail]').textContent=t('稍后','Later');
      }
    }
    if(chapterSevenControlLocked(state))notice.hidden=true;
    // The final identity form uses the same right-hand notebook space as the
    // normal message toast. Retain its unread badge without covering choices.
    if(state.chapterEight?.letterRead&&!state.chapterEight.decision&&state.workspace==='computer'&&state.casebookChapter===8&&(state.notebookOpen||state.app==='casebook'))notice.hidden=true;
    connectionCard();chapterFiveAttachments();chapterSevenPresence();
    const waiting=entryPending();
    tabs.querySelector('[data-workspace="computer"]').disabled=!state.remoteConnected||!canConnect()||chapterSevenControlLocked(state)||waiting;
    for(const button of host.querySelectorAll(computerLinks))button.disabled=!canConnect()||waiting||chapterSevenControlLocked(state)||connecting;
    if(veraSiteAvailable(state)&&snapshot.delivered.includes('xueli.chapter-06-vera-site')){
      for(const bubble of host.querySelectorAll('.chat-bubble'))if(bubble.textContent.trim()===VERA_SITE_URL&&!bubble.querySelector('[data-vera-site-link]')){
        const link=document.createElement('button');link.type='button';link.className='text-button';link.dataset.veraSiteLink='';link.textContent=VERA_SITE_URL;link.setAttribute('aria-label',t('打开维拉的私人网站','Open Vera’s personal website'));bubble.replaceChildren(link);
      }
    }

    const people = host.querySelector('[data-chat-action="people"]');
    if (people) {
      people.setAttribute('aria-label', t('通讯录', 'Contacts') + (pending ? t('   新的朋友 1', '   1 new friend') : ''));
      people.title = t('通讯录', 'Contacts');
      people.classList.toggle('has-request', pending);
    }
    const panel = host.querySelector('.friends-directory');
    if (panel && panel.dataset.request !== snapshot.request) directory();
    if(chapterSevenControlLocked(state)){
      for(const el of host.querySelectorAll('.chat-composer,.chat-rail,.chat-contact-list'))el.inert=true;
      for(const el of host.querySelectorAll('[data-connect-remote]'))el.disabled=true;
    }else if(chapterSevenControlRestored(state)){for(const el of host.querySelectorAll('.chat-composer,.chat-rail,.chat-contact-list'))el.inert=false;}

  }
  function directory() {
    host.querySelector('.friends-directory')?.remove();
    for (const pane of host.querySelectorAll('.chat-conversation, .chat-contact-pane')) pane.inert = getState().directory;
    if (!getState().directory) return;
    const request = chat.storyState().request;
    const panel = document.createElement('section');
    panel.className = 'friends-directory'; panel.dataset.request = request;
    panel.setAttribute('aria-label', t('通讯录', 'Contacts'));
    panel.innerHTML = `<aside><h2>${t('通讯录', 'Contacts')}</h2><button data-new-friends>${t('新的朋友', 'New friends')} ${request === 'pending' ? '<b class="friend-dot">1</b>' : ''}</button>${request === 'accepted' ? '<button data-mystery-chat>？？？</button>' : ''}</aside><main><h1>${t('新的朋友', 'New friends')}</h1>${request === 'pending' ? `<article class="friend-request"><span class="unknown-avatar">？</span><div><h2>？？？</h2><p>${t('请求添加你为朋友', 'Wants to add you as a friend')}</p></div><button data-accept-friend>${t('接受', 'Accept')}</button></article>` : request === 'accepted' ? `<p>${t('已添加 ？？？', '？？？ added')}</p><button data-mystery-chat>${t('发送消息', 'Open chat')}</button>` : `<p>${t('暂无新的朋友申请', 'No new friend requests')}</p>`}</main>`;
    host.querySelector('.chat-app').append(panel);
  }
  function rememberChat() {
    const input = host.querySelector('#chat-search');
    if (input) getState().chatSearch = input.value;
  }
  function switchTo(workspace,{scripted=false}={}) {
    if(chapterSevenControlLocked(getState())&&!scripted||workspace==='computer'&&entryPending())return;
    rememberScroll(); rememberChat();
    const state = getState();
    if(workspace==='computer' && (!state.remoteConnected||!canConnect()))return;
    state.workspace = workspace;
    if (workspace === 'computer' && state.app === 'chat') state.app = 'desktop';
    persist(); render();
  }
  function sync() {
    const state = getState();
    if(state.workspace==='computer'&&!remoteOpeningAllowed(state)){state.workspace='chat';persist();}
    if(entryPending()){
      const needsChat=state.workspace!=='chat'||chat.storyState().conversation!=='wcr_new';
      if(state.workspace!=='chat'){rememberScroll();state.workspace='chat';persist();}
      if(needsChat){state.directory=false;state.chatSearch='';chat.openRoom('wcr_new');persist();}
    }
    const active = state.workspace === 'chat';
    if(advanceVietyGuideClock(state))persist();
    if (state.chatLayout !== 1) {
      const saved = chat.storyState();
      if (saved.request === 'accepted' && saved.conversation === 'wcr_new' && !'？？？'.includes(state.chatSearch.trim().toLowerCase())) state.chatSearch = '';
      state.chatLayout = 1; persist();
    }
    if (annieQuestionVerified(state,1) && chat.storyState().request === 'accepted') chat.deliverStory('xueli.annie-01');
    for (const id of Object.keys(CHAPTER_MAIL)) if ((id!==EYE_INTRODUCTION_ID||state.chapterMail?.[id]?.announced)&&chapterVerified(state, id)) completeChapter(id, false);
    root.hidden = active; host.hidden = !active;
    document.body.dataset.site = active ? 'chat' : 'xueli';
    tabs.querySelectorAll('[data-workspace]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.workspace === state.workspace)));
    tabs.querySelector('[data-workspace="chat"]').firstChild.textContent = active ? t('微信 ', 'WeChat ') : t('返回微信 ', 'Return to WeChat ');
    tabs.querySelector('[data-workspace="computer"]').textContent = t('远程电脑','Remote computer');
    const chapterLocked=chapterSevenControlLocked(state);
    tabs.querySelector('[data-workspace="chat"]').disabled=chapterLocked;
    tabs.querySelector('[data-workspace="computer"]').disabled=!state.remoteConnected||!canConnect()||chapterLocked||entryPending();
    tabs.setAttribute('aria-label', t('工作区', 'Workspace'));
    tabs.querySelector('[data-case-language]').textContent=t('English','中文');
    tabs.querySelector('[data-case-language]').setAttribute('aria-label',t('切换成英文','Switch to Chinese'));
    tabs.querySelector(':scope > span').textContent = t('雪梨镇 试玩版', 'Snowley Playtest');
    if (!active && mounted) { rememberChat(); chat.leave(); mounted = false; }
    if (active && (!mounted || lastLang !== state.lang)) {
      if (mounted) { rememberChat(); chat.leave(); }
      chat.mount(host); mounted = true;
      host.querySelector('[data-case-language]')?.remove();
      host.querySelector('#chat-search').value = state.chatSearch;
      host.querySelector('#chat-search').dispatchEvent(new Event('input', { bubbles: true }));
      const oldPC = document.createElement('button'); oldPC.dataset.connectRemote = ''; oldPC.hidden = !state.remoteConnected;
      oldPC.textContent = t('重新连接旧电脑','Reconnect to old computer');
      host.querySelector('.chat-heading').append(oldPC);
      directory(); lastDirectory = state.directory;
    } else if (active && lastDirectory !== state.directory) { directory(); lastDirectory = state.directory; }
    lastLang = state.lang; updateBadge();
  }
  function openMystery(latest = false) {
    const state = getState();
    state.directory = false; state.chatSearch = '';
    const search = host.querySelector('#chat-search');
    if (search) { search.value = ''; search.dispatchEvent(new Event('input', {bubbles:true})); }
    chat.openRoom('wcr_new'); persist(); sync();
    host.querySelector('.chat-contact-list')?.scrollTo({top:0});
    if (latest) host.querySelector('[data-chat-action=latest]')?.click();
    updateBadge();
  }
  function openMessages(room = null,{scripted=false}={}) {
    if(chapterSevenControlLocked(getState())&&!scripted)return;
    switchTo('chat',{scripted});
    if(room){getState().directory=false;chat.openRoom(room);persist();sync();return;}
    if (chat.storyState().request === 'accepted') openMystery(true);
    else if (chat.storyState().request === 'pending') { getState().directory = true; persist(); sync(); }
  }
  notice.addEventListener('click', event => {
    if(event.target.closest('[data-read-incoming]')){openMessages(latestIncoming?.room);return;}
    if(event.target.closest('[data-keep-investigating]')){messageDismissed=true;updateBadge();return;}
    if (event.target.closest('[data-dismiss-chapter-mail]')) {
      const id = Object.entries(getState().chapterMail || {}).find(([id, mail]) => !mail.read && !dismissed.has(id))?.[0];
      if (id) dismissed.add(id); updateBadge(); return;
    }
    if (event.target.closest('[data-open-chapter-mail]')) openMessages();
  });
  function toggleLanguage(){rememberScroll();rememberChat();getState().lang=getState().lang==='zh'?'en':'zh';persist();render();}
  tabs.addEventListener('click', event => {
    if(event.target.closest('[data-case-language]')){toggleLanguage();return;}
    const value=event.target.closest('[data-workspace]')?.dataset.workspace;
    if(value==='computer')connectRemote();else if(value)switchTo(value);
  });
  host.addEventListener('input', event => { if (event.target.id === 'chat-search') { rememberChat(); persist(); } });
  host.addEventListener('click', event => {
    const target = event.target.closest('button, a'); if (!target) return;
    if(chapterSevenControlLocked(getState())&&!target.hasAttribute('data-case-language')){event.preventDefault();event.stopImmediatePropagation();return;}
    if((!canConnect()||entryPending())&&target.matches(computerLinks)){event.preventDefault();event.stopImmediatePropagation();return;}
    queueMicrotask(updateBadge);
    const action = target.dataset.chatAction;
    if (action === 'people' || action === 'list') {
      event.preventDefault(); event.stopImmediatePropagation();
      getState().directory = action === 'people'; persist(); sync(); return;
    }
    if (target.hasAttribute('data-new-friends')) return;
    if (target.hasAttribute('data-accept-friend')) {
      event.preventDefault();
      if (chat.storyState().request !== 'pending') return;
      chat.setStoryRequest('accepted'); chat.deliverStory('xueli.accepted');
      openMystery(); return;
    }
    if (target.hasAttribute('data-mystery-chat')) { openMystery(); return; }
    if((target.hasAttribute('data-ch6-opening-vera')||target.hasAttribute('data-ch6-opening-price'))&&veraStarted(getState())){event.preventDefault();switchTo('computer');openSource(target.hasAttribute('data-ch6-opening-vera')?'CH6-MAIL-ANNIE':'CH6-MAIL-PRICE');return;}
    if(target.hasAttribute('data-vera-site-link')&&veraSiteAvailable(getState())){event.preventDefault();switchTo('computer');openWebsite(VERA_SITE_URL);return;}
    if(target.hasAttribute('data-ch6-vera-draft')&&veraWarningAvailable(getState())){event.preventDefault();switchTo('computer');openSource('CH6-MAIL-DRAFT');return;}
    if(target.hasAttribute('data-ch5-notice')&&policeWorkNoticeAvailable(getState())){switchTo('computer');openSource('CH5-NOTICE-0711');return;}
    if(target.hasAttribute('data-ch5-news')&&matthewStarted(getState())){switchTo('computer');openSource('CH5-01');return;}
    if(target.hasAttribute('data-ch5-install')&&policeAttachmentAvailable(getState())){switchTo('computer');installPolice();return;}
    if(target.hasAttribute('data-connect-remote')){connectRemote();return;}
    if (target.hasAttribute('data-case-language')) {
      event.preventDefault();toggleLanguage();return;
    }
    if (target.hasAttribute('data-case-action') || ['instructions', 'settings'].includes(action) || target.hasAttribute('data-ad-action')) {
      event.preventDefault(); event.stopImmediatePropagation();
      const dialog = document.createElement('dialog'); dialog.className = 'workspace-help';
      dialog.innerHTML = `<h2>${t('雪梨镇   本机记录', 'Snowley   Local record')}</h2><p>${t('通过GGbond的连接卡片进入远程电脑，使用顶部入口返回微信。调查笔记在填写时自动保存，提交时才核对。聊天与调查分别保存在当前浏览器；本试玩不清除正式游戏记录。', 'Use GGbond’s connection card to enter the remote computer, and the top button to return to WeChat. Notes save while typing and are checked only on submission. Chat and investigation records are stored separately in this browser. Production saves are retained.')}</p><button>${t('关闭', 'Close')}</button>`;
      dialog.querySelector('button').onclick = () => dialog.close(); dialog.onclose = () => dialog.remove(); document.body.append(dialog); dialog.showModal();
    }
  }, true);
  const timer = setInterval(()=>{if(advanceVietyGuideClock(getState())){persist();if(vietyGuideReady(getState()))completeChapter('chapter-04-company');}updateBadge();},300);
  window.addEventListener('pagehide', () => { rememberChat(); persist(); clearInterval(timer); clearTimeout(eyeReturnTimer); });
  return {
    sync,
    storyDelivered:id=>chat.storyState().delivered.includes(id),
    returnAfterEyeIntroduction(){
      const state=getState();
      if(state.workspace!=='chat'||state.directory||chat.storyState().conversation!=='wcr_new')return;
      clearTimeout(eyeReturnTimer);
      eyeReturnTimer=setTimeout(()=>{
        eyeReturnTimer=null;
        const current=getState();
        if(current.workspace==='chat'&&!current.directory&&chat.storyState().conversation==='wcr_new'&&current.remoteConnected&&!chapterSevenControlLocked(current)&&!entryPending())switchTo('computer');
      },1500);
    },
    chapterEightDisconnected(){
      const last=host.querySelector('[data-story-key="xueli.chapter-08-bad2.17"] .chat-message-content');
      if(last&&!last.querySelector('[data-ch8-disconnected]')){const status=document.createElement('p');status.dataset.ch8Disconnected='';status.textContent=t('连接中断','Connection lost');last.append(status);}
    },
    rewindChapterEightEnding(){
      chat.reset({keepAI:true,initialState:rewindChapterEightChat(chat.snapshot())});mounted=false;lastLang='';lastDirectory=null;latestIncoming=null;messageDismissed=false;dismissed.delete('chapter-08-bad2');
    },
    chapterSevenOpening(){
      if(!chapterSevenEntered(getState()))return {delivered:false};
      const before=chat.storyState().delivered.includes('xueli.chapter-07-opening');
      if(!before&&!chapterSevenQueued){chat.deliverStory('xueli.chapter-07-opening');chapterSevenQueued=true;}
      return {delivered:before||chat.storyState().delivered.includes('xueli.chapter-07-opening')};
    },
    chapterSevenCountdown(){
      if(!chapterSevenCountdownStarted(getState()))return false;
      const before=chat.storyState().delivered.includes('xueli.chapter-07-countdown');
      chat.deliverStory('xueli.chapter-07-countdown');if(!before)notify();openMessages('gg',{scripted:true});updateBadge();return !before;
    },
    completeSample() { return completeChapter('chapter-01'); },
    completeChapter, openMessages,
    // A formal Annie review and retained evidence are both required.
    verifiedMilestone(result) {
      if(result?.id==='nora-blog'&&result.verified===true&&noraBlogAvailable(getState()))return completeChapter('chapter-03-blog');
      if (result?.id !== 'annie-01' || result?.verified !== true || result?.source !== 'NEWS-018' || !annieQuestionVerified(getState(),1) || chat.storyState().request !== 'accepted') return false;
      chat.deliverStory('xueli.annie-01'); updateBadge(); return true;
    },
    reset() { clearTimeout(eyeReturnTimer);eyeReturnTimer=null;try{localStorage.removeItem(CHAT_KEY+':before-progressive-discovery');}catch{} chapterSevenQueued=false;connectionAttempt++;connecting=false;latestIncoming=null;messageDismissed=false;document.querySelector('.remote-connecting')?.remove();dismissed.clear(); chatWritable = true; chat.reset(); mounted = false; lastDirectory = null; },
  };
}
