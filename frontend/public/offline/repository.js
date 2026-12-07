import {collectibleForQuest,eventDate} from '../features/monthly-events.js';
import {secretFor} from '../features/secret-data.js';
import {additionalAdmissionKinds,validateAdmissionRecord} from '../features/admissions-data.js';
import {validateSnippetMetadata} from '../features/snippet-data.js';
import { eligibleQuest, questDetails, validateQuest } from '../features/quest-data.js';
import { academicKinds, validateAcademic } from '../features/academic-data.js';
import { dateOnly, validateTaskDetails, nextTask } from '../features/task-details.js';
import { changeTimer } from '../features/timer-rules.js';

// Dedicated device workspace, independent of the local HTTP guest cookie.
const KEY='study-grove.portable.v1';
const fresh=()=>({records:[],versions:[],ledger:[],inventory:[],timer:null,sessions:[],prices:{'Antique lamp':10,'Botanical print':15,'Fern planter':20,'Reading chair':35}});
export async function deviceState(action){
 const read=()=>{const raw=localStorage.getItem(KEY);return raw?JSON.parse(raw):fresh();};
 if(!action)return read();
 if(!navigator.locks)throw Error('This browser lacks workspace write locking. Use Edge, Chrome, or the local server.');
 return navigator.locks.request(KEY,()=>{const data=read();update(data,action);localStorage.setItem(KEY,JSON.stringify(data));return data;});
}
function update(s,a,importing=false){
 const now=Date.now(),stamp=new Date(now).toISOString(),r=s.records.find(r=>r.id===a.id);
 if(['complete','delete'].includes(a.action)||(a.action==='save'&&a.id)){if(!r||r.revision!==a.revision)throw Error('Record changed. Reload before editing.');}
 if(a.action==='save'){
 if(typeof a.title!=='string'||!a.title.trim()||a.title.length>200||typeof a.detail!=='string'&&a.detail!==undefined||(a.detail||'').length>16000)throw Error('Invalid record.');
 if(a.kind==='quest'){
   const quest=validateQuest(a.detail||'');
   if(!importing&&quest?.taskId&&!s.records.some(row=>row.kind==='task'&&row.id===quest.taskId))throw Error('Related task unavailable.');
 }
 validateAdmissionRecord(a.kind,a.detail??'');
 if(academicKinds.includes(a.kind))validateAcademic(a.kind,a.detail);
 const day=a.day||'';if(day&&!dateOnly(day))throw Error('Invalid date.');
 const v={title:a.title.trim(),kind:a.kind,detail:a.detail||'',day,status:a.status||'Open',updated:stamp};
 if(a.kind==='snippet'&&a.snippetMetadata!==undefined)v.snippetMetadata=validateSnippetMetadata(a.snippetMetadata);
 if(a.kind==='task' && a.taskDetails!==undefined){
   v.taskDetails=validateTaskDetails(a.taskDetails,v.status);
   if(v.taskDetails.recurrence!=='None'&&!day)throw Error('Choose a scheduled date for a repeating task.');
 }
 if(r){if(r.kind==='snippet'&&r.detail!==v.detail)s.versions.unshift({id:r.id,detail:r.detail,revision:r.revision,updated:r.updated});Object.assign(r,v,{revision:r.revision+1});}
 else s.records.unshift({...v,id:crypto.randomUUID(),revision:1,created:stamp});
 }else if(a.action==='delete'){
   s.records=s.records.filter(x=>x!==r);s.versions=s.versions.filter(x=>x.id!==r.id);
   if(s.timer?.taskId===r.id)s.timer.taskId=null;
   for(const session of s.sessions||[])if(session.taskId===r.id)session.taskId=null;
 }
 else if(a.action==='complete'){
 if(r.kind==='quest'&&!s.ledger.some(entry=>entry.event===r.id)){
   const quest=validateQuest(r.detail);
   if(quest&&!eligibleQuest(r,s.records.find(row=>row.kind==='task'&&row.id===quest.taskId),s.sessions??[])){
     throw Error('Reach the quest target before claiming the reward.');
   }
 }
 const award={task:[10,2],quest:[25,5],book:[30,5],skill:[30,5],project:[150,20]}[r.kind];if(!award)throw Error('Invalid completion.');
 if(!s.ledger.some(e=>e.event===r.id)){
   s.ledger.push({event:r.id,xp:award[0],coins:award[1],created:stamp});
   if(r.kind==='quest'){
     const setting=name=>s.records.find(record=>record.kind==='setting'&&record.title===name)?.detail;
     const collectible=collectibleForQuest(r,questDetails(r.detail),
       eventDate(now,setting('Timezone')||'Asia/Bangkok'),setting('Seasonal events')!=='Off');
     if(collectible&&!s.inventory.includes(collectible))s.inventory.push(collectible);
   }
   const repeat=r.status!=='Completed'&&r.kind==='task'&&r.taskDetails?nextTask(r.day,r.taskDetails):null;
   if(repeat)update(s,{action:'save',title:r.title,kind:r.kind,detail:r.detail,...repeat});
 }
 Object.assign(r,{status:'Completed',revision:r.revision+1,updated:stamp});
 }else if(a.action==='discover-room'){
   const room=secretFor(a.room);
   if(!room)throw Error('Unknown secret room.');
   if(s.ledger.reduce((sum,entry)=>sum+entry.xp,0)<room.xp)throw Error('Reach the room XP requirement first.');
   if(!s.inventory.includes(room.collectible))s.inventory.push(room.collectible);
 }else if(a.action==='buy'){if(!Object.hasOwn(s.prices,a.item))throw Error('Unknown item.');if(s.inventory.includes(a.item))return;
 if(s.ledger.reduce((v,e)=>v+e.coins,0)<s.prices[a.item])throw Error('Earn more Grove Coins first.');s.inventory.push(a.item);s.ledger.push({event:'shop:'+a.item,xp:0,coins:-s.prices[a.item],created:stamp});}
 else if(a.action==='timer'){
   if(a.command==='start'&&a.taskId&&!s.records.some(r=>r.id===a.taskId&&r.kind==='task'))throw Error('Task unavailable.');
   const {timer,session}=changeTimer(s.timer,a,now);
   s.timer=timer;
   if(session){
     const id=crypto.randomUUID();
     (s.sessions??=[]).unshift({...session,id,finished:stamp});
     if(session.duration>=60000)s.ledger.push({event:'focus:'+session.duration+':'+id,xp:20,coins:4,created:stamp});
   }
 }else if(a.action==='import'){
 if(!Array.isArray(a.records)||a.records.length>500)throw Error('Invalid backup.');
 for(const row of a.records){if(!row||typeof row.id!=='string'||!['task','quest','book','skill','snippet','project','internship','university','scholarship','exam','note','memory','flashcard','event','interview','resource','setting'].concat(academicKinds,additionalAdmissionKinds).includes(row.kind))throw Error('Invalid record.');if(row.kind==='setting')continue;
 if(!s.records.some(r=>r.id===row.id)){update(s,{...row,id:undefined,action:'save'},true);s.records[0].id=row.id;}}
 }else throw Error('Unknown action.');
}
