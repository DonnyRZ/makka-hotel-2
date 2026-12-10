import {getRequestConfig} from 'next-intl/server';
import {isLocale} from '@/lib/translations';
export default getRequestConfig(async({requestLocale})=>{const requested=await requestLocale;return{locale:requested&&isLocale(requested)?requested:'en',messages:{},timeZone:'Asia/Tashkent'};});
