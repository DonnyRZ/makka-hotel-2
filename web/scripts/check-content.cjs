const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const ts=require('typescript');
const project=path.resolve(__dirname,'..');
function load(file){const code=ts.transpileModule(fs.readFileSync(path.join(project,file),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2021}}).outputText;const module={exports:{}};const localRequire=id=>id.startsWith('.')?load(path.relative(project,path.resolve(project,path.dirname(file),id+'.ts'))):require(id);new Function('module','exports','require',code)(module,module.exports,localRequire);return module.exports;}
const t=load('src/lib/translations.ts'),p=load('src/lib/pageTemplates.ts');
const news=load('src/lib/newsPages.ts'),legacy=load('src/lib/legacyNews.ts');
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
for(const locale of t.locales){
 const home=t.localizeMarkup(news.renderContentPage('overview',locale),locale);
 const highlight=home.match(/<section class="p-section rooftop-project"[\s\S]*?<\/section>/)?.[0];
 assert.ok(highlight,locale+': rooftop highlight exists');
 const intro=home.indexOf('class="p-intro"');
 assert.ok(intro>home.indexOf('data-hero>') && home.startsWith('</section>'+highlight+'<section class="p-amenities ',home.indexOf('</section>',intro)),locale+': rooftop immediately follows welcome and precedes amenities');
 assert.ok(highlight.includes('Rooftop for top people') && highlight.includes('href="/'+locale+'/7oz-espresso"'));
 assert.equal(highlight.includes('Coming soon · New project by EGI'),locale==='en');
 assert.equal((highlight.match(/data-lightbox-src/g)||[]).length,2);
 for(const name of ['terrace'])for(const suffix of ['-960','','-4k']){
  const url='/images/rooftop-project/'+name+suffix+'.webp';
  assert.ok(highlight.includes(url) && fs.existsSync(path.join(project,'public',url)),url);
 }
 assert.ok(highlight.includes('/images/rooftop-project/egi.jpg'));
 assert.ok(home.includes('Standard Room') && home.includes('Deluxe Room with Balcony'));
 const hero=home.match(/<section class="p-hero"[^]*?<\/section>/)[0];
 assert.equal((hero.match(/data-hero-index=/g)||[]).length,4);
 assert.ok(hero.includes('01 / 04'));
 assert.doesNotMatch(hero,/7oz|Soonest|data-hero-pending/i);
 assert.match(home,/<a class="p-category" href="[^"]+\/cafe-and-dining"><img [^>]*src="\/images\/dining.webp"/);
 assert.match(home,/<a class="p-map-frame" href="https:\/\/maps.app.goo.gl\/YgYg5Fvig1WbzgfN6"[^>]+><img [^>]*src="\/images\/facade.webp"/);
 assert.match(p.renderPage('cafe-and-dining',locale),/<img class="p-wide-image"[^>]*src="\/images\/dining.webp"[^>]*><div class="p-caption"><span>Saji Nusantara<\/span><a [^>]*href="[^"]+\/saji-nusantara"/);
 for(const pageId of p.PAGE_IDS){
  const markup=t.localizeMarkup(p.renderPage(pageId,locale),locale);
  assert.ok(markup.includes(`href="/${locale}`),`${pageId}/${locale}: localized routes`);
  assert.ok(!markup.includes('__LOCALE__'),`${pageId}/${locale}: no unresolved locale token`);
  assert.ok(!markup.includes('Mecca Hotel mockup'),`${pageId}/${locale}: no mockup title`);
  assert.doesNotMatch(markup, /Suites (?:&amp;|&) Rooms|\/images\/rooftop(?:-960|-4k)?\.webp|rooftop-project\/group/i);
  assert.ok(!markup.includes('Balkonik'),`${pageId}/${locale}: room name is Balcony`);
  if(locale!=='en'){
   assert.ok(!markup.includes('>Overview<'),`${pageId}/${locale}: navigation translated`);
   assert.ok(!markup.includes('>Book a stay<'),`${pageId}/${locale}: booking translated`);
  }
 }
 assert.equal(t.translate('Soonest',locale),'Soonest');
 const listing=news.renderContentPage('news',locale),article=news.renderNewsArticle(locale);
 assert.ok(listing.includes(escape(legacy.legacyNewsCopy[locale].article.title)),`${locale}: existing news featured`);
 assert.ok(article.includes(escape(legacy.legacyNewsCopy[locale].article.lead)),`${locale}: original article body`);
 assert.ok(article.includes(legacy.legacyNewsItem.video),`${locale}: original event video`);
}
for(const pageId of p.PAGE_IDS){
 const markup=p.renderPage(pageId,'en');
 assert.ok(markup.includes('href="https://maps.app.goo.gl/YgYg5Fvig1WbzgfN6"'),pageId+': supplied Maps link');
 assert.ok(markup.includes('href="https://www.instagram.com/mecca.hotel?lqvp=MXBmbXl6eGwybXhoMA=="'),pageId+': supplied Instagram link');
 assert.ok(!markup.includes('39.8081667'),pageId+': incorrect legacy location removed');
 for(const name of ['Facebook','Telegram','Youtube'])assert.ok(markup.includes('data-soonest aria-label="'+name+'"'),pageId+': unavailable social remains Soonest');
}
assert.ok(!p.renderPage('news').includes('p-subnav'),'News category tabs removed');
assert.ok(!p.renderPage('stories-and-highlights').includes('r-landscape-video'),'Guest perspective landscape block removed');
assert.ok(p.renderPage('overview').includes('href="/docs/mecca-hotel-profile.pdf"'),'Profile points to real PDF');
assert.equal(legacy.legacyNewsItem.publishedAt,null,'No publication date invented');
assert.equal(t.translate('Cafe &amp; Dining','id'),'Kafe & Restoran');
assert.equal(t.translate('Show slide 3','ru'),'Показать слайд 3');
assert.equal(t.localizeMarkup('<a href="/id" aria-label="Choose language">Cafe &amp; Dining</a>','id'),'<a href="/id" aria-label="Pilih bahasa">Kafe &amp; Restoran</a>');
assert.ok(p.renderPage('balcony-room').includes('/images/balcony-room-tv.webp'),'Balcony uses its edited exterior');
assert.ok(!p.renderPage('standard-room').includes('/images/balcony-room-tv.webp'),'Standard retains original photograph');
const gallery=p.renderPage('gallery','en');
const galleryPhotos=[...gallery.matchAll(/data-gallery-source="([^"]+)"/g)].map(m=>m[1]);
if(galleryPhotos.length){assert.equal(galleryPhotos.length,5);assert.equal(new Set(galleryPhotos).size,5);}
assert.ok(gallery.includes('pending-gallery'));
assert.ok(p.renderPage('7oz-espresso').includes('pending-main'));
assert.ok(p.renderPage('cafe-and-dining').includes('pending-venue'));
const assets=JSON.parse(fs.readFileSync(path.join(project,'public/images/asset-manifest.json'),'utf8'));
for(const asset of assets){assert.equal(asset.width,1920);assert.ok(asset.width>asset.height);assert.ok(fs.existsSync(path.join(project,'public',asset.url)));if(asset.highResUrl){assert.equal(asset.highResWidth,3840);assert.equal(asset.highResHeight,2160);assert.ok(fs.existsSync(path.join(project,'public',asset.highResUrl)));}}
console.log(`Content verified: ${p.PAGE_IDS.length*t.locales.length} localized page renders, Soonest labels, unique gallery and ${assets.length} landscape image assets.`);
