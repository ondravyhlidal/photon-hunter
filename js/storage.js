import {byId,processingItems} from './equipment.js?v=28';
import {bortleLevel,defaultBortle,regions} from './campaign.js?v=26';

const legacyKey = 'photon-hunter-v1';
const playersKey = 'photon-hunter-players-v1';
let roster;
const defaultLoadout = () => ({
  weapons:'lens50', mounts:'tracker', cameras:null, processing:[], power:null, fixedFilter:'clear', wheels:null, wheelSlots:['clear'], accessories:[]
});
export const emptyLoadout = () => ({...defaultLoadout(),weapons:null,mounts:null});
const initial = () => ({inventoryVersion:1, bortle:defaultBortle, xp:0, level:1, clearedMissions:[], photons:0, owned:['tracker','lens50','clear'], conquered:[], mute:false,
  rigs:[{name:'Rig 1',loadout:defaultLoadout()}], activeRig:0});
function migratePower(progress) {
  let changed=false;
  for(const {loadout} of progress.rigs) {
    if(!loadout.accessories.includes('battery')) continue;
    loadout.power??='battery';
    loadout.accessories=loadout.accessories.filter(id=>id!=='battery');
    changed=true;
  }
  return changed;
}
function migrateCampaign(progress) {
  if(Array.isArray(progress.clearedMissions)) return false;
  progress.clearedMissions=regions.filter(region=>progress.conquered.includes(region.id))
    .map(region=>region.missions.at(-1).id);
  progress.level=levelForXp(progress.xp);
  return true;
}
function migrateProgress(saved) {
  const fresh=initial();
  if(!saved) return fresh;
  const {loadout:oldLoadout,rigs:oldRigs,activeRig,...progress}=saved;
  const {filters:legacyFilters,...oldGear}=oldLoadout??{};
  const migrated={...defaultLoadout(),...oldGear,fixedFilter:oldGear.fixedFilter??legacyFilters?.[0]??'clear'};
  const rigs=oldRigs?.length?oldRigs:[{name:'Rig 1',loadout:migrated}];
  const selected=Number.isInteger(activeRig)&&rigs[activeRig]?activeRig:0;
  const state={...fresh,...progress,rigs,activeRig:selected};
  if(!Array.isArray(saved.clearedMissions)) {
    delete state.clearedMissions;
    migrateCampaign(state);
  }
  migratePower(state);
  if(!saved.inventoryVersion) reserveLegacyGear(state);
  state.inventoryVersion=1;
  return state;
}
export function load() {
  if(roster) return activePlayer().progress;
  let progress=initial();
  try {
    const saved=JSON.parse(localStorage.getItem(playersKey));
    if(saved?.players?.length) {
      roster=saved;
      if(!activePlayer()) roster.activeId=roster.players[0].id;
      const migrations=roster.players.map(({progress})=>{
        const campaignChanged=migrateCampaign(progress);
        return migratePower(progress)||campaignChanged;
      });
      if(migrations.some(Boolean)) save();
      return activePlayer().progress;
    }
  } catch { /* Continue with the previous single-player save if available. */ }
  try { progress=migrateProgress(JSON.parse(localStorage.getItem(legacyKey))); }
  catch { /* A missing or unreadable save starts at level 1. */ }
  roster={activeId:1,nextId:2,players:[{id:1,name:'Player 1',progress}]};
  save();
  return progress;
}
export function activePlayer() {
  return roster.players.find(player=>player.id===roster.activeId);
}
export function players() {
  return roster.players;
}
export function addPlayer(name) {
  const id=roster.nextId++;
  roster.players.push({id,name,progress:initial()});
  roster.activeId=id;
}
export function selectPlayer(id) {
  if(roster.players.some(player=>player.id===id)) roster.activeId=id;
}
export function restartPlayer(id) {
  const player=roster.players.find(entry=>entry.id===id);
  if(player) player.progress={...initial(),mute:player.progress.mute,bortle:bortleLevel(player.progress.bortle)};
}
export function removePlayer(id) {
  roster.players=roster.players.filter(player=>player.id!==id);
  if(!roster.players.length) addPlayer('Player 1');
  else if(roster.activeId===id) roster.activeId=roster.players[0].id;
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
    gear.cameras=reserve(gear.cameras);
    gear.processing=processingItems(gear).map(reserve).filter(Boolean);
    gear.power=reserve(gear.power);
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
export function save() {
  try { localStorage.setItem(playersKey,JSON.stringify(roster)); return true; }
  catch { return false; }
}
const thresholds = [0,80,200,370,580,830,1130,1490];
export function levelForXp(xp) {
  const index=thresholds.findIndex(value=>xp<value);
  return index<0?thresholds.length:index;
}
export function experience({xp,level}) {
  const next=level<thresholds.length?thresholds[level]-thresholds[level-1]:0;
  const current=next?Math.min(next,xp-thresholds[level-1]):0;
  return {level,current,next,banked:next?Math.max(0,xp-thresholds[level]):0};
}

const ranks=['Stargazer','Sky Scout','Photon Collector','Night Observer','Deep Sky Imager','Star Tracker','Observatory Lead','Master Imager'];
export function rankName(level) {
  return ranks[level-1];
}
