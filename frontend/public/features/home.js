import {weatherTile} from './weather.js';
import {monthlyEvent} from './monthly-events.js';
import {el,button,link,icon} from '../ui.js';
import {state,rows,pref,totals} from '../data.js';
import {today,item,editor} from './records.js';
import {calendar} from './calendar.js';
import {focusCard} from './focus.js';
import {deadlines} from './planning.js';
import {sessionHistory,studyMinutes} from './timer-rules.js';
import {activity,streaks} from './activity.js';
export const season=()=>{const month=Number(today().slice(5,7))+(pref('Hemisphere','Northern')==='Southern'?6:0);return pref('Season','Auto')==='Auto'?['Winter','Spring','Summer','Autumn'][Math.floor(month%12/3)]:pref('Season','Auto');};
export function home(){
 const event=monthlyEvent(today(),pref('Seasonal events','On')==='On');
 const total=totals(),tasks=rows('task').filter(r=>r.day===today());
 const time=studyMinutes(sessionHistory(state).reduce((a,e)=>a+e.duration,0));
 const metrics=[['star','Level',1+Math.floor(total.xp/100)],['leaf','Experience',total.xp+' XP'],['coin','Grove Coins',total.coins],['clock','Study time',time+' min']];
 const quick=[['book','Learning Library','books'],['archive','Knowledge Archive','archive'],['project','Project Workshop','projects']];
 const hero=el('section',{class:'hero'},
   el('div',{class:'hero-copy'},el('div',{class:'eyebrow'},'Your personal study space'),
     el('h1',{},'Study Grove'),el('p',{},'Your little world of learning.'),
     el('div',{class:'actions'},link(['Enter the library',icon('arrow')],'tour','btn primary hero-enter'),
       button('Go to dashboard',()=>{
         const reduced=document.documentElement.classList.contains('reduce')||matchMedia('(prefers-reduced-motion: reduce)').matches;
         const target=document.getElementById('dashboard-overview');
         target.focus({preventScroll:true});
         target.scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'});
       },'hero-skip'))),
   link([icon('leaf'),' '+season()],'settings','btn season-tag'));
 return el('div',{},el('div',{class:'hero-track'},hero),
 event?el('div',{class:'panel row seasonal-event',style:'--event-accent:'+event.color},
   el('div',{class:'grow'},el('small',{},'Seasonal event'),el('h2',{},event.name)),
   link('Explore seasonal quests','quests'),link('Seasonal sound mix','sound')):null,
 el('div',{class:'sectionhead',id:'dashboard-overview',tabindex:'-1'},el('h2',{},'Grove overview'),el('small',{'data-date':''}),weatherTile()),el('div',{class:'stats'},metrics.map(([symbol,name,value])=>el('div',{class:'metric'},el('div',{class:'medallion'},icon(symbol)),el('div',{},el('small',{},name),el('strong',{},value))))),
 el('div',{class:'sectionhead'},el('h2',{},'On your desk'),link('Open planner →','planner','quiet')),
 el('div',{class:'dashgrid'},el('section',{class:'panel'},el('div',{class:'panel-head'},el('h2',{},'Today’s tasks'),el('span',{class:'badge'},tasks.filter(t=>t.status==='Completed').length+' / '+tasks.length)),tasks.length?tasks.slice(0,3).map(item):el('div',{class:'empty-task'},el('h3',{},'A clear page'),el('p',{},'Your tasks for today will appear here.')),button('+ Add task',()=>editor('task'),'quiet')),focusCard(),calendar(true)),
 el('div',{class:'sectionhead'},el('h2',{},'Quick access')),el('div',{class:'grid'},quick.map(([i,title,page])=>link([el('span',{class:'roundicon'},icon(i)),el('b',{},title),icon('arrow')],page,'panel quick'))),
 el('div',{class:'dashboard-bottom grid'},deadlines(),el('section',{class:'panel stack'},
   el('div',{class:'panel-head'},el('h2',{},'Daily quests'),link('View quests →','quests','quiet')),
   rows('quest').filter(q=>q.day===today()).slice(0,3).map(item),
   el('small',{},'Study streak · '+streaks(activity().active,today()).current+' days'))));
}
