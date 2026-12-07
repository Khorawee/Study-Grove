import {monthlyEvent} from './monthly-events.js';
import {el,button,field,select,say,dayIn} from '../ui.js';
import {setting,pref} from '../data.js';
const channels={Rain:[2300,'lowpass'],Fireplace:[750,'lowpass'],Wind:[320,'lowpass'],River:[1100,'bandpass'],'Night crickets':[3900,'bandpass'],Forest:[1700,'lowpass']};
const presets={'Rainy Library':[55,16,8,0,0,0],'Forest Morning':[0,0,13,22,0,45],'Winter Night':[0,52,18,0,0,0],'Deep Focus':[21,0,0,10,0,0]};
let ctx,playing=false;
const levels=Object.fromEntries(Object.keys(channels).map(k=>[k,0])),nodes={};
async function start(){
 ctx ||= new AudioContext();await ctx.resume();
 if(!Object.keys(nodes).length){const buf=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),samples=buf.getChannelData(0);
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
 for(const [name,[freq,type]] of Object.entries(channels)){
 const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();source.buffer=buf;source.loop=true;filter.type=type;filter.frequency.value=freq;gain.gain.value=0;source.connect(filter).connect(gain).connect(ctx.destination);source.start(0,Math.random());nodes[name]=gain;}}
 playing=true;update();
}
function update(){if(ctx)for(const [k,g] of Object.entries(nodes))g.gain.setTargetAtTime(playing?levels[k]/600:0,ctx.currentTime,.2);}
export function sound(){
 const sliders={},labels={},play=button(playing?'Pause mix':'Play mix',async()=>{if(playing){playing=false;update();}else await start();play.textContent=playing?'Pause mix':'Play mix';},'primary');
 function apply(a){Object.keys(levels).forEach((k,i)=>{levels[k]=a[i];sliders[k].value=a[i];labels[k].textContent=a[i]+'%';});update();}
 const lines=Object.keys(levels).map(k=>{const s=el('input',{type:'range',min:0,max:100,value:levels[k],'aria-label':k+' volume'}),v=el('output',{},levels[k]+'%');sliders[k]=s;labels[k]=v;s.oninput=()=>{levels[k]=Number(s.value);v.textContent=s.value+'%';update();};return el('label',{class:'mixer-row'},k,s,v);});
 const event=monthlyEvent(dayIn(pref('Timezone','Asia/Bangkok')),pref('Seasonal events','On')==='On');
 const available=event?{...presets,[event.name]:event.mix}:presets;
 const saved=pref('Custom mix','');
 const options=Object.keys(available).concat(saved?['Custom mix']:[]);
 if(!Object.values(levels).some(Boolean)&&!playing)apply(saved?JSON.parse(saved):presets['Rainy Library']);
 return el('section',{class:'panel stack'},el('h2',{},'Ambient mix'),field('Preset',select(options,saved?'Custom mix':options[0],v=>apply(v==='Custom mix'?JSON.parse(saved):available[v]))),...lines,el('div',{class:'actions'},play,button('Save custom mix',async()=>{await setting('Custom mix',JSON.stringify(Object.values(levels)));say('Mix saved.');})));
}
