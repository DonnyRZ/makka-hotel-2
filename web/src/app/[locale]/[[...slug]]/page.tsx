import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {PAGE_IDS,renderPage,type PageId} from '@/lib/pageTemplates';
import {localizeMarkup,type Locale} from '@/lib/translations';
import {InteractiveSite} from '@/components/InteractiveSite';

const locales=['en','id','ru','uz'];
const titleFor=(id:string)=>({'overview':'Overview','suites-and-rooms':'Suites & Rooms','cafe-and-dining':'Cafe & Dining','news':'News','stories-and-highlights':'Stories & Highlights','gallery':'Gallery','standard-room':'Standard','balkonik-room':'Balkonik','saji-nusantara':'Saji Nusantara','7oz-espresso':'7oz Espresso'}[id]||'Mecca Hotel');
type Props={params:Promise<{locale:string;slug?:string[]}>};
export function generateStaticParams(){return locales.flatMap(locale=>PAGE_IDS.map(id=>({locale,slug:id==='overview'?[]:[id]})));}
export async function generateMetadata({params}:Props):Promise<Metadata>{const{locale,slug=[]}=await params;const id=slug[0]||'overview';const site=process.env.NEXT_PUBLIC_SITE_URL;const pathname=`/${locale}${id==='overview'?'':'/'+id}`;return{title:titleFor(id),alternates:{canonical:site?new URL(pathname,site).toString():pathname,languages:Object.fromEntries(locales.map(l=>[l,`${site||''}/${l}${id==='overview'?'':'/'+id}`]))},openGraph:{title:`${titleFor(id)} | Mecca Hotel`,type:'website',siteName:'Mecca Hotel',images:[{url:site?new URL('/images/facade.webp',site).toString():'/images/facade.webp',alt:'Mecca Hotel'}]}};}
export default async function Page({params}:Props){const{locale,slug=[]}=await params;const id=slug[0]||'overview';if(slug.length>1||!locales.includes(locale)||!PAGE_IDS.includes(id as PageId))notFound();const markup=localizeMarkup(renderPage(id as PageId,locale),locale as Locale);return <InteractiveSite markup={markup} locale={locale} pageId={id}/>;}
