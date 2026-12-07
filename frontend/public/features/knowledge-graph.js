import {el,button,field,select} from '../ui.js';
import {state} from '../data.js';
import {editor,recordDetail} from './records.js';
import {knowledgeKinds,knowledgeLabel,knowledgeLinks} from './knowledge-links.js';

let selected, view='Graph', kind='All types', search='';

function nodeButton(record,onSelect){
 return button([el('small',{},knowledgeLabel(record.kind)),el('b',{},record.title)],onSelect,'target');
}

export function knowledgeGraph(){
 const {nodes,edges}=knowledgeLinks(state.records);
 const byId=new Map(nodes.map(row=>[row.id,row]));
 const results=el('div',{class:'stack'});
 const relationship=el('div',{class:'stack'});
 const term=el('input',{type:'search',value:search,placeholder:'Find a knowledge item'});
 const kinds=select(['All types',...knowledgeKinds.map(knowledgeLabel)],kind,value=>{kind=value;draw();});
 const modes=select(['Graph','List'],view,value=>{view=value;draw();});
 function draw(){
   const q=search.trim().toLowerCase();
   const matches=nodes.filter(node=>(kind==='All types'||knowledgeLabel(node.kind)===kind)
     && node.title.toLowerCase().includes(q));
   results.replaceChildren(...(matches.length?matches.map(node=>{
     const control=nodeButton(node,()=>{selected=node.id;draw();relationship.querySelector('h3')?.focus();});
     control.setAttribute('aria-pressed',String(node.id===selected));
     return control;
   }):[el('p',{class:'empty'},'No matching knowledge items.')]));
   results.className=view==='Graph'?'grid':'stack';
   const node=byId.get(selected);
   if(!node){relationship.replaceChildren();return;}
   const incoming=edges.filter(edge=>edge.to===node.id).map(edge=>byId.get(edge.from));
   const outgoing=edges.filter(edge=>edge.from===node.id).map(edge=>byId.get(edge.to));
   const connected=(label,records)=>el('div',{class:'stack'},el('h4',{},label),
     records.length?records.map(row=>nodeButton(row,()=>{selected=row.id;draw();relationship.querySelector('h3')?.focus();})):el('small',{},'No links'));
   relationship.replaceChildren(
     el('div',{class:'panel-head'},el('h3',{tabindex:'-1'},node.title),button('Open record',()=>recordDetail(node))),
     el('div',{class:view==='Graph'?'grid':'stack'},connected('Backlinks',incoming),
       view==='Graph'?el('div',{class:'knowledge-center'},el('span',{'aria-hidden':'true'},'→'),el('b',{},node.title),el('span',{'aria-hidden':'true'},'→')):null,
       connected('Related content',outgoing))
   );
 }
 term.oninput=()=>{search=term.value;draw();};
 draw();
 return el('section',{class:'panel stack'},
   el('div',{class:'panel-head'},el('h2',{},'Personal knowledge graph'),button('+ Add note',()=>editor('note'))),
   el('p',{class:'muted'},'Add [[record title]] to a note, project or other knowledge record to connect it to a unique title.'),
   el('div',{class:'actions'},field('Search titles',term),field('Type',kinds),field('View',modes)),results,relationship);
}
