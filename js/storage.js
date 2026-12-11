import {byId} from './equipment.js';

const key = 'photon-hunter-v1';
const defaultLoadout = () => ({
  weapons:'lens50', mounts:'tracker', fixedFilter:'clear', wheels:null, wheelSlots:['clear'], accessories:[]
});
export const emptyLoadout = () => ({...defaultLoadout(),weapons:null,mounts:null});
const initial = () => ({xp:0, photons:0, owned:['tracker','lens50','clear'], conquered:[], mute:false,
  rigs:[{name:'Rig 1',loadout:defaultLoadout()}], activeRig:0});
export function load() {
  const fresh = initial();
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if(!saved) return {...fresh,inventoryVersion:1};
    const {loadout:oldLoadout,rigs:oldRigs,activeRig,...progress}=saved;
    const {filters:legacyFilters,...oldGear}=oldLoadout??{};
    const migrated={...defaultLoadout(),...oldGear,fixedFilter:oldGear.fixedFilter??legacyFilters?.[0]??'clear'};
    const rigs=oldRigs?.length?oldRigs:[{name:'Rig 1',loadout:migrated}];
    const selected=Number.isInteger(activeRig)&&rigs[activeRig]?activeRig:0;
    const state={...fresh,...progress,rigs,activeRig:selected};
    if(!state.inventoryVersion) {
      reserveLegacyGear(state);
      state.inventoryVersion=1;
      save(state);
    }
    return state;
  } catch { return {...fresh,inventoryVersion:1}; }
}
function reserveLegacyGear(state) {
  const remaining=new Map();
  state.owned.forEach(id=>remaining.set(id,(remaining.get(id)??0)+1));
  function reserve(id) {
    if(id==='clear') return id;
    const available=remaining.get(id)??0;
    if(!available) return null;
    remaining.set(id,available-1);
    return id;
  }
  const order=[currentRig(state),...state.rigs.filter((_,index)=>index!==state.activeRig)];
  for(const rig of order) {
    const gear=rig.loadout;
    gear.mounts=reserve(gear.mounts);
    gear.weapons=reserve(gear.weapons);
    gear.accessories=gear.accessories.map(reserve).filter(Boolean);
    gear.wheels=reserve(gear.wheels);
    if(gear.wheels) {
      const capacity=byId[gear.wheels].positions;
      gear.wheelSlots=gear.wheelSlots.slice(0,capacity).map(reserve);
      if(!gear.wheelSlots.some(Boolean)) gear.wheelSlots=['clear'];
    } else {
      gear.fixedFilter=reserve(gear.fixedFilter)??'clear';
      gear.wheelSlots=['clear'];
    }
  }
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
