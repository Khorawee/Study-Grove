import {el,button,link,say} from '../ui.js';
import {state,totals,mutate} from '../data.js';
import {paint,hit} from './geometry.js';
import {secretModel} from './secret-model.js';

let previousRoom;
export function secretChamber(room){
 if(totals().xp<room.xp)return el('section',{class:'panel stack'},
   el('p',{},'This room unlocks at '+room.xp+' XP.'),link('Return to the secret library','secret','btn'));
 const canvas=el('canvas',{'aria-label':room.name+' interactive three-dimensional scene'});
 const box=el('div',{class:'secret-chamber'},canvas);
 const scenes=secretModel(room);
 if(previousRoom!==room.id){
   box.classList.add('secret-opening');
   box.append(el('div',{class:'secret-doors','aria-hidden':'true'},el('i'),el('i')));
 }
 previousRoom=room.id;
 let yaw=.36,zoom=.88,faces=[];
 function draw(){
   const ratio=Math.min(devicePixelRatio,1.5);
   canvas.width=Math.max(1,Math.round(canvas.clientWidth*ratio));
   canvas.height=Math.max(1,Math.round(canvas.clientHeight*ratio));
   faces=paint(canvas,scenes,yaw,zoom);
 }
 async function discover(){
   try{
     await mutate({action:'discover-room',room:room.id});
     say(room.collectible+' added to your collection.');
   }catch(error){say(error.message);}
 }
 const found=state.inventory.includes(room.collectible);
 canvas.onclick=event=>{
   const rect=canvas.getBoundingClientRect();
   if(!found&&hit(faces,(event.clientX-rect.left)*canvas.width/rect.width,
     (event.clientY-rect.top)*canvas.height/rect.height)==='Room collectible')discover();
 };
 const observer=new ResizeObserver(draw);
 observer.observe(canvas);
 window.addEventListener('grove-leave',()=>{
   observer.disconnect();
   if(location.hash!=='#/secret/'+room.id)previousRoom=undefined;
 },{once:true});
 return el('section',{class:'panel stack'},el('p',{},room.description),box,
   el('div',{class:'actions'},button('Rotate left',()=>{yaw-=.24;draw();}),
     button('Rotate right',()=>{yaw+=.24;draw();}),
     button('Zoom in',()=>{zoom=Math.min(1.5,zoom+.12);draw();}),
     button('Zoom out',()=>{zoom=Math.max(.7,zoom-.12);draw();}),
     found?el('span',{},room.collectible+' in your collection'):button('Collect '+room.collectible,discover,'primary'),
     link('Return to the secret library','secret','btn')));
}
