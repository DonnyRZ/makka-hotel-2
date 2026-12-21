import assert from 'node:assert/strict';
const base=process.env.SMOKE_URL||'http://127.0.0.1:3040';
const read=(url,options={})=>fetch(url,{...options,headers:{'User-Agent':'Mecca-Release-Check (bot)','Cache-Control':'no-cache'}});
const pages=['','suites-and-rooms','cafe-and-dining','news','stories-and-highlights','gallery','standard-room','balcony-room','saji-nusantara','7oz-espresso','news/mecca-hotel-tashkent-international-tourism-fair'];
let checked=0;
for(const locale of ['en','id','ru','uz'])for(const page of pages){const response=await read(`${base}/${locale}${page?'/'+page:''}`);assert.equal(response.status,200,`${locale}/${page}`);const html=await response.text();assert.ok(html.includes(`<html lang="${locale}"`),'Document locale');assert.ok(html.includes('/styles/mockup.css'),'Original mockup stylesheet');assert.ok(!html.includes('__LOCALE__'),'Resolved locale links');assert.ok(!html.includes('/mockups/v'),'No development links');assert.ok(html.includes('/images/logo.png'),'Original transparent logo');assert.ok(!html.includes('114 rooms'),'No Hadith room count copied');assert.ok(!html.includes('Balkonik'),'Room name is Balcony');checked++;}
const missing=await read(`${base}/en/missing-page`);assert.equal(missing.status,404);
const health=await(await read(`${base}/api/health`)).json();assert.equal(health.status,'ok');
for(const name of ['facade','hero-room','room-front','room-tv','dining','bathroom','balcony','terrace','balcony-room-tv','facade-starry-night']){const res=await read(`${base}/images/${name}.webp`);assert.equal(res.status,200,name);assert.match(res.headers.get('content-type'),/image\/webp/);}
for(const locale of ['en','id','ru','uz']){const r=await read(`${base}/${locale}/balkonik-room`,{redirect:'manual'});assert.equal(r.status,308);assert.ok(r.headers.get('location').endsWith(`/${locale}/balcony-room`));}
for(const path of ['/images/rooftop-project/egi.jpg','/images/logo-dark.png','/styles/night.css','/images/news/titf-handshake.jpg','/images/news/titf-signing.jpg','/images/news/titf-delegation.jpg','/videos/news/titf-handover.mp4']){const r=await read(base+path,{method:'HEAD'});assert.equal(r.status,200,path);}
const pdf=await read(base+'/docs/mecca-hotel-profile.pdf');assert.equal(pdf.status,200);assert.match(pdf.headers.get('content-type'),/application\/pdf/);assert.match(pdf.headers.get('content-disposition'),/attachment/);assert.equal(Buffer.from(await pdf.arrayBuffer()).subarray(0,5).toString(),'%PDF-');
const overview=await(await read(base+'/en')).text();assert.ok(overview.includes('https://maps.app.goo.gl/YgYg5Fvig1WbzgfN6'));assert.ok(overview.includes('https://www.instagram.com/mecca.hotel?lqvp=MXBmbXl6eGwybXhoMA=='));assert.ok(overview.includes('/images/balcony-room-tv.webp'));assert.ok(overview.includes('/images/facade-starry-night.webp'));
assert.ok(overview.includes('Deluxe Room with Balcony') && overview.includes('Standard Room'));
assert.ok(overview.includes('/images/rooftop-project/egi.jpg') && !overview.includes('pending-category') && !overview.includes('pending-hero'));
for(const removed of ['/images/rooftop.webp','/images/rooftop-project/group.webp'])assert.equal((await read(base+removed,{method:'HEAD'})).status,404);
assert.equal((overview.match(/data-hero-index="/g)||[]).length,4);
assert.match(overview,/class="p-category" href="\/en\/cafe-and-dining"><img [^>]*src="\/images\/dining.webp"/);
assert.match(overview,/class="p-map-frame"[^>]*><img [^>]*src="\/images\/facade.webp"/);
const news=await(await read(base+'/en/news')).text();assert.ok(!news.includes('class="p-subnav"'));
const stories=await(await read(base+'/en/stories-and-highlights')).text();assert.ok(stories.includes('data-review-carousel'));assert.ok(!stories.includes('r-landscape-video'));
const sitemap=await(await read(`${base}/sitemap.xml`)).text();assert.equal((sitemap.match(/<loc>/g)||[]).length,44);
console.log(JSON.stringify({pages:checked,assets:10,notFound:404,sitemapPages:44,health},null,2));
