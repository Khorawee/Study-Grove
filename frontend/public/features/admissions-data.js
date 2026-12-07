import {dateOnly} from './task-details.js';
import {httpsLink} from './snippet-data.js';

const universityFields=[
 ['country','Country'],['city','City'],['website','Official website','url'],
 ['latitude','Latitude','latitude'],['longitude','Longitude','longitude']
];
const programFields=[
 ['university','University'],['degree','Degree type'],
 ['route','Program route',['Coursework','Research','Mixed']],
 ['field','Field of study'],['research','Research area or potential supervisors'],
 ['gpa','Minimum GPA'],['ielts','Minimum IELTS'],['toefl','Minimum TOEFL'],
 ['gre','GRE requirement'],['gmat','GMAT requirement'],
 ['recommended','Recommended applicant profile','textarea'],
 ['tuition','Tuition and currency'],['documents','Required documents','textarea'],
 ['scholarships','Relevant scholarships']
];
const scholarshipFields=[
 ['provider','Funding organization'],['university','Applicable university or region'],
 ['coverage','Funding level',['Fully funded','Partially funded','Tuition only','Living allowance','Research or teaching assistantship']],
 ['tuition','Tuition coverage'],['stipend','Living stipend and currency'],
 ['eligibility','Eligibility requirements','textarea'],['documents','Required documents','textarea']
];
const evidence=[['source','Source URL','url'],['verified','Last verified date','date']];
const priority=['priority','Priority',['Low','Normal','High']];

export const admissionFields={
 university:[...universityFields,...programFields.filter(([key])=>key!=='university'),
   ['program','Program of interest'],priority,...evidence],
 program:[...programFields,priority,...evidence],
 scholarship:[...scholarshipFields,priority,...evidence],
 'research-plan':[
   ['topic','Research question'],['supervisor','Supervisor or lab'],['methods','Methods and skills to learn','textarea'],
   ['output','Planned output or milestone'],...evidence
 ],
 funding:[
   ['direction','Budget item',['Expense','Funding']],
   ['label','Category',['Tuition','Living costs','Travel','Visa & documents','Other']],
   ['currency','Currency code','currency'],['amount','Amount','amount'],
   ['confirmed','Stage',['Estimate','Confirmed']]
 ]
};

export const admissionStatuses={
 university:['Interested','Researching','Preparing','Applied','Accepted','Rejected'],
 program:['Interested','Researching','Preparing','Applied','Accepted','Rejected'],
 scholarship:['Researching','Preparing','Applied','Awarded','Rejected'],
 'research-plan':['Exploring','In progress','Completed'],
 funding:['Open']
};

export const admissionKinds=Object.keys(admissionFields);
export const additionalAdmissionKinds=['program','research-plan','funding'];
const schema='grove.admission.1';

export function decodeAdmission(record){
 const detail=record.detail??'';
 try{
   const data=JSON.parse(detail);
   if(data?.schema===schema)return data;
 }catch{/* Legacy records use plain notes. */}
 return {notes:detail};
}

export function validateAdmission(kind,input){
 const fields=admissionFields[kind];
 const result={schema};
 for(const [key,label,type] of fields){
   const value=input[key]??'';
   if(typeof value!=='string'||value.length>(type==='textarea'?2000:type==='url'?600:200)){
     throw Error('Check '+label.toLowerCase()+'.');
   }
   const clean=value.trim();
   if(clean&&Array.isArray(type)&&!type.includes(clean))throw Error('Choose a valid '+label.toLowerCase()+'.');
   if(clean&&type==='date'&&!dateOnly(clean))throw Error('Choose a valid verification date.');
   if(clean&&['latitude','longitude'].includes(type)){
     const max=type==='latitude'?90:180;
     if(!/^-?\d+(?:\.\d+)?$/.test(clean)||Math.abs(Number(clean))>max)throw Error('Check campus coordinates.');
   }
   if(type==='amount'&&(!/^\d{1,10}(?:\.\d{1,2})?$/.test(clean)||Number(clean)<=0)){
     throw Error('Enter a positive amount with at most two decimal places.');
   }
   if(type==='currency'&&!/^[A-Za-z]{3}$/.test(clean))throw Error('Enter a three-letter currency code.');
   if(type==='url'){
     try{result[key]=httpsLink(clean);}catch{throw Error(label+' must use HTTPS without credentials.');}
   }else result[key]=type==='currency'?clean.toUpperCase():clean;
 }
 if(kind==='university'&&Boolean(result.latitude)!==Boolean(result.longitude))throw Error('Enter both campus coordinates.');
 if(kind==='funding'&&(!result.direction||!result.label||!result.confirmed))throw Error('Choose a budget item, category and stage.');
 const notes=input.notes??'';
 if(typeof notes!=='string'||notes.length>4000)throw Error('Notes must be 4,000 characters or fewer.');
 return {...result,notes};
}

export function validateAdmissionRecord(kind,detail){
 if(!admissionKinds.includes(kind))return;
 const data=decodeAdmission({detail});
 if(data.schema===schema)validateAdmission(kind,data);
 else if(additionalAdmissionKinds.includes(kind))throw Error('Enter structured admissions details.');
}

export function fundingTotals(records){
 const totals=new Map();
 for(const record of records){
   const item=decodeAdmission(record);
   if(item.schema!==schema)continue;
   const group=totals.get(item.currency)??{expense:0,confirmed:0,estimated:0};
   const cents=Math.round(Number(item.amount)*100);
   if(item.direction==='Expense')group.expense+=cents;
   else if(item.confirmed==='Confirmed')group.confirmed+=cents;
   else group.estimated+=cents;
   totals.set(item.currency,group);
 }
 return totals;
}

export function documentedCampus(row){
 const data=decodeAdmission(row);
 if(!data.latitude||!data.longitude||!data.source||!data.verified)return null;
 return {title:row.title,latitude:Number(data.latitude),longitude:Number(data.longitude)};
}
