import {dateOnly} from './task-details.js';

export const applicationStatuses=['Interested','Preparing','Applied','Under Review','Assessment','Interview',
 'Final Interview','Offer','Rejected','Withdrawn'];
export const careerTracks=['AI Engineer','ML Engineer','Data Scientist','Data Engineer','Software Engineer','DevOps Engineer','Infrastructure Engineer'];

export function applicationDetails(record){
 try{
   const parsed=JSON.parse(record.detail);
   if(parsed?.schema==='grove.internship.1')return parsed;
 }catch{/* Older records contain plain notes. */}
 return {company:'',position:record.title||'',notes:record.detail||''};
}

export function httpsURL(value){
 if(typeof value!=='string'||!value.trim())return '';
 try{
   const url=new URL(value);
   if(url.protocol==='https:'&&!url.username&&!url.password)return url.href;
 }catch{/* The editor shows the validation message. */}
 return '';
}

export function validateApplication(info){
 const {company,position,url,applied,interview,followUp,periodStart,periodEnd}=info;
 if(!company.trim()||!position.trim())throw Error('Enter a company and position.');
 if(url&&!httpsURL(url))throw Error('Use an HTTPS application link.');
 if([applied,interview,followUp,periodStart,periodEnd].some(v=>v&&!dateOnly(v)))throw Error('Check application dates.');
 if(periodStart&&periodEnd&&periodEnd<periodStart)throw Error('The internship end date must follow its start date.');
 return {...info,schema:'grove.internship.1',company:company.trim(),position:position.trim(),url:httpsURL(url)};
}

export function careerAppointments(record){
 if(record.kind!=='internship')return [];
 const app=applicationDetails(record);
 return [['Interview',app.interview],['Follow-up',app.followUp]].filter(([,day])=>dateOnly(day));
}
