import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {PAGE_IDS,PAGE_TITLES,type PageId} from '@/lib/pageTemplates';
import {renderContentPage,renderNewsArticle} from '@/lib/newsPages';
import {legacyNewsItem,legacyNewsCopy} from '@/lib/legacyNews';
import {localizeMarkup,isLocale,translate} from '@/lib/translations';
import {InteractiveSite} from '@/components/InteractiveSite';

const locales=['en','id','ru','uz'];
type Props={params:Promise<{locale:string;slug?:string[]}>};
function routeId(slug:string[]):PageId|'news-article'|null{
 if(slug.length===0)return 'overview';
 if(slug.length===1&&PAGE_IDS.includes(slug[0] as PageId))return slug[0] as PageId;
 if(slug.length===2&&slug[0]==='news'&&slug[1]===legacyNewsItem.slug)return 'news-article';
 return null;
}
export function generateStaticParams(){return locales.flatMap(locale=>[...PAGE_IDS.map(id=>({locale,slug:id==='overview'?[]:[id]})),{locale,slug:['news',legacyNewsItem.slug]}]);}
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {locale,slug=[]}=await params,id=routeId(slug);
 if(!isLocale(locale)||!id)notFound();
 const title=id==='news-article'?legacyNewsCopy[locale].article.title:translate(PAGE_TITLES[id],locale);
 const site=process.env.NEXT_PUBLIC_SITE_URL||'https://mecca-hotel.com';
 const suffix=slug.length?'/'+slug.join('/'):'';
 return{title,description:id==='news-article'?legacyNewsCopy[locale].article.excerpt:undefined,alternates:{canonical:`${site}/${locale}${suffix}`,languages:Object.fromEntries(locales.map(l=>[l,`${site}/${l}${suffix}`]))},openGraph:{title:`${title} | Mecca Hotel`,type:id==='news-article'?'article':'website',siteName:'Mecca Hotel',images:[{url:new URL(id==='news-article'?legacyNewsItem.image:'/images/facade.webp',site).toString(),alt:'Mecca Hotel'}]}};
}
export default async function Page({params}:Props){
 const{locale,slug=[]}=await params,id=routeId(slug);
 if(!isLocale(locale)||!id)notFound();
 const markup=localizeMarkup(id==='news-article'?renderNewsArticle(locale):renderContentPage(id,locale),locale);
 return <InteractiveSite markup={markup} locale={locale} pageId={id}/>;
}
