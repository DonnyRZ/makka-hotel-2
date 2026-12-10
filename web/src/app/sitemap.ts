import type {MetadataRoute} from 'next';
import {PAGE_IDS} from '@/lib/pageTemplates';
import {legacyNewsItem} from '@/lib/legacyNews';
export default function sitemap():MetadataRoute.Sitemap{const base=process.env.NEXT_PUBLIC_SITE_URL||'https://mecca-hotel.com';return ['en','id','ru','uz'].flatMap(locale=>[...PAGE_IDS.map(id=>({url:`${base}/${locale}${id==='overview'?'':'/'+id}`,changeFrequency:'monthly' as const,priority:id==='overview'?1:.7})),{url:`${base}/${locale}/news/${legacyNewsItem.slug}`,changeFrequency:'monthly' as const,priority:.7}]);}
