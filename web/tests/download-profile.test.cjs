const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const ts=require('typescript');
const {JSDOM}=require('jsdom');

const PDF='%PDF-1.7\nMecca Hotel profile test fixture\n%%EOF';

async function mount(options={}){
 const dom=new JSDOM('<!doctype html><html><body><div id="app"></div></body></html>',{url:'http://localhost/en',pretendToBeVisual:true});
 const previous={};
 for(const [key,value] of Object.entries({window:dom.window,document:dom.window.document,HTMLElement:dom.window.HTMLElement,HTMLDialogElement:dom.window.HTMLDialogElement,IS_REACT_ACT_ENVIRONMENT:true})){previous[key]=Object.getOwnPropertyDescriptor(globalThis,key);Object.defineProperty(globalThis,key,{value,writable:true,configurable:true});}
 dom.window.matchMedia=()=>({matches:true});
 dom.window.HTMLDialogElement.prototype.showModal=function(){this.open=true;};
 dom.window.HTMLDialogElement.prototype.close=function(){this.open=false;};
 const saved=[],fetched=[],blobs=[],tracked=[];
 dom.window.URL.createObjectURL=blob=>{blobs.push(blob);return `blob:http://localhost/profile-${blobs.length}`;};
 dom.window.URL.revokeObjectURL=()=>{};
 const nativeClick=dom.window.HTMLAnchorElement.prototype.click;
 dom.window.HTMLAnchorElement.prototype.click=function(){if(this.href.startsWith('blob:'))saved.push({href:this.href,filename:this.download});else nativeClick.call(this);};
 const priorFetch=globalThis.fetch;
 globalThis.fetch=async(...args)=>{fetched.push(args);return options.fetch?options.fetch(...args):new Response(PDF,{headers:{'Content-Type':'application/pdf'}});};
 const React=require('react'),{createRoot}=require('react-dom/client');
 const source=fs.readFileSync(path.resolve(__dirname,'../src/components/InteractiveSite.tsx'),'utf8');
 const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText;
 const metrics={registerVisitor:async()=>({viewEvents:321}),fetchVisitorMetrics:async()=>({viewEvents:321}),fetchDownloadMetrics:()=>options.initialMetrics||Promise.resolve({downloadEvents:9}),fetchGeographicBreakdown:async()=>null,trackProfileDownload:async()=>{tracked.push('download');if(options.track)return options.track();const result={downloadEvents:9+tracked.length};dom.window.dispatchEvent(new dom.window.CustomEvent('mecca:profile-download',{detail:result}));return result;}};
 const module={exports:{}};
 const load=id=>id==='@/components/be-forms/BeSearchForm'?{BeSearchForm:()=>null}:id==='@/lib/siteMetrics'?metrics:id==='@/lib/translations'?{isLocale:()=>true,translate:text=>text}:require(id);
 new Function('module','exports','require',compiled)(module,module.exports,load);
 const markup='<strong data-metric="visitors">—</strong><strong data-metric="downloads">—</strong><a id="download" href="/docs/mecca-hotel-profile.pdf" download="Mecca-Hotel-Profile.pdf" data-profile-download>Download profile</a><a id="download-again" href="/docs/mecca-hotel-profile.pdf" data-profile-download>Download profile</a>';
 const app=createRoot(dom.window.document.querySelector('#app'));
 const find=selector=>dom.window.document.querySelector(selector);
 const settle=async()=>{await React.act(async()=>{await new Promise(resolve=>setTimeout(resolve,0));});};
 const click=async(selector='#download')=>{await React.act(async()=>{find(selector).click();await new Promise(resolve=>setTimeout(resolve,0));});};
 const waitFor=async(predicate)=>{for(let i=0;i<30;i++){if(predicate())return;await settle();}assert.ok(predicate(),'asynchronous download did not settle');};
 await React.act(async()=>app.render(React.createElement(module.exports.InteractiveSite,{markup,locale:'en',pageId:'overview'})));
 return {dom,React,find,click,settle,waitFor,saved,fetched,blobs,tracked,async close(){await React.act(async()=>app.unmount());dom.window.close();globalThis.fetch=priorFetch;for(const key of Object.keys(previous)){if(previous[key])Object.defineProperty(globalThis,key,previous[key]);else delete globalThis[key];}}};
}

test('a received PDF is downloaded once and its real tracking result refreshes the counter',async()=>{
 const h=await mount();
 try{
  await h.click();await h.waitFor(()=>h.saved.length===1&&h.tracked.length===1);
  assert.equal(h.fetched.length,1);
  assert.equal(h.fetched[0][0],'http://localhost/docs/mecca-hotel-profile.pdf');
  assert.equal(h.saved[0].filename,'Mecca-Hotel-Profile.pdf');
  assert.equal(await h.blobs[0].text(),PDF);
  assert.equal(h.find('[data-metric="downloads"]').textContent,'10');
  assert.equal(h.find('[data-metric="visitors"]').textContent,'321');
  assert.equal(h.find('dialog').open,false);
  assert.equal(h.find('#download').hasAttribute('aria-busy'),false);
  assert.equal(h.find('#download').hasAttribute('aria-disabled'),false);
 }finally{await h.close();}
});

test('missing, failed or non-PDF responses create neither downloads nor analytics events',async t=>{
 for(const [name,fetch] of [
  ['missing',async()=>new Response('Not found',{status:404})],
  ['network failure',async()=>{throw new Error('offline');}],
  ['HTML error returned with 200',async()=>new Response('<html>Error page</html>',{headers:{'Content-Type':'text/html'}})],
  ['empty PDF',async()=>new Response('',{headers:{'Content-Type':'application/pdf'}})],
 ])await t.test(name,async()=>{
  const h=await mount({fetch});
  try{await h.click();await h.waitFor(()=>h.find('dialog').open);assert.equal(h.saved.length,0);assert.equal(h.tracked.length,0);assert.equal(h.find('[data-metric="downloads"]').textContent,'9');assert.equal(h.find('#download').hasAttribute('aria-busy'),false);}finally{await h.close();}
 });
});

test('an analytics outage cannot block a valid profile download',async()=>{
 const h=await mount({track:async()=>{throw new Error('metrics unavailable');}});
 try{await h.click();await h.waitFor(()=>h.saved.length===1&&h.tracked.length===1);assert.equal(await h.blobs[0].text(),PDF);assert.equal(h.find('[data-metric="downloads"]').textContent,'9');assert.equal(h.find('dialog').open,false);}finally{await h.close();}
});

test('doubleclicks across profile links share one in-flight request and one tracking event',async()=>{
 let deliver;
 const h=await mount({fetch:()=>new Promise(resolve=>{deliver=resolve;})});
 const originalNow=Date.now;let now=originalNow();Date.now=()=>now;
 try{
  await h.click();await h.click('#download-again');assert.equal(h.fetched.length,1);assert.equal(h.tracked.length,0);
  assert.equal(h.find('#download').getAttribute('aria-busy'),'true');
  deliver(new Response(PDF,{headers:{'Content-Type':'application/pdf'}}));await h.waitFor(()=>h.saved.length===1&&h.tracked.length===1);
  await h.click('#download-again');assert.equal(h.fetched.length,1,'the trailing doubleclick is ignored after a fast delivery');
  now+=2000;await h.click('#download-again');assert.equal(h.fetched.length,2,'a later intentional download is allowed');
  deliver(new Response(PDF,{headers:{'Content-Type':'application/pdf'}}));await h.waitFor(()=>h.saved.length===2&&h.tracked.length===2);
  assert.equal(h.find('[data-metric="downloads"]').textContent,'11');
 }finally{Date.now=originalNow;await h.close();}
});

test('late initial metrics cannot overwrite the newer successful-download counter',async()=>{
 let initial;
 const h=await mount({initialMetrics:new Promise(resolve=>{initial=resolve;})});
 try{await h.click();await h.waitFor(()=>h.find('[data-metric="downloads"]').textContent==='10');initial({downloadEvents:9});await h.settle();assert.equal(h.find('[data-metric="downloads"]').textContent,'10');}finally{await h.close();}
});
