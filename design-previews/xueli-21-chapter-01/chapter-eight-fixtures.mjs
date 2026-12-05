import {chapterSevenArchiveFixture,chapterSevenFixtureTime} from './chapter-seven-fixtures.mjs';
import {recoverChapterSevenControl,CHAPTER_SEVEN_DURATION} from './chapter-seven-model.js';
import {enterChapterEight,recordChapterEightSearch} from './chapter-eight-model.js';
import {openDocument} from './chapter-model.js';
export const chapterEightFixtureTime=chapterSevenFixtureTime+CHAPTER_SEVEN_DURATION;
export const chapterEightQueries=[
 ['王楚人 VT-107','CH8-VT-107'],['静水旅馆 SH-0722','CH8-SH-0722'],
 ['诺拉·贝尔 NW-0724','CH8-NW-0724'],['安妮·沃克 AW-0722','CH8-AW-0722'],
 ['维拉·陈 VC-0916','CH8-VC-0916'],['马修·里德 MR-0912','CH8-MR-0912'],
 ['安妮·沃克 VT-4-OBS','CH8-VT-4-OBS-ANNIE'],['诺拉·贝尔 VT-4-OBS','CH8-VT-4-OBS-NORA'],
 ['维拉·陈 VT-4-OBS','CH8-VT-4-OBS-VERA'],['马修·里德 VT-4-OBS','CH8-VT-4-OBS-MATTHEW'],
 ['王楚人 PD-1018','CH8-PD-1018'],['王楚人 VT-2023-04','CH8-VT-2023-04'],
 ['王楚人 SYS-1021','CH8-SYS-1021'],['王楚人 SYS-1022','CH8-SYS-1022'],
];
export function chapterEightFixture(lang='zh'){
 return enterChapterEight(recoverChapterSevenControl(chapterSevenArchiveFixture(lang),chapterEightFixtureTime),chapterEightFixtureTime);
}
export function readChapterEightQuery(state,query,id){
 return openDocument(recordChapterEightSearch({...state,query,app:'browser',searchShown:true},query),id);
}
export function chapterEightLetterFixture(lang='zh'){
 let state=chapterEightFixture(lang);
 for(const [query,id]of chapterEightQueries)state=readChapterEightQuery(state,query,id);
 return state;
}
