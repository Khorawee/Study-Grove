import {el,field,select,button} from '../ui.js';
import {pref,rows,state} from '../data.js';
import {sessionHistory,studyMinutes} from './timer-rules.js';
import {today} from './records.js';

function dayShift(day,offset){
 const at=new Date(day+'T00:00:00Z');at.setUTCDate(at.getUTCDate()+offset);return at.toISOString().slice(0,10);
}

const dateKey=(stamp,zone)=>new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(stamp));

export function activity(zone=pref('Timezone','Asia/Bangkok')){
 const sessions=sessionHistory(state).map(session=>({...session,day:dateKey(session.finished,zone)}));
 const completed=state.ledger.filter(e=>e.xp>0&&!e.event.startsWith('focus:')).map(e=>dateKey(e.created,zone));
 const active=new Set([...completed,...sessions.map(s=>s.day)]);
 return {sessions,active};
}

export function streaks(days,date){
 let current=0,longest=0,run=0,previous='';
 const active=new Set(days);
 for(let day=active.has(date)?date:dayShift(date,-1);active.has(day);day=dayShift(day,-1))current++;
 for(const day of [...active].sort()){
   run=previous&&dayShift(previous,1)===day?run+1:1;
   longest=Math.max(longest,run);previous=day;
 }
 return {current,longest};
}

export function rangeFor(period,date){
 const monday=(new Date(date+'T00:00:00Z').getUTCDay()+6)%7;
 return {Today:date,'This week':dayShift(date,-monday),'This month':date.slice(0,7)+'-01',
   'This year':date.slice(0,4)+'-01','All time':'0001-01-01'}[period];
}

export function analytics(){
 const now=today(), zone=pref('Timezone','Asia/Bangkok'), {sessions,active}=activity(zone);
 const {current,longest}=streaks(active,now);
 const wrap=el('div',{class:'stack'});
 const stats=el('div',{class:'grid'});
 const chart=el('div',{class:'stack'});
 const heat=el('div',{class:'activity-heat','aria-label':'Study activity over the last 42 days'});
 const picker=select(['Today','This week','This month','This year','All time','Custom'],'This week',draw);
 const from=el('input',{type:'date',max:now,value:rangeFor('This week',now),onchange:draw});
 const to=el('input',{type:'date',max:now,value:now,onchange:draw});
 const dates=el('div',{class:'actions'},field('From',from),field('Through',to));
 const distribution=el('ul',{'aria-label':'Study minutes by session type'});
 let summary=[];
 const download=button('Export CSV',()=>{
   const csv=['date,study_minutes,focus_sessions',...summary.map(([date,values])=>
     [date,studyMinutes(values.duration),values.count].join(','))].join('\r\n');
   const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
   el('a',{href:url,download:'study-grove-activity.csv'}).click();
   setTimeout(()=>URL.revokeObjectURL(url),5000);
 });

 function draw(){
   const custom=picker.value==='Custom';
   dates.style.display=custom?'':'none';
   const start=custom?from.value:rangeFor(picker.value,now);
   const end=custom?to.value:now;
   const valid=start&&end&&start<=end&&end<=now;
   const within=day=>valid&&day>=start&&day<=end;
   const selected=sessions.filter(session=>within(session.day));
   const completedIds=new Set(state.ledger.filter(entry=>entry.xp>0&&within(dateKey(entry.created,zone))).map(entry=>entry.event));
   const tasks=rows('task').filter(task=>task.status==='Completed'&&completedIds.has(task.id));
   const total=studyMinutes(selected.reduce((sum,session)=>sum+session.duration,0));
   stats.replaceChildren(...[
     ['Study time',total+' min'],['Focus sessions',selected.length],['Completed tasks',tasks.length],['Current streak',current+' days']
   ].map(([name,value])=>el('section',{class:'panel'},el('small',{},name),el('h2',{},value))));
   const buckets=new Map();
   const modes=new Map();
   for(const session of selected){
     const bucket=buckets.get(session.day)??{duration:0,count:0};
     bucket.duration+=session.duration;
     bucket.count++;
     buckets.set(session.day,bucket);
     modes.set(session.mode,(modes.get(session.mode)??0)+session.duration);
   }
   distribution.replaceChildren(...[...modes].map(([mode,duration])=>el('li',{},mode+' · '+studyMinutes(duration)+' min')));
   distribution.hidden=!modes.size;
   summary=[...buckets].sort(([a],[b])=>a.localeCompare(b));
   download.disabled=!summary.length;
   const max=summary.reduce((highest,[,bucket])=>Math.max(highest,bucket.duration),1);
   chart.replaceChildren(...(summary.length?summary.map(([date,{duration}])=>{
     const bar=el('span');bar.style.width=duration/max*100+'%';
     return el('div',{},el('small',{},date+' · '+studyMinutes(duration)+' min'),el('div',{class:'graphbar'},bar));
   }):[el('p',{class:'empty'},valid?'No completed study sessions for this period.':'Choose a valid date range.')]));
 }
 for(let offset=-41;offset<=0;offset++){
   const day=dayShift(now,offset);
   const studied=active.has(day);
   heat.append(el('span',{class:studied?'studied':'',title:day+(studied?' · Study recorded':' · No activity'),'aria-hidden':'true'}));
 }
 draw();
 wrap.append(el('div',{class:'actions'},field('Period',picker),dates,download),stats,el('section',{class:'panel stack'},el('h2',{},'Study time by day'),chart,distribution),
   el('section',{class:'panel stack'},el('h2',{},'Study consistency'),heat,
     el('small',{},[...active].filter(day=>day>=dayShift(now,-41)&&day<=now).length+' active days of the last 42 · Longest streak '+longest+' days')));
 return wrap;
}
