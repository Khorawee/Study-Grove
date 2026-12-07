import {examItem} from './academic.js';
import {monthlyEvent} from './monthly-events.js';
import {el,button,field,select,link,dialog,$,say} from '../ui.js';
import {rows,mutate,pref} from '../data.js';
import {board,editor,today,item,recordDetail} from './records.js';
import {calendar} from './calendar.js';
import {taskDetails} from './task-details.js';
export function schedule(tasks,minutes){
 const priority={High:0,Normal:1,Low:2};
 const ranked=tasks.filter(r=>r.status!=='Completed').map(task=>({task,details:taskDetails(task.taskDetails,task.status)}))
   .sort((a,b)=>(a.details.due||a.task.day||'9999').localeCompare(b.details.due||b.task.day||'9999')
       ||priority[a.details.priority]-priority[b.details.priority]);
 const slots=[];let elapsed=0;
 for(const {task,details} of ranked){
   const duration=details.estimate||25;
   if(elapsed+duration>minutes)continue;
   slots.push({task,start:elapsed,end:elapsed+duration});elapsed+=duration+5;
 }
 return slots;
}

const modes=['List','Daily','Weekly','Monthly','Yearly','Timeline'];
let mode='List', anchor='', queryText='', completion='All tasks';
function dateString(date){return date.toISOString().slice(0,10);}
export function tasksForView(tasks, view, date){
 let start=date,end=date;
 if(view==='Weekly'){
   const monday=new Date(date+'T00:00:00Z');
   const offset=(monday.getUTCDay()+6)%7;
   monday.setUTCDate(monday.getUTCDate()-offset);
   start=dateString(monday);
   monday.setUTCDate(monday.getUTCDate()+6);
   end=dateString(monday);
 }
 return tasks.filter(task=>{
   if(view==='List')return true;
   if(view==='Timeline')return Boolean(task.day);
   if(view==='Monthly')return task.day.startsWith(date.slice(0,7));
   if(view==='Yearly')return task.day.startsWith(date.slice(0,4));
   return task.day>=start&&task.day<=end;
 }).toSorted((a,b)=>a.day.localeCompare(b.day)||taskDetails(a.taskDetails).start.localeCompare(taskDetails(b.taskDetails).start));
}

function taskBoard(){
 anchor ||= today();
 const list=el('div');
 const query=el('input',{type:'search',value:queryText,placeholder:'Search tasks','aria-label':'Search tasks'});
 const day=el('input',{type:'date',value:anchor});
 const view=select(modes,mode,value=>{mode=value;draw();});
 const status=select(['All tasks','Open','Completed'],completion,value=>{completion=value;draw();});
 function draw(){
   const filter=queryText.trim().toLowerCase();
   const tasks=tasksForView(rows('task'),mode,anchor).filter(row=>{
     const details=taskDetails(row.taskDetails,row.status);
     const matchesStatus=completion==='All tasks'||(completion==='Completed')===(row.status==='Completed');
     return matchesStatus&&[row.title,row.detail,details.category,details.priority].some(text=>text.toLowerCase().includes(filter));
   });
   list.replaceChildren(...(tasks.length?tasks.map(item):[el('p',{class:'empty'},'No tasks match this view.')]));
 }
 day.onchange=()=>{if(day.value){anchor=day.value;draw();}};
 query.oninput=()=>{queryText=query.value;draw();};
 draw();
 return el('section',{class:'panel stack'},el('div',{class:'panel-head'},el('h2',{},'Tasks'),button('+ Add',()=>editor('task',{},{day:mode==='List'?today():anchor}),'primary')),
   el('div',{class:'actions'},field('View',view),field('Date',day),field('Status',status)),query,list);
}
export function planner(){
 const available=el('input',{type:'number',min:25,max:480,value:120});
 function propose(){const minutes=available.valueAsNumber;if(!Number.isInteger(minutes)||minutes<25||minutes>480){say('Choose 25–480 available minutes.');return;}
 const slots=schedule(rows('task'),minutes);dialog('Suggested study blocks',el('p',{class:'muted'},'Earlier deadlines come first. Blocks use your estimated durations and leave five minutes between tasks.'),...slots.map(s=>el('div',{class:'item'},s.start+'–'+s.end+' min · '+s.task.title)),slots.length?button('Save plan to journal',async()=>{await mutate({action:'save',kind:'note',title:'Study plan · '+today(),day:today(),detail:slots.map(s=>s.start+'–'+s.end+' min · '+s.task.title).join('\n')});$('#dialog').close();say('Plan saved.');},'primary'):el('p',{class:'empty'},'No open task fits the available time.'));}
 const templates=[['3–8 December','Exam preparation, English and Python'],['9 December','Exam and rest'],['10–16 December','English, Python, SQL, mathematics and reading the hackathon codebase'],['17–23 December','Algorithms, AI, rewrite and debug the project'],['24–28 December','FastAPI, Docker, Git and technical interviews'],['29–30 December','Mock interviews, coding test, IELTS and GRE diagnostics'],['31 December','Monthly review, reflection and planning for 2027']];
 return el('div',{class:'stack'},taskBoard(),el('section',{class:'panel stack'},el('h2',{},'Plan a study session'),el('div',{class:'actions'},field('Available minutes',available),button('Suggest blocks',propose))),calendar(),el('details',{class:'panel'},el('summary',{},'December 2026 study templates'),templates.map(([period,focus])=>button(period,()=>editor('task',{},{title:focus,day:'2026-12-'+period.match(/^\d+/)[0].padStart(2,'0'),detail:period+' · Editable holiday study plan.'})))));
}
const branches={'English':['Grammar and vocabulary','Reading and listening','IELTS practice'],'Programming':['Python fundamentals','Data structures','Algorithms'],'Computer Science':['Complexity','Operating systems','Networking'],'Mathematics':['Linear algebra','Calculus','Probability'],'AI / ML / DL':['Data preparation','Neural networks','Model evaluation'],'Data Science':['EDA','Statistical inference','Prediction'],'Software Engineering':['Clean code','Testing','API design'],'DevOps':['Linux','Docker','CI/CD'],'Research':['Paper reading','Reproducibility','Research proposals'],'Career Development':['CV review','Technical interviews','Mock interviews'],'Quantum Computing':['Qubits','Gates','Circuits'],'Quantitative Finance':['Markets','Financial mathematics','Quantitative research']};
export function skills(){
 const path=el('div',{class:'stack'}),menu=select(Object.keys(branches),'English',draw);
 function draw(){path.replaceChildren(...branches[menu.value].map((topic,i)=>{const r=rows('skill').find(x=>x.title===topic);return button([el('small',{},(i?'After '+branches[menu.value][i-1]:'Foundation')+' · '+(r?.status||'Not started')),el('h3',{},topic)],()=>r?recordDetail(r):editor('skill',{},{title:topic,detail:menu.value}),'target');}));}
 draw();return el('div',{class:'stack'},el('section',{class:'panel stack'},field('Learning branch',menu),path),board('skill','Skill milestones'));
}
export function dailyQuests(){
 const event=monthlyEvent(today(),pref('Seasonal events','On')==='On');
 const suggestions=['Practise English for 30 minutes','Solve a Python problem','Review linear algebra','Practise SQL','Read a research paper'];return el('div',{class:'stack'},board('quest','Quests'),event?el('section',{class:'panel stack'},el('h2',{},event.name),el('small',{},'Collectible reward: '+event.collectible),button(event.quest,()=>editor('quest',{},{title:event.quest,status:'Seasonal',day:''}))):null,el('section',{class:'panel stack'},el('h2',{},'Quest templates'),el('div',{class:'actions'},suggestions.map(t=>button(t,()=>editor('quest',{},{title:t,status:'Daily'}))))));}
export function deadlines(){
 const d=today(),dated=['task','exam','exam-result','internship','university','program','scholarship','research-plan','project','event'].flatMap(rows)
   .map(record=>({record,day:record.kind==='task'?taskDetails(record.taskDetails).due:record.day}))
   .filter(e=>e.day&&!['Completed','Accepted','Awarded','Rejected','Withdrawn'].includes(e.record.status)).sort((a,b)=>a.day.localeCompare(b.day));
 return el('section',{class:'panel stack'},el('div',{class:'panel-head'},el('h2',{},'Upcoming deadlines'),link('Calendar →','calendar','quiet')),dated.length?dated.slice(0,5).map(({record,day})=>{const days=Math.round((Date.parse(day)-Date.parse(d))/86400000);return el('div',{class:'row'},record.kind==='exam-result'?examItem(record):button(record.title,()=>recordDetail(record),'quiet'),el('small',{},days<0?Math.abs(days)+' days overdue':days===0?'Today':days+' days left'));}):el('small',{},'No dated deadlines yet.'));
}
