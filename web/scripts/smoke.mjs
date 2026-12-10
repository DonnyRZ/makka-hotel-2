import assert from 'node:assert/strict';
const base=process.env.SMOKE_URL||'http://127.0.0.1:3040';
const pages=['','suites-and-rooms','cafe-and-dining','news','stories-and-highlights','gallery','standard-room','balkonik-room','saji-nusantara','7oz-espresso'];
let checked=0;
for(const locale of ['en','id','ru','uz'])for(const page of pages){const response=await fetch(`${base}/${locale}${page?'/'+page:''}`);assert.equal(response.status,200,`${locale}/${page}`);const html=await response.text();assert.ok(html.includes(`<html lang="${locale}"`),'Document locale');assert.ok(html.includes('/styles/mockup.css'),'Original mockup stylesheet');assert.ok(!html.includes('__LOCALE__'),'Resolved locale links');assert.ok(!html.includes('/mockups/v'),'No development links');assert.ok(html.includes('/images/logo.png'),'Original transparent logo');assert.ok(!html.includes('114 rooms'),'No Hadith room count copied');checked++;}
const missing=await fetch(`${base}/en/missing-page`);assert.equal(missing.status,404);
const health=await(await fetch(`${base}/api/health`)).json();assert.equal(health.status,'ok');
for(const name of ['facade','hero-room','room-front','room-tv','dining','rooftop','bathroom','balcony','terrace']){const res=await fetch(`${base}/images/${name}.webp`);assert.equal(res.status,200,name);assert.match(res.headers.get('content-type'),/image\/webp/);}
const sitemap=await(await fetch(`${base}/sitemap.xml`)).text();assert.equal((sitemap.match(/<loc>/g)||[]).length,40);
console.log(JSON.stringify({pages:checked,assets:9,notFound:404,sitemapPages:40,health},null,2));
