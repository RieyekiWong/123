// Display names only. Chapter IDs, save data, questions and access rules stay separate.
export const CHAPTER_NAMES = {
  1: {zh:'午后之约',en:'The Afternoon Appointment'},
  2: {zh:'寻妹启事',en:'Searching for Lucy'},
  3: {zh:'夜班前台',en:'The Night Receptionist'},
  4: {zh:'永恒之愿',en:'The Wish for Eternity'},
  5: {zh:'失踪证物',en:'Missing Evidence'},
  6: {zh:'错投之信',en:'The Misaddressed Letter'},
  7: {zh:'突发事件',en:'Sudden Incident'},
};
export function chapterLabel(id,lang='zh') {
  const name=CHAPTER_NAMES[id];
  if(!name)return id===8?(lang==='en'?'Chapter 8':'第八章'):'';
  return lang==='en'?`Chapter ${id}: ${name.en}`:`第${'一二三四五六七'[id-1]}章：${name.zh}`;
}
export const chapterTitle=(id,t)=>t(chapterLabel(id,'zh'),chapterLabel(id,'en'));
