import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openStore} from '../backend/store.js';
const fresh=()=>{const store=openStore(':memory:');return {store,owner:store.guest().owner};};
test('recurring completion creates one next occurrence and clears subtask completion',()=>{
 const {store,owner}=fresh();
 const details={recurrence:'Monthly',actual:20,subtasks:[{label:'Read',done:true}]};
 const row=store.mutate(owner,{action:'save',kind:'task',title:'Study',day:'2028-01-31',taskDetails:details}).records[0];
 const first=store.mutate(owner,{action:'complete',id:row.id,revision:row.revision});
 const repeat=first.records.find(r=>r.id!==row.id);
 assert.equal(repeat.day,'2028-02-29');
 assert.equal(repeat.taskDetails.actual,0);
 assert.equal(repeat.taskDetails.subtasks[0].done,false);
 const done=first.records.find(r=>r.id===row.id);
 assert.equal(store.mutate(owner,{action:'complete',id:done.id,revision:done.revision}).records.length,2);
 store.close();
});
test('stopwatch links an owned task and logs active time only',()=>{
 const {store,owner}=fresh(),another=store.guest().owner;
 const task=store.mutate(owner,{action:'save',kind:'task',title:'Study'}).records[0];
 const start={action:'timer',command:'start',mode:'Stopwatch',taskId:task.id};
 assert.throws(()=>store.mutate(another,start,1000),/Task unavailable/);
 store.mutate(owner,start,1000);
 store.mutate(owner,{action:'timer',command:'pause'},31000);
 store.mutate(owner,{action:'timer',command:'resume'},61000);
 const result=store.mutate(owner,{action:'timer',command:'finish'},93000);
 assert.equal(result.sessions[0].taskId,task.id);
 assert.equal(result.sessions[0].duration,62000);
 assert.equal(result.ledger.length,1);
 store.close();
});
test('task details persist through completion and legacy updates',()=>{
 const {store,owner}=fresh();
 const details={priority:'High',start:'08:30',end:'09:15',due:'2026-12-05',estimate:45,subtasks:[{label:'Warm up',done:true}]};
 const row=store.mutate(owner,{action:'save',kind:'task',title:'Study',taskDetails:details}).records[0];
 assert.equal(row.taskDetails.start,'08:30');
 const changed=store.mutate(owner,{...row,action:'save',taskDetails:undefined,title:'Revise'}).records[0];
 const done=store.mutate(owner,{action:'complete',id:changed.id,revision:changed.revision}).records[0];
 assert.equal(done.status,'Completed');
 assert.equal(done.taskDetails.subtasks[0].done,true);
 assert.equal(done.taskDetails.due,'2026-12-05');
 store.close();
});
test('daily records survive a database restart and remain private',()=>{
 const file=join(mkdtempSync(join(tmpdir(),'grove-test-')),'test.sqlite');let s=openStore(file);const g=s.guest();s.mutate(g.owner,{action:'save',kind:'task',title:'Read',day:'2028-02-29'});s.close();s=openStore(file);assert.equal(s.state(s.guest(g.token).owner).records[0].day,'2028-02-29');assert.equal(s.state(s.guest().owner).records.length,0);s.close();
});
test('revision conflicts and foreign record IDs are rejected',()=>{
 const {store,owner}=fresh();const r=store.mutate(owner,{action:'save',kind:'task',title:'Read'}).records[0];assert.throws(()=>store.mutate(store.guest().owner,{...r,action:'delete'}));store.mutate(owner,{...r,action:'save',title:'Read more'});assert.throws(()=>store.mutate(owner,{...r,action:'save'}),/changed/);store.close();
});
test('completion and redemption remain idempotent',()=>{
 const {store,owner}=fresh();for(let n=0;n<2;n++){let r=store.mutate(owner,{action:'save',kind:'quest',title:'Read '+n}).records.find(r=>r.title==='Read '+n);r=store.mutate(owner,{...r,action:'complete'}).records.find(x=>x.id===r.id);store.mutate(owner,{...r,action:'complete'});}
 const buy={action:'buy',item:'Antique lamp'};store.mutate(owner,buy);const data=store.mutate(owner,buy);assert.equal(data.ledger.length,3);assert.deepEqual(data.inventory,['Antique lamp']);assert.equal(data.ledger.reduce((n,x)=>n+x.coins,0),0);assert.throws(()=>store.mutate(owner,{action:'buy',item:'Reading chair'}));store.close();
});
test('timer records only elapsed work and handles pause and refresh',()=>{
 const {store,owner}=fresh();const timer=(command,now,mode='Pomodoro')=>store.mutate(owner,{action:'timer',minutes:1,mode,command},now);
 timer('start',1000);assert.equal(timer('pause',11000).timer.remaining,50000);timer('resume',20000);assert.throws(()=>timer('finish',69000));assert.equal(timer('finish',70000).ledger.length,1);assert.throws(()=>timer('finish',70001));timer('start',80000,'Short break');assert.equal(timer('finish',140000).ledger.length,1);store.close();
});
test('bad dates fail and code version history preserves inert text',()=>{
 const {store,owner}=fresh();assert.throws(()=>store.mutate(owner,{action:'save',kind:'task',title:'X',day:'2027-02-29'}));
 const r=store.mutate(owner,{action:'save',kind:'snippet',title:'Text',detail:'<example>'}).records[0];const updated=store.mutate(owner,{...r,action:'save',detail:'next'});assert.equal(updated.versions[0].detail,'<example>');store.close();
});
test('record import validates atomically and repeated imports merge once',()=>{
 const {store,owner}=fresh();const r=store.mutate(owner,{action:'save',kind:'note',title:'Daily notes'}).records[0],other=store.guest().owner;
 assert.throws(()=>store.mutate(other,{action:'import',records:[r,{...r,kind:'bad'}]}));assert.equal(store.state(other).records.length,0);
 for(let i=0;i<2;i++)store.mutate(other,{action:'import',records:[r]});assert.equal(store.state(other).records.length,1);store.close();
});

test('linked quests award once only after a qualifying task or study session',t=>{
 const {store,owner}=fresh();
 t.after(()=>store.close());
 const save=body=>store.mutate(owner,{action:'save',...body});
 const task=save({kind:'task',title:'Study Python'}).records[0];
 const details={quest:1,type:'Daily',difficulty:'Normal',description:'',category:'',taskId:task.id};
 const create=(mode,target)=>save({kind:'quest',title:mode,detail:JSON.stringify({...details,mode,target})}).records.find(row=>row.title===mode);
 const linked=create('Task completion',1);
 const focus=create('Focus minutes',2);
 const complete=row=>store.mutate(owner,{action:'complete',id:row.id,revision:row.revision});
 assert.throws(()=>complete(linked),/Reach the quest target/);
 assert.throws(()=>complete(focus),/Reach the quest target/);
 complete(task);
 const completed=complete(linked).records.find(row=>row.id===linked.id);
 assert.equal(complete(completed).ledger.filter(entry=>entry.event===linked.id).length,1);
 const time=Date.now()+1000;
 store.mutate(owner,{action:'timer',command:'start',mode:'Stopwatch',taskId:task.id},time);
 store.mutate(owner,{action:'timer',command:'finish'},time+120000);
 assert.equal(complete(focus).ledger.find(entry=>entry.event===focus.id).coins,5);
 const other=store.guest().owner;
 assert.throws(()=>store.mutate(other,{action:'save',kind:'quest',title:'Foreign link',
   detail:JSON.stringify({...details,mode:'Task completion',target:1})}),/Related task unavailable/);
 store.mutate(other,{action:'import',records:[task,linked]});
 const imported=store.state(other).records;
 assert.equal(JSON.parse(imported.find(row=>row.kind==='quest').detail).taskId,imported.find(row=>row.kind==='task').id);
});

test('academic records are validated and persisted in the owning SQLite workspace',t=>{
 const {store,owner}=fresh();
 t.after(()=>store.close());
 const course={action:'save',kind:'course',title:'Algorithms'};
 assert.throws(()=>store.mutate(owner,{...course,detail:'{"credits":3,"grade":"Z"}'}),/valid course grade/);
 const result=store.mutate(owner,{...course,detail:'{"credits":3,"grade":"A"}'});
 assert.equal(JSON.parse(result.records[0].detail).grade,'A');
 assert.equal(store.state(store.guest().owner).records.length,0);
});

test('snippet metadata survives private SQLite updates and backup merge without altering source revisions',t=>{
 const {store,owner}=fresh();
 t.after(()=>store.close());
 const other=store.guest().owner;
 const save={action:'save',kind:'snippet',title:'Test code',status:'Python',detail:'print(1)'};
 const legacy=store.mutate(owner,save).records[0];
 const metadata={folder:'Courses/Python',tags:['syntax'],favorite:true};
 const edit=store.mutate(owner,{...legacy,action:'save',snippetMetadata:metadata});
 assert.equal(edit.records[0].snippetMetadata.folder,'Courses/Python');
 assert.equal(edit.versions.length,0);
 const source=store.mutate(owner,{...edit.records[0],action:'save',detail:'print(2)',snippetMetadata:undefined});
 assert.equal(source.versions[0].detail,'print(1)');
 assert.equal(source.records[0].snippetMetadata.favorite,true);
 assert.equal(store.state(other).records.length,0);
 const imported=store.mutate(other,{action:'import',records:source.records});
 assert.deepEqual(imported.records[0].snippetMetadata,source.records[0].snippetMetadata);
});

test('SQLite validates structured admissions and preserves legacy university notes',t=>{
 const {store,owner}=fresh();
 t.after(()=>store.close());
 const legacy=store.mutate(owner,{action:'save',kind:'university',title:'Existing school',detail:'Existing notes'}).records[0];
 assert.equal(legacy.detail,'Existing notes');
 assert.throws(()=>store.mutate(owner,{action:'save',kind:'program',title:'Invalid',detail:'plain text'}),/structured/);
 const item={schema:'grove.admission.1',direction:'Expense',label:'Tuition',currency:'THB',amount:'100',confirmed:'Estimate'};
 const added=store.mutate(owner,{action:'save',kind:'funding',title:'Budget test',detail:JSON.stringify(item)});
 assert.equal(JSON.parse(added.records.find(row=>row.kind==='funding').detail).amount,'100');
});

test('secret rooms require workspace XP and collect rewards only once',t=>{
 const {store,owner}=fresh();
 t.after(()=>store.close());
 const request={action:'discover-room',room:'rare-books'};
 assert.throws(()=>store.mutate(owner,request),/XP requirement/);
 const project=store.mutate(owner,{action:'save',kind:'project',title:'Completed practice'}).records[0];
 store.mutate(owner,{action:'complete',id:project.id,revision:project.revision});
 assert.deepEqual(store.mutate(owner,request).inventory,['Gilded bookmark']);
 assert.deepEqual(store.mutate(owner,request).inventory,['Gilded bookmark']);
 const second=store.guest().owner;
 assert.throws(()=>store.mutate(second,request),/XP requirement/);
 assert.deepEqual(store.state(second).inventory,[]);
});

test('monthly event quests award a unique collectible in the workspace time zone',t=>{
 const {store,owner}=fresh();
 t.after(()=>store.close());
 const stamp=Date.parse('2026-12-31T19:00:00Z');
 const detail=JSON.stringify({quest:1,type:'Seasonal',description:'',category:'',
   difficulty:'Normal',mode:'Manual',taskId:'',target:1});
 const save={action:'save',kind:'quest',title:'Write three learning goals for the new year',detail};
 const quest=store.mutate(owner,save,stamp).records[0];
 const result=store.mutate(owner,{action:'complete',id:quest.id,revision:quest.revision},stamp);
 assert.deepEqual(result.inventory,['New Year ribbon']);
 const done=result.records.find(row=>row.id===quest.id);
 assert.deepEqual(store.mutate(owner,{action:'complete',id:done.id,revision:done.revision},stamp).inventory,['New Year ribbon']);
 const second=store.guest().owner;
 store.mutate(second,{action:'save',kind:'setting',title:'Seasonal events',detail:'Off'},stamp);
 const disabled=store.mutate(second,save,stamp+1).records.find(row=>row.kind==='quest');
 assert.deepEqual(store.mutate(second,{action:'complete',id:disabled.id,revision:disabled.revision},stamp+2).inventory,[]);
});
