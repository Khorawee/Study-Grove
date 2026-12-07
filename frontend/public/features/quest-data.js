export const questTypes=['Daily','Weekly','Monthly','Seasonal','Custom','Long-term'];
export const questModes=['Manual','Task completion','Focus minutes'];
export const difficulties=['Easy','Normal','Hard'];

export function questDetails(detail){
 if(!detail.startsWith('{"quest":1,'))return null;
 try{return JSON.parse(detail);}catch{throw Error('Invalid quest details.');}
}

export function validateQuest(detail){
 const quest=questDetails(detail);
 if(!quest)return null;
 if(!questTypes.includes(quest.type)||!questModes.includes(quest.mode)||!difficulties.includes(quest.difficulty)
   ||typeof quest.description!=='string'||quest.description.length>4000
   ||typeof quest.category!=='string'||quest.category.length>80
   ||typeof quest.taskId!=='string'||(quest.taskId&&!/^[a-f0-9-]{36}$/.test(quest.taskId))
   ||(quest.mode==='Task completion'&&!quest.taskId)
   ||!Number.isInteger(quest.target)||quest.target<1||quest.target>10000
   ||(quest.mode!=='Focus minutes'&&quest.target!==1)){
   throw Error('Check the quest type, linked task, and target.');
 }
 return quest;
}

export function questProgress(row,task,sessions){
 const quest=questDetails(row.detail);
 if(!quest)return null;
 if(quest.mode==='Task completion')return Number(task?.status==='Completed');
 if(quest.mode==='Focus minutes'){
   const duration=sessions.filter(session=>session.finished>=row.created&&(!quest.taskId||session.taskId===quest.taskId))
     .reduce((sum,session)=>sum+session.duration,0);
   return Math.floor(duration/60000);
 }
 return Number(row.status==='Completed');
}

export function eligibleQuest(row,task,sessions){
 const quest=questDetails(row.detail);
 return !quest||quest.mode==='Manual'||questProgress(row,task,sessions)>=quest.target;
}
