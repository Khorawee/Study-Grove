import {el} from '../ui.js';

const cooldowns=new Map();
export function sceneDiscovery(stage,kind,enabled){
 if(!enabled||Date.now()-(cooldowns.get(kind)??0)<60000)return false;
 cooldowns.set(kind,Date.now());
 const effect=el('div',{class:'scene-discovery '+kind,'aria-hidden':'true'});
 if(kind==='fireflies')for(let i=0;i<6;i++)effect.append(el('i',{style:'--x:'+(12+i*14)+'%;--y:'+(45+i*17%39)+'%;--wait:'+i*.6+'s'}));
 stage.append(effect);
 setTimeout(()=>effect.remove(),kind==='fireflies'?7500:3600);
 return true;
}
