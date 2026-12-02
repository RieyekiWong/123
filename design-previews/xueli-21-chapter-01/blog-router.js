import { blogDocumentForUrl } from './blog-address.js';
import { BLOG_DOCUMENTS } from './chapter-three-data.js';
import { openDocument, canRead } from './chapter-model.js';
const blogPageIds=new Set(BLOG_DOCUMENTS.map(doc=>doc.id));
export function blogSourceForUrl(raw) { return blogDocumentForUrl(raw); }
// A simulated route: never fetch, navigate or redirect to the public .test host.
export function openBrowserUrl(state,url) {
  const doc=blogSourceForUrl(url);
  // First entry is the player's exact-URL search result. Existing readers and
  // saved readers can subsequently use internal navigation and either host.
  const visited=(state.read||[]).some(id=>blogPageIds.has(id));
  return visited&&doc&&canRead(state,doc.id)?openDocument(state,doc.id,'browser'):state;
}
