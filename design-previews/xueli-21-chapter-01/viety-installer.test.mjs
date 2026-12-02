import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,hydrate,openDocument,submitChoices} from './chapter-model.js';
import {submitAnnie} from './annie-model.js';
import {submitNora} from './nora-model.js';
import {freshVietyInstall,startVietyInstall,advanceVietyInstall} from './viety-installer.js';
const answers={employeeSurname:'bell',employeeGiven:'nora',position:'night-receptionist',observation:'cleared-early',authorSurname:'parker',authorGiven:'noel'};
function chapterThree(){
 let s=submitChoices({...openDocument(fresh(),'note'),choices:{surname:'ward',given:'june',place:'bluebird',purpose:'group-photo'}}).state;
 s=openDocument(s,'local-investigation-note');Object.assign(s.annie.draft,{surname:'walker',given:'lucy',company:'湖区设施管理公司',tenure:'约半年',occupation:'面包店经营者'});
 s=submitAnnie(s).state;Object.assign(s,{workspace:'computer',remoteConnected:true});Object.assign(s.nora.draft,answers);return s;
}
test('the installer waits for all four formal Nora reviews, never correct drafts or only three reviews',()=>{
 for(const s of [fresh(),chapterThree()]){assert.equal(startVietyInstall(s),false);assert.deepEqual(s.vietyInstall,freshVietyInstall());}
 const s=chapterThree();s.nora.draft.authorGiven='nora';const three=submitNora(s).state;
 assert.equal(Object.keys(three.nora.reviews).length,3);assert.equal(startVietyInstall(three),false);
 const done=submitNora(chapterThree()).state;assert.equal(startVietyInstall(done),true);assert.deepEqual(done.vietyInstall,{started:true,open:true,progress:0});
});
test('download progress advances in steps, pauses when closed or in WeChat, and resumes through refresh',()=>{
 let s=submitNora(chapterThree()).state;startVietyInstall(s);advanceVietyInstall(s);assert.equal(s.vietyInstall.progress,5);
 s.vietyInstall.open=false;assert.equal(advanceVietyInstall(s),false);assert.equal(s.vietyInstall.progress,5);
 s=hydrate(JSON.parse(JSON.stringify(s)));assert.deepEqual(s.vietyInstall,{started:true,open:false,progress:5});
 s.vietyInstall.open=true;s.workspace='chat';assert.equal(advanceVietyInstall(s),false);
 s.workspace='computer';assert.equal(advanceVietyInstall(s),true);assert.equal(s.vietyInstall.progress,10);
 for(let i=0;i<30;i++)advanceVietyInstall(s);assert.equal(s.vietyInstall.progress,100);assert.equal(advanceVietyInstall(s),false);
 assert.equal(hydrate(s).vietyInstall.progress,100);
});
test('repeated reviews and reopening do not reset downloads; completed legacy saves get the new entry once',()=>{
 const old=submitNora(chapterThree()).state;delete old.vietyInstall;let s=hydrate(old);
 assert.equal(startVietyInstall(s),true);advanceVietyInstall(s);s.vietyInstall.open=false;
 s=submitNora(s).state;assert.equal(startVietyInstall(s),false);assert.deepEqual(s.vietyInstall,{started:true,open:false,progress:5});
});
test('unearned cached installer state is discarded without erasing existing investigation or audio preferences',()=>{
 const raw={...chapterThree(),vietyInstall:{started:true,open:true,progress:100},clickSound:false,noteDraft:'Keep this note'};
 const s=hydrate(raw);assert.deepEqual(s.vietyInstall,freshVietyInstall());assert.equal(s.noteDraft,'Keep this note');assert.equal(s.clickSound,false);
 assert.equal(s.nora.draft.authorGiven,'noel');assert.deepEqual(s.nora.reviews,{});
 const done=submitNora(chapterThree()).state;done.vietyInstall={started:true,open:true,progress:Infinity};assert.equal(hydrate(done).vietyInstall.progress,0);
});
