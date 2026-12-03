import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fresh,hydrate,openDocument} from './chapter-model.js';
import {chapterFourFixture,chapterFiveFixture} from './chapter-five-fixtures.mjs';
import {freshPoliceInstall,startPoliceInstall,advancePoliceInstall} from './police-installer.js';
import {policeInstalled,installPoliceTerminal} from './matthew-model.js';
import {DESKTOP_PROGRAM_ICONS} from './desktop-program-icons.js';
const roundtrip=s=>hydrate(JSON.parse(JSON.stringify(s)));
test('only all five formal chapter-four reviews start the automatic download, independently of news filing',()=>{
  for(const s of [fresh(),chapterFourFixture()]){assert.equal(startPoliceInstall(s),false);assert.deepEqual(s.policeInstall,freshPoliceInstall());}
  const four=chapterFiveFixture();delete four.viety.reviews[5];assert.equal(startPoliceInstall(four),false);
  const s=chapterFiveFixture();assert.ok(!s.read.some(id=>id.startsWith('CH5-')));assert.equal(startPoliceInstall(s),true);assert.deepEqual(s.policeInstall,{started:true,open:true,progress:0});assert.equal(startPoliceInstall(s),false);assert.equal(installPoliceTerminal(s),s);
});
test('closing, WeChat and refresh preserve stepped progress; only 100 percent installs the program',()=>{
  let s=chapterFiveFixture();startPoliceInstall(s);assert.equal(advancePoliceInstall(s),true);assert.equal(s.policeInstall.progress,5);
  s.policeInstall.open=false;assert.equal(advancePoliceInstall(s),false);s=roundtrip(s);assert.equal(s.policeInstall.progress,5);assert.equal(s.policeInstall.open,false);
  s.policeInstall.open=true;s.workspace='chat';assert.equal(advancePoliceInstall(s),false);s.workspace='computer';
  for(let i=0;i<18;i++)advancePoliceInstall(s);assert.equal(s.policeInstall.progress,95);assert.equal(policeInstalled(s),false);assert.equal(installPoliceTerminal(s),s);
  advancePoliceInstall(s);s=installPoliceTerminal(s);assert.equal(policeInstalled(s),true);assert.equal(advancePoliceInstall(s),false);assert.equal(policeInstalled(roundtrip(s)),true);assert.deepEqual(s.matthew.filedSources,[]);
});
test('v30 and v31 installed saves keep their original terminal, records and notes without replaying download',()=>{
  for(const mode of ['old-read','filed']){
    let s=openDocument(chapterFiveFixture(),mode==='old-read'?'CH5-03':'CH5-01');s.matthew.terminalInstalled=true;if(mode==='filed')s.matthew.filedSources=['CH5-01'];delete s.policeInstall;
    Object.assign(s,{clickSound:false,noteDraft:'Retained note',query:'科技洗礼'});const restored=roundtrip(s);assert.equal(policeInstalled(restored),true);assert.deepEqual(restored.policeInstall,{started:true,open:false,progress:100});assert.equal(startPoliceInstall(restored),false);assert.equal(restored.clickSound,false);assert.equal(restored.noteDraft,s.noteDraft);assert.equal(restored.query,s.query);
  }
});
test('unearned future install flags cannot bypass chapter four and invalid progress is sanitized',()=>{
  const s=roundtrip({...fresh(),policeInstall:{started:true,open:true,progress:100},matthew:{terminalInstalled:true},read:['CH5-03','CH5-EV-0719']});assert.equal(policeInstalled(s),false);assert.deepEqual(s.policeInstall,freshPoliceInstall());assert.ok(!s.read.includes('CH5-EV-0719'));
  const invalid=chapterFiveFixture();invalid.policeInstall={started:true,open:true,progress:Infinity};assert.equal(roundtrip(invalid).policeInstall.progress,0);
});
test('police icon is the unmodified 32px Star Pixel original from the same desktop family',()=>{
  const icon=DESKTOP_PROGRAM_ICONS['app-police'];assert.equal(icon.nativeSize,32);assert.equal(icon.file,'desktop-icons/star-pixel/network-server.png');
  const credits=JSON.parse(readFileSync(new URL('desktop-icons/star-pixel/SOURCE.json',import.meta.url)));const entry=credits.files.find(f=>f.file==='network-server.png');const bytes=readFileSync(new URL(icon.file,import.meta.url));assert.equal(createHash('sha256').update(bytes).digest('hex'),entry.sha256);assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],[32,32]);assert.equal(credits.author,'Starciad');
});
