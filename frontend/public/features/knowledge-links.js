const labels={
 skill:'Learning topics',note:'Notes',snippet:'Code snippets',project:'Projects',
 flashcard:'Flashcards',interview:'Interview questions',resource:'Resources'
};
export const knowledgeKinds=Object.keys(labels);
const titleKey=title=>title.trim().toLocaleLowerCase();

export function knowledgeLinks(records){
 const nodes=records.filter(record=>Object.hasOwn(labels,record.kind));
 const titles=Map.groupBy(nodes,record=>titleKey(record.title));
 const edges=[];
 for(const source of nodes){
   // Code is stored verbatim. Incoming references can still link to snippets.
   if(source.kind==='snippet')continue;
   const targets=new Set();
   for(const match of source.detail.matchAll(/\[\[([^\[\]\r\n]+)\]\]/g)){
     const matches=titles.get(titleKey(match[1]));
     if(matches?.length===1&&matches[0].id!==source.id)targets.add(matches[0].id);
   }
   for(const target of targets)edges.push({from:source.id,to:target});
 }
 return {nodes,edges};
}

export const knowledgeLabel=kind=>labels[kind];
