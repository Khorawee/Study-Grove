import {box,oval} from './geometry.js';

const colors={
 'Charcoal cat':{body:'#484b43',chest:'#93897a',accent:'#2e322b'},
 'Orange tabby':{body:'#bc8553',chest:'#e3c6a2',accent:'#875c3f'},
 'Tuxedo cat':{body:'#3c4140',chest:'#c9c9b1',accent:'#242827'}
};

export function drawCompanions(scene,{hidden,poses,catCoat,garden,keyboardCat=false,windowBird=false}){
 const b=(...args)=>box(scene,...args);
 const o=(...args)=>oval(scene,...args);
 function animal(tag,x,y,z,size,palette){
   if(hidden.includes(tag))return;
   const {move,pose,progress}=poses[tag];
   const pulse=Math.sin(progress*Math.PI);
   const sleeping=pose==='Sleep';
   const seated=pose==='Sit'||sleeping;
   const long=move==='Stretch'?1+.28*pulse:1;
   const bounce=move==='Play'?pulse*.35:0;
   const base=y+bounce;
   const torsoHeight=sleeping?.22:.4;
   const headHeight=sleeping?.27:seated?.53:.79;
   const legHeight=sleeping?.13:.28;
   const part=(px,py,pz,rx,ry,rz,color)=>o(x+px*size,base+py*size,z+pz*size,rx*size,ry*size,rz*size,color,tag);
   part(0,torsoHeight,0,.57*long,.32,.3,palette.body);
   part(.4,headHeight,0,.29,.27,.26,palette.body);
   part(.57,headHeight-.08,0,.19,.16,.18,palette.chest);
   part(.68,headHeight-.05,0,.06,.055,.085,'#2b2824');
   for(const side of [-1,1]){
     if(tag==='Dog')part(.35,headHeight+.08,side*.24,.11,.25,.095,palette.accent);
     else part(.31,headHeight+.25,side*.16,.085,.145,.072,palette.accent);
     const eye=side*.19;
     part(.52,headHeight+.05,eye,.04,sleeping?.012:.043,.038,'#262725');
     for(const leg of [-.31,.29]){
       const up=move==='Give paw'&&leg>0&&side>0?.26*pulse:0;
       b(x+(leg+(up?.12:0))*size,base+up*size,z+side*.16*size,.145*size,legHeight*size,.14*size,palette.body,tag);
     }
   }
   const wag=move==='Pet'||move==='Play'?Math.sin(progress*Math.PI*6)*.23:0;
   for(let i=0;i<4;i++)part(-.49-i*.075,torsoHeight+i*.075,wag*i/3,.094,.11,.074,palette.accent);
 }
 animal('Dog',2.7,.1,1.7,1.12,{body:'#b98d53',chest:'#d5ae75',accent:'#9b6f3e'});
 animal('Cat',keyboardCat?.48:-2.7,keyboardCat?1.5:.1,keyboardCat?-.27:1.55,.82,colors[catCoat]??colors['Charcoal cat']);
 if(hidden.includes('Bird'))return;
 const {move,progress}=poses.Bird;
 const lift=move==='Fly'?Math.sin(progress*Math.PI):0;
 const hop=move==='Hop'?Math.sin(progress*Math.PI)*.26:0;
 const perchX=garden?-1.54:windowBird?2.25:1.55;
 const x=perchX+Math.sin(progress*Math.PI*2)*lift*.75;
 const z=garden?.34:windowBird?-2.91:-.2;
 const y=(garden?1.17:windowBird?1.11:1.98)+lift*1.2+hop;
 o(x,y,z,.2,.14,.12,'#937957','Bird');
 o(x+.13,y+.12,z,.109,.113,.1,'#b29361','Bird');
 b(x+.22,y+.08,z,.13,.05,.05,'#d4a45a','Bird');
 o(x+.193,y+.152,z+.068,.025,.025,.017,'#242820','Bird');
 o(x-.21,y-.04,z,.14,.045,.07,'#805d48','Bird');
 if(lift)for(const side of [-1,1]){
   const flap=Math.sin(progress*Math.PI*10)*.15;
   o(x-.09,y+.03+flap,z+side*.18,.19,.04,.2,'#aa8864','Bird');
 }
}
