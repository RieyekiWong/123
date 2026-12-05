// Only the explicit Bad End 2 retry rewinds this one dialogue batch. Every
// other received message, unread marker, draft and scroll position is kept.
export function rewindChapterEightChat(record){
 const out=structuredClone(record),batch='xueli.chapter-08-bad2';
 const removed=out.messages.filter(message=>message.key?.startsWith(batch+'.'));
 out.messages=out.messages.filter(message=>!message.key?.startsWith(batch+'.'));
 out.story.delivered=out.story.delivered.filter(id=>id!==batch);
 if(out.story.opening)out.story.opening.queue=out.story.opening.queue.filter(id=>id!==batch);
 for(const message of removed)if(out.ui?.unread?.[message.conversation])out.ui.unread[message.conversation]=Math.max(0,out.ui.unread[message.conversation]-1);
 return out;
}
export function chapterEightChatBatchAllowed(state,id){
 return !state.chapterEight?.decision||id===`xueli.chapter-08-${state.chapterEight.decision}`;
}
