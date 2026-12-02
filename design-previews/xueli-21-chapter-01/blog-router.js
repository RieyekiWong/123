import { BLOG_DOCUMENTS, BLOG_URL } from './chapter-three-data.js';
import { openDocument, canRead } from './chapter-model.js';

export function blogSourceForUrl(raw) {
  try {
    const url=new URL(String(raw).trim(),BLOG_URL);
    if(!['http:','https:'].includes(url.protocol)||url.hostname!=='outside-window.blog.test'||url.port||url.username||url.password)return null;
    const path=url.pathname.replace(/\/+$/,'')||'/';
    return BLOG_DOCUMENTS.find(doc=>(new URL(doc.url).pathname.replace(/\/+$/,'')||'/')===path)||null;
  } catch {return null;}
}
// A simulated route: never fetch, navigate or redirect to the public .test host.
export function openBrowserUrl(state,url) {
  const doc=blogSourceForUrl(url);
  return doc&&canRead(state,doc.id)?openDocument(state,doc.id,'browser'):state;
}
