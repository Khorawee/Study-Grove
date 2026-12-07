import {el,field,select} from '../ui.js';
import {admissionFields,decodeAdmission,validateAdmission} from './admissions-data.js';

export function admissionForm(kind,row){
 const data=decodeAdmission(row);
 const fields=admissionFields[kind].map(([key,label,type='text'])=>{
   const value=data[key]??'';
   const control=Array.isArray(type)?select(['',...type],value)
     :type==='textarea'?el('textarea',{maxlength:2000},value)
     :el('input',{type:['url','date'].includes(type)?type:'text',value,
       inputmode:['latitude','longitude','amount'].includes(type)?'decimal':undefined,
       maxlength:type==='url'?600:200,required:kind==='funding'});
   if(kind==='funding'&&Array.isArray(type))control.required=true;
   return {key,label,control};
 });
 const notes=el('textarea',{maxlength:4000},data.notes);
 const title=el('input',{value:row.title??'',required:true,maxlength:200});
 return {
   fields:[field(kind==='university'?'University name':'Name',title),
     el('div',{class:'form-grid'},fields.map(({label,control})=>field(label,control))),field('Notes',notes)],
   read:()=>({
     title:title.value,
     detail:JSON.stringify(validateAdmission(kind,{
       ...Object.fromEntries(fields.map(({key,control})=>[key,control.value])),notes:notes.value
     }))
   })
 };
}

export function admissionSummary(row){
 const details=decodeAdmission(row);
 const evidence=details.source&&details.verified;
 return el('div',{class:'stack'},
   row.kind==='funding'||row.kind==='research-plan'?null:el('p',{class:'muted'},
     evidence?'Source recorded and checked on '+details.verified:'Admissions information to be verified.'),
   el('dl',{class:'form-grid'},admissionFields[row.kind].filter(([key])=>details[key]).map(([key,label,type])=>
     el('div',{},el('dt',{},label),el('dd',{},type==='url'?
       el('a',{href:details[key],target:'_blank',rel:'noopener noreferrer'},'Open '+label.toLowerCase()):details[key])))),
   details.notes?el('p',{class:'readable'},details.notes):null);
}
