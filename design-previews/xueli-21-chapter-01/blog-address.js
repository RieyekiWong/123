import { BLOG_DOCUMENTS, BLOG_URL, BLOG_LEGACY_URL } from './chapter-three-data.js';
const blogHosts=new Set([BLOG_URL,BLOG_LEGACY_URL].map(url=>new URL(url).hostname));

// Pure lookup shared by address navigation and exact-URL search. No networking.
export function blogDocumentForUrl(raw) {
  try {
    const url=new URL(String(raw).trim(),BLOG_URL);
    if(!['http:','https:'].includes(url.protocol)||!blogHosts.has(url.hostname)||url.port||url.username||url.password)return null;
    const path=url.pathname.replace(/\/+$/,'')||'/';
    return BLOG_DOCUMENTS.find(doc=>(new URL(doc.url).pathname.replace(/\/+$/,'')||'/')===path)||null;
  } catch {return null;}
}
