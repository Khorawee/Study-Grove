const sections='.pagehead, .hero-copy > :is(.eyebrow,h1,p), .panel, .metric, .book, .sectionhead';
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const motionAllowed=()=>!reducedMotion.matches&&!document.documentElement.classList.contains('reduce');
const entranceAnimations=new Set();
let observer,hero,frame=0;

const progress=document.createElement('div');
progress.className='grove-scroll-progress';
progress.setAttribute('aria-hidden','true');
document.body.append(progress);

function animateScroll(){
 frame=0;
 if(!motionAllowed())return;
 const {scrollTop,scrollHeight,clientHeight}=document.scrollingElement;
 const distance=scrollHeight-clientHeight;
 progress.style.transform='scaleX('+(distance>0?Math.min(1,Math.max(0,scrollTop/distance)):0)+')';
 if(hero){
   const track=hero.parentElement;
   const travel=track.offsetHeight-hero.offsetHeight;
   const top=track.getBoundingClientRect().top-24;
   const depth=travel>0?Math.min(1,Math.max(0,-top/travel)):0;
   hero.style.setProperty('--scene-depth',depth.toFixed(3));
 }
}

function requestScrollFrame(){
 if(!frame&&motionAllowed())frame=requestAnimationFrame(animateScroll);
}

function stopEntrances(){
 observer?.disconnect();
 observer=undefined;
 for(const animation of entranceAnimations)animation.cancel();
 entranceAnimations.clear();
}

function reveal(element,delay=0){
 const animation=element.animate([
   {opacity:.22,translate:'0 28px'},
   {opacity:1,translate:'0 0'}
 ],{duration:490,delay,fill:'backwards',easing:'cubic-bezier(.18,.8,.24,1)'});
 entranceAnimations.add(animation);
 const remove=()=>entranceAnimations.delete(animation);
 animation.onfinish=remove;
 animation.oncancel=remove;
}

export function animateWorkspace(main,newPage){
 stopEntrances();
 hero=main.querySelector('.hero');
 if(hero)bindHeroPointer(hero);
 if(!motionAllowed())return;
 requestScrollFrame();
 const candidates=[...main.querySelectorAll(sections)].filter(node=>!node.parentElement.closest(sections));
 if('IntersectionObserver' in window){
   observer=new IntersectionObserver((entries,source)=>{
     if(source!==observer||!motionAllowed())return;
     let index=0;
     for(const entry of entries){
       if(!entry.isIntersecting||!entry.target.isConnected)continue;
       source.unobserve(entry.target);
       reveal(entry.target,Math.min(index++*45,135));
     }
   },{threshold:.05});
 }
 let index=0;
 for(const candidate of candidates){
   const {top,bottom}=candidate.getBoundingClientRect();
   if(top<window.innerHeight&&bottom>0){
     if(newPage)reveal(candidate,Math.min(index++*45,135));
   }else if(top>=window.innerHeight)observer?.observe(candidate);
 }
}

function bindHeroPointer(stage){
 const enter=stage.querySelector('.hero-enter');
 stage.addEventListener('pointermove',event=>{
   if(!motionAllowed()||event.pointerType!=='mouse')return;
   const bounds=stage.getBoundingClientRect();
   const button=enter?.contains(event.target)?enter.getBoundingClientRect():null;
   const x=(event.clientX-bounds.left)/bounds.width;
   const y=(event.clientY-bounds.top)/bounds.height;
   stage.style.setProperty('--light-x',x*100+'%');
   stage.style.setProperty('--light-y',y*100+'%');
   stage.style.setProperty('--camera-x',(x-.5)*25+'px');
   stage.style.setProperty('--camera-y',(y-.5)*17+'px');
   stage.classList.add('hero-pointer');
   if(button){
     enter.style.setProperty('--pull-x',(event.clientX-button.left-button.width/2)*.14+'px');
     enter.style.setProperty('--pull-y',(event.clientY-button.top-button.height/2)*.23+'px');
   }else{
     enter?.style.removeProperty('--pull-x');
     enter?.style.removeProperty('--pull-y');
   }
 },{passive:true});
 stage.addEventListener('pointerleave',()=>{
   stage.classList.remove('hero-pointer');
   for(const property of ['--camera-x','--camera-y'])stage.style.removeProperty(property);
   for(const property of ['--pull-x','--pull-y'])enter?.style.removeProperty(property);
 });
}

window.addEventListener('scroll',requestScrollFrame,{passive:true});
window.addEventListener('resize',requestScrollFrame);
reducedMotion.addEventListener('change',()=>{
 if(!motionAllowed())stopEntrances();
 requestScrollFrame();
});
