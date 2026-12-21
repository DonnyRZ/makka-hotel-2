const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const ts=require('typescript');
const {JSDOM}=require('jsdom');

test('opening and closing dialogs preserves fetched metrics, selected photos and live slideshow controls',async()=>{
 const dom=new JSDOM('<!doctype html><html><body><div id="app"></div></body></html>',{url:'http://localhost/',pretendToBeVisual:true});
 const previous={};
 for(const [key,value] of Object.entries({window:dom.window,document:dom.window.document,HTMLElement:dom.window.HTMLElement,HTMLDialogElement:dom.window.HTMLDialogElement,IS_REACT_ACT_ENVIRONMENT:true})){previous[key]=Object.getOwnPropertyDescriptor(globalThis,key);Object.defineProperty(globalThis,key,{value,writable:true,configurable:true});}
 dom.window.matchMedia=()=>({matches:true});
 dom.window.HTMLDialogElement.prototype.showModal=function(){this.open=true;};
 dom.window.HTMLDialogElement.prototype.close=function(){this.open=false;};
 const React=require('react'),{createRoot}=require('react-dom/client');
 const source=fs.readFileSync(path.resolve(__dirname,'../src/components/InteractiveSite.tsx'),'utf8');
 const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText;
 const geography={totalRecorded:321,locatedRecords:300,unclassified:21,topCities:[],topRegions:[],topCountries:[]};
 let registrationCalls=0;
 const metrics={registerVisitor:async()=>{registrationCalls++;return{viewEvents:321};},fetchVisitorMetrics:async()=>({viewEvents:321}),fetchDownloadMetrics:async()=>({downloadEvents:9}),fetchGeographicBreakdown:async()=>geography};
 const module={exports:{}};
 const load=id=>id==='@/components/be-forms/BeSearchForm'?{BeSearchForm:()=>null}:id==='@/lib/siteMetrics'?metrics:id==='@/lib/translations'?{isLocale:()=>true,translate:text=>text}:require(id);
 new Function('module','exports','require',compiled)(module,module.exports,load);
 const {InteractiveSite}=module.exports;
 const markup='<a class="p-brand"><img src="/images/logo.png"></a><button data-theme-toggle>Theme</button><strong data-metric="visitors">—</strong><strong data-metric="downloads">—</strong><a data-soonest href="#soonest">Book a stay</a><a data-soonest href="#soonest">Read more</a><div data-hero><div data-hero-pending hidden>Soonest</div><img data-hero-image src="/images/facade.webp">'+[0,1,2,3,4].map(i=>`<button data-hero-index="${i}">${i}</button>`).join('')+'<small data-hero-count>01 / 05</small><button data-hero-pause>Pause</button></div><div><img id="room-main-image" src="/images/room-front.webp"><button data-select-image="/images/room-tv.webp" data-image-target="#room-main-image"><img src="/images/room-tv.webp"></button></div>';
 const app=createRoot(dom.window.document.querySelector('#app'));
 const find=selector=>dom.window.document.querySelector(selector);
 const click=async selector=>{await React.act(async()=>find(selector).click());};
 try{
  await React.act(async()=>app.render(React.createElement(InteractiveSite,{markup,locale:'en',pageId:'overview'})));
  assert.equal(find('[data-metric="visitors"]').textContent,'321');
  assert.equal(find('[data-metric="downloads"]').textContent,'9');
  await click('[data-theme-toggle]');
  assert.equal(find('.p-brand img').getAttribute('src'),'/images/logo-dark.png');
  await click('[data-hero-index="2"]');
  await click('[data-select-image]');
  const visitorNode=find('[data-metric="visitors"]'),heroNode=find('[data-hero-index="2"]');
  await click('[data-metric="visitors"]');
  assert.equal(find('dialog').open,true);
  assert.equal(find('[data-metric="visitors"]').textContent,'321','opening a dialog must retain views');
  assert.equal(find('[data-metric="downloads"]').textContent,'9','opening a dialog must retain downloads');
  assert.equal(find('[data-metric="visitors"]'),visitorNode,'dialog state must not replace enhanced page DOM');
  assert.equal(find('[data-hero-count]').textContent,'03 / 05');
  assert.equal(find('#room-main-image').getAttribute('src'),'/images/room-tv.webp');
  assert.equal(find('.p-brand img').getAttribute('src'),'/images/logo-dark.png','dialog must retain the readable night logo');
  await click('.site-dialog-close');
  assert.equal(find('dialog').open,false);
  assert.equal(find('[data-metric="visitors"]').textContent,'321');
  assert.equal(find('[data-hero-index="2"]'),heroNode);
  await click('[data-hero-index="3"]');
  assert.equal(find('[data-hero-pending]').hidden,false);
  assert.equal(find('[data-hero-image]').hidden,true);
  assert.equal(find('[data-hero-count]').textContent,'04 / 05','slideshow listeners must remain connected');
  await click('[data-metric="downloads"]');
  await React.act(async()=>find('dialog').dispatchEvent(new dom.window.Event('cancel',{bubbles:true,cancelable:true})));
  assert.equal(find('dialog').open,false,'Escape closes the dialog');
  assert.equal(find('[data-be-booking-open]').textContent,'Book a stay');
  assert.equal(find('[data-soonest]').textContent,'Read more');
  await click('[data-soonest]');
  await click('.site-dialog-close');
  assert.equal(find('[data-metric="visitors"]').textContent,'321');
  assert.equal(find('[data-metric="downloads"]').textContent,'9');
  await click('[data-hero-index="4"]');
  assert.equal(find('[data-hero-pending]').hidden,true);
  assert.equal(find('[data-hero-image]').hidden,false);
  assert.equal(find('[data-hero-image]').getAttribute('src'),'/images/terrace.webp');
  assert.equal(find('[data-hero-count]').textContent,'05 / 05');
  await click('[data-theme-toggle]');
  assert.equal(find('.p-brand img').getAttribute('src'),'/images/logo.png');
  assert.equal(registrationCalls,1,'dialog actions must not register additional visits');
 }finally{
  await React.act(async()=>app.unmount());dom.window.close();
  for(const key of Object.keys(previous)){if(previous[key])Object.defineProperty(globalThis,key,previous[key]);else delete globalThis[key];}
 }
});
