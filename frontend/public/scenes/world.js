import {sceneDiscovery} from './scene-discovery.js';
import {companionMoves,companionState,defaults} from './companion-state.js';
import {sceneEnvironment} from './environment.js';
import {monthlyEvent} from '../features/monthly-events.js';
import {el,button,select,field,link,dayIn,dialog} from '../ui.js';
import {pref,setting,totals,state,rows} from '../data.js';
import {model} from './library.js';
import {paint,hit} from './geometry.js';
import {season} from '../features/home.js';
const chapters=['The Entrance','The Study Desk','The Grand Library','The Workshop','The Observatory','The Secret Garden','The Night Library'];
export function world(page,initialChapter){
 const stage=el('canvas',{'aria-label':'Rotatable three-dimensional study diorama. Object controls follow the scene.'});
 const environment=sceneEnvironment(stage,season(),render);
 const cap=el('h3'),note=el('output',{'aria-live':'polite'});
 const menu=el('div',{class:'companion-menu actions','aria-label':'Companion actions'});
 const letterButton=button('Sealed letter',()=>act('Sealed letter'));
 const animals=companionState();
 const motion=()=>!matchMedia('(prefers-reduced-motion:reduce)').matches
   &&pref('Motion','Standard')!=='Reduced'&&pref('Animal animation','On')==='On';
 let settledTime=0,keyboardCat=false,windowBird=false;
 const discoveries=()=>pref('Scene discoveries','On')==='On';
 let index=initialChapter??(page==='grove'?5:page==='tour'?0:1),yaw=.37,zoom=1,lamp=pref('Lamp','On')==='On',faces=[],drag=null,moved=false,raf=0,alive=true;
 let windowOpen=false,fire=true,coffee='Ivory';
 const event=monthlyEvent(dayIn(pref('Timezone','Asia/Bangkok')),pref('Seasonal events','On')==='On');
 const level=1+Math.floor(totals().xp/100);
 function render(){if(!stage.isConnected)return;const w=stage.clientWidth,h=stage.clientHeight;stage.width=Math.round(w*environment.ratio());stage.height=Math.round(h*environment.ratio());
 faces=paint(stage,model({garden:index===5,season:season(),lamp,poses:animals.at(settledTime||performance.now()),catCoat:pref('Cat coat','Charcoal cat'),keyboardCat,windowBird,letter:discoveries()&&index===1,level,eventColor:event?.color,windowColor:environment.lighting().horizon,layout:pref('Desk placement','Center'),chapter:index,hidden:['Dog','Cat','Bird'].filter(x=>pref(x,'Visible')==='Hidden'),windowOpen,fire,coffee}),yaw,zoom,environment.lighting().light);}
 function animate(now){
   if(!alive)return;
   render();
   raf=animals.active(now)?requestAnimationFrame(animate):0;
 }
 function companion(tag,move){
   const now=performance.now();
   if(!animals.start(tag,move,now))return;
   settledTime=motion()?0:now+950;
   const label=pref(tag+' name','').trim()||('Your '+tag.toLowerCase());
   note.textContent=label+' '+companionMoves[tag][move]+'.';
   if(tag==='Cat'&&move==='Sleep'&&index===3&&discoveries())keyboardCat=true;
   if(tag==='Cat'&&move!=='Sleep')keyboardCat=false;
   if(keyboardCat)note.textContent=label+' is asleep on the scene keyboard.';
   if(motion()&&!raf)raf=requestAnimationFrame(animate);
   else render();
 }
 function act(tag){
   if(!tag)return;
   if(Object.hasOwn(companionMoves,tag)){
     menu.replaceChildren(...Object.keys(companionMoves[tag]).map(move=>button(move,()=>companion(tag,move))));
     companion(tag,defaults[tag]);}else if(tag==='Desk lamp'){lamp=!lamp;render();setting('Lamp',lamp?'On':'Off');}
  else if(tag==='Window'){
   windowOpen=!windowOpen;
   windowBird=windowOpen&&discoveries()&&pref('Bird','Visible')!=='Hidden';
   note.textContent=windowBird?'A bird lands on the open window.':windowOpen?'Window opened.':'Window closed.';
   render();
 }
 else if(tag==='Fireplace'){fire=!fire;note.textContent=fire?'Fireplace lit.':'Fireplace extinguished.';render();}
 else if(tag==='Coffee cup'){coffee=coffee==='Ivory'?'Burgundy':'Ivory';note.textContent=coffee+' cup selected.';render();}
 else if(tag==='Entrance'){change(1);}
 else if(tag==='Sealed letter'){
   if(sceneDiscovery(environment.stage,'letter-glow',discoveries())){
     dialog('A letter on the desk',el('p',{},'To the next reader: Keep a page for the questions that make you curious. One of them will lead you into a room you have never seen.'));
   }
 }
 else location.hash='/'+({Books:'books',Calendar:'calendar',Journal:'journal',Globe:'globe',Hourglass:'focus',Laptop:'projects',Vinyl:'sound','Secret bookshelf':'secret'}[tag]||'home');
 }
 stage.onpointerdown=e=>{drag=[e.clientX,e.clientY];moved=false;stage.setPointerCapture(e.pointerId);};
 stage.onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag[0];if(Math.abs(dx)>2||moved){moved=true;yaw+=dx*.009;drag=[e.clientX,e.clientY];render();}};
 stage.onpointercancel=()=>drag=null;
 stage.onpointerup=e=>{if(!moved){const rect=stage.getBoundingClientRect();act(hit(faces,(e.clientX-rect.left)*stage.width/rect.width,(e.clientY-rect.top)*stage.height/rect.height));}drag=null;};
 const choose=select(chapters,chapters[index],v=>change(chapters.indexOf(v)));
  function showDiscovery(){
   if(index===5&&['Night','Sunset'].includes(environment.phase()))sceneDiscovery(environment.stage,'fireflies',discoveries());
   if(index===6)sceneDiscovery(environment.stage,'shooting-star',discoveries());
 }
 function change(i){
   if(index===i)return;
   index=i;keyboardCat=false;windowBird=false;choose.value=chapters[i];
   cap.textContent=chapters[i];letterButton.hidden=i!==1||!discoveries();yaw=.37+i*.055;showDiscovery();render();
 }
 queueMicrotask(()=>{
   const taskIds=new Set(rows('quest').map(row=>row.id));
   const earned=state.ledger.findLast(entry=>taskIds.has(entry.event)&&Date.now()-Date.parse(entry.created)<120000);
   if(earned&&discoveries()&&pref('Dog','Visible')!=='Hidden'
     &&sceneDiscovery(environment.stage,'quest-glow',true))companion('Dog','Pet');
   showDiscovery();
 });
 cap.textContent=chapters[index];letterButton.hidden=index!==1||!discoveries();
 const wrap=el('div',{class:'panel stack'},el('div',{class:'panel-head'},cap,choose),environment.stage,el('div',{class:'actions'},button('Rotate left',()=>{yaw-=.2;render();}),button('Rotate right',()=>{yaw+=.2;render();}),button('Zoom in',()=>{zoom=Math.min(1.7,zoom+.1);render();}),button('Zoom out',()=>{zoom=Math.max(.65,zoom-.1);render();})),el('div',{class:'actions'},['Desk lamp','Window','Hourglass','Books','Laptop','Globe','Journal','Calendar','Vinyl','Coffee cup','Fireplace','Secret bookshelf','Dog','Cat','Bird'].filter(x=>pref(x,'Visible')!=='Hidden').map(t=>button(pref(t+' name','').trim()||t,()=>act(t))),letterButton),menu,note);
 if(page==='room')wrap.append(field('Desk placement',select(['Center','Window side'],pref('Desk placement','Center'),v=>setting('Desk placement',v))));
 if(page==='grove')wrap.append(el('p',{class:'muted'},'Growth level '+level+' · '+totals().xp+' XP'));
 if(page==='tour'){const walk=el('div',{class:'walk',tabindex:0,'aria-label':'Scroll through library chapters'},chapters.map((c,i)=>el('section',{},el('small',{},'Chapter '+(i+1)),el('h3',{},c))));walk.onscroll=()=>change(Math.min(6,Math.round(walk.scrollTop/walk.clientHeight)));wrap.append(walk,link('Return to dashboard','home','quiet'));}
 const obs=new ResizeObserver(render);obs.observe(stage);window.addEventListener('grove-leave',()=>{alive=false;obs.disconnect();cancelAnimationFrame(raf);},{once:true});return wrap;
}
