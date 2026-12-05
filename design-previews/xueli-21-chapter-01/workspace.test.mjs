import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { fresh, hydrate, openDocument, search, submit } from './chapter-model.js';
import {remoteOpeningAllowed,restoreRemoteOpening} from './desktop-shell.js';
function messenger() {
  const context = vm.createContext({});
  for (const file of ['../../site-media.js','../../chat-data.js','../../chat-personas.js','../../chat-protocol.js','../../chat-fallback.js','../../chat-model.js','../../chat-photos.js','messenger-story.js']) {
    vm.runInContext(readFileSync(new URL(file, import.meta.url), 'utf8'), context);
  }
  return context;
}
test('GG explains the remote computer before the card and the pending request; time cannot accept it', () => {
  const c=messenger(),M=c.StillwaterChatModel,s=M.fresh();
  for(let i=0;i<9;i++)M.advance(s,1500);
  assert.equal(s.messages.filter(m=>m.key?.startsWith('xueli.opening.')).length,9);
  assert.ok(s.story.delivered.includes('xueli.remote-ready'));assert.equal(s.story.request,'none');
  M.advance(s,1500);assert.equal(s.story.request,'pending');
  assert.equal(M.send(s,'hello','wcr_new'),false);
  const restored=M.hydrate(JSON.parse(JSON.stringify(s)));
  for(let i=0;i<5;i++)M.advance(restored,2000);
  assert.equal(restored.messages.filter(m=>m.key?.startsWith('xueli.opening.')).length,9);
  assert.equal(restored.story.request,'pending');
  const copy=c.StillwaterStoryData.messages;
  assert.match(copy['xueli.opening.2'].text[0],/放在我家/);
  assert.match(copy['xueli.opening.7'].text[0],/远程连接/);
});
test('mystery lines arrive individually, survive interruption and refresh, and keep their order off-chat', () => {
  const c = messenger(), M = c.StillwaterChatModel, s = M.fresh();
  s.story.request = 'accepted';
  M.deliver(s, 'xueli.accepted'); M.deliver(s, 'xueli.accepted');
  assert.equal(s.messages.filter(m => m.conversation === 'wcr_new').length, 0);
  M.advance(s, 700);
  assert.equal(s.messages.filter(m => m.conversation === 'wcr_new').length, 1);
  assert.equal(M.send(s, '你好', 'wcr_new'), true);
  s.ui.conversation = 'wcr_new'; s.ui.drafts.wcr_new = '未发送';
  const r = M.hydrate(JSON.parse(JSON.stringify(s)));
  assert.equal(r.ui.drafts.wcr_new, '未发送');
  M.deliver(r, 'xueli.accepted');
  const expected = Array.from(c.StillwaterStoryData.batches['xueli.accepted'].keys);
  for (let i = 0; i < 40; i++) {
    const before = r.messages.filter(m => m.kind === 'story' && m.conversation === 'wcr_new').length;
    M.advance(r, 2000, { chatActive: false });
    const after = r.messages.filter(m => m.kind === 'story' && m.conversation === 'wcr_new').length;
    assert.ok(after - before <= 1);
  }
  assert.deepEqual(Array.from(r.messages.filter(m => expected.includes(m.key)).map(m => m.key)), expected);
  assert.equal(r.ui.unread.wcr_new, expected.length);
  assert.equal(c.StillwaterChatData.people.wcr_new.name[0], '？？？');
  assert.equal(M.deliver(r, 'xueli.accepted').length, 0);
  assert.equal(M.hydrate(JSON.parse(JSON.stringify(r))).story.opening.queue.length, 0);
});
test('searching by year or source respects the existing archive gate and never exposes the final scan', () => {
  assert.equal(search(fresh(), '2006').length, 0);
  const s = openDocument(fresh(), 'note');
  assert.ok(search(s, '静水旅馆2006年合影').some(d => d.id === 'weekly'));
  assert.deepEqual(search(s, '2006'),[]);
  assert.deepEqual(search(s, '雪梨镇周刊'),[]);
  assert.equal(search(s, 'Nora').some(d => d.id === 'back'), false);
});
test('workspace, reading pane, notebook scroll, drafts and query survive one save without losing old fields', () => {
  const s = openDocument(openDocument(fresh(), 'note'), 'weekly');
  Object.assign(s, { workspace: 'computer', notebookOpen: true, notebookScroll: 280, clickSound: false, query: '青鸟', chatSearch: 'GGbond' });
  s.draft.person = '暂存'; s.scroll.weekly = 450;
  const r = hydrate(JSON.parse(JSON.stringify(s)));
  for (const key of ['workspace','clickSound','notebookOpen','notebookScroll','query','chatSearch','doc']) assert.equal(r[key], s[key]);
  assert.equal(r.draft.person, '暂存'); assert.equal(r.scroll.weekly, 450);
});
test('formal submission leaves the computer open and does not turn the photo deduction into Annie progress', () => {
  const s = { ...fresh(), workspace: 'computer', app: 'browser', doc: 'weekly', draft: { person: '朱恩', place: '青鸟', purpose: '员工合影原件' } };
  const result = submit(s);
  assert.equal(result.ok, true); assert.equal(result.state.workspace, 'computer');
  assert.equal(result.state.app, 'browser'); assert.equal(result.state.doc, 'weekly');
  assert.equal(result.state.chapter, undefined);
  assert.equal(s.completed, false);
});
test('chapter reports use the guide and keep paced delivery off the computer page', () => {
  const c = messenger(), M = c.StillwaterChatModel, s = M.fresh();
  s.story.request = 'accepted'; M.deliver(s, 'xueli.local-file');
  for (let i = 0; i < 15; i++) M.advance(s, 2000, { chatActive:false });
  const report = s.messages.filter(m => m.key?.startsWith('xueli.local-file.'));
  assert.deepEqual(Array.from(report,m=>m.key),Array.from(c.StillwaterStoryData.batches['xueli.local-file'].keys));
  assert.ok(report.every(m => m.conversation === 'wcr_new'));
  assert.ok(report.every(m => c.StillwaterChatStory.entry(m.key).person === 'wcr_new'));
  assert.equal(M.deliver(s, 'xueli.local-file').length, 0);
});

test('remote access and the exact investigation workspace survive returning to chat and legacy saves',()=>{
  assert.equal(fresh().remoteConnected,false);
  const source=openDocument(openDocument(fresh(),'note'),'weekly');
  Object.assign(source,{remoteConnected:true,workspace:'chat',app:'browser',query:'青鸟',notebookOpen:true,notebookScroll:180});source.scroll.weekly=480;
  const r=hydrate(JSON.parse(JSON.stringify(source)));
  for(const key of ['remoteConnected','workspace','app','doc','query','notebookOpen','notebookScroll'])assert.equal(r[key],source[key]);
  assert.equal(r.scroll.weekly,480);
  const legacy={...source,workspace:'computer'};delete legacy.remoteConnected;
  assert.equal(hydrate(legacy).remoteConnected,true);
});

test('remote connection flags and opened files cannot bypass the opening; a read opening persists',()=>{
  const state=openDocument(fresh(),'note');Object.assign(state,{workspace:'computer',remoteConnected:true});
  assert.equal(remoteOpeningAllowed(state),false);assert.equal(remoteOpeningAllowed(hydrate(state)),false);
  state.remoteOpeningRead=true;const restored=hydrate(JSON.parse(JSON.stringify(state)));
  assert.equal(restored.remoteOpeningRead,true);assert.equal(remoteOpeningAllowed(restored),true);
  assert.equal(hydrate({...state,remoteOpeningRead:'true'}).remoteOpeningRead,false);
  const completed=submit({...fresh(),draft:{person:'朱恩',place:'青鸟',purpose:'员工合影原件'}}).state;
  delete completed.remoteOpeningRead;assert.equal(remoteOpeningAllowed(hydrate(completed)),true);
});
test('the opening keeps all original lines and ends with the exact new invitation in both languages',()=>{
  const c=messenger(),D=c.StillwaterStoryData,keys=Array.from(D.batches['xueli.accepted'].keys);
  assert.equal(keys.length,15);assert.deepEqual(Array.from(D.messages[keys.at(-1)].text),['去查看旧电脑吧','Go take a look at the old computer.']);
  assert.equal(D.messages[keys.at(-2)].text[0],'去吧 查到什么以后再来找我');
});
test('an unfinished legacy opening receives only its missing final line and never replays the old lines',()=>{
  const c=messenger(),M=c.StillwaterChatModel,D=c.StillwaterStoryData,keys=Array.from(D.batches['xueli.accepted'].keys);
  let s=M.fresh();s.story.request='accepted';s.story.delivered.push('xueli.accepted');s.messages.push(...keys.slice(0,-1).map(key=>({id:'m'+(++s.counter),kind:'story',key,conversation:'wcr_new',at:M.base})));s.ui.drafts.wcr_new='保留草稿';s.ui.unread.wcr_new=2;
  s=M.hydrate(JSON.parse(JSON.stringify(s)));restoreRemoteOpening(s,keys);assert.equal(s.story.delivered.includes('xueli.accepted'),false);assert.equal(s.story.opening.queue[0],'xueli.accepted');
  for(let i=0;i<10;i++)M.advance(s,100,{chatActive:false});
  assert.equal(s.story.delivered.includes('xueli.accepted'),true);for(const key of keys)assert.equal(s.messages.filter(m=>m.key===key).length,1);
  assert.equal(s.ui.drafts.wcr_new,'保留草稿');assert.equal(s.ui.unread.wcr_new,3);
  s=M.hydrate(JSON.parse(JSON.stringify(s)));const before=JSON.stringify(s);restoreRemoteOpening(s,keys);assert.equal(JSON.stringify(s),before);
});

function settledChat(context){
  const M=context.StillwaterChatModel,s=M.fresh();
  for(let i=0;i<12;i++)M.advance(s,1500);
  s.story.request='accepted';s.story.delivered.push('xueli.accepted');
  return s;
}
test('critical scenes pause queued ordinary replies and proactive timers across saves without deleting history',()=>{
  const c=messenger(),M=c.StillwaterChatModel;let focused=true;
  c.SnowleyStoryFocus=()=>focused;
  let s=settledChat(c);s.ui.visited.mom=true;s.proactive.remaining=1;
  assert.equal(M.send(s,'Hello','mom'),true);
  const pending=JSON.stringify(s.pending),timer=JSON.stringify(s.proactive),history=JSON.stringify(s.messages);
  for(let i=0;i<20;i++)M.advance(s,2000,{chatActive:true,proactive:true});
  assert.equal(JSON.stringify(s.pending),pending);assert.equal(JSON.stringify(s.proactive),timer);assert.equal(JSON.stringify(s.messages),history);
  assert.equal(M.checkIn(s,'mom'),null);
  s=M.hydrate(JSON.parse(JSON.stringify(s)));const remaining=s.pending[0].remaining;
  M.advance(s,2000,{proactive:true});assert.equal(s.pending[0].remaining,remaining);
  focused=false;
  for(let i=0;i<20;i++)M.advance(s,2000,{chatActive:true,proactive:false});
  assert.ok(s.messages.some(m=>m.kind==='social'&&m.conversation==='mom'));
  assert.equal(JSON.stringify(s.proactive),timer);
});
test('scripted mystery and GG messages continue while ordinary contacts wait',()=>{
  const c=messenger(),M=c.StillwaterChatModel,s=settledChat(c);
  c.SnowleyStoryFocus=()=>true;
  M.send(s,'Hello','mom');const pending=JSON.stringify(s.pending);
  M.deliver(s,'xueli.chapter-07-opening');M.deliver(s,'xueli.chapter-07-countdown');
  for(let i=0;i<80;i++)M.advance(s,500,{chatActive:true,proactive:true});
  const batch=c.StillwaterStoryData.batches['xueli.chapter-07-opening'];
  assert.deepEqual(Array.from(s.messages.filter(m=>batch.keys.includes(m.key)),m=>m.key),Array.from(batch.keys));
  assert.ok(s.messages.some(m=>m.key==='xueli.chapter-07-countdown.0'));
  assert.equal(JSON.stringify(s.pending),pending);assert.ok(!s.messages.some(m=>m.kind==='social'));
});
test('an unfinished authored message batch pauses social replies until its final line, then ordinary chat resumes',()=>{
  const c=messenger(),M=c.StillwaterChatModel,s=settledChat(c);
  M.send(s,'Hello','mom');const remaining=s.pending[0].remaining;
  M.deliver(s,'xueli.chapter-05');assert.equal(M.checkIn(s,'mom'),null);
  for(let i=0;i<160&&s.story.opening.queue.length;i++){
    M.advance(s,250,{chatActive:true,proactive:true});
    assert.equal(s.pending[0].remaining,remaining);
  }
  assert.equal(s.story.opening.queue.length,0);
  assert.equal(s.messages.filter(m=>m.key?.startsWith('xueli.chapter-05.')).length,6);
  for(let i=0;i<20;i++)M.advance(s,2000,{chatActive:true,proactive:false});
  assert.ok(s.messages.some(m=>m.kind==='social'&&m.conversation==='mom'));
});
