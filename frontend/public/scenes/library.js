import {drawCompanions} from './companions.js';
import {box,oval} from './geometry.js';
import {decorateRoom} from './room-objects.js';
const colors=['#743f43','#304e3c','#49586b','#9e7850','#766048','#aaa080'];
export function model({garden,season,lamp,poses,catCoat,keyboardCat,windowBird,letter,level,eventColor,windowColor,layout,chapter,hidden,fire,windowOpen,coffee}){
 const faces=[],b=(...a)=>box(faces,...a),o=(...a)=>oval(faces,...a);
 b(0,-.36,0,10,.36,7,garden?'#66724b':'#775340');
 if(garden){
 const leaf={Winter:'#929e8a',Autumn:'#a65331',Spring:'#b88c85',Summer:'#658452'}[season];
 for(let i=0;i<Math.min(6,level+1);i++){const x=-3.8+i*1.4;b(x,0,-2,.25,1.55,.25,'#634938');o(x,2,-2,.95,1.35,.85,leaf);}
 o(1.9,.04,.4,1.6,.12,1,'#728f92');b(-2,.6,.3,2,.15,.65,'#896845');for(const x of [-2.7,-1.3])b(x,0,.3,.15,.6,.45,'#614634');
 }else{
 if(eventColor){
   b(1.6,2.94,-3.06,3.1,.08,.13,eventColor);
   for(let i=0;i<7;i++)o(.3+i*.43,2.84+(i%2)*.04,-2.97,.13,.12,.08,eventColor);
 }
 for(let i=0;i<14;i++)b(0,0,-3.3+i*.51,9.95,.05,.48,i%3?'#816344':'#71563e');
 b(0,0,-3.37,10,4.15,.15,'#354b3f');b(-4.94,0,0,.14,4.15,7,'#3e5142');
 b(1.9,.95,-3.23,3.6,2.95,.13,chapter===6?'#566784':windowColor||'#93a9a1','Window');
 for(const x of [.15,1.36,2.57,3.68])b(x,.94,-3.12,.09,2.98,.12,'#725641','Window');
 b(1.9,2.48,-3.1,3.6,.09,.12,'#725641','Window');
 for(const x of [-4.65,-.72])b(x,0,-2.91,.15,4,.7,'#604534','Books');
 for(let j=0;j<4;j++){b(-2.7,.18+j*.94,-2.9,4,.13,.75,'#936f49','Books');for(let i=0;i<15;i++)b(-4.46+i*.248,.31+j*.94,-2.87,.19,.4+((i*7+j)%5)*.08,.47,colors[(i*7+j)%6],'Books');}
 b(.25,.08,.65,5.9,.05,3.2,'#783e42');b(.25,.135,.65,5.6,.02,2.95,'#ac855a');b(.25,.16,.65,5.38,.02,2.72,'#714044');
 const dx=layout==='Window side'?1.25:0;
 b(dx,1.25,0,4.45,.2,1.65,'#906c4c','Journal');for(const x of [-1.95,1.95])for(const z of [-.62,.62])b(dx+x,.1,z,.16,1.15,.16,'#644a38');
 b(dx,1.46,0,.96,.05,.69,'#dad1ab','Journal');b(dx,1.5,0,.025,.02,.68,'#987b55','Journal');
 if(letter){
   b(dx+.9,1.46,.53,.53,.033,.32,'#d4b98a','Sealed letter');
   o(dx+.9,1.503,.53,.055,.019,.051,'#884e40','Sealed letter');
 }
 o(dx-1.57,1.54,-.1,.32,.08,.32,'#a58251','Desk lamp');b(dx-1.57,1.55,-.1,.08,.7,.08,'#b79058','Desk lamp');o(dx-1.57,2.27,-.1,.48,.25,.36,lamp?'#e2c276':'#526852','Desk lamp');
 b(dx+1.55,1.46,-.2,.65,.53,.12,'#e5d4b4','Calendar');o(3.7,1.85,-1.7,.66,.66,.66,'#6c8e76','Globe');b(3.7,0,-1.7,.15,1.26,.15,'#b39158','Globe');
 b(-.1,.67,1.5,1.15,.3,.95,'#7a4441');b(-.1,.7,1.92,1.15,1.17,.16,'#834b48');for(const x of [-.51,.31])b(x,.15,1.53,.13,.54,.13,'#684d3d');
 decorateRoom(faces,{chapter,layout,lamp,fire,windowOpen,coffee});
 }
 drawCompanions(faces,{hidden,poses,catCoat,garden,keyboardCat,windowBird});
 return faces;
}
