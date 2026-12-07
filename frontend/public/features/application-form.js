import {el,field,select} from '../ui.js';
import {applicationDetails,careerTracks,validateApplication,httpsURL} from './application-data.js';

const definitions=[
 ['company','Company','text'],['position','Position','text'],['url','Application link','url'],
 ['track','Career track','select'],['contact','Contact person','text'],['stage','Interview stage','text'],
 ['applied','Applied date','date'],['interview','Interview date','date'],['followUp','Follow-up date','date'],
 ['periodStart','Internship start','date'],['periodEnd','Internship end','date'],
 ['resume','Resume version','text'],['coverLetter','Cover letter version','text']
];

export function applicationFields(record){
 const details=applicationDetails(record);
 const start=record.id?'':'2027-06-01',end=record.id?'':'2027-11-30';
 const inputs=Object.fromEntries(definitions.map(([key,,type])=>{
   const defaultValue=key==='periodStart'?start:key==='periodEnd'?end:'';
   const value=details[key]??defaultValue;
   return [key,type==='select'?select(['',...careerTracks],value):
     el('input',{type,value,maxlength:key==='url'?600:200,required:key==='company'||key==='position'})];
 }));
 const description=el('textarea',{maxlength:5000},details.description||'');
 const notes=el('textarea',{maxlength:5000},details.notes||'');
 return {
   fields:[el('div',{class:'form-grid'},definitions.map(([key,label])=>field(label,inputs[key]))),
     field('Job description',description),field('Notes',notes)],
   read(){
     const info=validateApplication({...Object.fromEntries(Object.entries(inputs).map(([k,n])=>[k,n.value])),
       description:description.value,notes:notes.value});
     return {title:(info.company+' · '+info.position).slice(0,200),detail:JSON.stringify(info)};
   }
 };
}

export function applicationSummary(record){
 const details=applicationDetails(record);
 const url=httpsURL(details.url);
 return el('div',{class:'stack'},
   el('div',{class:'form-grid'},definitions.filter(([key])=>key!=='url'&&details[key]).map(([key,label])=>
     el('div',{},el('small',{},label),el('p',{},details[key])))),
   details.description?el('pre',{class:'readable'},details.description):null,
   details.notes?el('pre',{class:'readable'},details.notes):null,
   url?el('a',{href:url,target:'_blank',rel:'noopener noreferrer',class:'quiet'},'Open application page ↗'):null);
}
