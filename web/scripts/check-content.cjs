const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const ts=require('typescript');
const project=path.resolve(__dirname,'..');
function load(file){const code=ts.transpileModule(fs.readFileSync(path.join(project,file),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2021}}).outputText;const module={exports:{}};new Function('module','exports','require',code)(module,module.exports,require);return module.exports;}
const t=load('src/lib/translations.ts'),p=load('src/lib/pageTemplates.ts');
for(const locale of t.locales){
 for(const pageId of p.PAGE_IDS){
  const markup=t.localizeMarkup(p.renderPage(pageId,locale),locale);
  assert.ok(markup.includes(`href="/${locale}`),`${pageId}/${locale}: localized routes`);
  assert.ok(!markup.includes('__LOCALE__'),`${pageId}/${locale}: no unresolved locale token`);
  assert.ok(!markup.includes('Mecca Hotel mockup'),`${pageId}/${locale}: no mockup title`);
  if(locale!=='en'){
   assert.ok(!markup.includes('>Overview<'),`${pageId}/${locale}: navigation translated`);
   assert.ok(!markup.includes('>Book a stay<'),`${pageId}/${locale}: booking translated`);
  }
 }
 assert.equal(t.translate('Soonest',locale),'Soonest');
}
assert.equal(t.translate('Cafe &amp; Dining','id'),'Kafe & Restoran');
assert.equal(t.translate('Show slide 3','ru'),'Показать слайд 3');
assert.equal(t.localizeMarkup('<a href="/id" aria-label="Choose language">Cafe &amp; Dining</a>','id'),'<a href="/id" aria-label="Pilih bahasa">Kafe &amp; Restoran</a>');
const gallery=p.renderPage('gallery','en');
const galleryPhotos=[...gallery.matchAll(/data-gallery-source="([^"]+)"/g)].map(m=>m[1]);
if(galleryPhotos.length){assert.equal(galleryPhotos.length,6);assert.equal(new Set(galleryPhotos).size,6);}
const assets=JSON.parse(fs.readFileSync(path.join(project,'public/images/asset-manifest.json'),'utf8'));
for(const asset of assets){assert.equal(asset.width,1920);assert.ok(asset.width>asset.height);assert.ok(fs.existsSync(path.join(project,'public',asset.url)));if(asset.highResUrl){assert.equal(asset.highResWidth,3840);assert.equal(asset.highResHeight,2160);assert.ok(fs.existsSync(path.join(project,'public',asset.highResUrl)));}}
console.log(`Content verified: ${p.PAGE_IDS.length*t.locales.length} localized page renders, Soonest labels, unique gallery and ${assets.length} landscape image assets.`);
