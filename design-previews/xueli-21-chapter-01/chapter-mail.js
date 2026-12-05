import {chapterSevenControlRestored} from './chapter-seven-model.js';
import {chapterEightStarted} from './chapter-eight-model.js';
import {chapterLabel} from './chapter-names.js';
import { annieComplete } from './annie-model.js';
import { noraBlogAvailable, noraComplete } from './nora-model.js';
import { vietyGuideReady,vietyHomicideGuideReady } from './viety-model.js';
import {matthewStarted,policeWorkNoticeAvailable,policeAttachmentAvailable} from './matthew-model.js';
import {veraStarted,veraSiteAvailable,veraWarningAvailable} from './vera-model.js';
/* Register actual completed chapters here; never infer progress from a message. */
export const EYE_INTRODUCTION_ID='chapter-01-eye';
export const EYE_INTRODUCTION_BATCH='xueli.chapter-01-eye';
export const CHAPTER_MAIL = {
  [EYE_INTRODUCTION_ID]:{batch:EYE_INTRODUCTION_BATCH,title:{zh:'？？？发来一条新消息',en:'？？？ sent a new message'}},
  'chapter-08-tutorial':{batch:'xueli.chapter-08-tutorial',title:{zh:'？？？发来一条新消息',en:'？？？ sent a new message'}},
  'chapter-08-praise':{batch:'xueli.chapter-08-praise',title:{zh:'？？？发来一条新消息',en:'？？？ sent a new message'}},
  'chapter-08-true':{batch:'xueli.chapter-08-true',title:{zh:'？？？发来一条新消息',en:'？？？ sent a new message'}},
  'chapter-08-bad2':{batch:'xueli.chapter-08-bad2',title:{zh:'？？？发来一条新消息',en:'？？？ sent a new message'}},
  'chapter-08-entry':{batch:'xueli.chapter-08-reconnect',title:{zh:'？？？发来一条新消息',en:'？？？ sent a new message'}},
  'chapter-01': { batch: 'xueli.local-file', title: { zh:chapterLabel(1)+' 调查已完成', en:chapterLabel(1,'en')+' reviewed' } },
  'chapter-02': { batch: 'xueli.chapter-02', title: { zh:chapterLabel(2)+' 前四题已核对', en:chapterLabel(2,'en')+' first four questions reviewed' } },
  'chapter-03-blog': { batch:'xueli.nora-blog', title:{zh:'？？？发来了一条链接',en:'？？？ sent a link'} },
  'chapter-03': { batch:'xueli.chapter-03', title:{zh:chapterLabel(3)+' 调查已完成',en:chapterLabel(3,'en')+' reviewed'} },
  'chapter-04-company': {batch:'xueli.chapter-04-company',title:{zh:'？？？发来一条新消息',en:'？？？ sent a new message'}},
  'chapter-04-homicide':{batch:'xueli.chapter-04-homicide',title:{zh:'？？？发来一条调查提示',en:'？？？ sent an investigation hint'}},
  'chapter-05':{batch:'xueli.chapter-05',title:{zh:'？？？发来一个新闻附件',en:'？？？ sent a news attachment'}},
  'chapter-05-work-notice':{batch:'xueli.chapter-05-work-notice',title:{zh:'？？？发来一份内部通知',en:'？？？ sent an internal notice'}},
  'chapter-05-terminal':{batch:'xueli.chapter-05-terminal',title:{zh:'？？？发来一个程序附件',en:'？？？ sent a program attachment'}},
  'chapter-06-opening':{batch:'xueli.chapter-06-opening',title:{zh:'？？？发来两份邮件',en:'？？？ sent two emails'}},
  'chapter-06-vera-site':{batch:'xueli.chapter-06-vera-site',title:{zh:'？？？发来了一条链接',en:'？？？ sent a link'}},
  'chapter-06-vera-draft':{batch:'xueli.chapter-06-vera-draft',title:{zh:'？？？发来一份邮件草稿',en:'？？？ sent an email draft'}},
};
export function chapterVerified(state, id) {
  if(id===EYE_INTRODUCTION_ID)return state.read.includes('weekly');
  if(id==='chapter-08-tutorial')return chapterEightStarted(state)&&state.chapterEight?.guidance==='tutorial';
  if(id==='chapter-08-praise')return chapterEightStarted(state)&&state.chapterEight?.guidance==='praise';
  if(id==='chapter-08-true')return chapterEightStarted(state)&&state.chapterEight?.decision==='true';
  if(id==='chapter-08-bad2')return chapterEightStarted(state)&&state.chapterEight?.decision==='bad2';
  if(id==='chapter-08-entry')return chapterSevenControlRestored(state);
  if(id==='chapter-04-homicide')return vietyHomicideGuideReady(state);
  if(id==='chapter-06-opening')return veraStarted(state);
  if(id==='chapter-06-vera-site')return veraSiteAvailable(state);
  if(id==='chapter-06-vera-draft')return veraWarningAvailable(state);
  return id === 'chapter-01' ? state.completed === true : id === 'chapter-02' ? annieComplete(state) : id === 'chapter-03-blog' ? noraBlogAvailable(state) : id === 'chapter-04-company'?vietyGuideReady(state):id==='chapter-05'?matthewStarted(state):id==='chapter-05-work-notice'?policeWorkNoticeAvailable(state):id==='chapter-05-terminal'?policeAttachmentAvailable(state):id === 'chapter-03' && noraComplete(state);
}
export function shouldIntroduceEye(state,id,wasRead){
  return id==='weekly'&&!wasRead&&!state.completed&&state.read.includes(id);
}
export function announceChapter(state, id) {
  if (!CHAPTER_MAIL[id] || !chapterVerified(state, id)) return false;
  state.chapterMail ||= {};
  if (state.chapterMail[id]?.announced) return false;
  state.chapterMail[id] = { announced: true, read: false };
  return true;
}
export function restoreChapterMail(raw, state) {
  const mail = {};
  for (const id of Object.keys(CHAPTER_MAIL)) {
    if (chapterVerified(state, id) && raw?.[id]?.announced === true) mail[id] = { announced: true, read: raw[id].read === true };
  }
  return mail;
}
