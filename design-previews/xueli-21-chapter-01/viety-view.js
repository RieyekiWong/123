import {chapterTitle} from './chapter-names.js';
import { CHAPTER_FOUR_DOCUMENTS } from './chapter-four-data.js';
import { VIETY_ICON_FILE } from './viety-installer.js';
import { visibleVietyQuestions, vietyStarted, vietyComplete, vietyQuestionVerified, vietyAnswerOptions, vietyChoiceId } from './viety-model.js';

export function vietyAppView({state,t,local,escape,readerView}){
  if(!vietyStarted(state))return '';
  const sourceLabel=doc=>doc.publicationType==='official'?t('官方资料','Official publication'):t('独立新闻','Independent reporting');
  const result=doc=>`<article class="search-result viety-source" data-source-type="${doc.publicationType||'independent_news'}"><p class="result-meta">${escape(local(doc.origin))}   ${sourceLabel(doc)}   ${escape(local(doc.dateLabel)||doc.date)}</p><h2><button class="text-button" data-open="${doc.id}">${escape(local(doc.title))}</button></h2>${doc.approvalStatus==='NEEDS_APPROVED_COPY'?`<p class="pending-copy">${t('正文待补充','Full text pending')}</p>`:''}</article>`;
  const header=`<header class="viety-public-header"><img src="${escape(globalThis.XueliAssets?.[VIETY_ICON_FILE]||VIETY_ICON_FILE)}" width="64" height="64" alt=""><div><h1>VIETY</h1><p>${t('位体教公开资料','Viety Church public information')}</p></div></header><nav class="viety-public-nav"><button class="text-button" data-viety-home>${t('公开介绍','Public information')}</button><button class="text-button" data-case-chapter="4" data-viety-casebook>${t('调查笔记','Investigation notes')}</button></nav>`;
  if(state.doc)return `<section class="viety-public-app">${header}${readerView(CHAPTER_FOUR_DOCUMENTS.find(doc=>doc.id===state.doc))}</section>`;
  return `<section class="viety-public-app">${header}<section class="viety-public-intro"><h2>${t('公开介绍与社区服务','Public information and community services')}</h2><div class="viety-featured">${CHAPTER_FOUR_DOCUMENTS.filter(doc=>doc.featured).map(result).join('')}</div></section></section>`;
}

export function vietyCasebookView({state,t,local,escape,feedback}){
  if(!vietyStarted(state))return '';
  const select=(field,q)=>{
    const raw=state.viety.draft[field],selected=vietyChoiceId(state,field),surname=field==='officerSurname',given=field==='officerGiven';
    return `<div><label ${surname||given?'':'class="sr-only"'} for="viety-${field}">${surname?t('姓氏','Surname'):given?t('名字','Given name'):escape(local(q.prompt))}</label><select id="viety-${field}" data-viety-field="${field}"><option value="">${t('请选择','Choose…')}</option>${vietyAnswerOptions(state,field).map(o=>`<option value="${escape(selected===o.id?raw:o.id)}" ${selected===o.id?'selected':''}>${escape(local(o.label))}</option>`).join('')}</select></div>`;
  };
  return `<section class="casebook viety-casebook"><h1 tabindex="-1">${chapterTitle(4,t)}</h1><p>${t('选择自动保存，提交时核对。','Selections save automatically; Submit checks them.')}</p><form id="viety-case-form" novalidate>${visibleVietyQuestions(state).map(q=>`<fieldset class="annie-question viety-question" data-question="${q.id}"><legend>${String(q.id).padStart(2,'0')} ${escape(local(q.prompt))}</legend><div class="${q.fields.length>1?'name-choice-fields':'viety-answer-field'}">${q.fields.map(field=>select(field,q)).join('')}</div>${vietyQuestionVerified(state,q.id)?`<span class="reviewed-answer">${t('已核对','Reviewed')}</span>`:''}</fieldset>`).join('')}<button class="primary" type="submit">${t('提交核对','Submit for review')}</button>${feedback?`<div id="viety-feedback" role="status"><p>${feedback.errors.length?t('本次提交还需查证的题目：','Questions to investigate further: ')+feedback.errors.map(id=>String(id).padStart(2,'0')).join(t('、',', ')):vietyComplete(state)?t('五题已核对。','All five questions have been reviewed.'):t('当前题目已核对。','The current questions have been reviewed.')}</p></div>`:''}</form>${vietyComplete(state)?`<section id="viety-complete" class="complete-note viety-completion"><h2>${t('下一位调查人物','Next person to investigate')}</h2><p>${t('保罗·米勒命案的负责警员：马修·里德','Officer investigating Paul Miller’s homicide: Matthew Reed')}</p><button data-case-chapter="5">${t('查看调查笔记','View investigation notes')}</button></section>`:''}</section>`;
}
