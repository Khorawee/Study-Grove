export const $=selector=>document.querySelector(selector);
export function el(tag,props={},...children){
 const node=document.createElement(tag);
 for(const [key,value] of Object.entries(props)){
   if(key.startsWith('on')) node.addEventListener(key.slice(2),value);
   else if(key==='class') node.className=value;
   else if(key==='checked') node.checked=value;
   else if(value!==undefined && value!==false) node.setAttribute(key,value);
 }
 node.append(...children.flat(Infinity).filter(x=>x!==null&&x!==undefined));return node;
}
const paths={home:'M3 10l9-7 9 7v10h-6v-6H9v6H3z',planner:'M4 6h16v15H4z M4 10h16 M8 3v5 M16 3v5',quests:'M5 3h14v18l-7-4-7 4z M9 10l2 2 4-4',focus:'M9 2h6 M12 6a8 8 0 1 0 .01 0 M12 10v5l3 1',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',tree:'M12 2l-6 8h3l-5 7h7v4h2v-4h7l-5-7h3z',archive:'M3 4h18v5H3z M5 9v11h14V9 M10 13h4',project:'M2 7V5h7l2 2h11v13H2z',notes:'M6 3h13v18H6z M9 7h7 M9 11h7 M9 15h4',career:'M3 8h18v12H3z M8 8V5h8v3 M3 12q9 5 18 0',globe:'M12 2a10 10 0 1 0 .01 0 M2 12h20 M12 2q-9 10 0 20 9-10 0-20',chart:'M3 3v18h18 M7 16v-4 M12 16V8 M17 16V5',settings:'M3 7h18 M3 17h18 M8 4v6 M16 14v6',sound:'M4 9h4l5-5v16l-5-5H4z M16 8q4 4 0 8 M19 5q7 7 0 14',search:'M10 3a7 7 0 1 0 .01 0 M15 15l6 6',arrow:'M4 12h15 M14 6l6 6-6 6',clock:'M12 2a10 10 0 1 0 .01 0 M12 6v6l4 3',leaf:'M4 19Q2 4 21 3q-1 17-14 14 M3 21l12-12',menu:'M3 6h18 M3 12h18 M3 18h18',fire:'M13 2q2 6 6 9c7 12-14 15-14 4q0-4 4-8 0 5 3 5z',coin:'M12 3a9 9 0 1 0 .01 0 M12 7l4 5-4 5-4-5z',star:'M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z',play:'M7 4l13 8-13 8z',plus:'M12 4v16 M4 12h16',check:'M4 12l5 5L20 6'};
export function icon(name){
 const ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');
 for(const [k,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.6','stroke-linejoin':'round','stroke-linecap':'round','aria-hidden':'true',class:'icon'})) s.setAttribute(k,v);
 p.setAttribute('d',paths[name]||paths.leaf);s.append(p);return s;
}
export const button=(label,fn,cls='')=>el('button',{type:'button',class:cls,onclick:fn},label);
export const link=(label,page,cls='')=>el('a',{href:'#/'+page,class:cls},label);
export function dialog(title,...content){
 const d=$('#dialog'),close=button('×',()=>d.close(),'close');
 close.setAttribute('aria-label','Close dialog');
 d.setAttribute('aria-labelledby','dialog-title');
 d.replaceChildren(el('div',{class:'panel-head'},el('h2',{id:'dialog-title'},title),close),...content);
 if(!d.open)d.showModal();
 return d;
}
export function say(message){const n=$('#notice');n.textContent=message;clearTimeout(say.timer);say.timer=setTimeout(()=>n.textContent='',4500);}
export const field=(label,node)=>el('label',{class:'field'},label,node);
export const dayIn=(zone='Asia/Bangkok')=>new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
export function select(options,value,change){const s=el('select',change?{onchange:e=>change(e.target.value)}:{});for(const option of options)s.append(el('option',{value:option},option));s.value=value;return s;}
