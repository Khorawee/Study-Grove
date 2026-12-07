import {el,button,field,select,link} from '../ui.js';

import {pref,setting} from '../data.js';

const locations={
 Bangkok:[13.7563,100.5018,'Asia/Bangkok'],Singapore:[1.3521,103.8198,'Asia/Singapore'],
 Tokyo:[35.6762,139.6503,'Asia/Tokyo'],London:[51.5072,-0.1276,'Europe/London'],
 'New York':[40.7128,-74.006,'America/New_York'],Melbourne:[-37.8136,144.9631,'Australia/Melbourne']
};

export const weatherCity=()=>{
 const city=pref('Weather city','Bangkok');
 return Object.hasOwn(locations,city)?city:'Bangkok';
};

const endpoint='https://api.open-meteo.com/v1/forecast';
const keys=['temperature_2m','apparent_temperature','relative_humidity_2m','wind_speed_10m','rain','cloud_cover','weather_code'];
const freshFor=15*60*1000;
const cache=new Map(),requests=new Map();

export function condition(code){
 if(code===0)return 'Clear';
 if(code===1)return 'Mostly clear';
 if(code===2)return 'Partly cloudy';
 if(code===3)return 'Overcast';
 if([45,48].includes(code))return 'Fog';
 if([51,53,55,56,57].includes(code))return 'Drizzle';
 if([61,63,65,66,67,80,81,82].includes(code))return 'Rain';
 if([71,73,75,77,85,86].includes(code))return 'Snow';
 if([95,96,99].includes(code))return 'Thunderstorms';
 return 'Unknown conditions';
}

export function parseForecast(data){
 const current=data?.current,daily=data?.daily;
 const time=value=>typeof value==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(value);
 if(!current||keys.some(k=>!Number.isFinite(current[k]))||!time(current.time)||
    !time(daily?.sunrise?.[0])||!time(daily?.sunset?.[0]))throw Error('Forecast response is incomplete.');
 return {current,sunrise:daily.sunrise[0].slice(-5),sunset:daily.sunset[0].slice(-5)};
}

export function cachedWeather(city=weatherCity()){
 const value=cache.get(city);
 return value?{...value,stale:Date.now()-value.fetched>=freshFor}:null;
}

export async function retrieveWeather(city=weatherCity()){
 const previous=cachedWeather(city);
 if(previous&&!previous.stale)return previous;
 if(!requests.has(city))requests.set(city,(async()=>{
   const [latitude,longitude,timezone]=locations[city];
   const url=new URL(endpoint);
   url.search=new URLSearchParams({latitude,longitude,timezone,
     current:keys.join(','),daily:'sunrise,sunset',forecast_days:'1'}).toString();
   const response=await fetch(url,{signal:AbortSignal.timeout(6000),credentials:'omit',referrerPolicy:'no-referrer'});
   if(!response.ok)throw Error('Forecast service is unavailable.');
   const data={...parseForecast(await response.json()),fetched:Date.now()};
   cache.set(city,data);
   return {...data,stale:false};
 })().catch(error=>{if(previous)return previous;throw error;}).finally(()=>requests.delete(city)));
 return requests.get(city);
}

export function weatherTile(){
 const city=weatherCity();
 const status=el('output',{class:'weather-result'});
 function show(value){
   status.textContent=value?value.current.temperature_2m+' °C · '+condition(value.current.weather_code)+(value.stale?' · Cached':''):'Weather unavailable';
 }
 const existing=cachedWeather(city);
 if(existing)show(existing);
 if(pref('Weather mode','Seasonal weather')==='Real weather'){
   if(!existing)status.textContent='Fetching weather.';
   retrieveWeather(city).then(show,()=>show(existing));
 }
 return el('div',{class:'stack'},link(city+' weather','settings','quiet'),status);
}
export function weatherPanel(){
 const city=weatherCity();
 const result=el('output',{class:'weather-result'},'Fetch current weather for '+city+'.');
 const load=button('Fetch current weather',async()=>{
   load.disabled=true;
   result.textContent='Fetching weather…';
   try {
     const {current,sunrise,sunset,stale}=await retrieveWeather(city);
     result.replaceChildren(el('strong',{},current.temperature_2m+' °C · '+condition(current.weather_code)),
       el('span',{},'Feels like '+current.apparent_temperature+' °C · Humidity '+current.relative_humidity_2m+'% · Wind '+current.wind_speed_10m+' km/h'),
       el('span',{},'Rain '+current.rain+' mm · Clouds '+current.cloud_cover+'% · Sunrise '+sunrise+' · Sunset '+sunset),
       el('small',{},(stale?'Cached forecast · ':'Updated ')+current.time.replace('T',' ')+' '+city));
   }catch{
     result.textContent='Weather unavailable. Try again later.';
   }finally{load.disabled=false;}
 });
 return el('section',{class:'panel stack'},el('h2',{},'Weather'),field('City',select(Object.keys(locations),city,value=>setting('Weather city',value))),result,
   el('div',{class:'actions'},load,el('a',{href:'https://open-meteo.com/',target:'_blank',rel:'noreferrer noopener',class:'quiet'},'Weather by Open-Meteo')));
}
