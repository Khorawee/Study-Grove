export const companionMoves={
 Dog:{Pet:'wags its tail',Sit:'sits beside the desk','Give paw':'raises a paw',Play:'bounds in place',Sleep:'curls up'},
 Cat:{Pet:'leans in for a pet',Stretch:'stretches',Sleep:'settles down',Play:'reaches out a paw',Purr:'purrs'},
 Bird:{Sing:'sings',Fly:'takes flight',Hop:'hops on its perch',Return:'returns to the perch'}
};
export const defaults={Dog:'Give paw',Cat:'Stretch',Bird:'Fly'};
const sustained=new Set(['Sit','Sleep','Return']);

export function companionState(){
 const animals=Object.fromEntries(Object.keys(companionMoves).map(species=>[species,{move:'Idle',pose:'Idle',since:-Infinity}]));
 return {
   start(species,move,now){
     const animal=animals[species];
     if(!animal||!Object.hasOwn(companionMoves[species],move)||now-animal.since<350)return false;
     animal.pose=sustained.has(move)?move:'Idle';
     animal.move=move;
     animal.since=now;
     return true;
   },
   at(now){
     return Object.fromEntries(Object.entries(animals).map(([species,animal])=>{
       const progress=Math.max(0,Math.min(1,(now-animal.since)/950));
       return [species,{move:progress===1?animal.pose:animal.move,pose:animal.pose,progress}];
     }));
   },
   active(now){return Object.values(animals).some(animal=>now-animal.since<950);}
 };
}
