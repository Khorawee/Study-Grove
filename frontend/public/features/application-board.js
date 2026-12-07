import {el,button,dialog,field,select,say} from '../ui.js';
import {mutate,state} from '../data.js';
import {applicationStatuses} from './application-data.js';

const transferType='application/x-study-grove-application';

async function moveApplication(row,status){
 if(row.status===status)return;
 try{
   await mutate({...row,action:'save',status});
   say('Application moved to '+status+'.');
 }catch(error){say(error.message);}
}

export function applicationCard(row,open){
 const card=el('div',{class:'stack',draggable:'true'},button(row.title,open,'target'),
   button('Move status',()=>{
     const status=select([...new Set([...applicationStatuses,row.status])],row.status);
     const box=dialog('Move application',field('New status',status),
       button('Save status',async()=>{await moveApplication(row,status.value);box.close();}));
   },'quiet'));
 card.ondragstart=event=>{
   event.dataTransfer.setData(transferType,row.id);
   event.dataTransfer.effectAllowed='move';
 };
 return card;
}

export function applicationColumn(status,cards){
 const column=el('section',{class:'panel stack'},el('h3',{},status),cards);
 column.ondragover=event=>{if(event.dataTransfer.types.includes(transferType))event.preventDefault();};
 column.ondrop=event=>{
   event.preventDefault();
   const id=event.dataTransfer.getData(transferType);
   const row=state.records.find(record=>record.kind==='internship'&&record.id===id);
   if(row)moveApplication(row,status);
 };
 return column;
}
