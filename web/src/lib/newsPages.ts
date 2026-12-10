import {renderPage,type PageId} from './pageTemplates';
import {legacyNewsCopy,legacyNewsItem,newsPath,type LegacyNewsLocale} from './legacyNews';

const escape=(value:string)=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const localeFor=(value:string):LegacyNewsLocale=>['en','id','ru','uz'].includes(value)?value as LegacyNewsLocale:'en';
const arrow='<span class="mk-icon" aria-hidden="true" style="--mk-icon:url(\'/design-kit/assets/icons/arrow-up-right.svg\')"></span>';

export function renderContentPage(pageId:PageId,language:string):string{
 const locale=localeFor(language),copy=legacyNewsCopy[locale],article=copy.article;
 let markup=renderPage(pageId,locale);
 if(pageId==='news'){
  const feature=`<article class="p-news-feature site-real-news" data-category="hotel"><img src="${legacyNewsItem.image}" alt="${escape(article.alt)}" loading="eager" decoding="async"><div><span class="p-editorial-tag">${escape(copy.featured)} · ${escape(copy.category)}</span><h2>${escape(article.title)}</h2><p class="site-news-excerpt">${escape(article.excerpt)}</p><a class="p-text-link" href="${newsPath(locale,legacyNewsItem.slug)}">${escape(copy.read)} ${arrow}</a></div></article>`;
  markup=markup.replace(/<article class="p-news-feature"[\s\S]*?<\/article>/,feature);
 }
 if(pageId==='overview'){
  const card=`<article class="p-news-card" data-category="hotel"><img src="${legacyNewsItem.image}" alt="${escape(article.alt)}" loading="lazy" decoding="async"><div><span class="p-editorial-tag">${escape(copy.category)}</span><h3>${escape(article.title)}</h3><p class="site-news-excerpt">${escape(article.excerpt)}</p><a class="p-text-link" href="${newsPath(locale,legacyNewsItem.slug)}">${escape(copy.read)} ${arrow}</a></div></article>`;
  markup=markup.replace(/<article class="p-news-card"[\s\S]*?<\/article>/,card);
 }
 return markup;
}

export function renderNewsArticle(language:string):string{
 const locale=localeFor(language),copy=legacyNewsCopy[locale],article=copy.article;
 const base=renderPage('news',locale);
 const header=base.slice(0,base.indexOf('</header>')+9),footer=base.slice(base.lastIndexOf('<footer'));
 return header+`<main><div class="p-page-title"><div class="p-container"><div class="p-breadcrumb"><a href="/${locale}">Overview</a><span aria-hidden="true">›</span><a href="${newsPath(locale)}">${escape(copy.nav)}</a></div><div class="p-title-row"><div><p class="p-eyebrow">${escape(copy.category)} · ${escape(copy.location)}</p><h1>${escape(article.title)}</h1></div></div></div></div><div class="p-container"><figure class="site-article-cover"><img src="${legacyNewsItem.image}" alt="${escape(article.alt)}" width="${legacyNewsItem.imageWidth}" height="${legacyNewsItem.imageHeight}" loading="eager" decoding="async"><figcaption>${escape(article.caption)}</figcaption></figure></div><section class="p-section"><article class="p-container site-article-body"><p class="site-article-lead">${escape(article.lead)}</p>${article.sections.map(section=>`<section><h2>${escape(section.title)}</h2>${section.paragraphs.map(paragraph=>`<p>${escape(paragraph)}</p>`).join('')}</section>`).join('')}<div class="site-article-photos">${legacyNewsItem.supportingImages.map((src,i)=>`<figure><img src="${src}" alt="${escape(article.photos[i].alt)}" data-lightbox-src role="button" tabindex="0" aria-label="Open photo" loading="lazy" decoding="async"><figcaption>${escape(article.photos[i].caption)}</figcaption></figure>`).join('')}</div><section><p class="p-eyebrow">${escape(copy.format)}</p><h2>${escape(copy.videoTitle)}</h2><p>${escape(copy.videoIntro)}</p><figure class="site-article-film"><video controls playsinline preload="metadata" poster="${legacyNewsItem.supportingImages[0]}"><source src="${legacyNewsItem.video}" type="video/mp4"><a href="${legacyNewsItem.video}">${escape(copy.videoFallback)}</a></video><figcaption>${escape(article.filmCaption)}</figcaption></figure></section><a class="p-text-link" href="${newsPath(locale)}">${escape(copy.back)} ${arrow}</a></article></section></main>`+footer;
}
