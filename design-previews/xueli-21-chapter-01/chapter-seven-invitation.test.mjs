import './chapter-eight-copy.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
import {chapterSevenArchiveFixture,chapterSevenFixtureTime as at} from './chapter-seven-fixtures.mjs';
import {fresh,hydrate,unlockedApps,availableChapter,search} from './chapter-model.js';
import {CHAPTER_MAIL,chapterVerified} from './chapter-mail.js';
import {createChapterSevenVoice} from './chapter-seven-voice.js';
import * as S from './chapter-seven-model.js';
const restored=s=>hydrate(JSON.parse(JSON.stringify(s)));
function readAndClose(){let s=chapterSevenArchiveFixture();s=S.finishChapterSevenArchive(s,{visible:true,atEnd:true});return {...s,app:'browser',doc:null};}
function invited(){return S.finishChapterSevenInvitationVoice(S.claimChapterSevenInvitationVoice(readAndClose()));}
test('twenty-minute migration uses the original start and ignores an old thirty-minute deadline',()=>{
 let s=chapterSevenArchiveFixture();s.chapterSeven.deadlineAt=at+30*60*1000;
 s=restored(s);assert.equal(S.CHAPTER_SEVEN_DURATION,1200000);assert.equal(s.chapterSeven.startedAt,at);assert.equal(s.chapterSeven.deadlineAt,at+1200000);
 assert.equal(S.chapterSevenClock(s,at),'20:00');assert.equal(S.chapterSevenClock(s,at+10*60000),'10:00');assert.equal(S.chapterSevenClock(s,at+1200000),'00:00');
});
test('opening a record alone does not claim voice three; reading its end and then closing it does',()=>{
 let s=chapterSevenArchiveFixture();assert.equal(S.claimChapterSevenInvitationVoice(s),s);
 assert.equal(S.finishChapterSevenArchive(s,{visible:false,atEnd:true}),s);assert.equal(S.finishChapterSevenArchive(s,{visible:true,atEnd:false}),s);
 s=S.finishChapterSevenArchive(s,{visible:true,atEnd:true});assert.equal(S.claimChapterSevenInvitationVoice(s),s);
 s=restored(s);assert.equal(s.chapterSeven.vitie.archiveFinished,true);assert.equal(S.claimChapterSevenInvitationVoice(s),s);
 s={...s,doc:null};s=S.claimChapterSevenInvitationVoice(s);assert.equal(s.chapterSeven.invitation.voiceTriggered,true);assert.equal(S.claimChapterSevenInvitationVoice(s),s);
});
test('claimed third voice survives refresh without replay and continues to the invitation',()=>{
 let s=S.claimChapterSevenInvitationVoice(readAndClose());assert.equal(s.chapterSeven.invitation.voiceFinished,false);
 s=restored(s);assert.equal(s.chapterSeven.invitation.voiceFinished,true);assert.equal(S.claimChapterSevenInvitationVoice(s),s);
 assert.equal(S.chapterSevenClock(s,at+813000),'06:27');assert.equal(s.chapterSeven.startedAt,at);
});
test('only an available invitation can accept a choice, preserving all notebook answers',()=>{
 const closed=readAndClose();assert.equal(S.acceptChapterSevenInvitation(closed,at+1000),closed);
 let s=invited();const notes=JSON.stringify([s.annie,s.nora,s.viety,s.matthew,s.chapterSix,s.noteDraft]);
 s=S.acceptChapterSevenInvitation(s,at+813000);assert.equal(s.chapterSeven.resolution,'bad');assert.equal(S.chapterSevenClock(s,at+2000000),'06:27');
 assert.equal(JSON.stringify([s.annie,s.nora,s.viety,s.matthew,s.chapterSix,s.noteDraft]),notes);
 assert.equal(S.recoverChapterSevenControl(s,at+2000000),s);assert.equal(chapterVerified(s,'chapter-08-entry'),false);
 s=restored(s);assert.equal(s.chapterSeven.resolution,'bad');assert.equal(S.recoverChapterSevenControl(s,at+2000000),s);
});
test('no choice at zero restores control, unlocks only the chapter-eight message entry and retains files',()=>{
 let s=invited();const reads=[...s.read],note=s.noteDraft,deadline=s.chapterSeven.deadlineAt;
 assert.equal(S.recoverChapterSevenControl(s,deadline-1),s);s=S.recoverChapterSevenControl(s,deadline);
 assert.equal(s.chapterSeven.resolution,'recovered');assert.equal(S.chapterSevenControlLocked(s),false);assert.equal(S.chapterSevenClock(s,deadline),'00:00');
 assert.ok(unlockedApps(s).includes('police'));assert.ok(unlockedApps(s).includes('mail'));assert.deepEqual(s.read,reads);assert.equal(s.noteDraft,note);
 assert.equal(chapterVerified(s,'chapter-08-entry'),true);assert.equal(availableChapter(s),7);assert.equal(S.acceptChapterSevenInvitation(s,deadline),s);
 s={...s,workspace:'chat'};s=restored(s);assert.equal(s.workspace,'chat');assert.equal(s.chapterSeven.resolution,'recovered');assert.equal(s.chapterSeven.deadlineAt,deadline);
 assert.equal(S.recoverChapterSevenControl(s,deadline+1000),s);
});
test('a click at the precise deadline resolves only to recovery, never both outcomes',()=>{
 let s=invited();s=S.acceptChapterSevenInvitation(s,at+1200000);assert.equal(s.chapterSeven.resolution,'recovered');assert.equal(s.chapterSeven.invitation.acceptedAt,null);
 assert.equal(S.claimChapterSevenInvitationVoice(s),s);assert.equal(S.finishChapterSevenInvitationVoice(s),s);
});
test('timeout recovery works while reading, in another app and during voice three',()=>{
 for(const initial of [chapterSevenArchiveFixture(),readAndClose(),S.claimChapterSevenInvitationVoice(readAndClose())]){
  const s=S.recoverChapterSevenControl(initial,at+1200000);assert.equal(s.chapterSeven.resolution,'recovered');assert.equal(s.doc,null);assert.equal(S.claimChapterSevenSecondVoice(s),s);
 }
});
test('legacy expired saves can recover even if their former timeout hook already fired',()=>{
 const raw=chapterSevenArchiveFixture();delete raw.chapterSeven.invitation;delete raw.chapterSeven.resolution;raw.chapterSeven.expiryHookFired=true;
 const s=S.recoverChapterSevenControl(restored(raw),at+1200000);assert.equal(s.chapterSeven.resolution,'recovered');
});
test('the exact nine editable reconnect messages use the existing queue and introduce no extra story',()=>{
 const ctx={StillwaterChatData:{people:{},sideChats:{}},StillwaterChatPeople:{order:[]},StillwaterChatPhotos:[]};vm.createContext(ctx);vm.runInContext(readFileSync(new URL('chapter-eight-copy.js',import.meta.url),'utf8'),ctx);vm.runInContext(readFileSync(new URL('messenger-story.js',import.meta.url),'utf8'),ctx);
 const batch=ctx.StillwaterStoryData.batches['xueli.chapter-08-reconnect'];assert.equal(batch.room,'wcr_new');assert.equal(batch.keys.length,9);
 for(const [lang,index] of [['zh',0],['en',1]])assert.deepEqual(Array.from(batch.keys,key=>ctx.StillwaterStoryData.messages[key].text[index]),S.CHAPTER_SEVEN_RECONNECT_LINES[lang]);
 assert.equal(CHAPTER_MAIL['chapter-08-entry'].batch,'xueli.chapter-08-reconnect');assert.equal(chapterVerified(fresh(),'chapter-08-entry'),false);
});
test('invitation audio preserves the raw upload and uses the approved heavy synthetic rendering',()=>{
 const meta=JSON.parse(readFileSync(new URL('handoff/chapter-07/invitation-voice-source.json',import.meta.url)));
 for(const info of [meta,meta.original]){const data=readFileSync(new URL(info.file,import.meta.url));assert.equal(data.length,info.bytes);assert.equal(createHash('sha256').update(data).digest('hex'),info.sha256);}
 assert.equal(meta.spokenVows,'我愿');assert.ok(Math.abs(meta.durationSeconds-meta.original.durationSeconds)<0.2);assert.equal(meta.file,S.CHAPTER_SEVEN_INVITATION_VOICE_FILE);
 assert.equal(meta.processing.dialogueChanged,false);assert.equal(meta.processing.dialogueRegenerated,false);assert.equal(meta.processing.tempo,1);
});
test('third voice has enough time, remains single-player and can be stopped at control recovery',async()=>{
 let finish,ms,paused=0;const clip={play:()=>Promise.resolve(),pause:()=>paused++,addEventListener:(kind,fn)=>{if(kind==='ended')finish=fn;}};
 const manager=createChapterSevenVoice({makeAudio:()=>clip,schedule:(fn,delay)=>{ms=delay;return 1;},cancel:()=>{}});
 const pending=manager.play({file:S.CHAPTER_SEVEN_INVITATION_VOICE_FILE,timeoutMs:45000});assert.equal(ms,45000);assert.equal(manager.play(),pending);assert.equal(clip.playbackRate,1);
 manager.stop();await pending;assert.equal(paused,1);finish();assert.equal(paused,1);
});
test('audio rejection or construction failure always returns control for the invitation',async()=>{
 for(const makeAudio of [()=>{throw Error('unavailable');},()=>({play:()=>Promise.reject(Error('blocked')),pause(){},addEventListener(){}})]){
  const manager=createChapterSevenVoice({makeAudio,schedule:()=>1,cancel(){}});await manager.play({file:S.CHAPTER_SEVEN_INVITATION_VOICE_FILE,timeoutMs:45000});
  const s=S.finishChapterSevenInvitationVoice(S.claimChapterSevenInvitationVoice(readAndClose()));assert.equal(s.chapterSeven.invitation.voiceFinished,true);
 }
});
