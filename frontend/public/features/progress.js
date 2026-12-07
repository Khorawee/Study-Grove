import {secretRooms} from './secret-data.js';
import {el,button,icon,link} from '../ui.js';
import {state,rows,totals,mutate} from '../data.js';
export function rewards(page){
 const {xp,coins}=totals();
 if(page==='shop')return el('div',{class:'stack'},el('p',{class:'gold'},coins+' Grove Coins'),el('div',{class:'grid'},Object.entries(state.prices).map(([name,price])=>el('section',{class:'panel stack'},el('div',{class:'roundicon'},icon(name.includes('lamp')?'star':'leaf')),el('h3',{},name),state.inventory.includes(name)?el('small',{},'In your collection'):button('Redeem · '+price+' coins',()=>mutate({action:'buy',item:name}))))));
 if(page==='collection'){
   const collectibles=state.inventory.filter(item=>!Object.hasOwn(state.prices,item));
   const shopItems=Object.keys(state.prices).filter(item=>state.inventory.includes(item));
   return el('div',{class:'stack'},el('p',{class:'gold'},coins+' Grove Coins'),el('div',{class:'grid'},
     shopItems.concat(collectibles).map(name=>el('section',{class:'panel stack'},icon('star'),el('h3',{},name)))),
     state.inventory.length?null:link('Visit the reward shop','shop','quiet'));
 }
 if(page==='secret')return el('div',{class:'grid'},secretRooms.map(room=>
   el('div',{class:'panel stack'},icon('book'),el('h3',{},room.name),el('p',{},room.description),
     xp>=room.xp?link('Enter room','secret/'+room.id,'btn'):el('small',{},'Unlocks at '+room.xp+' XP'))));
 const flags=[['First Step',state.ledger.some(e=>e.xp>0),'Complete a learning activity'],['Focus Master',state.ledger.some(e=>e.event.startsWith('focus:')),'Finish a focus session'],['Code Explorer',rows('snippet').length>0,'Save a code snippet'],['Bookworm',rows('book').some(r=>r.status==='Completed'),'Complete a book'],['Project Builder',rows('project').some(r=>r.status==='Completed'),'Complete a project']];
 return el('div',{class:'grid'},flags.map(([n,done,how])=>el('div',{class:'panel stack'},icon('star'),el('h3',{},n),el('small',{},done?'Earned':how))));
}
