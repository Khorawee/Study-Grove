export const lightingModes=['Real-time','Morning','Afternoon','Sunset','Night'];
export const weatherModes=['Seasonal weather','Real weather','Custom weather'];
export const customWeather=['Sunny','Cloudy','Rain','Thunderstorm','Fog','Snow','Clear night'];

export const lightPalettes={
 Morning:{back:'#3d5147',horizon:'#b4c2a5',light:1.04},
 Afternoon:{back:'#3a4639',horizon:'#b6ad8a',light:1},
 Sunset:{back:'#563a3c',horizon:'#cc9874',light:.93},
 Night:{back:'#18222e',horizon:'#62788e',light:.78}
};

export function realLight(hour){
 if(hour>=6&&hour<11)return 'Morning';
 if(hour>=11&&hour<17)return 'Afternoon';
 if(hour>=17&&hour<19)return 'Sunset';
 return 'Night';
}

export function clockHour(now,zone){
 return Number(new Intl.DateTimeFormat('en',{timeZone:zone,hour:'2-digit',hourCycle:'h23'}).format(now));
}

export function seasonalWeather(season){
 return ({Winter:'Snow',Spring:'Cloudy',Summer:'Sunny',Autumn:'Fog'})[season]??'Cloudy';
}

export function visualCondition(code){
 if([95,96,99].includes(code))return 'Thunderstorm';
 if([71,73,75,77,85,86].includes(code))return 'Snow';
 if([45,48].includes(code))return 'Fog';
 if(code>=51&&code<=82)return 'Rain';
 return code<=1?'Sunny':'Cloudy';
}
