import {state,mutate} from '../data.js';
import {button,dialog,el,field,say} from '../ui.js';

let lastMove=null;

async function move(row,day){
 if(!day||day===row.day)return;
 const oldDay=row.day;
 await mutate({...row,action:'save',day});
 const saved=state.records.find(record=>record.id===row.id);
 lastMove={id:row.id,revision:saved.revision,oldDay};
 window.dispatchEvent(new Event('grove-change'));
}

export function scheduledItem(row,node){
 if(row.kind!=='task')return node;
 node.draggable=true;
 node.ondragstart=e=>{e.dataTransfer.setData('application/x-study-grove-task',row.id);e.dataTransfer.effectAllowed='move';};
 node.append(button('Move',()=>{
   const input=el('input',{type:'date',value:row.day,required:true});
   const box=dialog('Move task',field('New scheduled date',input),button('Save date',async()=>{
     if(!input.reportValidity())return;
     try{await move(row,input.value);box.close();}catch(error){say(error.message);}
   }));
 }));
 return node;
}

export function dropTarget(cell,day){
 const type='application/x-study-grove-task';
 cell.ondragover=e=>{if(e.dataTransfer.types.includes(type))e.preventDefault();};
 cell.ondrop=async e=>{
   e.preventDefault();
   const row=state.records.find(record=>record.kind==='task'&&String(record.id)===e.dataTransfer.getData(type));
   if(row)try{await move(row,day);}catch(error){say(error.message);}
 };
}

export function undoMove(){
 const change=lastMove;
 if(!change)return null;
 return button('Undo task move',async()=>{
   const row=state.records.find(record=>record.id===change.id);
   if(!row||row.revision!==change.revision){say('Task changed since the move. Open it to edit the date.');return;}
   try{await mutate({...row,action:'save',day:change.oldDay});lastMove=null;window.dispatchEvent(new Event('grove-change'));}catch(error){say(error.message);}
 });
}
