import {fresh,openDocument,submitChoices} from './chapter-model.js';
import {submitAnnie} from './annie-model.js';
import {submitNora} from './nora-model.js';
import {submitViety} from './viety-model.js';
import {installPoliceTerminal,fileChapterFiveNews} from './matthew-model.js';
export function chapterFourFixture(){
 let s=submitChoices({...openDocument(openDocument(fresh(),'note'),'profile'),choices:{surname:'ward',given:'june',place:'bluebird',purpose:'group-photo'}}).state;
 s=openDocument(s,'local-investigation-note');Object.assign(s.annie.draft,{surname:'walker',given:'lucy',company:'湖区设施管理公司',tenure:'约半年',occupation:'面包店经营者'});s=submitAnnie(s).state;
 Object.assign(s.nora.draft,{employeeSurname:'bell',employeeGiven:'nora',position:'night-receptionist',observation:'cleared-early',authorSurname:'parker',authorGiven:'noel'});s=submitNora(s).state;
 Object.assign(s,{introSeen:true,workspace:'computer',remoteConnected:true,app:'casebook',casebookChapter:4,clickSound:false,vietyInstall:{started:true,open:false,progress:100}});s.viety.launchSeen=true;return s;
}
export function chapterFiveFixture(){
 let s=openDocument(chapterFourFixture(),'CH4-13');
 Object.assign(s.viety.draft,{initiation:'初识礼',recording:'见证录音',archive:'湖区资料保存中心',programme:'新生计划',officerSurname:'reed',officerGiven:'matthew'});s=submitViety(s).state;return {...s,app:'casebook',doc:null,casebookChapter:5};
}
export const terminalFixture=()=>{let s=openDocument(chapterFiveFixture(),'CH5-01');s=fileChapterFiveNews(s,'CH5-01','unresolved-cases');s.policeInstall={started:true,open:false,progress:100};return installPoliceTerminal(s);};
