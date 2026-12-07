import {companionState} from '../frontend/public/scenes/companion-state.js';
import {folderOptions,folderMatches,validateSnippetMetadata} from '../frontend/public/features/snippet-data.js';
import {syntaxTokens,lineDiff} from '../frontend/public/features/code-preview-data.js';
import {documentedCampus,fundingTotals,validateAdmission} from '../frontend/public/features/admissions-data.js';
import {projectGpa} from '../frontend/public/features/academic-data.js';
import {knowledgeLinks} from '../frontend/public/features/knowledge-links.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {gpa,countries,books} from '../frontend/public/features/catalog.js';
import {left,clock} from '../frontend/public/features/focus.js';
import {dayIn} from '../frontend/public/ui.js';
import {schedule,tasksForView} from '../frontend/public/features/planning.js';
import {taskDetails,validateTaskDetails} from '../frontend/public/features/task-details.js';
import {streaks,rangeFor} from '../frontend/public/features/activity.js';
import {sensitiveText,snippetFile} from '../frontend/public/features/archive-files.js';
import {condition,parseForecast} from '../frontend/public/features/weather.js';
import {applicationDetails,validateApplication,careerAppointments} from '../frontend/public/features/application-data.js';
test('GPA uses graded credits and rejects invalid input',()=>{assert.equal(gpa(3,60,120,3.5).required,4);assert.equal(gpa(3,120,120,3.5),null);assert.equal(gpa(5,30,120,3),null);});
test('curriculum and university catalog match the specification counts',()=>{assert.equal(books.length,10);assert.equal(Object.values(countries).flat().length,27);});
test('timer clamps at zero and rounds remaining seconds up',()=>{assert.equal(left({remaining:2000,started:1000},4000),0);assert.equal(clock(61001),'01:02');assert.equal(left({remaining:2000,started:null},9999),2000);});
test('local dates use ISO calendar notation',()=>assert.match(dayIn(),/^\d{4}-\d{2}-\d{2}$/));
test('planner schedules tasks by deadlines and priority within the available time',()=>{
 const task=(title,priority,estimate)=>({title,day:'2026-12-04',status:'Open',taskDetails:{priority,estimate}});
 const slots=schedule([task('Does not fit','High',90),task('First','High',30),task('Second','Low',25)],60);
 assert.deepEqual(slots.map(({task,start,end})=>[task.title,start,end]),[['First',0,30],['Second',35,60]]);
});
test('week view starts Monday and handles year boundaries',()=>{
 const records=['2026-12-27','2026-12-28','2027-01-03','2027-01-04',''].map(day=>({day}));
 assert.deepEqual(tasksForView(records,'Weekly','2027-01-01').map(r=>r.day),['2026-12-28','2027-01-03']);
});
test('task details retain old priorities and validate scheduled time',()=>{
 assert.equal(taskDetails(undefined,'High').priority,'High');
 assert.throws(()=>validateTaskDetails({start:'14:00',end:'13:00'}),/End time/);
 assert.throws(()=>validateTaskDetails({due:'2027-02-29'}),/due date/);
});
test('activity streak uses calendar days and does not penalize an unfinished day',()=>{
 assert.deepEqual(streaks(['2028-02-28','2028-02-29','2028-03-01'],'2028-03-02'),{current:3,longest:3});
 assert.equal(rangeFor('This week','2027-01-01'),'2026-12-28');
});
test('source import accepts UTF-8 source and rejects executable or binary files',()=>{
 const bytes=new TextEncoder().encode('print("Hello")');
 assert.deepEqual(snippetFile('lesson.py',bytes),{title:'lesson.py',detail:'print("Hello")',status:'Python'});
 assert.throws(()=>snippetFile('setup.exe',bytes));
 assert.throws(()=>snippetFile('lesson.py',Uint8Array.of(0)));
 assert.equal(sensitiveText('api_key = "example-value"'),true);
});
test('weather response validation rejects incomplete observations',()=>{
 const current={temperature_2m:30,apparent_temperature:32,relative_humidity_2m:65,wind_speed_10m:10,rain:0,cloud_cover:10,weather_code:2,time:'2026-12-04T11:00'};
 const data={current,daily:{sunrise:['2026-12-04T06:29'],sunset:['2026-12-04T17:49']}};
 assert.equal(parseForecast(data).sunrise,'06:29');
 assert.equal(condition(current.weather_code),'Partly cloudy');
 assert.throws(()=>parseForecast({...data,current:{...current,rain:null}}),/incomplete/);
});
test('career records preserve older notes and expose validated interview dates',()=>{
 assert.equal(applicationDetails({title:'Research role',detail:'Old notes'}).notes,'Old notes');
 const sample={company:'Example',position:'Intern',url:'https://example.com/',interview:'2026-12-05'};
 const app=validateApplication(sample);
 assert.throws(()=>validateApplication({...sample,url:'javascript:0'}),/HTTPS/);
 assert.deepEqual(careerAppointments({kind:'internship',detail:JSON.stringify(app)}),[['Interview','2026-12-05']]);
});

test('GPA projections separate pass/fail credits and grades that earn no degree credit',()=>{
 const profile={current:3,graded:60,earned:65,required:120};
 const base=projectGpa(profile,[{credits:3,grade:'A'},{credits:3,grade:'P'},{credits:3,grade:'F'}]);
 assert.equal(base.gradedCredits,6);
 assert.equal(base.plannedCredits,6);
 assert.equal(base.remaining,49);
 assert.equal(base.projected,192/66);
 assert.equal(base.maximum,388/115);
 assert.equal(projectGpa({...profile,earned:120},[]).requiredFor(3),null);
});

test('knowledge links ignore ambiguous titles, duplicate references, and source code',()=>{
 const records=[
   {id:'a',kind:'note',title:'Intro',detail:'[[PYTHON]] [[Python]] [[Shared]] [[Intro]]'},
   {id:'b',kind:'snippet',title:'Python',detail:'[[Intro]]'},
   {id:'c',kind:'resource',title:'Shared',detail:''},
   {id:'d',kind:'project',title:'shared',detail:''}
 ];
 assert.deepEqual(knowledgeLinks(records).edges,[{from:'a',to:'b'}]);
});

test('snippet folder filters include descendants and metadata validates external links',()=>{
 const metadata=validateSnippetMetadata({folder:'Study / Python / Arrays',tags:['numpy','NumPy'],github:'https://example.org/repo'});
 assert.deepEqual(metadata.tags,['NumPy']);
 assert.deepEqual(folderOptions([{snippetMetadata:metadata},{}]),['Study','Study/Python','Study/Python/Arrays']);
 assert.equal(folderMatches(metadata.folder,'Study/Python'),true);
 assert.equal(folderMatches(metadata.folder,'Study/Py'),false);
 assert.throws(()=>validateSnippetMetadata({folder:'Study/../Other'}),/folder names/);
 assert.throws(()=>validateSnippetMetadata({reference:'javascript:alert(1)'}),/HTTPS/);
});

test('syntax highlighting preserves every source character and diffs identify changed lines',()=>{
 const source='def run():\n  return "x" # note\n';
 const tokens=syntaxTokens(source,'Python');
 assert.equal(tokens.map(token=>token.text).join(''),source);
 assert.deepEqual(tokens.filter(token=>token.type==='keyword').map(token=>token.text),['def','return']);
 assert.equal(tokens.find(token=>token.type==='comment').text,'# note');
 const diff=lineDiff('a\nb\nc','a\nx\nc');
 assert.deepEqual([...diff.oldChanged],[1]);
 assert.deepEqual([...diff.newChanged],[1]);
});

test('admissions metadata requires documented coordinate pairs and separates funding by currency',()=>{
 const university={title:'Test university'};
 assert.throws(()=>validateAdmission('university',{latitude:'12'}),/both/);
 assert.throws(()=>validateAdmission('university',{website:'https://user:pass@example.org'}),/HTTPS/);
 assert.throws(()=>validateAdmission('university',{latitude:'123',longitude:'0'}),/coordinates/);
 const saved=validateAdmission('university',{latitude:'0',longitude:'0'});
 assert.equal(documentedCampus({...university,detail:JSON.stringify(saved)}),null);
 const checked={...saved,source:'https://example.org/',verified:'2026-12-04'};
 assert.deepEqual(documentedCampus({...university,detail:JSON.stringify(checked)}),{title:university.title,latitude:0,longitude:0});
 const item=(currency,direction,amount,confirmed)=>({detail:JSON.stringify(validateAdmission('funding',
   {currency,direction,amount,confirmed,label:'Tuition'}))});
 assert.deepEqual([...fundingTotals([item('USD','Expense','100.20','Estimate'),
   item('USD','Funding','40.10','Confirmed'),item('THB','Funding','20','Estimate')])],
 [['USD',{expense:10020,confirmed:4010,estimated:0}],['THB',{expense:0,confirmed:0,estimated:2000}]]);
});

test('companion actions cool down independently and settle into sustained poses',()=>{
 const animals=companionState();
 assert.equal(animals.start('Cat','Sleep',1000),true);
 assert.equal(animals.start('Cat','Stretch',1100),false);
 assert.equal(animals.start('Dog','Give paw',1100),true);
 assert.equal(animals.active(1500),true);
 assert.equal(animals.at(2200).Cat.move,'Sleep');
 assert.equal(animals.at(2200).Dog.move,'Idle');
 assert.equal(animals.active(2200),false);
});
