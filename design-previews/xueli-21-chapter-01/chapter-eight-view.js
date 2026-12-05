import {chapterEightIdentityAvailable,CHAPTER_EIGHT_IDENTITIES} from './chapter-eight-model.js';
export function chapterEightNotebookView({state,t,local,escape}){
 if(!chapterEightIdentityAvailable(state))return '';
 const scene=state.chapterEight;
 return `<section class="casebook chapter-eight-casebook"><h1>${t('第八章','Chapter 8')}</h1><form id="chapter-eight-identity-form"><fieldset class="annie-question" data-ch8-question><legend>${t('？？？的真实身份究竟是谁？','Who is ??? really?')}</legend><div class="identity-choices">${CHAPTER_EIGHT_IDENTITIES.map(person=>`<label><input type="checkbox" class="identity-circle" name="identity" data-ch8-identity="${person.id}" value="${person.id}" ${scene.selection.includes(person.id)?'checked':''} ${scene.decision?'disabled':''}><span>${escape(local(person.label))}</span></label>`).join('')}</div></fieldset><button type="submit" class="primary" ${!scene.selection.length||scene.decision?'disabled':''}>${t('确认答案','Confirm answer')}</button></form></section>`;
}
export function chapterEightResultsView({state,results,t,local,escape}){
 return `<section class="search-results chapter-eight-results"><h1>${t('检索：','Search: ')}${escape(state.query)}</h1><p class="muted">${results.length} ${t('份资料','records')}</p>${results.map(doc=>`<article class="search-result"><p class="result-meta">${escape(local(doc.origin))}</p><h2><button class="text-button" data-open="${doc.id}">${escape(local(doc.title))}</button></h2><p class="result-meta">${escape(doc.code)}</p></article>`).join('')||`<p class="empty-result">${t('没有找到匹配的资料','No matching records found')}</p>`}</section>`;
}
