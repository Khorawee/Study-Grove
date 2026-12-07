export const monthlyEvents=[
 {collectible:'New Year ribbon',name:'New Year & Winter',color:'#cad5d7',quest:'Write three learning goals for the new year',mix:[0,38,16,0,0,0]},
 {collectible:'Vintage paper heart',name:"Vintage Valentine's",color:'#b98f8a',quest:'Send thanks to someone who helped you learn',mix:[24,32,0,0,0,0]},
 {collectible:'Pressed primrose',name:'Spring Awakening',color:'#a6b286',quest:'Revisit a topic you set aside',mix:[0,0,12,18,0,32]},
 {collectible:'Sakura bookmark',name:'Sakura Festival',color:'#c59aa8',quest:'Make a flashcard for a concept you recently learned',mix:[0,0,8,10,0,25]},
 {collectible:'Botanical label',name:'Botanical Garden',color:'#8da47b',quest:'Map the prerequisites for one skill you want to grow',mix:[0,0,9,20,0,46]},
 {collectible:'Sunshine seal',name:'Summer Sunshine',color:'#d6b379',quest:'Take a break outdoors and note what you noticed',mix:[0,0,9,28,0,34]},
 {collectible:'Rain glass charm',name:'Summer Rain',color:'#819ca9',quest:'Read a chapter while the rain mix plays',mix:[50,0,9,0,0,0]},
 {collectible:'Firefly pin',name:'Firefly Night',color:'#c7c281',quest:'Record one question to explore tomorrow',mix:[0,0,6,12,32,8]},
 {collectible:'Amber leaf',name:'Autumn Begins',color:'#c19266',quest:'Organize a set of study notes',mix:[14,16,12,0,0,16]},
 {collectible:'Cozy pumpkin plaque',name:'Cozy Halloween',color:'#bd855a',quest:'Explain a difficult idea in three sentences',mix:[15,20,18,0,18,0]},
 {collectible:'Golden acorn',name:'Golden Autumn',color:'#c2a271',quest:'Reflect on a skill you practiced consistently',mix:[8,22,14,0,0,24]},
 {collectible:'Winter reading bell',name:'Cozy Christmas',color:'#a9b68a',quest:'Review one thing you are proud of learning this year',mix:[0,42,8,0,0,12]}
];

export function monthlyEvent(date,enabled=true){
 return enabled?monthlyEvents[Number(date.slice(5,7))-1]??null:null;
}

export function collectibleForQuest(quest,details,date,enabled=true){
 const event=monthlyEvent(date,enabled);
 return event&&details?.type==='Seasonal'&&quest.title===event.quest?event.collectible:null;
}

export function eventDate(now,zone){
 return new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(now));
}
