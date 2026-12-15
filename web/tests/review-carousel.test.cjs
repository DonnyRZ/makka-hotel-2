const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const ts=require('typescript');
const {JSDOM}=require('jsdom');

async function mount(){
 const dom=new JSDOM('<!doctype html><html><body><div id="app"></div></body></html>',{url:'http://localhost/en/stories-and-highlights',pretendToBeVisual:true});
 const previous={};
 for(const [key,value] of Object.entries({window:dom.window,document:dom.window.document,HTMLElement:dom.window.HTMLElement,HTMLDialogElement:dom.window.HTMLDialogElement,IS_REACT_ACT_ENVIRONMENT:true})){previous[key]=Object.getOwnPropertyDescriptor(globalThis,key);Object.defineProperty(globalThis,key,{value,writable:true,configurable:true});}
 const motionListeners=new Set(),motion={matches:false,addEventListener:(_,cb)=>motionListeners.add(cb),removeEventListener:(_,cb)=>motionListeners.delete(cb)};
 dom.window.matchMedia=()=>motion;
 dom.window.HTMLDialogElement.prototype.showModal=function(){this.open=true;};
 dom.window.HTMLDialogElement.prototype.close=function(){this.open=false;};
 const played=[],paused=[],loaded=[];
 dom.window.HTMLMediaElement.prototype.play=function(){played.push(this);return Promise.resolve();};
 dom.window.HTMLMediaElement.prototype.pause=function(){paused.push(this);};
 dom.window.HTMLMediaElement.prototype.load=function(){loaded.push(this);};
 Object.defineProperty(dom.window.HTMLElement.prototype,'offsetLeft',{configurable:true,get(){return this.matches('[data-review-item]')?[...this.parentElement.children].indexOf(this)*300:0;}});
 Object.defineProperty(dom.window.HTMLElement.prototype,'clientWidth',{configurable:true,get(){return this.matches('[data-review-viewport]')?900:0;}});
 let frameId=0,now=dom.window.performance.now();const frames=new Map();
 dom.window.requestAnimationFrame=callback=>{frames.set(++frameId,callback);return frameId;};
 dom.window.cancelAnimationFrame=id=>frames.delete(id);
 const step=(delta=64)=>{now+=delta;const pending=[...frames.values()];frames.clear();pending.forEach(callback=>callback(now));};
 const React=require('react'),{createRoot}=require('react-dom/client');
 const source=fs.readFileSync(path.resolve(__dirname,'../src/components/InteractiveSite.tsx'),'utf8');
 const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText;
 let registrations=0;
 const metrics={registerVisitor:async()=>{registrations++;return{viewEvents:321};},fetchVisitorMetrics:async()=>({viewEvents:321}),fetchDownloadMetrics:async()=>({downloadEvents:9}),fetchGeographicBreakdown:async()=>null,trackProfileDownload:async()=>{throw new Error('A review must never register a profile download');}};
 const module={exports:{}};const load=id=>id==='@/components/be-forms/BeSearchForm'?{BeSearchForm:()=>null}:id==='@/lib/siteMetrics'?metrics:id==='@/lib/translations'?{isLocale:()=>true,translate:text=>text}:require(id);
 new Function('module','exports','require',compiled)(module,module.exports,load);
 const markup='<strong data-metric="visitors">—</strong><video id="background-film" muted></video><div data-review-carousel><div data-review-viewport><div data-review-track data-carousel="reviews"><article data-review-item><button id="guest" data-review-video="/videos/guest-fixture.mp4" data-review-title="Test guest" data-review-role="Guest" data-review-poster="/images/fixture.webp">Play guest video</button></article><article data-review-item><button id="pending" data-soonest>Soonest</button></article><article data-review-item><button data-soonest>Soonest</button></article></div></div><button data-carousel-prev="reviews">Previous</button><button data-carousel-next="reviews">Next</button></div>';
 const app=createRoot(dom.window.document.querySelector('#app'));
 const find=selector=>dom.window.document.querySelector(selector);
 const click=async selector=>{await React.act(async()=>{find(selector).click();await new Promise(resolve=>setTimeout(resolve,0));});};
 const event=(selector,name,init={})=>{const e=new dom.window.MouseEvent(name,{bubbles:true,cancelable:true,button:0,...init});if(name.startsWith('pointer')){Object.defineProperty(e,'pointerId',{value:1});Object.defineProperty(e,'pointerType',{value:'mouse'});}find(selector).dispatchEvent(e);};
 await React.act(async()=>app.render(React.createElement(module.exports.InteractiveSite,{markup,locale:'en',pageId:'stories-and-highlights'})));
 now=dom.window.performance.now();
 return {dom,React,find,click,event,step,motion,motionListeners,frames,played,paused,loaded,get registrations(){return registrations;},async close(){await React.act(async()=>app.unmount());assert.equal(frames.size,0,'animation is canceled on unmount');dom.window.close();for(const key of Object.keys(previous)){if(previous[key])Object.defineProperty(globalThis,key,previous[key]);else delete globalThis[key];}}};
}

test('the review track loops continuously, pauses on hover, resumes on leave and keeps manual arrows',async()=>{
 const h=await mount();
 try{
  const track=h.find('[data-review-track]'),initial=track.style.transform,original=h.find('#guest');
  assert.equal(track.querySelectorAll('[data-review-item]:not([data-review-clone])').length,3);
  assert.equal(track.querySelectorAll('[data-review-clone]').length,6,'extra groups fill a full seamless cycle');
  assert.ok([...track.querySelectorAll('[data-review-clone]')].every(node=>node.getAttribute('aria-hidden')==='true'));
  assert.ok([...track.querySelectorAll('[data-review-clone] button')].every(node=>node.tabIndex===-1));
  h.step();assert.notEqual(track.style.transform,initial);
  h.event('[data-review-carousel]','mouseenter');const hovered=track.style.transform;h.step();assert.equal(track.style.transform,hovered);
  h.event('[data-review-carousel]','mouseleave');h.step();assert.notEqual(track.style.transform,hovered);
  const beforeArrow=track.style.transform;await h.click('[data-carousel-next]');assert.notEqual(track.style.transform,beforeArrow);assert.equal(h.find('dialog').open,false);
  const beforeReduced=track.style.transform;h.motion.matches=true;h.motionListeners.forEach(cb=>cb());h.step();assert.equal(track.style.transform,beforeReduced);
  await h.click('[data-carousel-prev]');assert.notEqual(track.style.transform,beforeReduced,'manual arrows still work with reduced motion');
  h.dom.window.dispatchEvent(new h.dom.window.Event('resize'));h.dom.window.dispatchEvent(new h.dom.window.Event('resize'));
  assert.equal(track.querySelectorAll('[data-review-clone]').length,6,'resize does not accumulate copies');assert.equal(h.find('#guest'),original);
  assert.equal(h.registrations,1);
 }finally{await h.close();}
});

test('a valid review opens enlarged with sound, pauses other media, and stops when closed',async()=>{
 const h=await mount();
 try{
  await h.click('#guest');const video=h.find('dialog video');
  assert.ok(video);assert.equal(h.find('dialog').open,true);assert.ok(h.find('dialog').classList.contains('site-dialog--video'));
  assert.equal(video.src,'http://localhost/videos/guest-fixture.mp4');assert.equal(video.controls,true);assert.equal(video.autoplay,true);assert.equal(video.muted,false);assert.equal(video.defaultMuted,false);assert.equal(video.volume,1);
  assert.ok(h.played.includes(video));assert.ok(h.paused.includes(h.find('#background-film')),'only the selected soundtrack plays');
  const track=h.find('[data-review-track]'),pausedAt=track.style.transform;h.step();assert.equal(track.style.transform,pausedAt,'the carousel pauses while the modal is open');
  await h.click('.site-dialog-close');assert.equal(h.find('dialog').open,false);assert.equal(h.find('dialog video'),null);assert.ok(h.paused.includes(video));assert.ok(h.loaded.includes(video));assert.equal(video.hasAttribute('src'),false);
  h.step();assert.notEqual(track.style.transform,pausedAt,'closing the modal resumes the carousel');assert.equal(h.dom.window.document.activeElement,h.find('#guest'));assert.equal(h.registrations,1);
 }finally{await h.close();}
});

test('Soonest cards never invent videos and playback failure safely returns to the placeholder',async()=>{
 const h=await mount();
 try{
  await h.click('#pending');assert.equal(h.find('dialog video'),null);assert.equal(h.played.length,0);
  await h.click('.site-dialog-close');await h.click('#guest');const video=h.find('dialog video');
  await h.React.act(async()=>video.dispatchEvent(new h.dom.window.Event('error')));
  assert.equal(h.find('dialog video'),null);assert.match(h.find('dialog').textContent,/Soonest/);assert.ok(h.paused.includes(video));
 }finally{await h.close();}
});

test('dragging the review track does not accidentally activate the video underneath',async()=>{
 const h=await mount();
 try{
  const track=h.find('[data-review-track]'),before=track.style.transform;
  h.event('[data-review-viewport]','pointerdown',{clientX:200});h.event('[data-review-viewport]','pointermove',{clientX:120});h.event('[data-review-viewport]','pointerup',{clientX:120});
  assert.notEqual(track.style.transform,before);await h.click('#guest');assert.equal(h.find('dialog').open,false);assert.equal(h.played.length,0);
 }finally{await h.close();}
});
