import {enemies} from './enemies.js?v=24';

export const defaultBortle=5;
export const bortleLevels=[1,2,3,4,5,6,7,8,9];
export function bortleLevel(value) {
  return bortleLevels.includes(value)?value:defaultBortle;
}

export const waveGroupCount=4;
const sectors=[
  {id:'ursa',name:'Ursa Major',difficulty:'Beginner',color:'#83f4df',symbol:'✧',
    description:'Hot Pixels, Starlink Satellites & Fog Monsters',levels:[1,2,3],missions:[
      {mission:'The Pixel Problem',boss:{kind:'pixel',name:'Hot Pixel Core',fire:1.55,volley:3},waves:[['pixel'],['pixel','satellite']],reward:55},
      {mission:'Through the Fog',boss:{kind:'cloud',name:'The Fog Bank',fire:1.7,volley:4},waves:[['satellite','pixel'],['cloud','pixel']],reward:70},
      {mission:'Starlink Crossing',boss:{kind:'satellite',name:'Starlink Supercluster',fire:1.9,volley:5},waves:[['pixel'],['satellite','pixel'],['cloud','satellite','pixel']],reward:85}
    ]},
  {id:'orion',name:'Orion',difficulty:'Medium',color:'#ad9aff',symbol:'✦',
    description:'Dark Pixels, Light Pollution Towers & Hydrogen Guardians',levels:[4,4,5],missions:[
      {mission:'Dark Frames',boss:{kind:'dark-pixel',name:'The Dark Frame',fire:1.2,volley:3},waves:[['dark-pixel','dust-mote'],['dark-pixel','cloud','pixel']],reward:100},
      {mission:'Lights Out',boss:{kind:'tower',name:'Floodlight Array',fire:1.4,volley:7},waves:[['tower','dust'],['tower','satellite','dust-mote']],reward:120},
      {mission:'Forecast: Hydrogen',boss:{kind:'hydrogen',name:'Hydrogen Overlord',fire:1.2,volley:5},waves:[['cloud','pixel','dark-pixel'],['tower','satellite','cloud'],['hydrogen','tower','dust','dust-mote']],reward:145}
    ]},
  {id:'taurus',name:'Taurus',difficulty:'Hard',color:'#80bbff',symbol:'✷',
    description:'Oxygen Guardians, Sulfur Guardians & the Crab Nebula',levels:[6,7,8],missions:[
      {mission:'Oxygen Front',boss:{kind:'oxygen',name:'Oxygen Sentinel',fire:1.15,volley:5},waves:[['satellite','oxygen'],['oxygen','cloud','satellite']],reward:175},
      {mission:'Sulfur Skies',boss:{kind:'sulfur',name:'Sulfur Sentinel',fire:1.05,volley:7},waves:[['sulfur','oxygen'],['sulfur','cloud','oxygen']],reward:210},
      {mission:'Claws of the Crab',boss:{kind:'boss',name:'The Crab Nebula'},waves:[['satellite','oxygen'],['oxygen','cloud','sulfur'],['boss']],reward:260}
    ]},
  {id:'cygnus',name:'Cygnus',difficulty:'Expert',color:'#9de7ff',symbol:'✚',
    description:'The Northern Cross · Satellite formations and emission fronts',levels:[8,8,8],missions:[
      {mission:'Northern Crossing',boss:{kind:'satellite',name:'Deneb Relay',fire:1.55,volley:7},waves:[['satellite','oxygen'],['satellite','tower','oxygen']],reward:300},
      {mission:'Behind the Rift',boss:{kind:'cloud',name:'The Cygnus Rift',fire:1.35,volley:6},waves:[['cloud','dark-pixel','oxygen'],['cloud','sulfur','satellite']],reward:330},
      {mission:'Threading the Veil',boss:{kind:'oxygen',name:'Veil Filament',fire:1.05,volley:7,pattern:'sweep'},waves:[['oxygen','cloud'],['satellite','oxygen','tower'],['oxygen','sulfur']],reward:365}
    ]},
  {id:'cassiopeia',name:'Cassiopeia',difficulty:'Expert',color:'#e4aeff',symbol:'⋈',
    description:'The Queen’s W · Dark frames and shielded remnants',levels:[8,8,8],missions:[
      {mission:'The Queen’s Dark',boss:{kind:'dark-pixel',name:'Schedar Phantom',fire:1.05,volley:5},waves:[['dark-pixel','cloud','tower'],['hydrogen','dark-pixel','dust-mote']],reward:390},
      {mission:'Crown of Lamps',boss:{kind:'tower',name:'Caph Beacon',fire:1.2,volley:8},waves:[['tower','oxygen'],['tower','hydrogen','satellite']],reward:420},
      {mission:'Echoes of Cassiopeia A',boss:{kind:'sulfur',name:'Cassiopeia A Shock Front',fire:1.15,volley:9,pattern:'ring'},waves:[['sulfur','tower'],['dark-pixel','sulfur'],['oxygen','sulfur','cloud']],reward:450}
    ]},
  {id:'scorpius',name:'Scorpius',difficulty:'Expert',color:'#ff9d87',symbol:'♏',
    description:'The Scorpion’s Tail · Bright dust and narrowband guardians',levels:[8,8,8],missions:[
      {mission:'Antares in the Dust',boss:{kind:'dust',name:'Antares Dust Drake',fire:1.15,volley:6},waves:[['dust','dust-mote','sulfur'],['dust','hydrogen','cloud']],reward:480},
      {mission:'The Emission Hook',boss:{kind:'hydrogen',name:'Shaula Harrier',fire:1.05,volley:7,pattern:'sweep'},waves:[['hydrogen','satellite'],['hydrogen','sulfur','tower']],reward:520},
      {mission:'Across the Cat’s Paw',boss:{kind:'sulfur',name:'Cat’s Paw Stinger',fire:.95,volley:10,pattern:'ring'},waves:[['sulfur','cloud'],['tower','oxygen','hydrogen'],['sulfur','oxygen','cloud']],reward:575}
    ]}
];
export function waveGroups(roster) {
  return Array.from({length:waveGroupCount},(_,index)=>roster[index%roster.length]).concat(roster.slice(1));
}
export const regions=sectors.map(({missions:entries,...sector})=>({...sector,missions:entries.map((entry,index)=>{
  const waveXp=entry.waves.filter(roster=>roster[0]!=='boss').flatMap(waveGroups)
    .reduce((sum,kind)=>sum+enemies[kind].count*enemies[kind].xp,0);
  return {...entry,id:`${sector.id}-${index+1}`,sectorId:sector.id,name:sector.name,
    number:index+1,bossXp:waveXp*4,
    batteryCarrier:sector.id==='taurus'?'oxygen':undefined};
})}));
export const missions=regions.flatMap(region=>region.missions);

export const bonusMissions=[{
  id:'ursa-m97',sectorId:'ursa',name:'Ursa Major',mission:'M97 · The Owl Nebula',bonus:true,
  boss:{kind:'owl',name:'The Owl Nebula',fire:2.1,volley:3},waves:[['boss']],
  reward:420,bossXp:0,recommendedRig:'1500 mm SCT',minLevel:8,
  unlockHint:'Complete all three Ursa Major missions and reach level 8.',
  briefing:'Aim for the two moving eyes.'
},{
  id:'taurus-m45',sectorId:'taurus',name:'Taurus',mission:'M45 · Seven Sisters',bonus:true,
  waves:[],reward:420,
  unlockHint:'Complete all three main Taurus missions.',
  briefing:'Light all seven stars at once. A hit lights a star and refreshes its timer.',
  objective:{
    stars:[[765,235],[765,365],[435,63],[560,63],[248,392],[322,496],[815,486]],
    radius:19,
    duration:18,
    bortleStep:.9
  }
},{
  id:'orion-b33',sectorId:'orion',name:'Orion',mission:'B33 · The Horsehead Nebula',bonus:true,
  waves:[],reward:440,unlockHint:'Complete all three main Orion missions.',
  briefing:'Hold an exposure on the marker along the dark rim to reveal its weak point, then release to hit it. Stay steady or use autoguiding to track while dodging.',
  objective:{kind:'horsehead',complete:'The dark rim revealed its hidden detail.'}
},{
  id:'cygnus-ngc6826',sectorId:'cygnus',name:'Cygnus',mission:'NGC 6826 · Blinking Planetary',bonus:true,
  waves:[],reward:480,unlockHint:'Complete all three main Cygnus missions.',
  briefing:'Watch for the flash warning. Land three snapshots of 0.38 seconds or less while the core is open, one per opening.',
  objective:{kind:'blink',complete:'Three snapshots captured the blinking core.'}
},{
  id:'cassiopeia-ngc7635',sectorId:'cassiopeia',name:'Cassiopeia',mission:'NGC 7635 · The Bubble Nebula',bonus:true,
  waves:[],reward:500,unlockHint:'Complete all three main Cassiopeia missions.',
  briefing:'Break the two orbiting Hα and OIII shields. Matching single-band filters hit hardest. An Hα/OIII dual-band filter works against both.',
  objective:{kind:'bubble',complete:'Both spectral shields were resolved.'}
},{
  id:'scorpius-ngc6302',sectorId:'scorpius',name:'Scorpius',mission:'NGC 6302 · The Butterfly Nebula',bonus:true,
  waves:[],reward:540,unlockHint:'Complete all three main Scorpius missions.',
  briefing:'Dodge the volleys from both wings. When the wings start to open, line up a shot at the center. Land three hits, one per opening.',
  objective:{kind:'butterfly',complete:'Three hits resolved the center between the wings.'}

}];
export const missionById=Object.fromEntries([...missions,...bonusMissions].map(mission=>[mission.id,mission]));

export function unlocked(mission,state) {
  if(mission.bonus) {
    const sector=regions.find(region=>region.id===mission.sectorId);
    return sectorCleared(sector,state)&&state.level>=(mission.minLevel??1);
  }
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
