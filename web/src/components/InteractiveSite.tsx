'use client';

import {memo,useEffect,useRef,useState,useCallback,type RefObject} from 'react';
import {registerVisitor,fetchVisitorMetrics,fetchDownloadMetrics,fetchGeographicBreakdown,trackProfileDownload} from '@/lib/siteMetrics';
import {translate,isLocale} from '@/lib/translations';
import {BeSearchForm} from "@/components/be-forms/BeSearchForm";

type DialogContent={kind:'photo';photos:{src:string;alt:string}[];index:number}|{kind:'video';src:string;title:string;role?:string;poster?:string}|{kind:'soonest';title:string}|{kind:'geography';title:string;data:Awaited<ReturnType<typeof fetchGeographicBreakdown>>}|{kind:'accessibility'};
const words:Record<string,Record<string,string>>={en:{close:'Close',next:'Next photo',previous:'Previous photo',soonest:'Soonest',accessibility:'Accessibility',larger:'Larger text',contrast:'High contrast',visitors:'Profile visitors',downloads:'Profile downloads',cities:'Cities',regions:'Regions',countries:'Countries',unknown:'Unclassified',unavailable:'Soonest'},id:{close:'Tutup',next:'Foto berikutnya',previous:'Foto sebelumnya',soonest:'Soonest',accessibility:'Aksesibilitas',larger:'Teks lebih besar',contrast:'Kontras tinggi',visitors:'Pengunjung profil',downloads:'Unduhan profil',cities:'Kota',regions:'Wilayah',countries:'Negara',unknown:'Belum terklasifikasi',unavailable:'Soonest'},ru:{close:'Закрыть',next:'Следующее фото',previous:'Предыдущее фото',soonest:'Soonest',accessibility:'Доступность',larger:'Крупный текст',contrast:'Высокий контраст',visitors:'Посещения профиля',downloads:'Загрузки профиля',cities:'Города',regions:'Регионы',countries:'Страны',unknown:'Не определено',unavailable:'Soonest'},uz:{close:'Yopish',next:'Keyingi surat',previous:'Oldingi surat',soonest:'Soonest',accessibility:'Qulaylik',larger:'Kattaroq matn',contrast:'Yuqori kontrast',visitors:'Profil tashriflari',downloads:'Profil yuklamalari',cities:'Shaharlar',regions:'Hududlar',countries:'Davlatlar',unknown:'Aniqlanmagan',unavailable:'Soonest'}};
const heroPhotos=['facade','hero-room','dining',null,'terrace'].map((name,i)=>name===null?null:({src:`/images/${name}.webp`,alt:['Mecca Hotel exterior','Mecca Hotel room','Saji Nusantara','7oz Espresso rooftop','Mecca Hotel terrace'][i]}));
const imageCandidates=(src:string)=>src.startsWith('/images/')&&src.endsWith('.webp')?`${src.replace('.webp','-960.webp')} 960w, ${src} 1920w, ${src.replace('.webp','-4k.webp')} 3840w`:undefined;

// This surface owns the progressively enhanced DOM. Dialog state must never
// reinsert the initial HTML and discard fetched counters or child listeners.
const PageSurface = memo(function PageSurface({ markup, rootRef }: { markup: string; rootRef: RefObject<HTMLDivElement | null> }) {
 const parts = markup.split('</header>');
 if (parts.length < 2) {
  return <div ref={rootRef} dangerouslySetInnerHTML={{ __html: markup }} />;
 }
 const before = parts[0] + '</header>';
 const after = parts.slice(1).join('</header>');
 return (
  <div ref={rootRef}>
   <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: before }} />
   <BeSearchForm />
   <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: after }} />
  </div>
 );
});

export function InteractiveSite({markup,locale,pageId}:{markup:string;locale:string;pageId:string}){
 const root=useRef<HTMLDivElement>(null),dialog=useRef<HTMLDialogElement>(null),player=useRef<HTMLVideoElement>(null),opener=useRef<HTMLElement|null>(null);
 const [content,setContent]=useState<DialogContent|null>(null);
 const text=words[locale]||words.en;
 const t=(value:string)=>translate(value,isLocale(locale)?locale:'en');
 const close=useCallback(()=>{player.current?.pause();dialog.current?.close();setContent(null);opener.current?.focus();},[]);
 const show=useCallback((value:DialogContent,trigger?:HTMLElement)=>{opener.current=trigger||document.activeElement as HTMLElement;setContent(value);},[]);
 useEffect(()=>{if(content&&!dialog.current?.open)dialog.current?.showModal();},[content]);
 useEffect(()=>{
  if(content?.kind!=='video'||!player.current)return;
  const video=player.current;
  document.querySelectorAll('video').forEach(other=>{if(other!==video)other.pause();});
  video.defaultMuted=false;video.muted=false;video.volume=1;
  void video.play()?.catch(()=>{});
  return()=>{video.pause();video.removeAttribute('src');video.load();};
 },[content]);
 const changePhoto=useCallback((step:number)=>setContent(c=>c?.kind==='photo'?{...c,index:(c.index+step+c.photos.length)%c.photos.length}:c),[]);
 useEffect(()=>{if(!content)return;const before=document.body.style.overflow;document.body.style.overflow='hidden';const keys=(e:KeyboardEvent)=>{if(content.kind==='photo'&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();changePhoto(e.key==='ArrowLeft'?-1:1);}};document.addEventListener('keydown',keys);return()=>{document.body.style.overflow=before;document.removeEventListener('keydown',keys);};},[content,changePhoto]);
 useEffect(()=>{
  const element=root.current;if(!element)return;
  const localeText=words[locale]||words.en;
  element.querySelectorAll('a, button').forEach(node => {
   const text = (node.textContent || '').toLowerCase();
   if (text.includes('book') || text.includes('pesan') || text.includes('забронировать') || text.includes('band qilish') || text.includes('avail') || text.includes('ketersediaan') || text.includes('наличие') || text.includes('tekshirish')) {
    if (node.getAttribute('href') === '#soonest' || node.getAttribute('href') === '#booking' || node.hasAttribute('data-soonest')) {
     node.setAttribute('href', 'javascript:void(0)');
     node.setAttribute('data-be-booking-open', 'true');
     node.removeAttribute('data-soonest');
    }
   }
  });
  try{if(localStorage.getItem('mecca-theme')==='dark')document.documentElement.dataset.mkTheme='dark';if(localStorage.getItem('mecca-large-text')==='true')document.documentElement.dataset.largeText='true';if(localStorage.getItem('mecca-high-contrast')==='true')document.documentElement.dataset.highContrast='true';}catch{}
  const syncBrand=()=>{const dark=document.documentElement.dataset.mkTheme==='dark';element.querySelectorAll('[data-theme-toggle]').forEach(button=>button.setAttribute('aria-pressed',String(dark)));element.querySelectorAll<HTMLImageElement>('.p-brand img,.p-footer-logo').forEach(image=>{image.src=dark?'/images/logo-dark.png':'/images/logo.png';});};
  syncBrand();
  const enhanceControl=(node:HTMLElement,label:string)=>{if(!['BUTTON','A'].includes(node.tagName)){node.tabIndex=0;node.setAttribute('role','button');}node.setAttribute('aria-label',label);};
  element.querySelectorAll<HTMLElement>('.p-tools .mk-icon-button').forEach(node=>enhanceControl(node,node.querySelector('[style*="accessibility"]')?localeText.accessibility:translate('Appearance',isLocale(locale)?locale:'en')));
  element.querySelectorAll<HTMLElement>('.p-socials>span').forEach(node=>{node.setAttribute('aria-hidden','true');});
  element.querySelectorAll<HTMLElement>('[data-metric]').forEach(node=>enhanceControl(node,localeText[node.dataset.metric==='downloads'?'downloads':'visitors']));
  let cancelled=false,profileDownloadPending=false,profileDownloadCooldownUntil=0,latestDownloadEvents=-1;
  const format=(v:number)=>new Intl.NumberFormat(locale).format(v);
  const updateDownloads=(data:Awaited<ReturnType<typeof fetchDownloadMetrics>>)=>{if(cancelled||!data||!Number.isFinite(data.downloadEvents)||data.downloadEvents<latestDownloadEvents)return;latestDownloadEvents=data.downloadEvents;element.querySelectorAll<HTMLElement>('[data-metric="downloads"]').forEach(node=>{const value=node.querySelector('[data-metric-value]')||node.querySelector('strong')||node;value.textContent=format(data.downloadEvents);node.setAttribute('aria-label',`${localeText.downloads}: ${format(data.downloadEvents)}`);});};
  const downloadProfile=async(control:HTMLElement)=>{
   if(profileDownloadPending||Date.now()<profileDownloadCooldownUntil)return;
   profileDownloadPending=true;control.setAttribute('aria-busy','true');
   const originalDisabled=control.getAttribute('aria-disabled');control.setAttribute('aria-disabled','true');
   try{
    const url=new URL(control.getAttribute('href')||'/docs/mecca-hotel-profile.pdf',window.location.href);
    if(url.origin!==window.location.origin||url.pathname!=='/docs/mecca-hotel-profile.pdf')throw new Error('Profile unavailable');
    const response=await fetch(url.href,{credentials:'same-origin',cache:'no-store',headers:{Accept:'application/pdf'}});
    if(!response.ok)throw new Error('Profile unavailable');
    const file=await response.blob();
    if(file.size<5||await file.slice(0,5).text()!=='%PDF-')throw new Error('Profile unavailable');
    const blobUrl=window.URL.createObjectURL(file),link=document.createElement('a');
    link.href=blobUrl;link.download=control.getAttribute('download')||'Mecca-Hotel-Profile.pdf';link.hidden=true;document.body.append(link);
    try{link.click();}finally{link.remove();window.setTimeout(()=>window.URL.revokeObjectURL(blobUrl),60000);}
    profileDownloadCooldownUntil=Date.now()+1200;
    // A received PDF and browser download handoff must precede analytics. A
    // metrics outage must never prevent delivery of the already-received file.
    void Promise.resolve().then(()=>trackProfileDownload()).then(updateDownloads).catch(()=>{});
   }catch{if(!cancelled)show({kind:'soonest',title:localeText.downloads},control);}
   finally{profileDownloadPending=false;control.removeAttribute('aria-busy');if(originalDisabled===null)control.removeAttribute('aria-disabled');else control.setAttribute('aria-disabled',originalDisabled);}
  };
  const click=async(e:MouseEvent)=>{
   const target=e.target as HTMLElement,control=target.closest<HTMLElement>('a,button,[role="button"],summary,[data-metric],[data-lightbox-src]');if(!control||!element.contains(control))return;
   const theme=control.matches('[data-theme-toggle]')||Boolean(control.querySelector('[style*="theme-moon"]'));
   const accessibility=control.matches('[data-accessibility]')||Boolean(control.querySelector('[style*="accessibility"]'));
   if(theme){e.preventDefault();const dark=document.documentElement.dataset.mkTheme!=='dark';document.documentElement.dataset.mkTheme=dark?'dark':'light';syncBrand();element.querySelectorAll('[data-theme-toggle]').forEach(n=>n.setAttribute('aria-pressed',String(dark)));try{localStorage.setItem('mecca-theme',dark?'dark':'light');}catch{}return;}
   if(accessibility&&!control.closest('.r-guest')){e.preventDefault();show({kind:'accessibility'},control);return;}
   if(control.matches('[data-profile-download]')){e.preventDefault();await downloadProfile(control);return;}
   if(control.matches('[data-review-video]')){e.preventDefault();const title=control.dataset.reviewTitle||control.textContent?.trim()||'Mecca Hotel';try{const url=new URL(control.dataset.reviewVideo||'',window.location.href);if(url.origin!==window.location.origin||!url.pathname.startsWith('/videos/')||!/[.](mp4|webm|ogg)$/i.test(url.pathname))throw new Error('Video unavailable');show({kind:'video',src:url.href,title,role:control.dataset.reviewRole,poster:control.dataset.reviewPoster},control);}catch{show({kind:'soonest',title},control);}return;}
   if(control.matches('[data-metric]')){e.preventDefault();const metric=control.dataset.metric==='downloads'?'downloads':'visitors';show({kind:'geography',title:localeText[metric],data:await fetchGeographicBreakdown(metric)},control);return;}
   if(control.matches('[data-select-image]')){e.preventDefault();const src=control.dataset.selectImage,selector=control.dataset.imageTarget;const main=selector?element.querySelector<HTMLImageElement>(selector):null;if(main&&src){main.srcset=imageCandidates(src)||'';main.src=src;main.alt=control.querySelector('img')?.alt||'Mecca Hotel';control.parentElement?.querySelectorAll('button').forEach(n=>{const active=n===control;n.querySelector('img')?.classList.toggle('active',active);n.setAttribute('aria-pressed',String(active));});}return;}
   const photo=control.matches('[data-gallery-source]')?control:null;
   if(photo){e.preventDefault();const all=[...element.querySelectorAll<HTMLAnchorElement>('[data-gallery-source]')].filter(n=>!n.closest('[hidden]'));const photos=all.map(n=>({src:n.dataset.gallerySource||n.href,alt:n.querySelector('img')?.alt||'Mecca Hotel'}));const index=all.indexOf(photo as HTMLAnchorElement);if(photos.length)show({kind:'photo',photos,index:Math.max(0,index)},control);return;}
   if(control.matches('[data-lightbox-src]')){e.preventDefault();const scope=control.closest('.p-detail-gallery,.p-gallery-strip,.p-container')||element;const all=[...scope.querySelectorAll<HTMLImageElement>('img[data-lightbox-src]')];show({kind:'photo',photos:all.map(n=>({src:n.src,alt:n.alt})),index:Math.max(0,all.indexOf(control as HTMLImageElement))},control);return;}
   if(control.matches('[data-filter]')){e.preventDefault();const filter=control.dataset.filter;const scope=control.closest('main')||element;scope.querySelectorAll<HTMLElement>('[data-category]').forEach(item=>{const hidden=filter!=='all'&&item.dataset.category!==filter;item.hidden=hidden;item.dataset.hidden=String(hidden);if(item.matches('.p-room-feature')&&item.nextElementSibling?.matches('.p-thumbs'))(item.nextElementSibling as HTMLElement).hidden=hidden;const section=item.closest<HTMLElement>('.p-section');if(section&&section.querySelectorAll('[data-category]').length===1)section.hidden=hidden;});control.parentElement?.querySelectorAll('[data-filter]').forEach(n=>{n.classList.toggle('active',n===control);n.setAttribute('aria-pressed',String(n===control));});return;}
   if(control.matches('[data-carousel-prev],[data-carousel-next]')){e.preventDefault();const name=control.dataset.carouselPrev||control.dataset.carouselNext;const track=element.querySelector<HTMLElement>(`[data-carousel="${name}"]`);const direction=control.matches('[data-carousel-prev]')?-1:1;if(track?.matches('[data-review-track]'))track.dispatchEvent(new window.CustomEvent('mecca:review-nudge',{detail:direction}));else if(track&&track.scrollWidth>track.clientWidth+1)track.scrollBy({left:direction*track.clientWidth*.85,behavior:'smooth'});else show({kind:'soonest',title:localeText.soonest},control);return;}
   if(control.matches('[data-soonest]')||control.getAttribute('href')==='#'||(control.getAttribute('href')==='#booking'&&!element.querySelector('#booking'))){e.preventDefault();show({kind:'soonest',title:control.dataset.soonest||control.textContent?.trim()||'Mecca Hotel'},control);return;}
   if(control.closest('.r-menu-panel')&&control.tagName==='A')element.querySelector<HTMLDetailsElement>('.r-menu')?.removeAttribute('open');
  };
  const keyboard=(e:KeyboardEvent)=>{const target=e.target as HTMLElement;if((e.key==='Enter'||e.key===' ')&&target.matches('[role="button"]')){e.preventDefault();target.click();}if(e.key==='Escape')element.querySelectorAll<HTMLDetailsElement>('details[open]').forEach(n=>n.open=false);};
  const outside=(e:MouseEvent)=>{element.querySelectorAll<HTMLDetailsElement>('details[open]').forEach(n=>{if(!n.contains(e.target as Node))n.open=false;});};
  element.addEventListener('click',click);element.addEventListener('keydown',keyboard);document.addEventListener('click',outside);
  const updateViews=(data:Awaited<ReturnType<typeof registerVisitor>>)=>{if(cancelled||!data)return;element.querySelectorAll<HTMLElement>('[data-metric="visitors"]').forEach(n=>{const value=n.querySelector('[data-metric-value]')||n.querySelector('strong')||n;value.textContent=format(data.viewEvents);n.setAttribute('aria-label',`${localeText.visitors}: ${format(data.viewEvents)}`);});};
  registerVisitor().then(updateViews);fetchDownloadMetrics().then(updateDownloads);
  const downloadTracked=(event:Event)=>updateDownloads((event as CustomEvent).detail);window.addEventListener('mecca:profile-download',downloadTracked);
  const refresh=()=>{if(document.visibilityState==='visible')fetchVisitorMetrics().then(updateViews);};document.addEventListener('visibilitychange',refresh);
  return()=>{cancelled=true;element.removeEventListener('click',click);element.removeEventListener('keydown',keyboard);document.removeEventListener('click',outside);document.removeEventListener('visibilitychange',refresh);window.removeEventListener('mecca:profile-download',downloadTracked);};
 },[locale,markup,pageId,show]);
 useEffect(()=>{
  const hero=root.current?.querySelector<HTMLElement>('[data-hero]');if(!hero)return;
  const image=hero.querySelector<HTMLImageElement>('[data-hero-image]')||hero.querySelector('img');if(!image)return;
  const buttons=[...hero.querySelectorAll<HTMLButtonElement>('[data-hero-index]')],pause=hero.querySelector<HTMLButtonElement>('[data-hero-pause]');
  let index=0,paused=window.matchMedia('(prefers-reduced-motion: reduce)').matches,hover=false;
  const pending=hero.querySelector<HTMLElement>('[data-hero-pending]');
  const sync=()=>{
   const photo=heroPhotos[index];
   image.hidden=!photo;
   if(pending)pending.hidden=!!photo;
   if(photo){
    image.srcset=imageCandidates(photo.src)||'';
    image.sizes='100vw';
    image.src=photo.src;
    image.alt=translate(photo.alt,isLocale(locale)?locale:'en');
   }
   buttons.forEach((button,i)=>{button.setAttribute('aria-current',String(i===index));button.setAttribute('aria-pressed',String(i===index));button.classList.toggle('active',i===index);});const count=hero.querySelector('[data-hero-count]')||hero.querySelector('.p-slider-controls small');if(count)count.textContent=`${String(index+1).padStart(2,'0')} / ${String(heroPhotos.length).padStart(2,'0')}`;if(pause){pause.setAttribute('aria-label',translate(paused?'Play slideshow':'Pause slideshow',isLocale(locale)?locale:'en'));pause.setAttribute('aria-pressed',String(paused));pause.classList.toggle('is-paused',paused);}};
  const select=(e:Event)=>{index=Number((e.currentTarget as HTMLElement).dataset.heroIndex)||0;sync();};buttons.forEach(b=>b.addEventListener('click',select));
  const toggle=()=>{paused=!paused;sync();};pause?.addEventListener('click',toggle);
  const enter=()=>{hover=true;},leave=()=>{hover=false;};hero.addEventListener('mouseenter',enter);hero.addEventListener('mouseleave',leave);hero.addEventListener('focusin',enter);hero.addEventListener('focusout',leave);
  const timer=window.setInterval(()=>{if(!paused&&!hover&&document.visibilityState==='visible'){index=(index+1)%heroPhotos.length;sync();}},3000);sync();
  return()=>{clearInterval(timer);buttons.forEach(b=>b.removeEventListener('click',select));pause?.removeEventListener('click',toggle);hero.removeEventListener('mouseenter',enter);hero.removeEventListener('mouseleave',leave);hero.removeEventListener('focusin',enter);hero.removeEventListener('focusout',leave);};
 },[markup,locale]);
 useEffect(()=>{
  const region=root.current?.querySelector<HTMLElement>('[data-review-carousel]'),viewport=region?.querySelector<HTMLElement>('[data-review-viewport]'),track=region?.querySelector<HTMLElement>('[data-review-track]');
  if(!region||!viewport||!track)return;
  const originals=[...track.children].filter((node):node is HTMLElement=>node instanceof HTMLElement&&!node.hasAttribute('data-review-clone'));
  if(!originals.length)return;
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduced=motion.matches,hover=false,offset=0,loopWidth=0,frame=0,last=window.performance.now(),suppressClickUntil=0;
  let drag:{id:number;startX:number;startOffset:number;moved:boolean}|null=null;
  const wrap=(value:number)=>loopWidth>0?((value%loopWidth)+loopWidth)%loopWidth:0;
  const apply=()=>{track.style.transform=`translate3d(${-offset}px,0,0)`;};
  const duplicate=()=>{for(const original of originals){const clone=original.cloneNode(true) as HTMLElement;clone.dataset.reviewClone='true';clone.setAttribute('aria-hidden','true');clone.querySelectorAll('[id]').forEach(node=>node.removeAttribute('id'));clone.querySelectorAll<HTMLElement>('a,button,[tabindex],input,select,textarea').forEach(node=>node.tabIndex=-1);clone.querySelectorAll('video').forEach(video=>{video.muted=true;video.defaultMuted=true;});track.append(clone);}};
  const measure=()=>{
   track.querySelectorAll('[data-review-clone]').forEach(node=>node.remove());duplicate();
   const first=track.children[0] as HTMLElement,next=track.children[originals.length] as HTMLElement;
   loopWidth=next.offsetLeft-first.offsetLeft;
   if(loopWidth<=0){const gap=Number.parseFloat(window.getComputedStyle(track).columnGap)||0;loopWidth=originals.reduce((sum,node)=>sum+node.getBoundingClientRect().width+gap,0);}
   const repeats=loopWidth>0?Math.max(3,Math.ceil(viewport.clientWidth/loopWidth)+2):2;
   for(let i=2;i<repeats;i++)duplicate();
   offset=wrap(offset);apply();
  };
  const enter=()=>{hover=true;},leave=()=>{hover=false;};
  const nudge=(event:Event)=>{offset=wrap(offset+(Number((event as CustomEvent).detail)||1)*(loopWidth/originals.length));apply();};
  const down=(event:PointerEvent)=>{if(event.button!==0&&event.pointerType!=='touch')return;drag={id:event.pointerId,startX:event.clientX,startOffset:offset,moved:false};};
  const move=(event:PointerEvent)=>{if(!drag||drag.id!==event.pointerId)return;const travel=event.clientX-drag.startX;if(!drag.moved&&Math.abs(travel)<8)return;drag.moved=true;viewport.setPointerCapture?.(event.pointerId);offset=wrap(drag.startOffset-travel);apply();};
  const end=(event:PointerEvent)=>{if(drag?.id!==event.pointerId)return;if(drag.moved)suppressClickUntil=window.performance.now()+400;drag=null;};
  const suppress=(event:MouseEvent)=>{if(window.performance.now()<suppressClickUntil){event.preventDefault();event.stopPropagation();}};
  const syncMotion=()=>{reduced=motion.matches;};
  const tick=(now:number)=>{const delta=Math.min(Math.max(0,now-last),64);last=now;if(!hover&&!reduced&&!drag&&!dialog.current?.open&&document.visibilityState==='visible'&&loopWidth>0){offset=wrap(offset+28*delta/1000);apply();}frame=window.requestAnimationFrame(tick);};
  measure();region.addEventListener('mouseenter',enter);region.addEventListener('mouseleave',leave);track.addEventListener('mecca:review-nudge',nudge);viewport.addEventListener('pointerdown',down);viewport.addEventListener('pointermove',move);viewport.addEventListener('pointerup',end);viewport.addEventListener('pointercancel',end);viewport.addEventListener('click',suppress,true);window.addEventListener('resize',measure);motion.addEventListener?.('change',syncMotion);frame=window.requestAnimationFrame(tick);
  return()=>{window.cancelAnimationFrame(frame);region.removeEventListener('mouseenter',enter);region.removeEventListener('mouseleave',leave);track.removeEventListener('mecca:review-nudge',nudge);viewport.removeEventListener('pointerdown',down);viewport.removeEventListener('pointermove',move);viewport.removeEventListener('pointerup',end);viewport.removeEventListener('pointercancel',end);viewport.removeEventListener('click',suppress,true);window.removeEventListener('resize',measure);motion.removeEventListener?.('change',syncMotion);track.querySelectorAll('[data-review-clone]').forEach(node=>node.remove());track.style.removeProperty('transform');};
 },[markup,locale]);
 const setting=(name:'largeText'|'highContrast',storage:string)=>{const enabled=document.documentElement.dataset[name]!=='true';document.documentElement.dataset[name]=String(enabled);try{localStorage.setItem(storage,String(enabled));}catch{}};
 return <><PageSurface rootRef={root} markup={markup}/><dialog ref={dialog} className={`site-dialog ${content?.kind==='photo'?'site-dialog--photo':content?.kind==='video'?'site-dialog--video':''}`} onCancel={e=>{e.preventDefault();close();}} onClick={e=>{if(e.target===e.currentTarget)close();}} aria-label={content?.kind==='photo'?t('Mecca Hotel gallery'):content?.kind==='accessibility'?text.accessibility:content?.kind==='geography'||content?.kind==='video'||content?.kind==='soonest'?content.title:'Mecca Hotel'}><button className="site-dialog-close" aria-label={text.close} onClick={close}>×</button>{content?.kind==='photo'?<><figure><img src={content.photos[content.index].src} srcSet={imageCandidates(content.photos[content.index].src)} sizes="100vw" alt={content.photos[content.index].alt}/><figcaption><span>{content.photos[content.index].alt}</span><span>{content.index+1} / {content.photos.length}</span></figcaption></figure><div className="site-dialog-controls"><button onClick={()=>changePhoto(-1)} aria-label={text.previous}>←</button><button onClick={()=>changePhoto(1)} aria-label={text.next}>→</button></div></>:content?.kind==='video'?<div className="site-video-dialog"><div className="site-video-heading"><h2>{content.title}</h2>{content.role&&<p>{content.role}</p>}</div><video ref={player} src={content.src} poster={content.poster} controls autoPlay playsInline preload="metadata" onError={()=>setContent({kind:'soonest',title:content.title})}/></div>:content?.kind==='soonest'?<div className="site-dialog-copy"><p className="p-eyebrow">Mecca Hotel</p><h2>{content.title}</h2><p className="site-soonest">Soonest</p></div>:content?.kind==='accessibility'?<div className="site-dialog-copy"><h2>{text.accessibility}</h2><div className="site-accessibility"><button onClick={()=>setting('largeText','mecca-large-text')}>{text.larger}</button><button onClick={()=>setting('highContrast','mecca-high-contrast')}>{text.contrast}</button></div></div>:content?.kind==='geography'?<div className="site-dialog-copy"><p className="p-eyebrow">Mecca Hotel</p><h2>{content.title}</h2>{content.data?<Geography data={content.data} text={text} locale={locale}/>:<p>Soonest</p>}</div>:null}</dialog></>;
}
function Geography({data,text,locale}:{data:NonNullable<Awaited<ReturnType<typeof fetchGeographicBreakdown>>>;text:Record<string,string>;locale:string}){return <><p className="site-metric-total">{data.totalRecorded.toLocaleString(locale)}</p><div className="site-geography">{(['topCities','topRegions','topCountries'] as const).map((key,i)=><section key={key}><h3>{text[['cities','regions','countries'][i]]}</h3><ul>{data[key].slice(0,10).map((item,index)=><li key={index}><span>{item.name||text.unknown}</span><strong>{item.count.toLocaleString(locale)}</strong></li>)}</ul></section>)}</div>{data.unclassified>0&&<p>{text.unknown}: {data.unclassified.toLocaleString(locale)}</p>}</>;}
