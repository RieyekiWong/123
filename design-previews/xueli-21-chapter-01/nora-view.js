import {chapterTitle} from './chapter-names.js';
import { visibleNoraQuestions, noraAnswerOptions, noraChoiceId, noraQuestionVerified, noraComplete } from './nora-model.js';

export function noraCasebookView({state,t,local,escape,feedback}) {
  const select=(field,q)=>{
    const selected=noraChoiceId(state,field),raw=state.nora.draft[field];
    const surname=field.endsWith('Surname'),given=field.endsWith('Given');
    const label=surname?t('姓氏','Surname'):given?t('名字','Given name'):local(q.prompt);
    return `<div><label ${surname||given?'':'class="sr-only"'} for="nora-${field}">${escape(label)}</label><select id="nora-${field}" data-nora-field="${field}"><option value="">${t('请选择','Choose…')}</option>${noraAnswerOptions(state,field).map(o=>`<option value="${escape(selected===o.id?raw:o.id)}" ${selected===o.id?'selected':''}>${escape(local(o.label))}</option>`).join('')}</select></div>`;
  };
  return `<section class="casebook nora-casebook"><h1 tabindex="-1">${chapterTitle(3,t)}</h1><p>${t('选择自动保存，提交时核对。','Selections save automatically; Submit checks them.')}</p><form id="nora-form" novalidate>${visibleNoraQuestions(state).map(q=>`<fieldset class="annie-question nora-question" data-question="${q.id}"><legend>${String(q.id).padStart(2,'0')} ${escape(local(q.prompt))}</legend>${q.fields.length>1?`<div class="name-choice-fields">${q.fields.map(field=>select(field,q)).join('')}</div>`:select(q.fields[0],q)}${noraQuestionVerified(state,q.id)?`<span class="reviewed-answer">${t('已核对','Reviewed')}</span>`:''}</fieldset>`).join('')}<button class="primary" type="submit">${t('提交核对','Submit for review')}</button>${feedback?`<div id="nora-feedback" role="status"><p>${feedback.errors.length?t('本次提交还需查证的题目：','Questions to investigate further: ')+feedback.errors.map(id=>String(id).padStart(2,'0')).join(t('、',', ')):t('四题已核对。','All four questions have been reviewed.')}</p></div>`:''}</form>${noraComplete(state)?`<section class="complete-note chapter-continuation"><h2>${t('待续','To be continued')}</h2><p>${t('调查已完成：','Investigation complete: ')+chapterTitle(3,t)}</p><button class="text-button" data-app="chat">${t('查看消息','Read messages')}</button><button type="button" data-viety-open>VIETY</button></section>`:''}</section>`;
}
