const profileDefaults = {
 current: 2.72, earned: 73, graded: 73, required: 120, pending: 15,
 target: 3, stretch: 3.25, confirmed: false, documents: []
};

export const documents = [
 'Passport','Transcript','Academic CV','Statement of Purpose','Research proposal',
 'Recommendation letters','English test scores','GRE / GMAT','Portfolio','GitHub',
 'Internship certificates','Scholarship documents'
];

export const grades = {
 'A':4,'B+':3.5,'B':3,'C+':2.5,'C':2,'D+':1.5,'D':1,'F':0,
 'Pass':null,'Fail':null,'S':null,'P':null,'O':null
};

function number(value, label, max, min=0){
 if(typeof value!=='number'||!Number.isFinite(value)||value<min||value>max){
   throw Error(label+' must be between '+min+' and '+max+'.');
 }
 return value;
}

const profileRanges = {
 current:['Current GPA',4], earned:['Credits earned',1000], graded:['GPA-bearing credits',1000],
 required:['Degree credit requirement',1000,1], pending:['Pending credits',1000],
 target:['Primary target',4], stretch:['Stretch target',4]
};

export function validateAcademic(kind,detail){
 const data=JSON.parse(detail);
 if(!data||typeof data!=='object'||Array.isArray(data))throw Error('Enter valid academic details.');
 if(kind==='academic-profile'){
   const result=Object.fromEntries(Object.entries(profileRanges).map(([key,range])=>[key,number(data[key],...range)]));
   if(result.graded>result.earned)throw Error('GPA-bearing credits cannot exceed credits earned.');
   if(!Array.isArray(data.documents)||data.documents.some(doc=>!documents.includes(doc)))throw Error('Invalid application checklist.');
   return {...result,confirmed:data.confirmed===true,documents:[...new Set(data.documents)]};
 }
 if(kind==='course'){
   if(!Object.hasOwn(grades,data.grade))throw Error('Choose a valid course grade.');
   return {credits:number(data.credits,'Course credits',60,0.5),grade:data.grade};
 }
 if(!Object.hasOwn(exams,data.exam))throw Error('Choose a valid exam.');
 const exam=exams[data.exam];
 if(typeof data.notes!=='string'||data.notes.length>4000)throw Error('Exam notes must be 4,000 characters or fewer.');
 return {
   exam:data.exam,score:data.score===null?null:number(data.score,'Score',exam.max,exam.min),
   goal:number(data.goal,'Target score',exam.max,exam.min),
   hours:number(data.hours,'Study hours',10000),notes:data.notes
 };
}

export const exams = {
 'IELTS Academic':{min:0,max:9,goal:7.5,step:0.5},
 'GRE General':{min:260,max:340,goal:330,step:1},
 'GRE Quantitative':{min:130,max:170,goal:170,step:1},
 'GMAT':{min:205,max:805,goal:655,step:1}
};

export const academicKinds = ['academic-profile','course','exam-result'];

export function profileFor(row){
 return row?validateAcademic(row.kind,row.detail):{...profileDefaults,documents:[]};
}

export function projectGpa(profile,courses){
 const points=profile.current*profile.graded;
 const gradedCredits=courses.reduce((sum,course)=>sum+(grades[course.grade]===null?0:course.credits),0);
 const plannedPoints=courses.reduce((sum,course)=>sum+course.credits*(grades[course.grade]??0),0);
 const plannedCredits=courses.reduce((sum,course)=>sum+(['F','Fail'].includes(course.grade)?0:course.credits),0);
 const remaining=Math.max(0,profile.required-profile.earned-plannedCredits);
 const projectedCredits=profile.graded+gradedCredits;
 const projectedPoints=points+plannedPoints;
 const finalCredits=projectedCredits+remaining;
 return {
   points,gradedCredits,plannedCredits,remaining,
   projected:projectedCredits?projectedPoints/projectedCredits:null,
   maximum:finalCredits?(projectedPoints+remaining*4)/finalCredits:null,
   requiredFor:target=>remaining?Math.max(0,(target*finalCredits-projectedPoints)/remaining):null
 };
}
