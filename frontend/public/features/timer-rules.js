export const timerModes={'Pomodoro':25,'Deep work':50,'Custom':30,'Short break':5,'Long break':15,'Stopwatch':0};
const limit=240*60000;

export function timeLeft(timer,now=Date.now()){
 const active=timer.started===null?0:Math.max(0,now-timer.started);
 return Math.max(0,timer.remaining-active);
}

export function elapsedTime(timer,now=Date.now()){
 return timer.duration-timeLeft(timer,now);
}

export function changeTimer(timer,{command,minutes,mode,taskId},now){
 if(command==='start'&&!timer){
   if(!Object.hasOwn(timerModes,mode)||(mode!=='Stopwatch'&&(!Number.isInteger(minutes)||minutes<1||minutes>240))){
     throw Object.assign(Error('Invalid timer.'),{status:400});
   }
   const duration=mode==='Stopwatch'?limit:minutes*60000;
   return {timer:{mode,duration,remaining:duration,started:now,taskId:mode.endsWith('break')?null:taskId||null}};
 }
 if(command==='reset')return {timer:null};
 if(timer){
   const remaining=timeLeft(timer,now);
   if(command==='pause'&&timer.started!==null&&remaining>0)return {timer:{...timer,remaining,started:null}};
   if(command==='resume'&&timer.started===null)return {timer:{...timer,started:now}};
   if(command==='finish'&&(remaining===0||timer.mode==='Stopwatch')){
     const duration=timer.duration-remaining;
     return {timer:null, session:!timer.mode.endsWith('break')&&duration>0?{mode:timer.mode,duration,taskId:timer.taskId||null}:null};
   }
 }
 throw Object.assign(Error('Timer state changed.'),{status:409});
}

export function studyMinutes(duration){
 return Math.round(duration/6000)/10;
}

export function sessionHistory(state){
 const sessions=state.sessions||[];
 const logged=new Set(sessions.map(s=>s.id));
 const legacy=state.ledger.filter(e=>e.event.startsWith('focus:')).map(e=>{
   const [,duration,id]=e.event.split(':');
   return {id,duration:Number(duration),mode:'Focus',finished:e.created};
 }).filter(session=>!logged.has(session.id));
 return [...sessions,...legacy].toSorted((a,b)=>b.finished.localeCompare(a.finished));
}
