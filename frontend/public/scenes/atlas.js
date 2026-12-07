import {rows} from '../data.js';
import {documentedCampus} from '../features/admissions-data.js';
import {el,field,select} from '../ui.js';
// Country centers are coarse navigation anchors; campus coordinates require separate verification.
const centers={'United States':[39,-98],Singapore:[1.35,103.8],Taiwan:[23.7,121],Japan:[36,138],China:[35,104],Australia:[-25,134],'United Kingdom':[54,-2]};
export function atlas(){
 const canvas=el('canvas',{'aria-label':'Rotating globe with country-level target regions. Select a region using the list.'});
 let lon=100,lat=20,drag=null,zoom=1;
 const ctx=canvas.getContext('2d');
 const campuses=rows('university').map(documentedCampus).filter(Boolean);
 function draw(){
 canvas.width=Math.max(300,canvas.clientWidth);canvas.height=Math.max(240,canvas.clientHeight);const w=canvas.width,h=canvas.height,r=Math.min(w,h)*.39*zoom,rad=Math.PI/180;
 function proj(a,b){const v=a*rad,u=(b-lon)*rad,c=Math.cos(v),y=Math.sin(v),t=lat*rad;return [w/2+r*c*Math.sin(u),h/2-r*(y*Math.cos(t)-c*Math.cos(u)*Math.sin(t)),y*Math.sin(t)+c*Math.cos(u)*Math.cos(t)];}
 ctx.clearRect(0,0,w,h);const g=ctx.createRadialGradient(w/2-r*.4,h/2-r*.4,1,w/2,h/2,r);g.addColorStop(0,'#859880');g.addColorStop(1,'#254737');ctx.fillStyle=g;ctx.beginPath();ctx.arc(w/2,h/2,r,0,2*Math.PI);ctx.fill();ctx.lineWidth=1;ctx.strokeStyle='#c4ba8a88';
 function line(points){ctx.beginPath();let visible=false;for(const [a,b] of points){const [x,y,z]=proj(a,b);if(z>=0){if(visible)ctx.lineTo(x,y);else ctx.moveTo(x,y);}visible=z>=0;}ctx.stroke();}
 for(let a=-75;a<=75;a+=15)line(Array.from({length:181},(_,i)=>[a,i*2]));
 for(let b=0;b<360;b+=15)line(Array.from({length:91},(_,i)=>[i*2-90,b]));
 for(const [name,[a,b]] of Object.entries(centers)){const [x,y,z]=proj(a,b);if(z>0){ctx.fillStyle='#f4cf83';ctx.beginPath();ctx.arc(x,y,4,0,7);ctx.fill();ctx.fillStyle='#f5efdf';ctx.font='12px sans-serif';ctx.fillText(name,x+6,y-3);}}
 for(const campus of campuses){
   const [x,y,z]=proj(campus.latitude,campus.longitude);
   if(z<=0)continue;
   ctx.fillStyle='#e5a298';
   ctx.beginPath();ctx.arc(x,y,5,0,2*Math.PI);ctx.fill();
   ctx.fillStyle='#f5efdf';ctx.font='12px sans-serif';ctx.fillText(campus.title,x+7,y+12);
 }
 }
 const menu=select(Object.keys(centers),'China',v=>{[lat,lon]=centers[v];campusMenu.selectedIndex=0;draw();});
 const campusMenu=el('select',{},el('option',{value:''},'Choose a saved campus'),
   campuses.map((campus,i)=>el('option',{value:i},campus.title)));
 campusMenu.onchange=()=>{
   if(campusMenu.value==='')return;
   const campus=campuses[Number(campusMenu.value)];
   lat=campus.latitude;lon=campus.longitude;draw();
 };
 canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);};canvas.onpointerup=canvas.onpointercancel=()=>drag=null;canvas.onpointermove=e=>{if(!drag)return;lon-=(e.clientX-drag[0])*.55;lat=Math.max(-80,Math.min(80,lat+(e.clientY-drag[1])*.45));drag=[e.clientX,e.clientY];draw();};
 const z=el('input',{type:'range',min:65,max:120,value:100});z.oninput=()=>{zoom=z.value/100;draw();};
 const o=new ResizeObserver(draw);o.observe(canvas);window.addEventListener('grove-leave',()=>o.disconnect(),{once:true});return el('section',{class:'panel stack'},canvas,el('div',{class:'actions'},field('Target region',menu),campuses.length?field('Saved campus',campusMenu):null,field('Zoom',z)),el('small',{},'Gold markers show approximate country centers. Rose markers use campus coordinates from your university records with a source and verification date.'));
}
