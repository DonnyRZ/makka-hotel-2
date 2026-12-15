import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {NextIntlClientProvider} from 'next-intl';

const locales=['en','id','ru','uz'];
export const metadata:Metadata={metadataBase:new URL(process.env.NEXT_PUBLIC_SITE_URL||'https://mecca-hotel.com'),title:{default:'Mecca Hotel',template:'%s | Mecca Hotel, Tashkent - Official site'},description:'Discover Mecca Hotel. Thirty rooms, warm hospitality, Saji Nusantara and 7oz Espresso.',icons:{icon:'/images/logo.png'},robots:{index:true,follow:true}};
export function generateStaticParams(){return locales.map(locale=>({locale}));}
export default async function LocaleLayout({children,params}:{children:React.ReactNode;params:Promise<{locale:string}>}){
 const {locale}=await params;
 if(!locales.includes(locale))notFound();
 return <html lang={locale}><head><link rel="stylesheet" href="/design-kit/kit.css"/><link rel="stylesheet" href="/styles/mockup.css"/><link rel="stylesheet" href="/styles/responsive.css"/><link rel="stylesheet" href="/styles/site.css"/><link rel="stylesheet" href="/styles/interactive.css"/><link rel="stylesheet" href="/styles/news.css"/><link rel="stylesheet" href="/styles/night.css"/><meta name="google-site-verification" content="F2WNyczdNaYNLdIlPR-hax8w_879nZno5wRwj8eIZ4I" /></head><body className="mk-root"><NextIntlClientProvider locale={locale} messages={{}}>{children}</NextIntlClientProvider></body></html>;
}
