export const defaultBortle=5;
export const bortleLevels=[1,2,3,4,5,6,7,8,9];
export function bortleLevel(value) {
  return bortleLevels.includes(value)?value:defaultBortle;
}

export const regions = [
  {id:'ursa', name:'Ursa Major', mission:'The Pixel Problem', difficulty:'Beginner', maxXpLevel:3, color:'#83f4df', x:18, y:77, symbol:'✧', description:'Hot Pixels, Starlink Satellites & Fog Monsters', boss:{kind:'satellite', name:'Starlink Supercluster'}, waves:[['pixel'], ['satellite','pixel'], ['cloud','satellite','pixel']], reward:85, xp:45},
  {id:'orion', name:'Orion', mission:'Forecast: Hydrogen', difficulty:'Medium', maxXpLevel:5, color:'#ad9aff', x:50, y:72, symbol:'✦', description:'Fog Monsters, Light Pollution Towers & Hydrogen Guardians', boss:{kind:'hydrogen', name:'Hydrogen Overlord'}, waves:[['cloud','pixel','dark-pixel'], ['tower','satellite','cloud'], ['hydrogen','tower','dust','dust-mote']], reward:145, xp:65},
  {id:'taurus', name:'Taurus', mission:'Claws of the Crab', batteryCarrier:'oxygen', difficulty:'Hard', maxXpLevel:8, color:'#80bbff', x:82, y:77, symbol:'✷', description:'Oxygen Guardians, Sulfur Guardians & the Crab Nebula', boss:{kind:'boss', name:'The Crab Nebula'}, waves:[['satellite','oxygen'], ['oxygen','cloud','sulfur'], ['boss']], reward:260, xp:100}
];
export function unlocked(region,state) {
  const index = regions.indexOf(region);
  return index === 0 || state.conquered.includes(region.id) || state.conquered.includes(regions[index-1].id);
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
