import {el,field,select} from '../ui.js';
import {rows,state} from '../data.js';
import {difficulties,questDetails,questModes,questProgress,questTypes,validateQuest} from './quest-data.js';

export function questFields(data){
 const quest=questDetails(data.detail||'')||{
   type:questTypes.includes(data.status)?data.status:'Daily',description:data.detail||'',mode:'Manual',
   category:'',difficulty:'Normal',taskId:'',target:1
 };
 const description=el('textarea',{maxlength:4000},quest.description);
 const type=select(questTypes,quest.type);
 const difficulty=select(difficulties,quest.difficulty);
 const category=el('input',{maxlength:80,value:quest.category});
 const mode=select(questModes,quest.mode);
 const tasks=rows('task');
 const task=el('select',{},el('option',{value:''},'No linked task'),
   tasks.map(row=>el('option',{value:row.id},row.title)));
 task.value=tasks.some(row=>row.id===quest.taskId)?quest.taskId:'';
 const target=el('input',{type:'number',min:1,max:10000,step:1,
   value:quest.mode==='Focus minutes'?quest.target:30,required:true});
 function update(){
   task.required=mode.value==='Task completion';
   task.disabled=mode.value==='Manual';
   target.disabled=mode.value!=='Focus minutes';
 }
 mode.onchange=update;update();
 return {
   fields:el('div',{class:'grid'},field('Description',description),field('Quest type',type),
     field('Difficulty',difficulty),field('Category',category),field('Progress source',mode),
     field('Related task',task),field('Focus minutes target',target)),
   read(){
     const detail=JSON.stringify({quest:1,type:type.value,description:description.value,category:category.value,
       difficulty:difficulty.value,mode:mode.value,taskId:task.disabled?'':task.value,target:target.disabled?1:target.valueAsNumber});
     validateQuest(detail);
     return detail;
   }
 };
}

export function questSummary(row){
 const quest=questDetails(row.detail);
 if(!quest)return null;
 const task=rows('task').find(record=>record.id===quest.taskId);
 const progress=questProgress(row,task,state.sessions??[]);
 return el('div',{class:'stack'},el('p',{},quest.description),
   el('small',{},[quest.type,quest.difficulty,quest.category,row.status].filter(Boolean).join(' · ')),
   el('p',{},'Progress '+Math.min(progress,quest.target)+' / '+quest.target+
     (quest.mode==='Focus minutes'?' minutes':'')+' · Reward 25 XP and 5 Grove Coins'),
   quest.taskId?el('small',{},task?'Related task: '+task.title:'Related task is unavailable.'):null);
}
