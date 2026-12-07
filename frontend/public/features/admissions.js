import {el,button,field,select} from '../ui.js';
import {rows} from '../data.js';
import {editor,board,recordDetail,today} from './records.js';
import {fundingTotals} from './admissions-data.js';

const scholarshipNames=['MEXT','CSC','USTC Fellowship','MOE Taiwan Scholarship','Taiwan University Scholarships',
 'NUS Research Scholarship','NTU Research Scholarship','Fulbright','Research Training Program',
 'Erasmus Mundus','RA / TA','University Fellowships'];

function scholarshipTracker(){
 const template=select(['Choose a scholarship',...scholarshipNames],'Choose a scholarship');
 const add=button('Start scholarship record',()=>editor('scholarship',{},{title:template.value}));
 add.disabled=true;
 template.onchange=()=>{add.disabled=template.selectedIndex===0;};
 const reminders=el('div',{class:'actions'},field('Scholarship templates',template),add);
 return [board('scholarship','Scholarships'),el('section',{class:'panel'},reminders)];
}

function timeline(){
 const day=today();
 const records=['university','program','scholarship','research-plan','exam','exam-result'].flatMap(rows)
   .filter(row=>row.day)
   .toSorted((a,b)=>a.day.localeCompare(b.day));
 const range=select(['Upcoming','Past','All dates'],'Upcoming');
 const list=el('ol',{class:'stack'});
 const category={
   university:'University',program:'Program',scholarship:'Scholarship',
   'research-plan':'Research','exam':'Exam reminder','exam-result':'Exam result'
 };
 function draw(){
   const entries=records.filter(row=>range.value==='All dates'||(row.day>=day)===(range.value==='Upcoming'));
   list.replaceChildren(...entries.map(row=>el('li',{class:'item'},
     el('time',{datetime:row.day},row.day),
     el('div',{class:'grow'},
       row.kind==='exam-result'?el('b',{},row.title):button(row.title,()=>recordDetail(row),'quiet title'),
       el('small',{},category[row.kind]+' · '+row.status)))));
   empty.hidden=entries.length>0;
   list.hidden=!entries.length;
 }
 const empty=el('p',{class:'empty'},'No milestones in this date range.');
 range.onchange=draw;
 draw();
 return el('section',{class:'panel stack'},el('h2',{},'Application timeline'),field('Date range',range),list,empty);
}

function budget(){
 const totals=fundingTotals(rows('funding'));
 const cards=[...totals].map(([currency,values])=>{
   const amount=cents=>currency+' '+(cents/100).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2});
   const metrics=[
     ['Planned expenses',values.expense],['Confirmed funding',values.confirmed],
     ['Estimated funding',values.estimated],['Gap after confirmed funding',Math.max(0,values.expense-values.confirmed)]
   ];
   return el('div',{class:'stack'},el('h3',{},currency),el('dl',{class:'form-grid'},
     metrics.map(([name,cents])=>el('div',{},el('dt',{},name),el('dd',{},amount(cents))))));
 });
 return [
   board('funding','Funding items'),
   el('section',{class:'panel stack'},el('h2',{},'Funding summary'),
     cards.length?cards:el('p',{class:'empty'},'Add a tuition, living cost, or funding estimate to start a budget.'))
 ];
}

export function admissionsTools(){
 return [board('university','University applications'),board('program','Degree programs'),
   scholarshipTracker(),board('research-plan','Research preparation'),timeline(),budget()];
}

export function admissionsDefaults(name,country){
 const record=JSON.stringify({schema:'grove.admission.1',country,notes:''});
 return {title:name,detail:record};
}
