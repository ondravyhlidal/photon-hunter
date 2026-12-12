import {enemies} from './enemies.js?v=8';

export const defaultBortle=5;
export const bortleLevels=[1,2,3,4,5,6,7,8,9];
export function bortleLevel(value) {
  return bortleLevels.includes(value)?value:defaultBortle;
}

export const waveGroupCount=4;
const sectors=[
  {id:'ursa',name:'Ursa Major',difficulty:'Beginner',color:'#83f4df',x:18,y:77,symbol:'✧',
    description:'Hot Pixels, Starlink Satellites & Fog Monsters',levels:[1,2,3],missions:[
      {mission:'The Pixel Problem',boss:{kind:'pixel',name:'Hot Pixel Core',fire:1.55,volley:3},waves:[['pixel'],['pixel','satellite']],reward:55},
      {mission:'Through the Fog',boss:{kind:'cloud',name:'The Fog Bank',fire:1.7,volley:4},waves:[['satellite','pixel'],['cloud','pixel']],reward:70},
      {mission:'Starlink Crossing',boss:{kind:'satellite',name:'Starlink Supercluster',fire:1.9,volley:5},waves:[['pixel'],['satellite','pixel'],['cloud','satellite','pixel']],reward:85}
    ]},
  {id:'orion',name:'Orion',difficulty:'Medium',color:'#ad9aff',x:50,y:72,symbol:'✦',
    description:'Dark Pixels, Light Pollution Towers & Hydrogen Guardians',levels:[4,4,5],missions:[
      {mission:'Dark Frames',boss:{kind:'dark-pixel',name:'The Dark Frame',fire:1.2,volley:3},waves:[['dark-pixel','dust-mote'],['dark-pixel','cloud','pixel']],reward:100},
      {mission:'Lights Out',boss:{kind:'tower',name:'Floodlight Array',fire:1.4,volley:7},waves:[['tower','dust'],['tower','satellite','dust-mote']],reward:120},
      {mission:'Forecast: Hydrogen',boss:{kind:'hydrogen',name:'Hydrogen Overlord',fire:1.2,volley:5},waves:[['cloud','pixel','dark-pixel'],['tower','satellite','cloud'],['hydrogen','tower','dust','dust-mote']],reward:145}
    ]},
  {id:'taurus',name:'Taurus',difficulty:'Hard',color:'#80bbff',x:82,y:77,symbol:'✷',
    description:'Oxygen Guardians, Sulfur Guardians & the Crab Nebula',levels:[6,7,8],missions:[
      {mission:'Oxygen Front',boss:{kind:'oxygen',name:'Oxygen Sentinel',fire:1.15,volley:5},waves:[['satellite','oxygen'],['oxygen','cloud','satellite']],reward:175},
      {mission:'Sulfur Skies',boss:{kind:'sulfur',name:'Sulfur Sentinel',fire:1.05,volley:7},waves:[['sulfur','oxygen'],['sulfur','cloud','oxygen']],reward:210},
      {mission:'Claws of the Crab',boss:{kind:'boss',name:'The Crab Nebula'},waves:[['satellite','oxygen'],['oxygen','cloud','sulfur'],['boss']],reward:260}
    ]}
];
export function waveGroups(roster) {
  return Array.from({length:waveGroupCount},(_,index)=>roster[index%roster.length]).concat(roster.slice(1));
}
export const regions=sectors.map(({missions:entries,...sector})=>({...sector,missions:entries.map((entry,index)=>{
  const waveXp=entry.waves.filter(roster=>roster[0]!=='boss').flatMap(waveGroups)
    .reduce((sum,kind)=>sum+enemies[kind].count*enemies[kind].xp,0);
  return {...entry,id:`${sector.id}-${index+1}`,sectorId:sector.id,name:sector.name,
    number:index+1,bossXp:waveXp+(sector.id==='taurus'?15:0),
    batteryCarrier:sector.id==='taurus'?'oxygen':undefined};
})}));
export const missions=regions.flatMap(region=>region.missions);

export function unlocked(mission,state) {
  const index=missions.indexOf(mission);
  if(index<0) return false;
  const previous=missions[index-1];
  return !previous||state.clearedMissions.includes(mission.id)||state.clearedMissions.includes(previous.id)||
    (mission.number===1&&(state.conquered.includes(previous.sectorId)||state.conquered.includes(mission.sectorId)));
}
export function sectorCleared(region,state) {
  return region.missions.every(mission=>state.clearedMissions.includes(mission.id));
}

const bossDefeatLines=[
  'The boss has been processed!',
  'The boss has been stacked!',
  'The boss has been stretched!',
  'The boss was rejected by sigma clipping!',
  'The boss has been calibrated out!',
  'The boss failed star alignment!',
  'The boss has been deconvolved!',
  'Background extraction removed the boss!',
  'The boss has been dithered out of the frame!',
  'Rejected subframe: one boss too many!',
  'The boss has been median-combined into oblivion!'
];
export function randomBossDefeat() {
  return bossDefeatLines[Math.floor(Math.random()*bossDefeatLines.length)];
}
