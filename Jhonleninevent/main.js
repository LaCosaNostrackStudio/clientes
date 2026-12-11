if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('js-motion');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const photos=[['decoracion.webp','Un jardín para celebrar'],['0.webp','Rosa y dorado'],['1.webp','Celebración de ballet'],['2.webp','Entre palmeras'],['3.webp','Elegancia en la mesa'],['4.webp','Detalles de celebración'],['5.webp','Ambientación floral'],['6.webp','Una mesa de cuento'],['7.webp','Flores y oro'],['8.webp','Jardín de mariposas'],['9.webp','Dulces y detalles']];
const modal=document.querySelector('#lightbox');let lastPhoto;
for(const row of document.querySelectorAll('.ribbon')){const order=row.dataset.row==='0'?photos.slice(0,6):photos.slice(6).concat([photos[0]]);for(let copy=0;copy<2;copy++){const group=document.createElement('div');group.className='photo-group';if(copy){group.setAttribute('aria-hidden','true');}for(const [src,title] of order){const b=document.createElement('button');b.className='photo';if(copy)b.tabIndex=-1;b.innerHTML=`<img loading="lazy" src="img/${src}" alt="${title}"><span>${title} <b>↗</b></span>`;b.onclick=()=>{lastPhoto=b;modal.querySelector('img').src='img/'+src;modal.querySelector('img').alt=title;modal.querySelector('p').textContent=title;openMediaModal(modal);document.body.classList.add('modal-open');};group.append(b)}row.append(group)}}
function closePhoto(){modal.close();}modal.querySelector('button').onclick=closePhoto;modal.onclick=e=>{if(e.target===modal)closePhoto()};modal.addEventListener('close',()=>{document.body.classList.remove('modal-open');lastPhoto?.focus({preventScroll:true})});
let paused=reduced.matches;const pause=document.querySelector('#pause');function setPause(){document.querySelectorAll('.ribbon').forEach(r=>r.classList.toggle('paused',paused));pause.textContent=paused?'Reproducir carruseles':'Pausar carruseles';pause.setAttribute('aria-pressed',String(paused));}pause.onclick=()=>{paused=!paused;setPause()};setPause();
const observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}},{threshold:.1});document.querySelectorAll('.reveal').forEach(s=>observer.observe(s));
const service=document.querySelector('#service'), other=document.querySelector('#other');service.onchange=()=>{const show=service.value==='Otro servicio';document.querySelector('#other-wrap').hidden=!show;other.required=show;};
const date=document.querySelector('#date'),now=new Date();date.min=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
document.querySelector('#booking').onsubmit=e=>{e.preventDefault();const form=e.currentTarget;if(!form.reportValidity())return;const [y,m,d]=date.value.split('-');const text=`Hola Jhon Lenin, me gustaría solicitar información para mi evento.\n\nNombre: ${form.elements.name.value.trim()}\nServicio: ${service.value==='Otro servicio'?other.value.trim():service.value}\nFecha: ${d}/${m}/${y}\n${form.elements.message.value.trim()?'Detalles: '+form.elements.message.value.trim():''}\n\n¿Tienen disponibilidad para esta fecha?`;window.open('https://wa.me/18493442941?text='+encodeURIComponent(text),'_blank','noopener');};
document.querySelectorAll('video').forEach(v=>v.addEventListener('play',()=>document.querySelectorAll('video').forEach(o=>{if(o!==v)o.pause()})));
for(let n=0;n<40;n++) {
  const piece=document.createElement("i");
  piece.style.cssText = 'left:'+Math.random()*100+'%;width:'+(2+Math.random()*4)+'px;height:'+(4+Math.random()*7)+'px;animation-duration:'+(6+Math.random()*8)+'s;animation-delay:-'+Math.random()*14+'s';
  document.querySelector("#confetti").append(piece);
}

// A single player loads media only after the visitor chooses a thumbnail.
const videoModal=document.querySelector('#video-modal'),player=videoModal.querySelector('video');let videoTrigger;
document.querySelectorAll('.video-thumb').forEach(button=>button.addEventListener('click',()=>{videoTrigger=button;player.src=button.dataset.video;openMediaModal(videoModal);document.body.classList.add('modal-open');player.play().catch(()=>{});}));
videoModal.querySelector('.video-close').onclick=()=>videoModal.close();videoModal.addEventListener('click',e=>{if(e.target===videoModal)videoModal.close()});videoModal.addEventListener('close',()=>{player.pause();player.removeAttribute('src');player.load();document.body.classList.remove('modal-open');videoTrigger?.focus({preventScroll:true});});
if(!reduced.matches&&matchMedia('(pointer:fine)').matches){let queued=false,x=50,y=50;document.querySelector('.hero').addEventListener('pointermove',e=>{const r=e.currentTarget.getBoundingClientRect();x=(e.clientX-r.left)/r.width*100;y=(e.clientY-r.top)/r.height*100;if(!queued){queued=true;requestAnimationFrame(()=>{document.querySelector('.hero').style.setProperty('--mx',x+'%');document.querySelector('.hero').style.setProperty('--my',y+'%');queued=false})}});}

// Move both galleries independently of hover/focus so closing a photo never
// leaves a gallery paused. Pointer gestures preserve vertical page scrolling.
const carouselStyle = document.createElement('style');
carouselStyle.textContent = `
.marquee { touch-action: pan-y pinch-zoom; cursor: grab; }
.marquee.is-dragging { cursor: grabbing; }
.marquee .ribbon { animation: none !important; }
.marquee .photo, .marquee .photo img { user-select: none; -webkit-user-select: none; -webkit-user-drag: none; }
`;
document.head.append(carouselStyle);
const galleries = [...document.querySelectorAll('.marquee')].map(viewport => {
  const ribbon = viewport.querySelector('.ribbon');
  const state = {viewport, ribbon, offset: 0, lap: 0, pointer: null, dragging: false, startX: 0, startY: 0, lastX: 0, suppressUntil: 0};
  const wrap = () => {
    if (state.lap > 0) state.offset = ((state.offset % state.lap) + state.lap) % state.lap;
    ribbon.style.transform = `translate3d(${-state.offset}px,0,0)`;
  };
  const measure = () => {
    const groups = ribbon.querySelectorAll('.photo-group');
    if (groups.length > 1) state.lap = groups[1].offsetLeft - groups[0].offsetLeft;
    wrap();
  };
  new ResizeObserver(measure).observe(ribbon);
  measure();
  viewport.addEventListener('dragstart', event => event.preventDefault());
  viewport.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch') return;
    if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return;
    state.pointer = event.pointerId;
    state.startX = state.lastX = event.clientX;
    state.startY = event.clientY;
    state.dragging = false;
    state.suppressUntil = 0;
  });
  viewport.addEventListener('pointermove', event => {
    if (event.pointerId !== state.pointer) return;
    const dx = event.clientX - state.startX;
    const dy = event.clientY - state.startY;
    if (!state.dragging) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
      if (Math.abs(dy) > Math.abs(dx)) { state.pointer = null; return; }
      state.dragging = true;
      viewport.classList.add('is-dragging');
      viewport.setPointerCapture(event.pointerId);
    }
    if (event.cancelable) event.preventDefault();
    state.offset -= event.clientX - state.lastX;
    state.lastX = event.clientX;
    wrap();
  }, {passive: false});
  const release = event => {
    if (event.pointerId !== state.pointer) return;
    if (state.dragging) state.suppressUntil = performance.now() + 400;
    state.pointer = null;
    state.dragging = false;
    viewport.classList.remove('is-dragging');
    if (viewport.hasPointerCapture(event.pointerId)) viewport.releasePointerCapture(event.pointerId);
  };
  window.addEventListener('pointerup', release);
  viewport.addEventListener('pointercancel', release);
  viewport.addEventListener('lostpointercapture', release);
  viewport.addEventListener('click', event => {
    if (performance.now() < state.suppressUntil) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);
  viewport.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    state.offset += event.key === 'ArrowRight' ? 240 : -240;
    wrap();
  });
  // Handle native touch events explicitly, including iOS and Android browsers.
  let touchId = null;
  const finishTouch = () => {
    if (state.dragging) state.suppressUntil = performance.now() + 500;
    touchId = null;
    state.pointer = null;
    state.dragging = false;
    viewport.classList.remove('is-dragging');
  };
  viewport.addEventListener('touchstart', event => {
    if (event.touches.length !== 1) { finishTouch(); return; }
    const touch = event.touches[0];
    touchId = touch.identifier;
    state.pointer = 'touch';
    state.startX = state.lastX = touch.clientX;
    state.startY = touch.clientY;
    state.dragging = false;
    state.suppressUntil = 0;
  }, {passive: true});
  viewport.addEventListener('touchmove', event => {
    if (touchId === null) return;
    if (event.touches.length !== 1) { finishTouch(); return; }
    const touch = [...event.touches].find(item => item.identifier === touchId);
    if (!touch) return;
    const dx = touch.clientX - state.startX;
    const dy = touch.clientY - state.startY;
    if (!state.dragging) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 6) return;
      if (Math.abs(dy) > Math.abs(dx)) { finishTouch(); return; }
      state.dragging = true;
      viewport.classList.add('is-dragging');
    }
    if (event.cancelable) event.preventDefault();
    state.offset -= touch.clientX - state.lastX;
    state.lastX = touch.clientX;
    wrap();
  }, {passive: false});
  viewport.addEventListener('touchend', event => {
    if (touchId !== null && ![...event.touches].some(t => t.identifier === touchId)) finishTouch();
  }, {passive: true});
  viewport.addEventListener('touchcancel', finishTouch, {passive: true});
  state.wrap = wrap;
  return state;
});
let galleryTime;
function animateGalleries(time) {
  const elapsed = galleryTime === undefined ? 0 : Math.min(time - galleryTime, 40);
  galleryTime = time;
  if (!paused && !modal.open && !document.hidden) {
    for (const state of galleries) {
      if (state.pointer !== null || !state.lap) continue;
      const duration = state.ribbon.classList.contains('reverse') ? 72000 : 65000;
      const direction = state.ribbon.classList.contains('reverse') ? -1 : 1;
      state.offset += direction * state.lap * elapsed / duration;
      state.wrap();
    }
  }
  requestAnimationFrame(animateGalleries);
}
requestAnimationFrame(animateGalleries);
window.addEventListener('blur', () => {
  for (const state of galleries) {
    state.pointer = null;
    state.dragging = false;
    state.viewport.classList.remove('is-dragging');
  }
});

// Keep media inside the visible viewport and freeze the underlying document.
const mediaStyles = document.createElement('style');
mediaStyles.textContent = `
#lightbox, #video-modal {
  position: fixed !important;
  inset: 0 !important;
  margin: auto !important;
  box-sizing: border-box !important;
  width: calc(var(--media-vw, 100vw) - 24px) !important;
  max-width: 1100px !important;
  height: calc(var(--media-vh, 100dvh) - 24px) !important;
  max-height: calc(var(--media-vh, 100dvh) - 24px) !important;
  padding: 10px !important;
  overflow: hidden !important;
  overscroll-behavior: none;
}
#lightbox[open], #video-modal[open] {
  display: flex !important;
  flex-direction: column;
  align-items: stretch;
  gap: 8px;
}
#lightbox .close, #video-modal .close {
  position: static !important;
  flex: 0 0 40px;
  width: 40px;
  height: 40px;
  margin: 0 0 0 auto !important;
}
#lightbox img, #video-modal video {
  display: block !important;
  flex: 1 1 0 !important;
  min-height: 0 !important;
  min-width: 0 !important;
  width: 100% !important;
  height: 0 !important;
  max-width: 100% !important;
  max-height: none !important;
  object-fit: contain !important;
  margin: 0 !important;
}
#lightbox p, #video-modal p {
  flex: 0 0 auto;
  max-width: 100% !important;
  margin: 0 !important;
  text-align: center;
  line-height: 1.35;
  font-size: 12px;
  overflow-wrap: anywhere;
}
`;
document.head.append(mediaStyles);
let mediaPageState = null;
function updateMediaViewport() {
  const viewport = window.visualViewport;
  document.documentElement.style.setProperty('--media-vh', (viewport ? viewport.height : window.innerHeight) + 'px');
  document.documentElement.style.setProperty('--media-vw', (viewport ? viewport.width : window.innerWidth) + 'px');
}
function openMediaModal(dialog) {
  if (!mediaPageState) {
    mediaPageState = {
      x: window.scrollX, y: window.scrollY,
      bodyStyle: document.body.getAttribute('style'),
      htmlStyle: document.documentElement.getAttribute('style')
    };
    Object.assign(document.body.style, {
      position: 'fixed', top: -mediaPageState.y + 'px',
      left: '0', right: '0', width: '100%', overflow: 'hidden'
    });
    document.documentElement.style.overflow = 'hidden';
    document.documentElement.style.overscrollBehavior = 'none';
  }
  updateMediaViewport();
  dialog.showModal();
}
function restoreMediaPage() {
  if (document.querySelector('#lightbox[open], #video-modal[open]') || !mediaPageState) return;
  const saved = mediaPageState;
  mediaPageState = null;
  if (saved.bodyStyle === null) document.body.removeAttribute('style');
  else document.body.setAttribute('style', saved.bodyStyle);
  if (saved.htmlStyle === null) document.documentElement.removeAttribute('style');
  else document.documentElement.setAttribute('style', saved.htmlStyle);
  const previousScroll = document.documentElement.style.scrollBehavior;
  document.documentElement.style.scrollBehavior = 'auto';
  window.scrollTo(saved.x, saved.y);
  document.documentElement.style.scrollBehavior = previousScroll;
}
[modal, videoModal].forEach(dialog => dialog.addEventListener('close', restoreMediaPage));
window.addEventListener('resize', updateMediaViewport);
window.visualViewport?.addEventListener('resize', updateMediaViewport);
