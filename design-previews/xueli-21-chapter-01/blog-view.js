import { BLOG_DOCUMENTS, BLOG_URL } from './chapter-three-data.js';

// Every page is routed inside the old computer. The post body and comments are
// author-approved copy; navigation and dates are ordinary website furniture.
export function blogView(doc,{state,t,local,escape,searchableText}) {
  const home=BLOG_DOCUMENTS.find(d=>d.id==='blog-home'),about=BLOG_DOCUMENTS.find(d=>d.id==='blog-about'),archive=BLOG_DOCUMENTS.find(d=>d.id==='blog-archive');
  const posts=BLOG_DOCUMENTS.filter(d=>d.blogPage==='post').sort((a,b)=>b.date.localeCompare(a.date));
  const href=(page,label,extra='')=>`<a href="#web=${encodeURIComponent(page.url)}" data-web-url="${escape(page.url)}" ${extra}>${escape(label)}</a>`;
  const nav=[['blog-home',t('首页','Home')],['blog-archive',t('文章归档','Archive')],['blog-about',t('关于我','About me')],['blog-links',t('友情链接','Links')]];
  const postLink=post=>href(post,local(post.title));
  let content='';
  if(doc.blogPage==='home') {
    content=`<h1 tabindex="-1">${escape(local(home.title))}</h1><div class="blog-post-list">${posts.map(post=>`<section><p class="blog-post-meta"><time>${post.date}</time> ${escape(local(post.category))}</p><h2>${postLink(post)}</h2><span>${t('评论','Comments')} (${post.comments.length})</span></section>`).join('')}</div>`;
  } else if(doc.blogPage==='archive') {
    content=`<h1 tabindex="-1">${escape(local(doc.title))}</h1>${['07','06'].map(month=>`<section class="blog-archive-month"><h2>${month==='07'?t('2006年7月','July 2006'):t('2006年6月','June 2006')}</h2><ul>${posts.filter(post=>post.date.slice(5,7)===month).map(post=>`<li><time>${post.date.slice(5)}</time> ${postLink(post)}</li>`).join('')}</ul></section>`).join('')}`;
  } else if(doc.blogPage==='post') {
    content=`<article class="blog-post"><header><p class="blog-post-meta"><time>${doc.date}</time> ${t('分类：','Category: ')}${escape(local(doc.category))}</p><h1 tabindex="-1">${escape(local(doc.title))}</h1></header><div class="article-body">${local(doc.paragraphs).map(p=>`<p>${searchableText(p)}</p>`).join('')}</div><section class="blog-comments" aria-label="${t('评论','Comments')}"><h2>${t('评论','Comments')} (${doc.comments.length})</h2>${doc.comments.map(comment=>`<article><strong>${escape(local(comment.name))}：</strong><p>${escape(local(comment.text))}</p></article>`).join('')}</section></article>`;
  } else {
    content=`<h1 tabindex="-1">${escape(local(doc.title))}</h1><div class="article-body">${doc.blogPage==='links'?`<ul>${local(doc.paragraphs).map(p=>`<li>${escape(p)}</li>`).join('')}</ul>`:local(doc.paragraphs).map(p=>`<p>${escape(p)}</p>`).join('')}</div>`;
  }
  return `<section class="reader outside-blog" data-document="${doc.id}" data-kind="blog"><header class="blog-banner"><strong>${href(home,local(home.title))}</strong><p>${escape(local(home.paragraphs)[0])}</p></header><nav class="blog-nav" aria-label="${t('博客导航','Blog navigation')}">${nav.map(([id,label])=>href(BLOG_DOCUMENTS.find(d=>d.id===id),label,`aria-current="${doc.id===id?'page':'false'}"`)).join('')}</nav><div class="blog-layout"><main class="blog-main">${content}</main><aside class="blog-sidebar"><section><h2>${t('关于我','About me')}</h2><p>${escape(local(about.paragraphs)[0])}</p></section><section><h2>${t('文章归档','Archive')}</h2>${nav.slice(1,2).map(([id,label])=>href(BLOG_DOCUMENTS.find(d=>d.id===id),label)).join('')}<p>${escape(local(archive.paragraphs)[0])}</p><p>${escape(local(archive.paragraphs)[3])}</p></section><section><h2>${t('友情链接','Links')}</h2><ul>${local(BLOG_DOCUMENTS.find(d=>d.id==='blog-links').paragraphs).map(p=>`<li>${escape(p)}</li>`).join('')}</ul></section></aside></div><footer class="blog-footer">${escape(BLOG_URL)}</footer></section>`;
}
