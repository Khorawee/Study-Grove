import {box,oval} from './geometry.js';

export function secretModel(room){
 const faces=[];
 const b=(...args)=>box(faces,...args);
 const o=(...args)=>oval(faces,...args);
 const outdoor=room.id==='garden';
 for(let row=0;row<7;row++)for(let col=0;col<10;col++){
   b(col-4.5,-.32,row-3,1,.32,1,(row+col)%2?room.color:'#675744');
 }
 if(!outdoor){
   for(let row=0;row<4;row++){
     for(let col=0;col<10;col++)b(col-4.5,row*1.075,-3.42,1,1.075,.16,room.color);
     for(let col=0;col<7;col++)b(-4.92,row*1.075,col-3,.16,1.075,1,room.color);
   }
 }
 const shelf=(x,dark=false)=>{
   b(x-1.25,0,-2.73,.16,3.35,.7,'#604638');
   b(x+1.25,0,-2.73,.16,3.35,.7,'#604638');
   for(let tier=0;tier<4;tier++){
     b(x,.2+tier*.78,-2.73,2.5,.14,.7,'#866446');
     for(let book=0;book<10;book++){
       const color=(dark?['#595772','#66545e','#454e67']:['#966556','#52725d','#9d8053'])[book%3];
       b(x-1.1+book*.24,.34+tier*.78,-2.71,.19,.38+(book%4)*.06,.48,color,'Books');
     }
   }
 };
 const table=(x,z)=>{
   b(x,.92,z,2.5,.17,1.02,'#9c7954');
   for(const offset of [-.99,.99])b(x+offset,0,z,.18,.92,.68,'#664f40');
 };
 const planter=(x,z,scale)=>{
   o(x,.19,z,.22*scale,.28*scale,.22*scale,'#987054');
   b(x,.34,z,.06,.57*scale,.08,'#66804f');
   for(let leaf=0;leaf<4;leaf++)o(x+(leaf%2?.21:-.22)*scale,.45+.14*leaf*scale,z,
     .31*scale,.11*scale,.16*scale,['#789057','#91ac7c','#5c8053','#a5ae70'][leaf]);
 };
 const window=(color)=>{
   b(2,.74,-3.13,3.9,3.12,.12,color);
   for(const x of [.05,1.35,2.65,3.95])b(x,.74,-3,.075,3.12,.08,'#977f5c');
   b(2,2.14,-3,3.9,.075,.08,'#977f5c');
 };
 if(room.id==='rare-books'){
      shelf(-2.45);shelf(.4);table(-2.65,.55);
   o(-3.2,1.13,.52,.2,.04,.2,'#9f8453');
   b(-3.2,1.13,.52,.07,.72,.07,'#a28253');
   o(-3.2,1.88,.52,.34,.2,.34,'#d6ae6a');
   for(let i=0;i<4;i++)b(-.4,.07+i*.11,2.02,.91-i*.14,.1,.66,['#92604c','#536759','#936e48','#635768'][i],'Books');
 }else if(room.id==='observatory'){
   window('#28324d');
   for(let i=0;i<13;i++)o(.28+i*.27,.96+(i*7%14)*.18,-2.98,.024,.024,.018,'#e0d4a2');
   table(-2.8,-.45);
   b(2.14,0,-.63,.22,1.45,.23,'#947447');
   for(let i=0;i<12;i++)o(1.45+i*.13,1.2+i*.095,-.63,.24,.21,.21,'#877756');
   o(2.96,2.26,-.63,.28,.26,.26,'#94aaa5');
 }else if(room.id==='research'){
   table(2.57,-1.28);table(-2.43,-1.2);
   for(let i=0;i<5;i++){
     b(-2.4,.12+i*.48,-2.68,2.5,.42,.75,'#706454');
     b(-2.4,.25+i*.48,-2.26,.4,.07,.07,'#bda07b');
   }
   for(let i=0;i<4;i++)o(1.88+i*.43,1.27,-1.18,.13,.18+(i%2)*.11,.13,'#8caa9c');
 }else if(room.id==='botanical'){
   window('#a2bfb0');table(-2.4,-.95);
   for(let i=0;i<7;i++)planter(-3.7+(i%4)*2.22,-1.65+Math.floor(i/4)*2.55,.85+i%3*.3);
 }else if(room.id==='midnight'){
   shelf(-2.45,true);window('#222941');table(-.1,.5);
   o(2.62,3.03,-2.97,.34,.34,.04,'#ddd7b5');
   for(let i=0;i<8;i++)o(.24+i*.46,1.04+(i*7%10)*.24,-2.95,.02,.02,.013,'#e5d2b6');
 }else{
   for(let i=0;i<7;i++)planter(-4+i*1.32,-2.33,1.5+(i%3)*.28);
   o(1.65,.073,.17,1.49,.07,1.26,'#6e9499');
   b(-2.62,.51,.71,1.86,.16,.62,'#84644b');
   for(const x of [-3.35,-1.85])b(x,0,.71,.18,.52,.54,'#624c3b');
 }
 table(-.3,1.68);
 o(-.3,1.29,1.68,.18,.18,.18,'#ebbd77','Room collectible');
 o(-.3,1.29,1.68,.29,.025,.29,'#a38958','Room collectible');
 return faces;
}
