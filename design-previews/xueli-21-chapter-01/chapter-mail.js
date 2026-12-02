import { annieComplete } from './annie-model.js';
import { noraOpeningVerified, noraComplete } from './nora-model.js';
/* Register actual completed chapters here; never infer progress from a message. */
export const CHAPTER_MAIL = {
  'chapter-01': { batch: 'xueli.local-file', title: { zh: '第一章调查已完成', en: 'Chapter one reviewed' } },
  'chapter-02': { batch: 'xueli.chapter-02', title: { zh:'第二章前四题已核对', en:'Chapter two first four questions reviewed' } },
  'chapter-03-blog': { batch:'xueli.nora-blog', title:{zh:'？？？发来了一条链接',en:'？？？ sent a link'} },
  'chapter-03': { batch:'xueli.chapter-03', title:{zh:'第三章调查已完成',en:'Chapter three reviewed'} },
};
export function chapterVerified(state, id) {
  return id === 'chapter-01' ? state.completed === true : id === 'chapter-02' ? annieComplete(state) : id === 'chapter-03-blog' ? noraOpeningVerified(state) : id === 'chapter-03' && noraComplete(state);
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
