import {examItem} from './academic.js';
import {scheduledItem,dropTarget,undoMove} from './reschedule.js';
import {el,button,icon,field} from '../ui.js';
import {taskDetails} from './task-details.js';
import {careerAppointments} from './application-data.js';
import {state} from '../data.js';
import {today,item,editor} from './records.js';
let chosen='',month='';
export function calendar(compact=false){
 chosen ||= today();month ||= chosen.slice(0,7);
 const root=el('section',{class:'panel'});function draw(){
 const m=Number(month.slice(5,7));
 const first=new Date(month+'-01T00:00:00Z');
 const last=new Date(first);last.setUTCMonth(m,0);
 const count=last.getUTCDate();
 const dated=state.records.filter(r=>r.day&&r.kind!=='setting');
 const due=state.records.filter(r=>r.kind==='task'&&taskDetails(r.taskDetails).due&&taskDetails(r.taskDetails).due!==r.day);
 const appointments=state.records.flatMap(r=>careerAppointments(r).map(([label,day])=>({record:r,label,day})));
 function step(n){const d=new Date(first);d.setUTCMonth(m-1+n);if(d.getUTCFullYear()<1||d.getUTCFullYear()>9999)return;month=d.toISOString().slice(0,7);draw();}
 const cells=el('div',{class:'calendargrid'},...['S','M','T','W','T','F','S'].map(s=>el('small',{},s)));
 for(let i=0;i<first.getUTCDay();i++) cells.append(el('span'));
 for(let i=1;i<=count;i++){
   const date=month+'-'+String(i).padStart(2,'0');
   const entries=dated.filter(r=>r.day===date).length+due.filter(r=>taskDetails(r.taskDetails).due===date).length+
     appointments.filter(a=>a.day===date).length;
   const b=button(i,()=>{chosen=date;if(compact)location.hash='/calendar';draw();},
     [date===today()?'today':'',date===chosen?'chosen':'',entries?'marked':''].join(' '));
   b.setAttribute('aria-label',entries?date+', '+entries+' entries':date);
   b.setAttribute('aria-pressed',String(date===chosen));
   if(date===today())b.setAttribute('aria-current','date');
   if(!compact)dropTarget(b,date);
   cells.append(b);
 }
 const previous=button('‹',()=>step(-1)),next=button('›',()=>step(1));previous.ariaLabel='Previous month';next.ariaLabel='Next month';
 root.replaceChildren(el('div',{class:'panel-head'},el('h2',{},'Desk calendar'),icon('planner')),el('div',{class:'calbar'},previous,el('b',{},first.toLocaleDateString('en',{timeZone:'UTC',month:'long',year:'numeric'})),next),cells);
 if(!compact){
   const list=[...dated.filter(r=>r.day===chosen),...due.filter(r=>taskDetails(r.taskDetails).due===chosen)].map(row=>row.kind==='exam-result'?examItem(row):scheduledItem(row,item(row)));
   for(const appointment of appointments.filter(a=>a.day===chosen)){
     list.push(el('div',{},el('small',{},appointment.label),item(appointment.record)));
   }
   const jump=el('input',{type:'date',value:chosen,min:'0001-01-01',max:'9999-12-31'});
   jump.onchange=()=>{if(jump.value&&jump.checkValidity()){chosen=jump.value;month=chosen.slice(0,7);draw();}};
   root.append(el('hr'),el('div',{class:'actions'},field('Jump to date',jump),undoMove(),button('Today',()=>{chosen=today();month=chosen.slice(0,7);draw();})),
     el('div',{class:'actions'},button('+ Task',()=>editor('task',{},{day:chosen})),button('+ Event',()=>editor('event',{},{day:chosen}))),
     ...(list.length?list:[el('p',{class:'empty'},'Nothing scheduled for this day.')]));
 }
 }draw();return root;
}
