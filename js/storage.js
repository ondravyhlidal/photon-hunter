const key = 'photon-hunter-v1';
const initial = () => ({xp:0, photons:0, owned:['tracker','lens50','clear'], conquered:[], mute:false,
  loadout:{weapons:'lens50', mounts:'tracker', fixedFilter:'clear', wheels:null, wheelSlots:['clear'], accessories:[]}});
export function load() {
  const fresh = initial();
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if(!saved) return fresh;
    const {filters:legacyFilters,...rig}=saved.loadout??{};
    const loadout={...fresh.loadout,...rig,fixedFilter:rig.fixedFilter??legacyFilters?.[0]??'clear'};
    return {...fresh,...saved,loadout};
  } catch { return fresh; }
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
