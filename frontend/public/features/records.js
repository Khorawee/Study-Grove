import {admissionFields,admissionStatuses} from './admissions-data.js';
import {admissionForm,admissionSummary} from './admissions-form.js';
import {snippetFields,snippetInfo} from './snippet-form.js';
import {snippetMetadata} from './snippet-data.js';
import {codePreview,markdownPreview,comparison} from './code-preview.js';
import {questFields,questSummary} from './quest-form.js';
import {el,button,dialog,field,select,$,say,dayIn,icon} from '../ui.js';
import {state,rows,mutate,pref} from '../data.js';
import {taskFields} from './task-form.js';
import {taskDetails} from './task-details.js';
import {exportSnippet,sensitiveText} from './archive-files.js';
import {applicationFields,applicationSummary} from './application-form.js';
import {applicationStatuses} from './application-data.js';
export const names={task:'task',quest:'quest',book:'book',skill:'skill',snippet:'code snippet',project:'project',internship:'application',university:'university',scholarship:'scholarship',exam:'exam',note:'note',memory:'memory',flashcard:'flashcard',event:'event',interview:'interview',resource:'resource',program:'degree program','research-plan':'research milestone',funding:'funding item'};
const states={...admissionStatuses,internship:applicationStatuses,project:['Planned','In progress','Blocked'],snippet:['Python','SQL','JavaScript','TypeScript','C++','HTML','CSS','Shell','JSON','YAML','Markdown','Jupyter']};
export const today=()=>dayIn(pref('Timezone','Asia/Bangkok'));
export function editor(kind,row={},defaults={}){
 const data={...defaults,...row}, title=el('input',{required:true,maxlength:200,value:data.title||'',autocomplete:'off'}),detail=el('textarea',{maxlength:16000},data.detail||''),date=el('input',{type:'date',value:data.day??(['task','quest','event','flashcard','note','memory'].includes(kind)?today():'')});
 const options=states[kind]||['Open','In progress','Reviewed'];
 const status=select([...new Set([...options,...(data.status?[data.status]:[])])],data.status||options[0]);
 const task=kind==='task'?taskFields(data):null;
 const quest=kind==='quest'?questFields(data):null;
 const application=kind==='internship'?applicationFields(data):null;
 const snippet=kind==='snippet'?snippetFields(data):null;
 const admission=Object.hasOwn(admissionFields,kind)?admissionForm(kind,data):null;
 const warning=el('p',{class:'muted','aria-live':'polite'});
 if(kind==='snippet'){
   detail.oninput=()=>warning.textContent=sensitiveText(detail.value)?'This snippet may contain a credential or private key. Review it before saving.':'';
   detail.oninput();
 }
 const form=el('form',{class:'stack'},
   application?application.fields:admission?admission.fields:quest?[field('Title',title),quest.fields]:[field(kind==='flashcard'?'Front':'Title',title),field(kind==='snippet'?'Source code':kind==='flashcard'?'Back':'Notes',detail)],
   kind==='snippet'?warning:null,field(kind==='flashcard'?'Next review':task?'Scheduled date':quest?'Quest deadline':application||admission&&['university','program','scholarship'].includes(kind)?'Application deadline':'Date',date),
   task?task.fields:quest?null:field(kind==='snippet'?'Language':kind==='quest'?'Quest type':'Status',status),
   snippet?.fields,el('button',{class:'primary',type:'submit'},'Save '+names[kind]));
 const d=dialog((row.id?'Edit ':'Add ')+names[kind],form);
 form.onsubmit=async e=>{
   e.preventDefault();
   const submit=form.querySelector('[type=submit]');
   submit.disabled=true;
   try{
     const details=task?.read();
     if(details&&details.recurrence!=='None'&&!date.value)throw Error('Choose a scheduled date for a repeating task.');
     const content=application?application.read():admission?admission.read():{title:title.value,detail:quest?quest.read():detail.value};
     await mutate({action:'save',id:row.id,revision:row.revision,kind,...content,day:date.value,
       status:task||quest?(row.status==='Completed'?'Completed':'Open'):status.value,taskDetails:details,snippetMetadata:snippet?.read()});
     d.close();say('Saved to your workspace.');
   }catch(err){say(err.message);}
   finally{submit.disabled=false;}
 };
}
export function recordDetail(row){
 const content=el('div',{class:'stack'},el('small',{},[row.status,row.day].filter(Boolean).join(' · ')),
   Object.hasOwn(admissionFields,row.kind)?admissionSummary(row):row.kind==='snippet'?codePreview(row.detail,row.status):row.kind==='internship'?applicationSummary(row):(row.kind==='quest'?questSummary(row):null)??el('pre',{class:'readable'},row.detail||'No notes yet.'));
 const actions=el('div',{class:'actions'},button('Edit',()=>editor(row.kind,row)),button('Duplicate',()=>editor(row.kind,{},{...row,status:row.status==='Completed'?'Open':row.status})));
 if(row.kind==='task'){
   const details=taskDetails(row.taskDetails,row.status);
   if(details.subtasks.length)content.append(el('ul',{},details.subtasks.map(subtask=>el('li',{},(subtask.done?'Done · ':'Open · ')+subtask.label))));
 }
 if(row.kind==='snippet'){
   content.prepend(snippetInfo(row,recordDetail));
   if(row.status==='Markdown'){
     content.append(el('details',{},el('summary',{},'Markdown preview'),markdownPreview(row.detail)));
   }
   const versions=(state.versions||[]).filter(v=>v.id===row.id);
   if(versions.length)content.append(el('details',{},el('summary',{},'Version history'),versions.map(v=>el('section',{},
     el('small',{},'Version '+v.revision+' · '+v.updated),button('Compare',()=>{
       dialog('Compare versions',comparison(v.detail,row.detail,v.revision),
         button('Back to snippet',()=>recordDetail(row)));
     })))));
   actions.append(button('Copy code',async()=>{await navigator.clipboard.writeText(row.detail);say('Code copied.');}),
     button('Export source',()=>exportSnippet(row)),
     button(snippetMetadata(row).favorite?'Remove favorite':'Add favorite',async()=>{
       try{
         const metadata=snippetMetadata(row);
         await mutate({...row,action:'save',snippetMetadata:{...metadata,favorite:!metadata.favorite}});
         const saved=state.records.find(record=>record.id===row.id);
         if(saved)recordDetail(saved);
       }catch(error){say(error.message);}
     }));
 }
 if(['task','quest','project','skill','book'].includes(row.kind)&&row.status!=='Completed')actions.append(button('Complete',async()=>{await mutate({action:'complete',id:row.id,revision:row.revision});$('#dialog').close();say('Completed. Reward recorded.');},'primary'));
 actions.append(button('Delete',()=>dialog('Delete '+names[row.kind]+'?',el('p',{},'This removes “'+row.title+'” from your workspace.'),el('div',{class:'actions'},button('Cancel',()=>$('#dialog').close()),button('Delete record',async()=>{await mutate({action:'delete',id:row.id,revision:row.revision});$('#dialog').close();say('Deleted.');},'primary'))),'quiet'));
 dialog(row.title,content,actions);
}
export function item(r){
 const task=r.kind==='task'?taskDetails(r.taskDetails,r.status):null;
 const summary=task?[r.status==='Completed'?'Completed':task.priority,r.day,task.start,task.due&&'Due '+task.due,task.category]:[r.status,r.day,...(r.kind==='snippet'?[snippetMetadata(r).folder,snippetMetadata(r).favorite?'Favorite':'']:[])];
 return el('div',{class:'item'},icon(r.status==='Completed'?'check':r.kind==='snippet'?'archive':'notes'),el('div',{class:'grow'},button(r.title,()=>recordDetail(r),'quiet title'),el('small',{},summary.filter(Boolean).join(' · '))),button('Edit',()=>editor(r.kind,r)));
}
export function board(kind,heading,defaults={}){
 const list=el('div'),query=el('input',{type:'search',placeholder:'Search '+heading.toLowerCase(),'aria-label':'Search '+heading});
 function filter(){const results=rows(kind).filter(r=>(r.title+' '+r.detail+' '+r.status).toLowerCase().includes(query.value.toLowerCase()));list.replaceChildren(...(results.length?results.map(item):[el('p',{class:'empty'},query.value?'No matching records.':'No '+heading.toLowerCase()+' yet.')]));}
 query.oninput=filter;filter();
 return el('section',{class:'panel'},el('div',{class:'panel-head'},el('h2',{},heading),button('+ Add',()=>editor(kind,{},defaults),'primary')),query,list);
}
