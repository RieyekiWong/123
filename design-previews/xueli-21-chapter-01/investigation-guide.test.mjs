import test from 'node:test';import assert from 'node:assert/strict';
import {GUIDE_STEPS,GUIDE_STEP_COUNTS,freshGuide,restoreGuide,guideStepDone,guideStepAvailable,nextGuideStep,guideCopy,guideQuestionVerified,recordGuideSearch,syncGuideProgress,guideTrack} from './investigation-guide-model.js';
import {BY_ID,DOCUMENTS} from './chapter-data.js';import {POLICE_RECORDS} from './chapter-five-data.js';
import {fresh,hydrate,canRead,openDocument,search,submitChoices,availableChapter} from './chapter-model.js';
import {ANNIE_QUESTIONS,submitAnnie} from './annie-model.js';import {NORA_QUESTIONS,submitNora} from './nora-model.js';import {VIETY_QUESTIONS,submitViety} from './viety-model.js';
import {MATTHEW_QUESTIONS,submitMatthew,searchPoliceDocuments,installPoliceTerminal,fileChapterFiveNews} from './matthew-model.js';
import {CHAPTER_SIX_QUESTIONS,enterChapterSix,submitChapterSix} from './chapter-six-model.js';import {unlockVeraSite} from './vera-model.js';import {openBrowserUrl} from './blog-router.js';
import {chapterFourFixture,chapterFiveFixture,terminalFixture} from './chapter-five-fixtures.mjs';import {chapterSixFixture,correctVeraAnswers,correctHotelAnswers} from './chapter-six-fixtures.mjs';
const movie='Chrysanthemum Hero and the Peach Blossom Beast';
const answers={churen:{surname:'ward',given:'june',place:'bluebird',purpose:'group-photo'},annie:{...chapterSixFixture().annie.draft,dormitory:'雪梨镇旧湖区松林路47号',controller:'位体教',destination:'旧湖区',officerSurname:'reed',officerGiven:'matthew',visitPlace:'hotel'},nora:chapterSixFixture().nora.draft,viety:chapterFiveFixture().viety.draft,matthew:chapterSixFixture().matthew.draft,vera:correctVeraAnswers,hotel:correctHotelAnswers};
const defs={annie:ANNIE_QUESTIONS,nora:NORA_QUESTIONS,viety:VIETY_QUESTIONS,matthew:MATTHEW_QUESTIONS,vera:CHAPTER_SIX_QUESTIONS,hotel:CHAPTER_SIX_QUESTIONS};
function perform(state,memo,step){
 const op=step.operation;let next=state;
 if(op.kind==='read'){
  if(op.query){for(const lang of ['zh','en']){const found=op.system==='web'?search(state,op.query[lang]):searchPoliceDocuments(state,op.section,op.query[lang]);assert.ok(found.some(d=>d.id===op.target),step.id+' '+op.query[lang]);}recordGuideSearch(state,memo,op.system==='web'?'web':'police',op.query.zh,op.section);}
  assert.ok(canRead(state,op.target),step.id);next=op.system==='link'?openBrowserUrl(state,BY_ID[op.target].url):openDocument(state,op.target);assert.equal(next.doc,op.target,step.id);assert.ok(next.read.includes(op.target));
 }else if(op.kind==='password'){next=unlockVeraSite(state,movie).state;assert.equal(next.vera.siteUnlocked,true);}
 else if(op.kind==='enter')next=enterChapterSix(state);
 else if(op.kind==='file')next=fileChapterFiveNews(state,op.target,op.folder);
 else if(op.kind==='install'){next=structuredClone(state);if(op.app==='viety')next.vietyInstall={started:true,open:false,progress:100};else{next.policeInstall={started:true,open:false,progress:100};next=installPoliceTerminal(next);}}
 else{
  next=structuredClone(state);const family=op.family;
  if(family==='churen'){Object.assign(next.choices,answers.churen);next=submitChoices(next).state;}
  else{const q=defs[family].find(q=>q.id===op.question),target=family==='hotel'?next.chapterSix:next[family];for(const field of q.fields)target.draft[field]=answers[family][field];next=({annie:submitAnnie,nora:submitNora,viety:submitViety,matthew:submitMatthew,vera:submitChapterSix,hotel:submitChapterSix})[family](next).state;assert.ok(guideQuestionVerified(next,family,op.question),step.id);}
 }
 return next;
}
function maximum(){let s=enterChapterSix(chapterSixFixture());for(const id of ['NEWS-007','NEWS-018','hotel-open-day','CH5-NOTICE-0711','CH6-NEWS-02','CH6-NEWS-03','blog-home','BLOG-04','CH6-POLICE-MP-1999-041','CH6-POLICE-018','CH5-01'])s=openDocument(s,id);s=unlockVeraSite(s,movie).state;return s;}
for(const step of GUIDE_STEPS)test('guide level three executes real action: '+step.id,()=>{
 let s=maximum();if(step.operation.kind==='install')s=step.operation.app==='viety'?{...chapterFourFixture(),vietyInstall:{started:true,open:true,progress:40}}:chapterFiveFixture();if(step.operation.kind==='password'){s={...s,vera:{...s.vera,siteUnlocked:false}};}
 assert.ok(guideStepAvailable(s,step),step.id);const memo=freshGuide(),before=JSON.stringify(s);for(const lang of ['zh','en']){const lines=guideCopy(s,memo,step,lang);assert.equal(lines.length,3);assert.ok(lines.every(line=>typeof line==='string'&&line.length>5));assert.doesNotMatch(lines.join('\n'),/内部邮箱|警局终端|警局查询|Go to the folder now/);if(step.operation.kind==='read'&&step.operation.section==='mail')assert.ok(lines[2].includes(lang==='en'?'Internal mail':'内部邮件'));}assert.equal(JSON.stringify(s),before,'reading hints is not a game action');
 perform(s,memo,step);
});
function walk(state,chapter,line='main'){
 const memo=freshGuide(),visited=[];let s=state;
 for(let i=0;i<150;i++){const step=nextGuideStep(s,memo,chapter,line);if(!step)return {state:s,memo,visited};assert.ok(!visited.includes(step.id),'stuck hint repeats '+step.id);visited.push(step.id);s=perform(s,memo,step);assert.ok(guideStepDone(s,memo,step),step.id);}
 assert.fail('hint path did not terminate');
}
test('counts include all six chapters and both complete independent sixth-chapter paths',()=>{assert.deepEqual(GUIDE_STEP_COUNTS,{1:7,2:22,3:11,4:17,5:24,6:25});assert.equal(new Set(GUIDE_STEPS.map(s=>s.id)).size,GUIDE_STEPS.length);assert.deepEqual([...new Set(GUIDE_STEPS.map(s=>s.chapter))],[1,2,3,4,5,6]);});
test('chapter one through five walkthroughs complete without guessed search topics or new access rules',()=>{
 for(const [chapter,start]of [[1,fresh()],[2,{...chapterFourFixture(),nora:{...chapterFourFixture().nora,reviews:{}},vietyInstall:{started:false,progress:0},annie:{...chapterFourFixture().annie,reviews:{},draft:Object.fromEntries(Object.keys(chapterFourFixture().annie.draft).map(f=>[f,'']))}}],[3,{...chapterFourFixture(),vietyInstall:{started:false,progress:0},nora:{...chapterFourFixture().nora,reviews:{},draft:Object.fromEntries(Object.keys(chapterFourFixture().nora.draft).map(f=>[f,'']))}}],[4,chapterFourFixture()],[5,chapterFiveFixture()]]){const result=walk(start,chapter);assert.ok(result.visited.length>0);assert.ok(availableChapter(result.state)>chapter||chapter===3&&availableChapter(result.state)===4,chapter);}
});
test('Vera line completes all three reviews without hotel reads or answers',()=>{const r=walk(chapterSixFixture(),6,'vera');for(const id of [1,2,3])assert.ok(guideQuestionVerified(r.state,'vera',id));for(const id of [4,5,6])assert.equal(guideQuestionVerified(r.state,'hotel',id),false);assert.ok(!r.state.read.includes('CH6-POLICE-MAIL-URGENT'));assert.ok(nextGuideStep(r.state,r.memo,6,'hotel'));});
test('hotel line completes independently without private-site, Peter or Vera-record gates',()=>{const r=walk(chapterSixFixture(),6,'hotel');for(const id of [4,5,6])assert.ok(guideQuestionVerified(r.state,'hotel',id));for(const id of [1,2,3])assert.equal(guideQuestionVerified(r.state,'vera',id),false);assert.equal(r.state.vera.siteUnlocked,false);assert.ok(!r.state.read.includes('CH6-POLICE-MP-1999-041'));assert.ok(nextGuideStep(r.state,r.memo,6,'vera'));});
test('read source, submitted search, opened result and formal review are separate progress',()=>{
 let s=openDocument(terminalFixture(),'CH5-03'),memo=freshGuide();let step=nextGuideStep(s,memo,5);assert.equal(step.operation.target,'CH5-EV-0719');recordGuideSearch(s,memo,'police','EV','evidence');assert.equal(nextGuideStep(s,memo,5).id,step.id);assert.match(guideCopy(s,memo,step)[2],/已经搜到/);s=openDocument(s,'CH5-EV-0719');step=nextGuideStep(s,memo,5);assert.equal(step.operation.kind,'review');assert.equal(step.operation.question,1);assert.match(guideCopy(s,memo,step)[2],/经手人/);assert.match(guideCopy(s,memo,step,'en')[2],/handler/);const last=POLICE_RECORDS.find(r=>r.id==='CH5-EV-0719').history.filter(row=>row.handler.zh!=='未登记').at(-1);assert.equal(last.date,'2007-06-02');assert.ok(!step.id.includes('CH5-03'));
});
test('0711 guidance uses both immediately available mails and never a finished-reading gate',()=>{
 let s=openDocument(terminalFixture(),'CH5-CASE-0711'),memo=freshGuide(),step=nextGuideStep(s,memo,5);assert.equal(step.operation.target,'CH5-MAIL-0711');s=openDocument(s,'CH5-MAIL-0711');assert.equal(s.matthew.mail0711Read,false);step=nextGuideStep(s,memo,5);assert.equal(step.operation.target,'CH5-NOTICE-0711');const lines=guideCopy(s,memo,step);assert.match(lines[2],/0711/);assert.doesNotMatch(lines.join(''),/滚动到底|必须先/);assert.equal(searchPoliceDocuments(s,'mail','0711').length,2);
});
test('finished questions never return, correct drafts do not submit, and notebook tab does not choose current progress',()=>{
 const s=chapterFourFixture(),memo=freshGuide();s.casebookChapter=1;assert.equal(guideTrack(s,memo).chapter,4);Object.assign(s.viety.draft,answers.viety);assert.equal(guideQuestionVerified(s,'viety',1),false);const reviewed=submitViety(openDocument(s,'CH4-13')).state;assert.equal(availableChapter(reviewed),5);assert.ok(GUIDE_STEPS.filter(x=>x.chapter===4&&x.operation.kind==='review').every(x=>guideStepDone(reviewed,memo,x)));assert.equal(guideTrack(reviewed,memo).chapter,5);
});
test('hint level, line and closed state restore separately from untouched game data; new step resets to one',()=>{
 let s=chapterFourFixture(),memo=freshGuide();memo.open=true;syncGuideProgress(s,memo);let tr=guideTrack(s,memo);memo.tracks[tr.key].level=3;const before=JSON.stringify(s);memo=restoreGuide(JSON.parse(JSON.stringify(memo)));assert.equal(guideTrack(s,memo).level,3);assert.equal(JSON.stringify(s),before);s=perform(s,memo,tr.step);syncGuideProgress(s,memo);assert.equal(guideTrack(s,memo).level,1);memo.open=false;assert.equal(restoreGuide(memo).open,false);
 const six=chapterSixFixture();memo.selection='current';memo.line='vera';syncGuideProgress(six,memo);tr=guideTrack(six,memo);memo.tracks[tr.key].level=3;memo.line='hotel';syncGuideProgress(six,memo);assert.equal(guideTrack(six,memo).level,1);memo.line='vera';assert.equal(guideTrack(six,memo).level,3);
});
test('future sources and locked notes never become third-level hints; public search never receives private docs',()=>{
 for(const s of [fresh(),chapterFourFixture(),chapterFiveFixture()])for(const step of GUIDE_STEPS.filter(x=>x.chapter>availableChapter(s)))assert.equal(guideStepAvailable(s,step),false);
 const s=enterChapterSix(chapterSixFixture());for(const id of ['CH6-VERA-NOTE-01','CH6-VERA-NOTE-02'])assert.equal(guideStepAvailable(s,GUIDE_STEPS.find(x=>x.operation.target===id)),false);
 const memo=freshGuide();assert.equal(recordGuideSearch(s,memo,'web','MP-1999-041'),false);assert.equal(memo.found['CH6-POLICE-MP-1999-041'],undefined);assert.deepEqual(searchPoliceDocuments(s,'cases','Peter Harris'),[]);assert.equal(searchPoliceDocuments(s,'cases','MP-1999-041')[0].id,'CH6-POLICE-MP-1999-041');
});
