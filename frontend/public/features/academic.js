import {el,button,dialog,field,select,say} from '../ui.js';
import {rows,mutate} from '../data.js';
import {documents,exams,grades,profileFor,projectGpa,validateAcademic} from './academic-data.js';

const profileTitle='Academic targets';
const enrollment='2028';
const numberInput=(value,min,max,step='any')=>el('input',{type:'number',value,min,max,step,required:true});
const format=value=>value===null?'Unavailable':value.toFixed(2);

function recordForm(heading, fields, save){
 const submit=el('button',{type:'submit',class:'primary'},'Save');
 const form=el('form',{class:'stack'},fields,submit);
 const box=dialog(heading,form);
 form.onsubmit=async event=>{
   event.preventDefault();
   submit.disabled=true;
   try{await save();box.close();say('Saved to your workspace.');}
   catch(error){say(error.message);}
   finally{submit.disabled=false;}
 };
}

async function saveAcademic(kind,row,title,data,day=''){
 const detail=JSON.stringify(validateAcademic(kind,JSON.stringify(data)));
 await mutate({action:'save',id:row?.id,revision:row?.revision,kind,title,detail,day});
}

function changeProfile(row,profile){
 const labels={
   current:'Current GPA',earned:'Total credits earned',graded:'GPA-bearing credits earned',
   required:'Degree credit requirement',pending:'Pending credits',target:'Primary GPA target',
   stretch:'Stretch GPA target'
 };
 const inputs=Object.entries(labels).map(([key,label])=>{
   const isGpa=['current','target','stretch'].includes(key);
   return {key,label,input:numberInput(profile[key],key==='required'?1:0,isGpa?4:1000)};
 });
 const confirmed=el('input',{type:'checkbox',checked:profile.confirmed});
 recordForm('Edit academic targets',[
   el('div',{class:'grid'},inputs.map(({label,input})=>field(label,input))),
   el('label',{class:'row'},confirmed,'I verified the GPA and credit counts against my transcript')
 ],()=>saveAcademic('academic-profile',row,profileTitle,{
   ...profile,...Object.fromEntries(inputs.map(({key,input})=>[key,input.valueAsNumber])),confirmed:confirmed.checked
 }));
}

function editCourse(row){
 const data=row?validateAcademic(row.kind,row.detail):{credits:3,grade:'A'};
 const title=el('input',{value:row?.title??'',required:true,maxlength:200});
 const credits=numberInput(data.credits,0.5,60);
 const grade=select(Object.keys(grades),data.grade);
 recordForm(row?'Edit planned course':'Add planned course',[
   field('Course name',title),field('Credits',credits),field('Expected grade',grade)
 ],()=>saveAcademic('course',row,title.value,{credits:credits.valueAsNumber,grade:grade.value}));
}

function editExam(row){
 const data=row?validateAcademic(row.kind,row.detail):{exam:'IELTS Academic',score:null,goal:7.5,hours:0,notes:''};
 const exam=select(Object.keys(exams),data.exam);
 const score=numberInput(data.score??'',exams[data.exam].min,exams[data.exam].max,exams[data.exam].step);
 score.required=false;
 const goal=numberInput(data.goal,exams[data.exam].min,exams[data.exam].max,exams[data.exam].step);
 exam.onchange=()=>{
   const range=exams[exam.value];
   for(const input of [score,goal])Object.assign(input,{min:range.min,max:range.max,step:range.step});
   score.value='';goal.value=range.goal;
 };
 const hours=numberInput(data.hours,0,10000);
 const date=el('input',{type:'date',value:row?.day??''});
 const notes=el('textarea',{maxlength:4000},data.notes);
 recordForm(row?'Edit exam result':'Add exam result',[
   field('Exam',exam),field('Practice or actual score',score),field('Target score',goal),
   field('Study hours',hours),field('Exam date',date),field('Weaknesses and next practice',notes)
 ],()=>saveAcademic('exam-result',row,exam.value,{
   exam:exam.value,score:score.value===''?null:score.valueAsNumber,goal:goal.valueAsNumber,
   hours:hours.valueAsNumber,notes:notes.value
 },date.value));
}

function remove(row){
 const box=dialog('Delete '+row.title+'?',button('Delete record',async()=>{
   try{await mutate({action:'delete',id:row.id,revision:row.revision});box.close();}
   catch(error){say(error.message);}
 },'primary'));
}

function editable(row,summary,edit){
 return el('div',{class:'item'},el('div',{class:'grow'},el('b',{},row.title),el('small',{},summary)),
   button('Edit',()=>edit(row)),button('Delete',()=>remove(row),'quiet'));
}

export function examItem(row){
 const data=validateAcademic(row.kind,row.detail);
 const summary=[data.score===null?'Score pending':data.score+' scored','Target '+data.goal,
   data.hours+' study hours',row.day,data.notes].filter(Boolean).join(' · ');
 return editable(row,summary,editExam);
}

export function academicTools(){
 const profileRow=rows('academic-profile').find(row=>row.title===profileTitle);
 const profile=profileFor(profileRow);
 const courses=rows('course').map(row=>({row,...validateAcademic(row.kind,row.detail)}));
 const projection=projectGpa(profile,courses);
 const remainingTarget=(label,target)=>{
   const average=projection.requiredFor(target);
   return el('div',{},el('b',{},label+' '+format(target)),
     el('p',{},average===null?'All degree credits are accounted for in this plan.':
       average>4?'Beyond the maximum with these planned grades.':'Required average across remaining credits: '+format(average)));
 };
 const metrics=[
   ['GPA-bearing credits earned',profile.graded],['Estimated grade points earned',format(projection.points)],
   ['Pending credits',profile.pending],['Planned credit total',projection.plannedCredits],
   ['Unplanned degree credits',projection.remaining],['GPA with planned grades',format(projection.projected)],
   ['Maximum with planned grades',format(projection.maximum)]
 ];
 const gpa=el('section',{class:'panel stack'},
   el('div',{class:'panel-head'},el('h2',{},'GPA planner'),button('Edit academic targets',()=>changeProfile(profileRow,profile))),
   el('p',{class:'muted'},profile.confirmed?'Transcript inputs marked verified. Maximum assumes A grades for unplanned credits.':'Verify the estimates against your transcript before using this projection. Maximum assumes A grades for unplanned credits.'),
   el('dl',{class:'grid'},metrics.map(([label,value])=>el('div',{},el('dt',{},label),el('dd',{},value)))),
   el('div',{class:'grid'},remainingTarget('Primary target',profile.target),remainingTarget('Stretch goal',profile.stretch)),
   el('div',{class:'panel-head'},el('h3',{},'What-if course plan'),button('+ Add course',()=>editCourse(),'primary')),
   courses.map(({row,credits,grade})=>editable(row,credits+' credits · '+grade,editCourse)));
 const tracker=el('section',{class:'panel stack'},
   el('div',{class:'panel-head'},el('h2',{},'Exam results'),button('+ Add exam result',()=>editExam(),'primary')),
   el('p',{class:'muted'},'GRE Quantitative is a section within GRE General. GMAT is optional.'),
   rows('exam-result').map(examItem));
 const checklist=el('section',{class:'panel stack'},el('h2',{},'Application documents'),
   el('p',{},profile.documents.length+' of '+documents.length+' prepared · Target enrollment '+enrollment),
   el('div',{class:'grid'},documents.map(name=>{
     const checked=profile.documents.includes(name);
     const checkbox=el('input',{type:'checkbox',checked});
     checkbox.onchange=async()=>{
       checkbox.disabled=true;
       const selected=checkbox.checked?[...profile.documents,name]:profile.documents.filter(doc=>doc!==name);
       try{await saveAcademic('academic-profile',profileRow,profileTitle,{...profile,documents:selected});}
       catch(error){checkbox.checked=checked;say(error.message);}
       finally{checkbox.disabled=false;}
     };
     return el('label',{class:'row'},checkbox,name);
   })));
 return [gpa,tracker,checklist];
}
