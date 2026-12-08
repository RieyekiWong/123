import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CHAPTER_SEVEN_SCENE_TIMING as timing,chapterSevenCharacterDelay as delay} from './chapter-seven-ui.js';
import {chapterSevenSpecialText} from './chapter-seven-model.js';

test('cursor movement, click waiting, typing and sentence holds have independent author-requested timings',()=>{
 assert.deepEqual(timing,{move:1000,clickWait:500,character:220,englishScale:0.7,promptHold:1200,answerHold:2500,update:50});
});
test('both exact authored phrases are retained in Chinese and English',()=>{
 assert.deepEqual(chapterSevenSpecialText('zh'),{prompt:'谁是斯蒂芬迪伦！',answer:'我就是斯蒂芬迪伦！'});
 assert.deepEqual(chapterSevenSpecialText('en'),{prompt:'Who is Stephen Dylan!',answer:'I am Stephen Dylan!'});
});
test('character hesitation is stable on refresh, irregular, and slower for the answer',()=>{
 for(const lang of ['zh','en']){
  const texts=chapterSevenSpecialText(lang);
  const prompt=[...texts.prompt].map((_,i)=>delay(texts.prompt,i,lang));
  const answer=[...texts.answer].map((_,i)=>delay(texts.answer,i,lang,true));
  assert.ok(new Set(prompt).size>3);assert.ok(new Set(answer).size>3);
  assert.ok(prompt.every((value,i)=>value===delay(texts.prompt,i,lang)));
  assert.ok(answer.every(value=>value>=70));
  assert.ok(answer.reduce((a,b)=>a+b)/answer.length>=prompt.reduce((a,b)=>a+b)/prompt.length);
  const text='a,a!';assert.ok(delay(text,1,lang)>delay('aaaa',1,lang));assert.ok(delay(text,2,lang)>delay('aaaa',2,lang));
 }
});
test('English remains character-by-character without making the encounter disproportionately long',()=>{
 const budget=lang=>{const text=chapterSevenSpecialText(lang);return [...text.prompt].reduce((ms,_,i)=>ms+delay(text.prompt,i,lang),0)+[...text.answer].reduce((ms,_,i)=>ms+delay(text.answer,i,lang,true),0);};
 assert.ok(budget('en')<budget('zh')*1.7);assert.ok(budget('en')<9000);
});
test('temporary presentation state stays separate from the game schema and the original update frequency remains',()=>{
 const code=readFileSync(new URL('chapter-seven-ui.js',import.meta.url),'utf8');
 assert.match(code,/sessionStorage\.setItem\(timingKey/);assert.doesNotMatch(code,/localStorage\.setItem/);
 assert.match(code,/setInterval\(sync,CHAPTER_SEVEN_SCENE_TIMING\.update\)/);
 assert.match(code,/requestAnimationFrame\(paintPointer\)/);
 assert.match(code,/Array\.from\(\{length:5\}/);assert.match(code,/data-ch7-option="2"/);
 assert.match(code,/onAutomaticTyping/);assert.match(code,/openSource\('CH7-DYLAN-BIOGRAPHY'\)/);
});
