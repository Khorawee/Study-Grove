import {secretFor} from './features/secret-data.js';
import {knowledgeGraph} from './features/knowledge-graph.js';
import {academicKinds} from './features/academic-data.js';
import {el,$,button,link,icon,dialog,say} from './ui.js';
import {load,state,pref,deviceMode} from './data.js';
import {pages,groups} from './navigation.js';
import {home} from './features/home.js';
import {board,recordDetail,editor} from './features/records.js';
import {calendar} from './features/calendar.js';
import {focus,tickFocus} from './features/focus.js';
import {library,targets,academic,cards,projectPage} from './features/catalog.js';
import {settings} from './features/settings.js';
import {rewards} from './features/progress.js';
import {analytics} from './features/activity.js';
import {sound} from './features/ambience.js';
import {planner,skills,dailyQuests} from './features/planning.js';
import {archive} from './features/archive.js';
import {career} from './features/career.js';
import {aiRoadmap,roadmapTitle} from './features/ai-roadmap.js';
import {animateWorkspace} from './features/workspace-motion.js';
const pageId=()=>location.hash.replace(/^#\/?/,'')||'home';
function search(){
 const q=el('input',{type:'search',placeholder:'Find a page or record…','aria-label':'Search workspace',autofocus:true}),list=el('div',{class:'stack'});
 function draw(){const s=q.value.toLowerCase();const matches=[...pages.map(([id,title,i])=>({title,i,run:()=>location.hash='/'+id})),...state.records.filter(r=>r.kind!=='setting'&&!academicKinds.includes(r.kind)).map(r=>({title:r.title,i:'notes',run:()=>recordDetail(r)}))].filter(x=>x.title.toLowerCase().includes(s)).slice(0,15);list.replaceChildren(...matches.map(x=>button([icon(x.i),' '+x.title],()=>{$('#dialog').close();x.run();},'target')),matches.length?'':'No matching results.');}q.oninput=draw;draw();dialog('Search your grove',el('div',{class:'stack'},q,list));q.focus();
}
function navigation(id,title){
 const side=$('#sidebar'),brand=link([el('img',{src:'/assets/leaf.svg',alt:''}),'Study Grove'],'home','brand');
 side.replaceChildren(brand,...Object.entries(groups).map(([group,items])=>el('nav',{'aria-label':group},el('div',{class:'group'},group),items.map(([key,name,i])=>{const a=link([icon(i),name],key,'navlink'+(id===key?' active':''));if(id===key)a.setAttribute('aria-current','page');return a;}))));
 const menu=button(icon('menu'),()=>document.body.classList.toggle('navopen'),'menu');menu.ariaLabel='Toggle navigation';
 const searchButton=button([icon('search'),el('span',{},'Search your grove'),el('kbd',{},'Ctrl K')],search,'searchbtn');searchButton.ariaLabel='Search your grove';
 $('#topbar').replaceChildren(menu,el('div',{class:'crumb'},deviceMode()?'Device workspace  /  ':'Workspace  /  ',el('b',{},title)),el('div',{class:'grow'}),searchButton,link(icon('leaf'),'settings','avatar'));$('#topbar .avatar').ariaLabel='Workspace settings';
}
function clock(){const now=new Date(),zone=pref('Timezone','Asia/Bangkok');for(const n of document.querySelectorAll('[data-date]'))n.textContent=new Intl.DateTimeFormat(pref('Date language','English')==='Thai'?'th-TH':'en-GB',{timeZone:zone,weekday:'short',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit',hour12:pref('Clock','24-hour')==='12-hour'}).format(now);tickFocus().catch(e=>say(e.message));}
const views={home,graph:knowledgeGraph,planner,calendar,quests:dailyQuests,focus,books:library,'ai-roadmap':aiRoadmap,skills,archive,projects:projectPage,journal:()=>board('note','Notes'),cards,internships:career,masters:academic,memories:()=>board('memory','Memories'),analytics,sound,settings};
let generation=0,lastRenderedRoute;
async function render(){
 const ticket=++generation;window.dispatchEvent(new Event('grove-leave'));const route=pageId(),room=route.startsWith('secret/')?secretFor(route.slice(7)):null,id=room?'secret':route,meta=pages.find(p=>p[0]===id),title=room?.name||meta?.[1]||'Page unavailable';
 document.documentElement.classList.toggle('light',pref('Theme','Dark')==='Light'||(pref('Theme','Dark')==='System'&&matchMedia('(prefers-color-scheme:light)').matches));document.documentElement.classList.toggle('reduce',pref('Motion','Standard')==='Reduced');document.documentElement.style.fontSize=pref('Font size','Standard')==='Large'?'18px':'15px';
 navigation(id,title);document.title=title+' · Study Grove';
 let content;if(room){const {secretChamber}=await import('./scenes/secret-chamber.js');if(ticket!==generation)return;content=secretChamber(room);}else if(Object.hasOwn(views,id))content=views[id]();else if(['grove','room','tour'].includes(id)){const {world}=await import('./scenes/world.js');if(ticket!==generation)return;content=world(id);}else if(id==='globe'){const {atlas}=await import('./scenes/atlas.js');if(ticket!==generation)return;content=el('div',{class:'stack'},atlas(),targets());}
 else if(['shop','collection','achievements','secret'].includes(id))content=rewards(id);else content=link('Return home','home','btn');
 const group=Object.entries(groups).find(([,items])=>items.some(p=>p[0]===id))?.[0]||'Study';
 const main=$('#main');
 main.replaceChildren(...(id==='home'?[]:[el('div',{class:'pagehead'},el('div',{class:'eyebrow'},group),el('h1',{},id==='ai-roadmap'?roadmapTitle:title))]),content);
 if(lastRenderedRoute!==route)scrollTo(0,0);
 animateWorkspace(main,lastRenderedRoute!==route);
 lastRenderedRoute=route;
 clock();
}
window.addEventListener('hashchange',()=>{document.body.classList.remove('navopen');$('#dialog').close();render();$('#main').focus({preventScroll:true});});window.addEventListener('grove-change',render);
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search();}if(e.key==='Escape')document.body.classList.remove('navopen');});
document.addEventListener('click',e=>{if(document.body.classList.contains('navopen')&&!e.target.closest('#sidebar,.menu'))document.body.classList.remove('navopen');});
window.addEventListener('unhandledrejection',e=>{say(e.reason?.message||'Action failed.');});
if(location.protocol!=='file:'&&'serviceWorker' in navigator){
 navigator.serviceWorker.register('/sw.js').then(registration=>{
   const showUpdate=()=>say('Study Grove update ready. Save your work and close all Study Grove tabs to apply it.');
   if(registration.waiting)showUpdate();
   registration.addEventListener('updatefound',()=>{
     const worker=registration.installing;
     worker?.addEventListener('statechange',()=>{
       if(worker.state==='installed'&&navigator.serviceWorker.controller)showUpdate();
     });
   });
 }).catch(()=>{});
}
try{await load();await render();setInterval(clock,1000);}catch(e){$('#main').replaceChildren(el('h1',{},'Workspace unavailable'),button('Retry SQLite workspace',()=>location.reload()),deviceMode()?null:el('p',{},el('a',{href:'/?workspace=device'},'Open device workspace'),' on this browser. It has its own records.'));}
