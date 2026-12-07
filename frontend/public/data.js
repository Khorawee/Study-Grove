export let state={records:[],ledger:[],inventory:[],prices:{},timer:null};
export const rows=kind=>state.records.filter(r=>r.kind===kind);
export const pref=(name,fallback)=>rows('setting').find(r=>r.title===name)?.detail??fallback;
export const deviceMode=()=>location.protocol==='file:'||new URLSearchParams(location.search).get('workspace')==='device';
async function access(body){
 if(deviceMode()){const {deviceState}=await import('./offline/repository.js');return deviceState(body);}
 const options=body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{};
 const res=await fetch('/api/state',options);const data=await res.json();if(!res.ok)throw Error(data.error||'Workspace unavailable');return data;
}
export async function load(){state=await access();}
export async function mutate(body){state=await access(body);window.dispatchEvent(new Event('grove-change'));}
export const setting=(title,detail)=>mutate({...rows('setting').find(r=>r.title===title),action:'save',kind:'setting',title,detail});
export const totals=()=>state.ledger.reduce((v,e)=>({xp:v.xp+e.xp,coins:v.coins+e.coins}),{xp:0,coins:0});
