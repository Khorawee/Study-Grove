import {lightingModes,weatherModes,customWeather} from './environment-data.js';
import {el,field,select,button,say,dialog,$} from '../ui.js';
import {state,pref,setting,mutate,deviceMode} from '../data.js';
import {weatherPanel} from './weather.js';
export function settings(){
  const portable=location.protocol==='file:';
 const switcher=portable?null:el('a',{class:'btn',href:deviceMode()?'/':'/?workspace=device'},
   deviceMode()?'Open SQLite workspace':'Open device workspace');
 const nameFields=['Dog','Cat','Bird'].map(species=>{
   const name=species+' name';
   return field(name,el('input',{value:pref(name,''),maxlength:40,placeholder:species,
     onchange:event=>setting(name,event.target.value.trim())}));
 });
 const companions=el('section',{class:'panel stack'},el('h2',{},'Companion names and appearance'),
   el('div',{class:'grid'},nameFields,field('Cat coat',select(['Charcoal cat','Orange tabby','Tuxedo cat'],
     pref('Cat coat','Charcoal cat'),value=>setting('Cat coat',value)))));
 const groups=[['Appearance',[['Theme',['Dark','Light','System']],['Motion',['Standard','Reduced']],['Font size',['Standard','Large']]]],['Environment',[['Seasonal events',['On','Off']],['Hemisphere',['Northern','Southern']],['Lighting',lightingModes],['Weather mode',weatherModes],['Custom weather',customWeather],['3D quality',['Auto','Low','Medium','High']],['Particle density',['Low','Off','Medium','High']],['Animal animation',['On','Off']],['Scene discoveries',['On','Off']],['Environment animation',['On','Off']],['Date language',['English','Thai']],['Season',['Auto','Winter','Spring','Summer','Autumn']],['Timezone',['Asia/Bangkok','UTC','Asia/Tokyo','Asia/Singapore','Europe/London','America/New_York']],['Clock',['24-hour','12-hour']],['Dog',['Visible','Hidden']],['Cat',['Visible','Hidden']],['Bird',['Visible','Hidden']]]]];
 function backup(){const blob=new Blob([JSON.stringify({version:1,records:state.records,ledger:state.ledger,inventory:state.inventory,timer:state.timer},null,2)],{type:'application/json'});const a=el('a',{href:URL.createObjectURL(blob),download:'study-grove-backup.json'});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);}
 const input=el('input',{type:'file',accept:'application/json,.json','aria-label':'Import record backup'});input.onchange=async()=>{const f=input.files[0];if(!f)return;if(f.size>60000)throw Error('Record import currently supports 60 KB per file.');const data=JSON.parse(await f.text());if(data.version!==1||!Array.isArray(data.records))throw Error('Unsupported backup format.');dialog('Import records?',el('p',{},data.records.length+' records found. New records will be merged into this workspace. Existing IDs are kept. Reward balances and active timers stay as they are.'),button('Merge records',async()=>{await mutate({action:'import',records:data.records});$('#dialog').close();say('Record import completed.');},'primary'));};
 return el('div',{class:'stack'},groups.map(([title,items])=>el('section',{class:'panel stack'},el('h2',{},title),el('div',{class:'grid'},items.map(([k,opts])=>field(k,select(opts,pref(k,opts[0]),v=>setting(k,v))))))),companions,el('section',{class:'panel stack'},el('h2',{},'Workspace data'),el('p',{class:'muted'},'Local guest workspace · Keep a backup before clearing browser cookies.'),el('div',{class:'actions'},button('Export JSON backup',backup),input,switcher)),weatherPanel());
}
