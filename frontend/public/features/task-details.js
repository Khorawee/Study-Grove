export const priorities = ['Normal', 'High', 'Low'];
export const recurrences = ['None', 'Daily', 'Weekly', 'Monthly'];

export function dateOnly(value) {
 return typeof value === 'string' && /^\d{4}-\d\d-\d\d$/.test(value)
   && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
}

export function taskDetails(value = {}, legacyStatus = '') {
 const {priority, start = '', end = '', due = '', estimate = 0, actual = 0, category = '', subtasks = [], recurrence = 'None'} = value ?? {};
 return {priority: priorities.includes(priority) ? priority : priorities.includes(legacyStatus) ? legacyStatus : 'Normal',
   start, end, due, estimate, actual, category, subtasks, recurrence};
}

export function validateTaskDetails(value, status) {
 const details = taskDetails(value, status);
 const clock = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
 if ([details.start, details.end].some(t => typeof t !== 'string' || (t && !clock.test(t)))
   || (details.end && (!details.start || details.end <= details.start))) throw Error('End time must follow start time.');
 if (details.due !== '' && !dateOnly(details.due)) throw Error('Invalid due date.');
 if (!recurrences.includes(details.recurrence)) throw Error('Invalid recurrence.');
 for (const minutes of [details.estimate, details.actual]) {
   if (!Number.isInteger(minutes) || minutes < 0 || minutes > 1440) throw Error('Enter a duration from 0 to 1440 minutes.');
 }
 if (typeof details.category !== 'string' || details.category.length > 80 || !Array.isArray(details.subtasks) ||
     details.subtasks.length > 20 || details.subtasks.some(s =>
       !s || typeof s.label !== 'string' || !s.label.trim() || s.label.length > 160 || typeof s.done !== 'boolean')) {
   throw Error('Check task category and subtasks.');
 }
 return details;
}

export function nextTask(day, value) {
 const details=taskDetails(value);
 if(!dateOnly(day)||details.recurrence==='None')return null;
 function advance(date){
   const next=new Date(date+'T00:00:00Z');
   if(details.recurrence==='Monthly'){
     const dateOfMonth=next.getUTCDate();
     next.setUTCDate(1);
     next.setUTCMonth(next.getUTCMonth()+1);
     const last=new Date(next);
     last.setUTCMonth(last.getUTCMonth()+1,0);
     next.setUTCDate(Math.min(dateOfMonth,last.getUTCDate()));
   }else next.setUTCDate(next.getUTCDate()+(details.recurrence==='Weekly'?7:1));
   return next.getUTCFullYear()<=9999?next.toISOString().slice(0,10):'';
 }
 const nextDay=advance(day);
 if(!nextDay)return null;
 return {day:nextDay,taskDetails:{...details,actual:0,due:details.due?advance(details.due):'',
   subtasks:details.subtasks.map(s=>({...s,done:false}))}};
}
