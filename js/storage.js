const key = 'photon-hunter-v1';
const defaultLoadout = () => ({
  weapons:'lens50', mounts:'tracker', fixedFilter:'clear', wheels:null, wheelSlots:['clear'], accessories:[]
});
const initial = () => ({xp:0, photons:0, owned:['tracker','lens50','clear'], conquered:[], mute:false,
  rigs:[{name:'Rig 1',loadout:defaultLoadout()}], activeRig:0});
export function load() {
  const fresh = initial();
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if(!saved) return fresh;
    const {loadout:oldLoadout,rigs:oldRigs,activeRig,...progress}=saved;
    const {filters:legacyFilters,...oldGear}=oldLoadout??{};
    const migrated={...defaultLoadout(),...oldGear,fixedFilter:oldGear.fixedFilter??legacyFilters?.[0]??'clear'};
    const rigs=oldRigs?.length?oldRigs:[{name:'Rig 1',loadout:migrated}];
    const selected=Number.isInteger(activeRig)&&rigs[activeRig]?activeRig:0;
    return {...fresh,...progress,rigs,activeRig:selected};
  } catch { return fresh; }
}
export function currentRig(state) {
  return state.rigs[state.activeRig];
}
export const rigUnlockLevels = [1,3,5,7];
export function rigCapacity(level) {
  return rigUnlockLevels.filter(required=>level>=required).length;
}
export function save(state) {
  try { localStorage.setItem(key,JSON.stringify(state)); return true; }
  catch { return false; }
}
const thresholds = [0,80,200,370,580,830,1130,1490];
export function experience(xp) {
  const index = thresholds.findIndex(value => xp < value);
  if (index < 0) return {level:8, current:0, next:0};
  return {level:index, current:xp-thresholds[index-1], next:thresholds[index]-thresholds[index-1]};
}

const ranks=['Stargazer','Sky Scout','Photon Collector','Night Observer','Deep Sky Imager','Star Tracker','Observatory Lead','Master Imager'];
export function rankName(level) {
  return ranks[level-1];
}
