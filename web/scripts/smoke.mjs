import assert from 'node:assert/strict';
const base=process.env.SMOKE_URL||'http://127.0.0.1:3040';
const read=(url,options={})=>fetch(url,{...options,headers:{'User-Agent':'Mecca-Release-Check (bot)','Cache-Control':'no-cache'}});
const pages=['','suites-and-rooms','cafe-and-dining','news','stories-and-highlights','gallery','standard-room','balcony-room','saji-nusantara','7oz-espresso','news/mecca-hotel-tashkent-international-tourism-fair'];
let checked=0;
for(const locale of ['en','id','ru','uz'])for(const page of pages){const response=await read(`${base}/${locale}${page?'/'+page:''}`);assert.equal(response.status,200,`${locale}/${page}`);const html=await response.text();assert.ok(html.includes(`<html lang="${locale}"`),'Document locale');assert.ok(html.includes('/styles/mockup.css'),'Original mockup stylesheet');assert.ok(!html.includes('__LOCALE__'),'Resolved locale links');assert.ok(!html.includes('/mockups/v'),'No development links');assert.ok(html.includes('/images/logo.png'),'Original transparent logo');assert.ok(!html.includes('114 rooms'),'No Hadith room count copied');assert.ok(!html.includes('Balkonik'),'Room name is Balcony');checked++;}
const missing=await read(`${base}/en/missing-page`);assert.equal(missing.status,404);
const health=await(await read(`${base}/api/health`)).json();assert.equal(health.status,'ok');
for(const name of ['facade','hero-room','room-front','room-tv','dining','rooftop','bathroom','balcony','terrace']){const res=await read(`${base}/images/${name}.webp`);assert.equal(res.status,200,name);assert.match(res.headers.get('content-type'),/image\/webp/);}
for(const locale of ['en','id','ru','uz']){const r=await read(`${base}/${locale}/balkonik-room`,{redirect:'manual'});assert.equal(r.status,308);assert.ok(r.headers.get('location').endsWith(`/${locale}/balcony-room`));}
for(const path of ['/images/logo-dark.png','/styles/night.css','/images/news/titf-handshake.jpg','/images/news/titf-signing.jpg','/images/news/titf-delegation.jpg','/videos/news/titf-handover.mp4']){const r=await read(base+path,{method:'HEAD'});assert.equal(r.status,200,path);}
const sitemap=await(await read(`${base}/sitemap.xml`)).text();assert.equal((sitemap.match(/<loc>/g)||[]).length,44);
console.log(JSON.stringify({pages:checked,assets:9,notFound:404,sitemapPages:44,health},null,2));
