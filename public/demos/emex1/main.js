// @ts-check
import {steps,chapters,chapterNames,duration} from './js/scenes/steps.js';
import {motionAt} from './js/scenes/route.js';
import {freight, ease} from './js/scenes/freight.js';
import {initMap} from './js/scenes/map.js';
import {initServices} from './js/scenes/services.js';
import {t,applyLang} from './js/i18n.js';

/** @param {string} id */
function el(id){
  const node=document.getElementById(id);
  if(!node)throw new Error('Missing #'+id);
  return node;
}
/** @param {number} n */
const clamp=n=>Math.min(1,Math.max(0,n));
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const portrait=matchMedia('(max-aspect-ratio:94/100)');
const dialog=/** @type {HTMLDialogElement} */(el('info'));
const container=/** @type {HTMLCanvasElement} */(el('cargo'));
const chart=/** @type {HTMLCanvasElement} */(el('map-canvas'));
const intro=el('intro'),caption=el('caption'),control=el('control'),story=el('story');
const prev=/** @type {HTMLButtonElement} */(el('prev'));
const next=/** @type {HTMLButtonElement} */(el('next'));
const handoff=el('handoff'),receipt=el('receipt'),panel=el('dispatch');
const backup=/** @type {HTMLVideoElement} */(el('backup'));
const stops=chapters.map(c=>c[1]);
let phase=-1;
const bars=stops.map((_,i)=>{
  const button=document.createElement('button');
  button.dataset.go=String(i);
  const fill=document.createElement('i');
  button.append(fill);el('segments').append(button);
  return fill;
});
const nav=document.querySelectorAll('nav [data-go]');
initServices(el('services'));
let current=0, target=0, active=-1, playing=false, extent=1, last=0, raf=0, clock=0;
let icon='', expected=-1, dirty=true;
/** @type {{from:number,elapsed:number,length:number}|null} */
let seek=null;
history.scrollRestoration='manual';
/** @type {ReturnType<typeof freight>|undefined} */
let cargo;
/** @type {ReturnType<typeof initMap>|undefined} */
let map;
function fallback(){
  if(backup.src)return;
  pause();
  seek=null;
  cargo=undefined;
  const videoUrl=new URL('./EMEX.mp4',import.meta.url).href;
  backup.controls=true;
  backup.preload='metadata';
  backup.onloadedmetadata=()=>{
    story.classList.add('video-mode');
    show(backup,1);
    if(current>0&&Number.isFinite(backup.duration))backup.currentTime=Math.min(current,backup.duration);
  };
  backup.onerror=()=>{
    const link=document.createElement('a');
    link.href=videoUrl;
    link.className='yellow';
    link.textContent=document.documentElement.lang==='ru'?'Открыть EMEX.mp4':'Open EMEX.mp4';
    el('watch').hidden=true;
    intro.append(link);
    current=target=0;
    requestDraw();
  };
  backup.src=videoUrl;backup.load();
  requestDraw();
}
container.addEventListener('webglcontextlost',ev=>{ev.preventDefault();fallback();});
container.addEventListener('webglcontextrestored',()=>location.reload());

/** @param {number} time */
function chapter(time){
  let index=0;
  while(index<chapters.length-1 && time>=chapters[index+1][0])index++;
  return index;
}
/** @param {HTMLElement} node @param {number} opacity */
function show(node,opacity){
  node.style.opacity=String(opacity);
  node.style.visibility=opacity<=.001?'hidden':'visible';
}
/** @param {number} i */
function labels(i){
  active=i;
  const stage=i===0?0:i<8?1:i===8?8:10;
  nav.forEach(b=>{
    if(b.getAttribute('data-go')===String(stage))b.setAttribute('aria-current','step');
    else b.removeAttribute('aria-current');
  });
  el('count').textContent=String(i+1).padStart(2,'0');
  prev.disabled=i===0 && current===0;
  next.disabled=i===11 && current>=duration;
  bars.forEach((bar,n)=>{
    const button=/** @type {HTMLButtonElement} */(bar.parentElement);
    if(i===n)button.setAttribute('aria-current','step');
    else button.removeAttribute('aria-current');
  });
  if(i>=10){
    const step=chapters[i],en=document.documentElement.lang==='en';
    el('status').textContent=chapterNames[en?'en':'ru'][i];
    el('headline').innerHTML=step[en?5:3];
    el('summary').textContent=step[en?6:4];
  }
  el('find').hidden=i!==11;
  el('notice').style.display=i===11?'block':'none';
}
function controls(){
  const end=current===duration;
  const key=playing?'pause':end?'replay':'resume';
  const home=!playing&&current<.05;
  el('scroll').hidden=!home;
  control.hidden=home;
  el('watch').style.visibility=playing||current>.05?'hidden':'inherit';
  if(key!==icon){
    icon=key;
    control.dataset.icon=playing?'pause':end?'again':'start';
    const text=control.querySelector('span');
    if(text)text.textContent=t('story.'+key);
    control.setAttribute('aria-label',t('story.'+key));
  }
  prev.disabled=current<=0;
  next.disabled=end;
}
function language(lang=''){
  applyLang(lang||undefined);
  for(const id of ['prev','next','close','menu','scroll'])el(id).setAttribute('aria-label',t('story.'+id));
  const names=chapterNames[document.documentElement.lang==='en'?'en':'ru'];
  bars.forEach((bar,n)=>bar.parentElement?.setAttribute('aria-label',names[n]));
  phase=-1;
  icon='';active=-1;requestDraw();
}

/** @param {number} time */
function draw(time){
  let j=0;
  while(j+1<steps.length&&steps[j+1][0]<=time)j++;
  const s=steps[j],i=s[2],f=motion.matches?s[1]:time;
  if(active!==i)labels(i);
  controls();
  const ru=document.documentElement.lang==='ru';
  const mapAlpha=ease(f,31.05,32.62)*(1-ease(f,34.93,36.43));
  const end=ease(f,82,83.13),final=ease(f,85.79,86.74);
  const strip=ease(f,2.1,2.75)*(1-end);
  story.classList.toggle('dark',f>82.55);
  story.classList.toggle('voyage',f>31.8&&f<35.8);
  show(el('port'),end===1?0:1);
  show(container,cargo&&mapAlpha<1?1-end:0);
  container.classList.toggle('hanging',f<1.5);
  if(mapAlpha<1&&end<1)cargo?.(f,motion.matches?0:clock);
  if(map){
    map.setState(mapAlpha,'sea',clamp((f-31.16)/5.13));
    if(mapAlpha>0)map.render(0);
  }else{
    if(mapAlpha>0)chart.style.background='url(/demos/emex1/assets/map.webp) center / cover';
    show(chart,mapAlpha);
  }
  show(handoff,final===1?0:end);
  show(receipt,final);
  if(end>0){
    handoff.style.transform='scale('+(motion.matches?1:1+.143*ease(f,82,86.74))+')';
    receipt.style.transform='scale('+(motion.matches?1:1+.108*(1-ease(f,85.79,90)))+')';
  }
  show(el('shade'),Math.max(mapAlpha,end*.48,strip*.27));
  const lead=1-ease(f,.6,2.44);
  show(intro,lead);
  intro.style.transform='translate3d('+(-9*(1-lead))+'vw,'+(portrait.matches?'0':'-50%')+',0)';
  const appear=ease(f,s[0],s[0]+.6);
  const leave=i===10?ease(f,85.72,86.24):0;
  show(caption,i<10?0:appear*(1-leave));
  caption.style.transform='translate3d(0,calc('+(portrait.matches?'0%':'-50%')+' + '+(27*(1-appear-leave))+'px),0)';
  show(panel,strip);
  panel.style.transform=strip===1?'none':'translateY('+(100*(1-strip))+'%)';
  story.classList.toggle('working',strip>.55);
  if(j!==phase){
    phase=j;
    el('action').innerHTML=s[ru?3:5];
    el('explanation').textContent=s[ru?4:6];
    el('operation').textContent=(ru?'Этап ':'Stage ')+String(j).padStart(2,'0')+' / 24';
    el('jumpBack').setAttribute('aria-label',ru?'Предыдущая операция':'Previous operation');
    el('jumpAhead').setAttribute('aria-label',ru?'Следующая операция':'Next operation');
  }
  if(strip>0){
    const a=steps[j+1]?.[0]??duration;
    const opacity=motion.matches?1:.24+.76*Math.min(ease(time,s[0],s[0]+.22),1-ease(time,a-.22,a));
    el('event').style.opacity=String(opacity);
    el('event').style.transform='translateX('+((time-s[0]<.22?1:-1)*(1-opacity)*21)+'px)';
    const m=motionAt(f),lift=i===3||i===5||i===1;
    const num=lift?Math.max(0,m.carry-.033):i===2?m.forkY:i===7?m.fork2Y:i===8?m.packageY:0;
    el('gaugeTitle').textContent=lift?(ru?'Высота груза':'Load height'):i===8?(ru?'Высота коробки':'Box height'):i===2||i===7?(ru?'Уровень вил':'Fork height'):i===9?(ru?'Доставка':'Delivery'):(ru?'Контейнер':'Container');
    el('gauge').textContent=lift||num>0?num.toFixed(2).replace('.',ru?',':'.')+(ru?' м':' m'):i===9?'EMEX':'EMXU 204621';
    el('lock').textContent=lift?(m.lock>.95?(ru?'Замки закрыты':'Locked'):m.lock<.05?(ru?'Замки открыты':'Released'):(ru?'Фиксация':'Turning')):chapterNames[ru?'ru':'en'][i];
    el('lock').classList.toggle('secured',lift&&m.lock>.95);
    panel.classList.toggle('hoist',lift);
    if(lift){
      const cx=36-9*m.trolley,base=91-5.17*m.carry,hook=base-14-5.17*m.rise;
      el('diagramCart').setAttribute('transform','translate('+cx+' 0)');
      el('diagramCable').setAttribute('d','M-6 27V'+hook+'M6 27V'+hook);
      el('diagramHook').setAttribute('y',String(hook-2));
      el('diagramBox').setAttribute('transform','translate('+(cx-9*m.lag)+' '+base+')');
    }
  }
  for(let n=0;n<bars.length;n++){
    const start=chapters[n][0],stop=chapters[n+1]?.[0]??duration;
    bars[n].style.transform='scaleX('+(n<i?1:n>i?0:.1+.9*clamp((time-start)/(stop-start)))+')';
  }
}

function sync(){
  expected=Math.round(extent*current/duration);
  window.scrollTo(0,expected);
}
function resize(){
  extent=Math.max(1,document.documentElement.scrollHeight-innerHeight);
  expected=Math.round(extent*target/duration);
  window.scrollTo(0,expected);requestDraw();
}
function requestDraw(){
  dirty=true;
  if(!raf&&!document.hidden)raf=requestAnimationFrame(frame);
}
/** @param {number} stamp */
function frame(stamp){
  raf=0;
  if(document.hidden||dialog.open||story.classList.contains('video-mode'))return;
  const dt=last?Math.min((stamp-last)/1000,.08):1/60;
  last=stamp;
  if(playing){
    current=target=Math.min(duration,current+dt);
    if(current===duration)playing=false;
    sync();dirty=true;
  }else if(seek){
    seek.elapsed+=dt;
    const k=motion.matches?1:ease(seek.elapsed,0,seek.length);
    current=seek.from+(target-seek.from)*k;
    if(k===1){current=target;seek=null;}
    dirty=true;
  }else if(current!==target){
    // Frame-rate independent exponential response for wheels and touch.
    const delta=target-current;
    current=motion.matches||Math.abs(delta)<.001?target:current+delta*(-Math.expm1(-dt*8));
    dirty=true;
  }
  if(!motion.matches&&(playing||current===0))clock+=dt;
  if(dirty){draw(current);dirty=false;}
  else if(current===0)cargo?.(current,clock);
  if(playing||current!==target||(cargo&&!motion.matches&&current===0))raf=requestAnimationFrame(frame);
}
function pause(){
  if(playing){playing=false;target=current;sync();requestDraw();}
}
function toggle(){
  if(playing){pause();return;}
  seek=null;
  if(current>=duration)current=0;
  last=0;playing=true;requestDraw();
}
/** @param {number} n */
function go(n){jump(stops[Math.min(stops.length-1,Math.max(0,n))]);}
/** @param {number} dest */
function jump(dest){
  pause();dialog.close();
  const distance=Math.abs(dest-current);
  seek=null;
  if(distance>.01&&!motion.matches){
    if(Math.abs(chapter(dest)-chapter(current))>1){
      story.animate([{opacity:.35},{opacity:1}],{duration:420,easing:'ease-out'});
      current=dest;
    }else{
      seek={from:current,elapsed:0,length:Math.min(2.25,.45+.16*distance)};
    }
  }
  target=dest;
  expected=Math.round(extent*dest/duration);
  window.scrollTo(0,expected);requestDraw();
}
/** @param {number} direction */
function step(direction){
  const n=chapter(playing?current:target);
  go(n+direction);
}
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>go(Number(b.getAttribute('data-go')))));
document.querySelectorAll('[data-lang-btn]').forEach(b=>b.addEventListener('click',()=>language(b.getAttribute('data-lang-btn')||'ru')));
el('jumpAhead').onclick=()=>jump(steps[Math.min(steps.length-1,phase+1)][1]);
el('jumpBack').onclick=()=>jump(steps[Math.max(0,phase-1)][1]);
el('watch').onclick=toggle;
control.onclick=toggle;
prev.onclick=()=>step(-1);
next.onclick=el('scroll').onclick=()=>step(1);
function about(){pause();dialog.showModal();dialog.scrollTop=0;}
el('menu').onclick=about;
document.querySelector('.about')?.addEventListener('click',about);
el('close').onclick=()=>dialog.close();
dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
dialog.addEventListener('close',()=>{last=0;requestDraw();});
window.addEventListener('scroll',()=>{
  if(Math.abs(scrollY-expected)<1||dialog.open)return;
  seek=null;playing=false;target=duration*clamp(scrollY/extent);
  expected=-1;requestDraw();
},{passive:true});
for(const event of ['wheel','touchmove'])window.addEventListener(event,pause,{passive:true});
window.addEventListener('resize',resize);
motion.addEventListener('change',requestDraw);
document.addEventListener('visibilitychange',()=>{last=0;requestDraw();});
window.addEventListener('keydown',event=>{
  if(story.classList.contains('video-mode')||dialog.open||event.altKey||event.ctrlKey||event.metaKey)return;
  switch(event.key){
    case 'ArrowRight':case 'PageDown':step(1);break;
    case 'ArrowLeft':case 'PageUp':step(-1);break;
    case 'Home':go(0);break;
    case 'End':go(11);break;
    case ' ':
      if(event.target instanceof HTMLElement&&event.target.closest('button,a'))return;
      toggle();break;
    default:return;
  }
  event.preventDefault();
});
language();resize();
async function init(){
  await Promise.allSettled([document.fonts.load('900 40px Onest','EMEX'),document.fonts.ready]);
  try{cargo=freight(container);}catch(error){console.warn('Using MP4 playback',error);fallback();}
  requestDraw();
  requestAnimationFrame(()=>{
    try{if(cargo)map=initMap(chart);}catch(error){console.warn('Using sea view',error);}
    requestDraw();
  });
}
void init();
