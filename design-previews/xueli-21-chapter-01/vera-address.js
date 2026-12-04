import {CHAPTER_SIX_DOCUMENTS,VERA_SITE_URL} from './chapter-six-data.js';
const host=new URL(VERA_SITE_URL).hostname;
export function veraDocumentForUrl(raw){
 try{
  const url=new URL(String(raw).trim(),VERA_SITE_URL);
  if(!['http:','https:'].includes(url.protocol)||url.hostname!==host||url.port||url.username||url.password||url.search)return null;
  const path=url.pathname.replace(/\/+$/,'')||'/';
  return CHAPTER_SIX_DOCUMENTS.find(d=>d.url&&(new URL(d.url).pathname.replace(/\/+$/,'')||'/')===path)||null;
 }catch{return null;}
}
