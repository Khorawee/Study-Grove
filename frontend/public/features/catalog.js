import {admissionsTools,admissionsDefaults} from './admissions.js';
import {academicTools} from './academic.js';
import {el,button,field,dialog,select,say,$,link} from '../ui.js';
import {rows,mutate} from '../data.js';
import {board,recordDetail,today,editor} from './records.js';
export const books=['The Art of Language','The Code Journey','The Database Handbook','The Book of Intelligence','The Mathematical World',"The Developer’s Workshop",'The Career Journal','The Scholar’s Guide','Beyond Reality','The Market Chronicles'];
const topics=['English & IELTS','Python & Algorithms','SQL','AI / ML / DL','Mathematics','Projects','Internships','GRE & Research','Quantum Computing','Quantitative Finance'];
export const countries={'United States':['MIT','Harvard University','Carnegie Mellon University','Stevens Institute of Technology','Arizona State University','University of Texas at Dallas','University of Texas at Arlington'],Singapore:['National University of Singapore','Nanyang Technological University','Singapore Management University','Singapore University of Technology and Design','Singapore University of Social Sciences'],Taiwan:['National Yang Ming Chiao Tung University','National Tsing Hua University','Taiwan Tech'],Japan:['Institute of Science Tokyo','University of Tsukuba','NAIST','JAIST'],China:['Tsinghua University','University of Science and Technology of China','Zhejiang University','Shanghai Jiao Tong University'],Australia:['Monash University','University of Technology Sydney','RMIT University'],'United Kingdom':['University of Southampton']};
export function library(){return el('div',{class:'stack'},el('div',{class:'actions'},link('Open AI Roadmap','ai-roadmap','btn')),el('div',{class:'grid'},books.map((name,i)=>button([el('small',{},topics[i]),el('h3',{},name)],()=>{const r=rows('book').find(x=>x.title===name);r?recordDetail(r):editor('book',{},{title:name,detail:topics[i]});},'book'))),board('book','My reading list'));}
export function targets(){
 const panel=el('div',{class:'panel stack'}),list=el('div',{class:'grid'}),query=el('input',{type:'search',placeholder:'Search universities','aria-label':'Search universities'}),country=select(['All countries',...Object.keys(countries)],'All countries',draw);
 function draw(){list.replaceChildren();for(const [region,names] of Object.entries(countries)){if(country.value!=='All countries'&&country.value!==region)continue;for(const name of names.filter(n=>n.toLowerCase().includes(query.value.toLowerCase())))list.append(button([el('b',{},name),el('small',{},region)],()=>{const r=rows('university').find(x=>x.title===name);r?recordDetail(r):editor('university',{},admissionsDefaults(name,region));},'target'));}if(!list.children.length)list.append('No matching universities.');}
 query.oninput=draw;draw();panel.append(el('h2',{},'University atlas'),el('div',{class:'actions'},query,country),list);return panel;
}
export function projectPage(){return el('div',{class:'stack'},board('project','Projects'),button('Use the CBCT hackathon project template',()=>editor('project',{},{title:'Alveolar Antral Artery Detection in CBCT Images',detail:'Read the existing codebase → map the architecture → review preprocessing → rebuild the dataset and DataLoader → train and validate → evaluate F1 → document experiments → rewrite and explain.'})),board('resource','Resources'));}
export function gpa(current,earned,total,target){if(![current,earned,total,target].every(Number.isFinite)||current<0||current>4||target<0||target>4||earned<0||total<=earned)return null;return {required:(target*total-current*earned)/(total-earned),maximum:(current*earned+(total-earned)*4)/total};}
export function academic(){
 const sections=[...academicTools(),...admissionsTools().flat(Infinity),board('exam','Exam reminders'),targets()];
 const shortcuts=el('nav',{class:'actions','aria-label':'Academic workspace sections'},
   sections.map(section=>{
     const heading=section.querySelector('h2');
     return heading?button(heading.textContent,()=>{
       heading.tabIndex=-1;
       heading.focus({preventScroll:true});
       section.scrollIntoView({block:'start'});
     },'quiet'):null;
   }));
 return el('div',{class:'stack'},shortcuts,sections);
}
export function cards(){const due=rows('flashcard').filter(r=>!r.day||r.day<=today());
 function review(r){dialog(r.title,button('Reveal answer',()=>dialog(r.title,el('p',{class:'readable'},r.detail),el('div',{class:'actions'},Object.entries({Again:0,Hard:1,Good:3,Easy:7}).map(([label,days])=>button(label,async()=>{const d=new Date(today()+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+days);await mutate({...r,action:'save',day:d.toISOString().slice(0,10),status:label});$('#dialog').close();say('Review scheduled.');}))))));}
 return el('div',{class:'stack'},el('div',{class:'panel row'},el('h2',{},due.length+' due for review'),due.length?button('Review next',()=>review(due[0]),'primary'):null),board('flashcard','Flashcards'));}
