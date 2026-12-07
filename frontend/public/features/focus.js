import {el,button,select,field,link,icon,say} from '../ui.js';
import {state,rows,mutate} from '../data.js';
import {timeLeft,elapsedTime,timerModes,studyMinutes,sessionHistory} from './timer-rules.js';

export const left=(t,now=Date.now())=>t?timeLeft(t,now):1500000;
export const clock=ms=>{
 const seconds=Math.ceil(ms/1000);
 return String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
};
function display(t){return clock(t?.mode==='Stopwatch'?Math.floor(elapsedTime(t)/1000)*1000:left(t));}

let finishing=false;
export async function tickFocus(){
 const active=state.timer;
 for(const node of document.querySelectorAll('[data-clock]'))node.textContent=display(active);
 if(active){
   const progress=document.querySelector('[data-focus-progress]');
   if(progress)progress.value=elapsedTime(active);
 }
 if(active&&active.started!==null&&left(active)===0&&!finishing){
   finishing=true;
   try {await mutate({action:'timer',command:'finish'});say('Focus timer finished.');}
   finally {finishing=false;}
 }
}

export function focusCard(){
 return el('section',{class:'panel focuscard'},
   el('div',{class:'panel-head'},el('h2',{},'Focus room'),icon('focus')),
   el('small',{},state.timer?.mode||'Pomodoro'),
   el('div',{class:'timerface','data-clock':''},display(state.timer)),
   link([icon('play'),state.timer?'Open session':'Start focusing'],'focus'));
}

export function focus(){
 const timer=state.timer;
 const minutes=el('input',{type:'number',min:1,max:240,value:25});
 const task=el('select',{},el('option',{value:''},'No linked task'),
   rows('task').filter(row=>row.status!=='Completed').map(row=>el('option',{value:row.id},row.title)));
 const mode=select(Object.keys(timerModes),timer?.mode||'Pomodoro',key=>{
   minutes.value=timerModes[key]||25;
   minutes.disabled=key==='Stopwatch';
   task.disabled=key.endsWith('break');
 });
 const cmd=command=>mutate({action:'timer',command,minutes:minutes.valueAsNumber,
   mode:mode.value,taskId:task.disabled?'':task.value});
 const taskTitle=id=>rows('task').find(row=>row.id===id)?.title;
 const sessionLabel=timer?.started!==null?'Session in progress':'Session paused';
 const fullscreen=e=>document.fullscreenElement?document.exitFullscreen():e.currentTarget.closest('.bigfocus').requestFullscreen();
 const timerPanel=el('section',{class:'panel bigfocus'},
   el('div',{class:'eyebrow'},timer?.mode||'Focus session'),
   el('div',{class:'timerface','data-clock':''},display(timer)),
   timer?el('progress',{'aria-label':'Session progress','data-focus-progress':'',max:timer.duration,value:elapsedTime(timer)}):
     el('div',{class:'actions'},field('Mode',mode),field('Minutes',minutes),field('Task',task)),
   el('p',{class:'empty'},timer?[sessionLabel,taskTitle(timer.taskId)].filter(Boolean).join(' · '):'Choose a timer and an optional task.'),
   el('div',{class:'actions'},
     button(timer?(timer.started===null?'Resume':'Pause'):'Start session',()=>cmd(timer?(timer.started===null?'resume':'pause'):'start'),'primary'),
     timer?.mode==='Stopwatch'?button('Save session',()=>cmd('finish')):null,
     timer?button(timer.mode.endsWith('break')?'Skip break':'Reset',()=>cmd('reset')):null,
     button('Fullscreen',fullscreen),link('Ambient sound','sound','btn')));
 const history=sessionHistory(state).slice(0,20);
 return el('div',{class:'stack'},timerPanel,el('section',{class:'panel focus-history'},
   el('h2',{},'Session history'),
   history.length?history.map(s=>el('div',{class:'item'},el('strong',{},studyMinutes(s.duration)+' min'),
     el('span',{},s.mode),el('small',{},[taskTitle(s.taskId),new Date(s.finished).toLocaleDateString()].filter(Boolean).join(' · ')))):
     el('p',{class:'empty'},'Your completed study sessions will appear here.')));
}
