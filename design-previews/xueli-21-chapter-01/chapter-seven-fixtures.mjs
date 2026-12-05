import {chapterSixFixture,correctHotelAnswers} from './chapter-six-fixtures.mjs';
import {submitChapterSix} from './chapter-six-model.js';
import {openDocument} from './chapter-model.js';
import * as S from './chapter-seven-model.js';
export const chapterSevenFixtureTime=Date.parse('2026-12-04T12:00:00Z');
export function chapterSevenTrailFixture(lang='zh',at=chapterSevenFixtureTime){
 let s=chapterSixFixture();Object.assign(s.chapterSix.draft,correctHotelAnswers);s=submitChapterSix(s).state;
 s=S.revealChapterSevenApps(S.startChapterSevenCountdown(S.enterChapterSeven(s,at),at),at);
 Object.assign(s,{workspace:'computer',introSeen:true,remoteConnected:true,lang,clickSound:false});
 for(const id of ['CH7-NEWS-METEORITE','CH7-NEWS-FARM','CH7-NEWS-NORTH-RIDGE'])s=openDocument(s,id);
 s=S.beginChapterSevenEncounter(s,'Stephen Dylan',at);s=S.openChapterSevenDropdown(s,{automatic:true});s=S.automaticChapterSevenChoice(s,2,{automatic:true,now:at});
 const text=S.chapterSevenSpecialText(lang);for(let i=0;i<text.prompt.length;i++)s=S.advanceChapterSevenTyping(s,{automatic:true,now:at});s=S.focusChapterSevenTyping(s,{automatic:true,now:at});for(let i=0;i<text.answer.length;i++)s=S.advanceChapterSevenTyping(s,{automatic:true,now:at});s=S.finishChapterSevenTyping(s,{automatic:true});
 for(const id of ['CH7-DYLAN-BIOGRAPHY','CH7-NEWS-ASCENSION','CH7-ASCENSION-BOOKLET','CH7-NEWS-MATTHEW-ARREST','CH7-NEWS-FARM-SECRETS'])s=openDocument(s,id);
 Object.assign(s.chapterSeven,{openingPresented:true,openingNotified:true,ggAnnounced:true,ggPresentedAt:at,desktopPresented:true,biographyOpened:true});
 return s;
}
export function chapterSevenArchiveFixture(lang='zh',at=chapterSevenFixtureTime){
 let s=S.finishChapterSevenFirstVoice(S.claimChapterSevenVoice(chapterSevenTrailFixture(lang,at),'位铁'));
 s=openDocument(s,S.CHAPTER_SEVEN_METAL_NEWS);s=S.addChapterSevenMetalReading(s,15000,{visible:true});
 s=S.beginChapterSevenVitieInput(S.finishChapterSevenSecondVoice(S.claimChapterSevenSecondVoice(s)));
 for(let i=0;i<S.CHAPTER_SEVEN_VITIE_QUERY.length;i++)s=S.advanceChapterSevenVitieInput(s,{automatic:true});
 return openDocument(S.finishChapterSevenVitieInput(s,{automatic:true}),S.CHAPTER_SEVEN_VITIE_ARCHIVE);
}
