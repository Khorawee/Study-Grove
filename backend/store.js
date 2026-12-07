import {collectibleForQuest,eventDate} from '../frontend/public/features/monthly-events.js';
import {secretFor} from '../frontend/public/features/secret-data.js';
import {additionalAdmissionKinds,validateAdmissionRecord} from '../frontend/public/features/admissions-data.js';
import {validateSnippetMetadata} from '../frontend/public/features/snippet-data.js';
import { eligibleQuest, questDetails, validateQuest } from '../frontend/public/features/quest-data.js';
import { academicKinds, validateAcademic } from '../frontend/public/features/academic-data.js';
import { DatabaseSync } from 'node:sqlite';
import { randomUUID, randomBytes, createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dateOnly, validateTaskDetails, nextTask } from '../frontend/public/features/task-details.js';
import { changeTimer } from '../frontend/public/features/timer-rules.js';

export function reject(message, status = 400) { throw Object.assign(new Error(message), { status }); }
const kinds = new Set('task quest book skill snippet project internship university scholarship exam note memory flashcard setting event interview resource'.split(' ').concat(academicKinds,additionalAdmissionKinds));
const rewards = {task:[10,2], quest:[25,5], book:[30,5], skill:[30,5], project:[150,20]};
export const prices = {'Antique lamp':10,'Botanical print':15,'Fern planter':20,'Reading chair':35};
const digest = token => createHash('sha256').update(token).digest('hex');
export function openStore(path) {
 const db = new DatabaseSync(path);
 db.exec(readFileSync(new URL('../database/migrations/001_local.sql',import.meta.url),'utf8'));
 db.exec('BEGIN IMMEDIATE');
 try {
   if (!db.prepare('PRAGMA table_info(records)').all().some(column => column.name === 'task_details')) {
     db.exec(readFileSync(new URL('../database/migrations/002_task_details.sql',import.meta.url),'utf8'));
   }
   if (!db.prepare('PRAGMA table_info(timers)').all().some(column => column.name === 'task_id')) {
     db.exec(readFileSync(new URL('../database/migrations/003_study_sessions.sql',import.meta.url),'utf8'));
   }
   if (!db.prepare('PRAGMA table_info(records)').all().some(column => column.name === 'snippet_metadata')) {
     db.exec(readFileSync(new URL('../database/migrations/004_snippet_metadata.sql',import.meta.url),'utf8'));
   }
   db.exec('COMMIT');
 } catch (error) { db.exec('ROLLBACK'); db.close(); throw error; }
 const one = (sql,...args) => db.prepare(sql).get(...args);
 const all = (sql,...args) => db.prepare(sql).all(...args);
 const run = (sql,...args) => db.prepare(sql).run(...args);
 function transaction(fn) {
   db.exec('BEGIN IMMEDIATE');
   try {const result=fn(); db.exec('COMMIT'); return result;} catch(e){db.exec('ROLLBACK');throw e;}
 }
 function guest(token) {
   if(token && one('SELECT owner FROM guests WHERE owner=?',digest(token))) return {owner:digest(token)};
   const fresh=randomBytes(32).toString('hex'); run('INSERT INTO guests VALUES (?)',digest(fresh)); return {owner:digest(fresh),token:fresh};
 }
 function state(owner){
   return {records:all('SELECT id,kind,title,detail,day,status,revision,created,updated,task_details,snippet_metadata FROM records WHERE owner=? ORDER BY created DESC',owner)
     .map(({task_details,snippet_metadata,...record}) => ({...record, taskDetails:task_details ? JSON.parse(task_details) : undefined, snippetMetadata:snippet_metadata ? JSON.parse(snippet_metadata) : undefined})),
     ledger:all('SELECT event,xp,coins,created FROM ledger WHERE owner=? ORDER BY created',owner),
     inventory:all('SELECT item FROM inventory WHERE owner=?',owner).map(x=>x.item),prices,versions:all('SELECT id,revision,detail,updated FROM versions WHERE owner=? ORDER BY revision DESC',owner),
     timer:one('SELECT mode,duration,remaining,started,task_id AS taskId FROM timers WHERE owner=?',owner)??null,
     sessions:all('SELECT id,mode,duration,task_id AS taskId,finished FROM study_sessions WHERE owner=? ORDER BY finished DESC',owner)};
 }
 function mutate(owner, body, now=Date.now()){
   if(!body||typeof body!=='object'||Array.isArray(body)) reject('Expected a JSON object.');
   const stamp=new Date(now).toISOString();
   function apply(body, importing=false){
     const {action,id,kind,title,detail='',day='',status='Open'}=body;
     if(action==='save'){
       if(!kinds.has(kind)||typeof title!=='string'||!title.trim()||title.length>200||typeof detail!=='string'||detail.length>16000||typeof status!=='string'||status.length>60) reject('Check title, notes and status.');
       if(academicKinds.includes(kind)){try{validateAcademic(kind,detail);}catch(error){reject(error instanceof SyntaxError?'Invalid academic details.':error.message);}}
       try{validateAdmissionRecord(kind,detail);}catch(error){reject(error.message);}
       if(day!==''&&!dateOnly(day)) reject('Invalid calendar date.');
       if(id!==undefined&&(typeof id!=='string'||!/^[a-f0-9-]{36}$/.test(id))) reject('Invalid record ID.');
       if(kind==='quest'){
         let quest;
         try{quest=validateQuest(detail);}catch(error){reject(error.message);}
         if(!importing&&quest?.taskId&&!one("SELECT id FROM records WHERE owner=? AND id=? AND kind='task'",owner,quest.taskId)){
           reject('Related task unavailable.',404);
         }
       }
       let metadata=null;
       if(kind==='snippet'&&body.snippetMetadata!==undefined){
         try{metadata=JSON.stringify(validateSnippetMetadata(body.snippetMetadata));}
         catch(error){reject(error.message);}
       }
       let details=null;
       if(kind==='task' && body.taskDetails!==undefined){
         try {
           const task=validateTaskDetails(body.taskDetails,status);
           if(task.recurrence!=='None'&&!day)reject('Choose a scheduled date for a repeating task.');
           details=JSON.stringify(task);
         }
         catch(error){reject(error.message);}
       }
       if(kind==='setting'){
         if(title==='Timezone'){try{new Intl.DateTimeFormat('en',{timeZone:detail});}catch{reject('Invalid timezone.');}}
         if(title==='Custom mix'){let levels;try{levels=JSON.parse(detail);}catch{reject('Invalid mix.');}
           if(!Array.isArray(levels)||levels.length!==6||!levels.every(v=>Number.isFinite(v)&&v>=0&&v<=100))reject('Invalid mix.');}
       }
       if(importing){
         if(typeof id!=='string'||!/^[a-f0-9-]{36}$/.test(id)) reject('Invalid backup record ID.');
         if(!one('SELECT id FROM imports WHERE owner=? AND original=?',owner,id)&&!one('SELECT id FROM records WHERE owner=? AND id=?',owner,id)){
           const newId=randomUUID();
           run('INSERT INTO records (id,owner,kind,title,detail,day,status,revision,created,updated,task_details,snippet_metadata) VALUES (?,?,?,?,?,?,?,1,?,?,?,?)',newId,owner,kind,title.trim(),detail,day,status,stamp,stamp,details,metadata);
           run('INSERT INTO imports VALUES (?,?,?)',owner,id,newId);
         }
       } else if(id){
         if(kind==='snippet')run('INSERT INTO versions SELECT owner,id,revision,detail,updated FROM records WHERE id=? AND owner=? AND kind=? AND revision=? AND detail<>?',id,owner,kind,body.revision,detail);
         const changed=run('UPDATE records SET title=?, detail=?, day=?, status=?, revision=revision+1,updated=?,task_details=COALESCE(?,task_details),snippet_metadata=COALESCE(?,snippet_metadata) WHERE id=? AND owner=? AND kind=? AND revision=?',title.trim(),detail,day,status,stamp,details,metadata,id,owner,kind,body.revision);
         if(!changed.changes) reject('Record changed or unavailable. Reload before editing.',409);
       } else run('INSERT INTO records (id,owner,kind,title,detail,day,status,revision,created,updated,task_details,snippet_metadata) VALUES (?,?,?,?,?,?,?,1,?,?,?,?)',randomUUID(),owner,kind,title.trim(),detail,day,status,stamp,stamp,details,metadata);
     } else if(action==='import'){
       if(!Array.isArray(body.records)||body.records.length>500)reject('Invalid record backup.');
       if(body.records.some(record=>!record||typeof record!=='object'))reject('Invalid record.');
       for(const record of body.records.filter(record=>record.kind!=='quest')){
         apply({...record,action:'save'},true);
       }
       for(const record of body.records.filter(record=>record.kind==='quest')){
         let quest;
         try{quest=typeof record.detail==='string'?questDetails(record.detail):null;}catch(error){reject(error.message);}
         const mapped=quest?.taskId&&one('SELECT id FROM imports WHERE owner=? AND original=?',owner,quest.taskId);
         const detail=mapped?JSON.stringify({...quest,taskId:mapped.id}):record.detail;
         apply({...record,detail,action:'save'},true);
       }
     } else if(action==='complete'||action==='delete'){
       if(typeof id!=='string'||!Number.isInteger(body.revision))reject('Invalid record or revision.');
       const row=one('SELECT * FROM records WHERE id=? AND owner=?',id??'',owner);
       if(!row) reject('Record unavailable.',404);
       if(row.revision!==body.revision) reject('Record changed. Reload first.',409);
       if(action==='delete') run('DELETE FROM records WHERE id=? AND owner=?',id,owner);
       else {
         if(row.kind==='quest'&&!one('SELECT event FROM ledger WHERE owner=? AND event=?',owner,id)){
           const quest=validateQuest(row.detail);
           if(quest&&!eligibleQuest(row,
             one("SELECT status FROM records WHERE owner=? AND id=? AND kind='task'",owner,quest.taskId),
             all('SELECT duration,task_id AS taskId,finished FROM study_sessions WHERE owner=?',owner))){
             reject('Reach the quest target before claiming the reward.',409);
           }
         }
         if(!rewards[row.kind]) reject('This record has no completion action.');
         run("UPDATE records SET status='Completed',revision=revision+1,updated=? WHERE id=? AND owner=?",stamp,id,owner);
         const awarded=run('INSERT OR IGNORE INTO ledger VALUES (?,?,?,?,?)',owner,id,...rewards[row.kind],stamp);
         if(awarded.changes&&row.kind==='quest'){
           const setting=name=>one("SELECT detail FROM records WHERE owner=? AND kind='setting' AND title=? ORDER BY created DESC",owner,name)?.detail;
           const collectible=collectibleForQuest(row,questDetails(row.detail),
             eventDate(now,setting('Timezone')||'Asia/Bangkok'),setting('Seasonal events')!=='Off');
           if(collectible)run('INSERT OR IGNORE INTO inventory VALUES (?,?)',owner,collectible);
         }
         const repeat=awarded.changes&&row.status!=='Completed'&&row.kind==='task'&&row.task_details
           ? nextTask(row.day,JSON.parse(row.task_details)) : null;
         if(repeat)apply({action:'save',kind:'task',title:row.title,detail:row.detail,...repeat});
       }
     } else if(action==='discover-room'){
       const room=secretFor(body.room);
       if(!room)reject('Unknown secret room.',404);
       const xp=one('SELECT COALESCE(SUM(xp),0) total FROM ledger WHERE owner=?',owner).total;
       if(xp<room.xp)reject('Reach the room XP requirement first.',403);
       run('INSERT OR IGNORE INTO inventory VALUES (?,?)',owner,room.collectible);
     } else if(action==='buy'){
       if(!Object.hasOwn(prices,body.item)) reject('Unknown item.');
       if(!one('SELECT item FROM inventory WHERE owner=? AND item=?',owner,body.item)){
         if(one('SELECT COALESCE(SUM(coins),0) balance FROM ledger WHERE owner=?',owner).balance<prices[body.item]) reject('Earn more Grove Coins to redeem this item.');
         run('INSERT INTO inventory VALUES (?,?)',owner,body.item);
         run('INSERT INTO ledger VALUES (?,?,?,?,?)',owner,'shop:'+body.item,0,-prices[body.item],stamp);
       }
     } else if(action==='timer'){
       const active=one('SELECT mode,duration,remaining,started,task_id AS taskId FROM timers WHERE owner=?',owner);
       if(body.command==='start'&&body.taskId&&
         (typeof body.taskId!=='string'||!one("SELECT id FROM records WHERE owner=? AND id=? AND kind='task'",owner,body.taskId))){
         reject('Task unavailable.',404);
       }
       const {timer,session}=changeTimer(active,body,now);
       if(timer)run('INSERT INTO timers (owner,mode,duration,remaining,started,task_id) VALUES (?,?,?,?,?,?) ON CONFLICT(owner) DO UPDATE SET remaining=excluded.remaining,started=excluded.started',
         owner,timer.mode,timer.duration,timer.remaining,timer.started,timer.taskId??null);
       else run('DELETE FROM timers WHERE owner=?',owner);
       if(session){
         const sid=randomUUID();
         run('INSERT INTO study_sessions VALUES (?,?,?,?,?,?)',sid,owner,session.mode,session.duration,session.taskId,stamp);
         if(session.duration>=60000)run('INSERT INTO ledger VALUES (?,?,?,?,?)',owner,'focus:'+session.duration+':'+sid,20,4,stamp);
       }
     } else reject('Unknown action.');
   }
   return transaction(()=>{apply(body);return state(owner);});
 }
 return {guest,state,mutate,close:()=>db.close()};
}
