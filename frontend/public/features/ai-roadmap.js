import {button,el,link} from '../ui.js';
import {editor} from './records.js';
import {roadmapMonths,starterWeeks} from './ai-roadmap-data.js';

export const roadmapTitle='AI Intensive Roadmap — 120 Days';

function starterChecklist(){
 return el('section',{class:'panel stack',lang:'th','aria-label':'เช็กลิสต์เริ่มต้น'},
   el('h2',{},'ลงมือทำ 2 สัปดาห์แรก'),
   el('p',{class:'muted'},'เพิ่มงานรายสัปดาห์ใน Daily Planner เพื่อเลือกวันและติ๊กขั้นตอนที่ทำเสร็จ'),
   el('div',{class:'form-grid'},starterWeeks.map(week=>{
     const add=button('เพิ่มใน Daily Planner',()=>editor('task',{},{
       title:week.title,
       detail:'ทำแต่ละข้อให้ผ่านตามเกณฑ์ แล้วติ๊กในเช็กลิสต์ของงาน',
       taskDetails:{category:'AI Roadmap',subtasks:week.checks.map(label=>({label,done:false}))}
     }));
     add.setAttribute('aria-label','เพิ่มใน Daily Planner: '+week.title);
     return el('details',{class:'roadmap-checklist'},
       el('summary',{},week.title),
       el('ol',{},week.checks.map(check=>el('li',{},check))),add);
   })));
}

function openProject(project,month,monthNumber){
 editor('project',{},{
   title:project.title,
   detail:[`AI Roadmap · เดือนที่ ${monthNumber} · ${month.title}`,
     project.brief,
     'เป้าหมาย: '+month.goal,
     'จดสิ่งที่เขียนเอง วิธีทดสอบ และผลที่สังเกตได้'
   ].filter(Boolean).join('\n\n')
 });
}

function projectList(month,monthNumber){
 return el('div',{class:'roadmap-project'},
   el('h3',{},month.final?'Final Project':month.projects.length>1?'Mini Projects':'Mini Project'),
   el('ul',{class:'roadmap-project-list'},
     month.projects.map(project=>{
       const add=button('สร้างโปรเจกต์',()=>openProject(project,month,monthNumber));
       add.lang='th';
       add.setAttribute('aria-label','สร้างโปรเจกต์: '+project.title);
       return el('li',{},el('div',{},el('strong',{},project.title),
         project.brief?el('p',{lang:'th',class:'muted'},project.brief):null),add);
     })));
}

function monthCard(month,index,firstWeek){
 const number=index+1;
 const headingId='roadmap-phase-'+number;
 return el('li',{class:'panel roadmap-phase','aria-labelledby':headingId},
   el('header',{class:'roadmap-phase-header'},
     el('span',{class:'roadmap-number','aria-hidden':'true'},String(number).padStart(2,'0')),
     el('div',{},el('small',{lang:'th'},'เดือนที่ '+number+(month.phase===month.title?'':' · '+month.phase)),
       el('h2',{id:headingId},month.title))),
   el('div',{class:'roadmap-goal'},
     el('p',{class:'roadmap-topics'},month.focus),
     el('p',{lang:'th'},'เป้าหมาย: '+month.goal)),
   el('ol',{class:'roadmap-weeks',role:'list','aria-label':'Weekly topics',start:firstWeek},
     month.weeks.map((topics,offset)=>el('li',{class:'roadmap-week'},
       el('span',{},'Week '+(firstWeek+offset)),el('p',{},topics)))),
   month.note?el('p',{lang:'th',class:'muted'},month.note):null,
   projectList(month,number));
}

export function aiRoadmap(){
 let firstWeek=1;
 const cards=roadmapMonths.map((month,index)=>{
   const card=monthCard(month,index,firstWeek);
   firstWeek+=month.weeks.length;
   return card;
 });
 return el('div',{class:'stack ai-roadmap'},
   el('div',{class:'roadmap-intro'},
     el('p',{lang:'th',class:'muted'},'แผน 4 เดือน · เรียน 16 สัปดาห์ · วันเผื่อ 8 วัน'),
     el('p',{lang:'th'},'ฝึกเขียนโค้ดด้วยตัวเอง ตั้งแต่พื้นฐานไปจนถึงสร้างโมเดลขนาดเล็กและเริ่มทดลองปรับปรุงอัลกอริทึม')),
   starterChecklist(),
   el('ol',{class:'roadmap-phases',role:'list','aria-label':'AI roadmap phases'},cards),
   el('section',{class:'panel stack',lang:'th'},
     el('h2',{},'วันเผื่อ 8 วัน'),
     el('p',{},'เลือกใช้เมื่อจำเป็นระหว่างแผน เช่น ทบทวนหัวข้อที่ยังติด แก้บั๊ก หรือรันการทดลองและตรวจรายงานก่อนปิดโปรเจกต์')),
   el('div',{class:'actions'},link('เปิด Project Workshop','projects','quiet')));
}
