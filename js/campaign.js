export const regions = [
  {id:'ursa', name:'Ursa Major', mission:'The Pixel Problem', difficulty:'Beginner', color:'#83f4df', x:23, y:58, symbol:'✧', description:'Hot Pixels, Dust Bunnies & Starlink Satellites', boss:{kind:'satellite', name:'Starlink Supercluster', result:'The boss has been stacked!'}, waves:[['pixel', 'dust'], ['satellite','pixel'], ['dust','satellite','pixel']], reward:85, xp:45},
  {id:'orion', name:'Orion', mission:'Forecast: Hydrogen', difficulty:'Medium', color:'#ad9aff', x:51, y:39, symbol:'✦', description:'Cloud Monsters, Light Pollution Towers & Hydrogen Guardians', boss:{kind:'hydrogen', name:'Hydrogen Overlord', result:'The boss has been stretched!'}, waves:[['cloud','pixel'], ['tower','satellite','cloud'], ['hydrogen','tower','dust']], reward:145, xp:65},
  {id:'taurus', name:'Taurus', mission:'Claws of the Crab', batteryCarrier:'oxygen', difficulty:'Hard', color:'#80bbff', x:79, y:56, symbol:'✷', description:'Oxygen Guardians & the Crab Nebula', boss:{kind:'boss', name:'The Crab Nebula', result:'The boss has been processed!'}, waves:[['satellite','oxygen'], ['oxygen','cloud','hydrogen'], ['boss']], reward:260, xp:100}
];
export function unlocked(region,state) {
  const index = regions.indexOf(region);
  return index === 0 || state.conquered.includes(region.id) || state.conquered.includes(regions[index-1].id);
}
