import {box, oval} from './geometry.js';

export function decorateRoom(scene,{chapter,layout,lamp,fire,windowOpen,coffee}){
 const b=(...args)=>box(scene,...args);
 const o=(...args)=>oval(scene,...args);
 const x=layout==='Window side'?1.25:0;

 if(chapter===0){
   b(3.35,0,-2.7,1.65,3.2,.27,'#50362c','Entrance');
   b(3.35,.12,-2.53,1.43,2.98,.1,'#775443','Entrance');
   o(3.81,1.48,-2.41,.09,.09,.075,'#bc9759','Entrance');
 }
 if(windowOpen){
   b(.17,.96,-2.81,.09,2.86,.53,'#9a7655','Window');
   b(3.71,.96,-2.81,.09,2.86,.53,'#9a7655','Window');
 }
 b(x+.43,1.46,-.35,.9,.055,.56,'#434843','Laptop');
 b(x+.43,1.5,-.63,.9,.52,.055,chapter===3?'#9fb9aa':'#62796a','Laptop');
 b(x+.43,1.56,-.594,.78,.35,.01,'#213c36','Laptop');
 for(let i=0;i<3;i++)b(x+.36,1.63+i*.075,-.584,.36+i*.045,.014,.01,'#92a77c','Laptop');

 const cup=coffee==='Burgundy'?'#8d4e50':'#ded1a9';
 o(x+1.69,1.5,.61,.22,.035,.18,'#c9b789','Coffee cup');
 o(x+1.69,1.6,.61,.13,.125,.12,cup,'Coffee cup');
 o(x+1.69,1.704,.61,.095,.017,.09,'#4d3227','Coffee cup');
 o(x+1.83,1.61,.61,.045,.064,.05,cup,'Coffee cup');

 o(x-1.08,1.5,.56,.17,.044,.16,'#a4824c','Hourglass');
 o(x-1.08,1.87,.56,.17,.04,.16,'#a4824c','Hourglass');
 o(x-1.08,1.61,.56,.125,.11,.115,'#b5a984','Hourglass');
 o(x-1.08,1.77,.56,.125,.11,.115,'#c3b388','Hourglass');

 b(-3.88,0,-1.8,.96,.89,.74,'#70523e','Vinyl');
 b(-3.88,.89,-1.8,.88,.11,.66,'#443630','Vinyl');
 o(-3.88,1.014,-1.8,.29,.024,.25,'#2d302e','Vinyl');
 o(-3.88,1.037,-1.8,.072,.008,.06,'#b4815d','Vinyl');

 const mantel=chapter===6?'#5d4940':'#786554';
 b(4.2,0,-2.88,1.34,1.45,.63,mantel,'Fireplace');
 b(4.2,.11,-2.52,.93,1.1,.1,'#282924','Fireplace');
 b(4.2,1.36,-2.72,1.51,.18,.89,'#94765a','Fireplace');
 if(fire){
   for(const [offset,height,color] of [[-.2,.28,'#c86c3f'],[.03,.42,'#dd9a53'],[.24,.23,'#a85339']]){
     o(4.2+offset,.12+height/2,-2.42,.13,height/2,.07,color,'Fireplace');
   }
 }
 b(-4.36,2.6,-2.47,.19,.72,.56,'#b28353','Secret bookshelf');

 if(chapter===3) {
   for(let i=0;i<4;i++)b(-3.7+i*.31,.07,-.62,.28,.43+i*.08,.46,'#847650','Laptop');
 }
 if(chapter===4){
   b(2.8,.05,-1.32,.12,1.48,.12,'#b49255','Globe');
   o(2.8,1.57,-1.32,.39,.17,.56,'#9f845c','Globe');
 }
 if(chapter===6){
   o(2.46,3.45,-3.02,.31,.32,.036,'#d1c79a','Window');
   for(let i=0;i<10;i++)o(.39+(i*19%29)*.1,1.3+(i*13%24)*.1,-3.015,.027,.027,.016,'#ddcfb3','Window');
 }
 if(!lamp&&chapter===6)for(const face of scene)face.shade*=.72;
}
