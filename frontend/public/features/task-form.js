import {el, field, select, button} from '../ui.js';
import {taskDetails, priorities, recurrences, validateTaskDetails} from './task-details.js';

export function taskFields(record) {
 const details = taskDetails(record.taskDetails, record.status);
 const priority = select(priorities, details.priority);
 const category = el('input', {value: details.category, maxlength: 80});
 const recurrence = select(recurrences,details.recurrence);
 const start = el('input', {type: 'time', value: details.start});
 const end = el('input', {type: 'time', value: details.end});
 const due = el('input', {type: 'date', value: details.due});
 const estimate = el('input', {type: 'number', min: 0, max: 1440, value: details.estimate || ''});
 const actual = el('input', {type: 'number', min: 0, max: 1440, value: details.actual || ''});
 const list = el('div', {class: 'stack'});

 function add(label = '', done = false) {
   if (list.children.length >= 20) return;
   const check = el('input', {type: 'checkbox', checked: done, 'aria-label': 'Subtask completed'});
   const name = el('input', {value: label, maxlength: 160, 'aria-label': 'Subtask title'});
   const remove = button('Remove', () => row.remove());
   const row = el('div', {class: 'actions'}, check, name, remove);
   list.append(row);
 }
 details.subtasks.forEach(item => add(item.label, item.done));
 const addButton = button('+ Subtask', () => add());
 return {
   fields: [
     el('div', {class:'form-grid'}, field('Priority', priority), field('Category', category),
       field('Start time', start), field('End time', end), field('Due date', due),
       field('Estimated minutes', estimate), field('Actual minutes', actual), field('Repeat after completion',recurrence)),
     el('details', {open:details.subtasks.length>0}, el('summary', {}, 'Subtasks'), list, addButton)
   ],
   read() {
     const subtasks = Array.from(list.children, row => {
       const [check, name] = row.querySelectorAll('input');
       return {label: name.value.trim(), done: check.checked};
     }).filter(item => item.label);
     return validateTaskDetails({priority:priority.value, category:category.value.trim(),
       start:start.value, end:end.value, due:due.value, estimate:Number(estimate.value),
       actual:Number(actual.value), subtasks,recurrence:recurrence.value});
   }
 };
}
