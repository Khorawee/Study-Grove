import {applicationCard,applicationColumn} from './application-board.js';
import {el,button,select,field} from '../ui.js';
import {rows} from '../data.js';
import {editor,recordDetail,board} from './records.js';
import {applicationDetails,applicationStatuses} from './application-data.js';

const questionSets={
 Technical:'Describe a technical trade-off you made on a project.',
 Behavioral:'Tell me about a time you handled conflicting priorities.',
 HR:'What draws you to this internship?',
 English:'Walk me through a project you are proud of in two minutes.',
 Coding:'Explain how you would reason about an algorithm before coding it.',
 SQL:'How would you validate an aggregate made from a join?',
 'Machine learning':'How do you detect data leakage and choose a validation split?',
 'Software engineering':'Describe how you test a change before release.',
 DevOps:'How would you investigate a failing deployment?'
};
let view='Table',filterStatus='All statuses',term='';

export function career(){
 const result=el('div');
 const search=el('input',{type:'search',value:term,placeholder:'Company, role, or notes','aria-label':'Find applications'});
 const mode=select(['Table','Board'],view,value=>{view=value;draw();});
 const filters=select(['All statuses',...applicationStatuses],filterStatus,value=>{filterStatus=value;draw();});
 function draw(){
   const needle=term.trim().toLowerCase();
   const entries=rows('internship').filter(r=>(filterStatus==='All statuses'||r.status===filterStatus)
       && (r.title+' '+r.detail).toLowerCase().includes(needle));
   if(!entries.length){result.replaceChildren(el('p',{class:'empty'},'No matching applications.'));return;}
   if(view==='Table'){
     const body=el('tbody',{},entries.map(r=>{
       const app=applicationDetails(r);
       return el('tr',{},el('td',{},button(app.company||r.title,()=>recordDetail(r),'quiet title')),
         el('td',{},app.company?app.position:'—'),el('td',{},r.status),el('td',{},r.day||'—'),
         el('td',{},button('Edit',()=>editor('internship',r))));
     }));
     result.replaceChildren(el('div',{class:'table-wrap',tabindex:'0','aria-label':'Application table'},el('table',{},
       el('thead',{},el('tr',{},['Company','Role','Status','Deadline','Actions'].map(h=>el('th',{scope:'col'},h)))),body)));
   }else{
     const groups=Map.groupBy(entries,r=>r.status);
     const statuses=filterStatus==='All statuses'?[...new Set([...applicationStatuses,...groups.keys()])]:[filterStatus];
     result.replaceChildren(el('div',{class:'grid'},statuses.map(status=>
       applicationColumn(status,(groups.get(status)??[]).map(row=>applicationCard(row,()=>recordDetail(row)))))));
   }
 }
 search.oninput=()=>{term=search.value;draw();};
 draw();
 return el('div',{class:'stack'},
   el('section',{class:'panel stack'},el('div',{class:'panel-head'},el('h2',{},'Applications'),
     button('+ Add application',()=>editor('internship'),'primary')),search,
     el('div',{class:'actions'},field('View',mode),field('Status',filters)),result),
   board('interview','Interview preparation'),
   el('section',{class:'panel stack'},el('h2',{},'Practise a question'),
     el('div',{class:'actions'},Object.entries(questionSets).map(([category,title])=>button(category,()=>editor('interview',{},
       {title,detail:'Situation\n\nTask\n\nAction\n\nResult\n\nWhat to improve'}))))));
}
