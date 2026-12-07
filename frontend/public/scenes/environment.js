import {sceneDiscovery} from './scene-discovery.js';
import {el} from '../ui.js';
import {pref} from '../data.js';
import {cachedWeather,retrieveWeather} from '../features/weather.js';
import {clockHour,lightPalettes,realLight,seasonalWeather,visualCondition} from '../features/environment-data.js';

const resolution={Low:.85,Medium:1.2,High:1.7};
const density={Off:0,Low:10,Medium:20,High:35};

export function sceneEnvironment(canvas,season,render){
 const layer=el('div',{class:'scene-weather','aria-hidden':'true'});
 const stage=el('div',{class:'scene-frame'},canvas,layer);
 const animation=pref('Environment animation','On')==='On';
 stage.classList.toggle('scene-static',!animation||pref('Motion','Standard')==='Reduced');
 const mode=pref('Weather mode','Seasonal weather');
 let outdoor=mode==='Custom weather'?pref('Custom weather','Sunny'):seasonalWeather(season);
 let lighting,phase;
 function layout(){
   const selected=pref('Lighting','Real-time');
   phase=Object.hasOwn(lightPalettes,selected)?selected:realLight(clockHour(new Date(),pref('Timezone','Asia/Bangkok')));
   lighting=lightPalettes[phase];
   stage.style.setProperty('--scene-back',lighting.back);
   stage.style.setProperty('--scene-horizon',lighting.horizon);
   if(layer.dataset.weather===outdoor)return;
   if(['Rain','Thunderstorm'].includes(layer.dataset.weather)&&outdoor==='Sunny'&&phase!=='Night'){
     sceneDiscovery(stage,'rainbow',pref('Scene discoveries','On')==='On');
   }
   layer.dataset.weather=outdoor;
   const amount=density[pref('Particle density','Low')]??10;
   const particles=['Rain','Thunderstorm','Snow'].includes(outdoor)?amount:0;
   layer.replaceChildren(...Array.from({length:particles},(_,i)=>{
     const style='--particle-x:'+((i*37)%100)+'%;--particle-delay:-'+((i*19)%100)/10+'s;--particle-time:'+(2+(i%4)/2)+'s';
     return el('i',{style});
   }));
 }
 async function refresh(){
   layout();
   render();
   if(mode!=='Real weather')return;
   try{
     const weather=cachedWeather()??await retrieveWeather();
     const forecast=weather.stale?await retrieveWeather():weather;
     outdoor=visualCondition(forecast.current.weather_code);
     if(!stage.isConnected)return;
     layout();
     render();
   }catch{/* Seasonal visuals remain available when a forecast cannot be fetched. */}
 }
 layout();
 const quality=pref('3D quality','Auto');
 const timer=setInterval(refresh,60000);
 window.addEventListener('grove-leave',()=>clearInterval(timer),{once:true});
 queueMicrotask(refresh);
 return {stage,ratio:()=>Math.min(devicePixelRatio,resolution[quality]??(canvas.clientWidth<640?1:1.5)),lighting:()=>lighting,phase:()=>phase};
}
