export const maxExposure=2.5;

export const weapons = [
  {id:'lens50', name:'50 mm f/1.8 lens', focal:50, shotStyle:'lens', ratio:1.8, weight:.2, transmission:.91, rate:5.5, energy:.23, level:1, price:85, instrument:{name:'Canon EF 50mm f/1.8 STM', length:78, radius:24, body:'#333b46', trim:'#9aa5ae', rings:[.34,.66]}, description:'Three wide beams for hot-pixel cleanup.'},
  {id:'lens135', name:'135 mm f/2.8 lens', focal:135, shotStyle:'lens', ratio:2.8, weight:.6, transmission:.92, rate:7, energy:.29, level:2, price:150, instrument:{name:'Carl Zeiss Sonnar T* 135mm f/2.8', length:109, radius:25, body:'#363e48', trim:'#c59b67', rings:[.29,.49,.79]}, description:'Fast twin beams for satellite formations.'},
  {id:'lens200', name:'200 mm f/2.8 lens', focal:200, shotStyle:'lens', ratio:2.8, weight:1.3, transmission:.95, rate:6.5, energy:.35, level:3, price:350, instrument:{name:'Canon EF 200mm f/2.8L II USM', length:135, radius:27, body:'#272e37', trim:'#f05e63', rings:[.31,.53,.88]}, description:'Tighter twin beams with extra reach.'},
  {id:'refractor', name:'400 mm f/5 refractor', focal:400, shotStyle:'airy', ratio:5, weight:2.5, transmission:.96, rate:5, energy:.44, level:4, price:650, instrument:{name:'Sky-Watcher StarTravel 80', length:151, radius:27, body:'#27354a', trim:'#82d8c6', rings:[.22,.8]}, description:'A focused bolt with strong armor penetration.'},
  {id:'newtonian', name:'800 mm f/4 Newtonian', focal:800, shotStyle:'spikes', ratio:4, weight:8, transmission:.85, rate:3.4, energy:.74, level:6, price:1200, instrument:{name:'Sky-Watcher Quattro 200P', length:168, radius:34, body:'#343c47', trim:'#69cdbf', rings:[.28,.65,.92]}, description:'Heavy single-target optics with high impact.'},
  {id:'sct', name:'1500 mm f/10 SCT', focal:1500, shotStyle:'donut', ratio:10, weight:6, transmission:.83, rate:2.3, energy:.98, level:8, price:2000, instrument:{name:'Celestron C6 XLT', length:112, radius:35, body:'#b85c32', trim:'#f3a277', rings:[.13,.83]}, description:'A long-range armor breaker with a slow cadence.'}
];
export const mounts = [
  {id:'tracker', name:'Basic Star Tracker', payload:1.8, speed:285, acceleration:1500, slew:19, precision:.78, tracking:.73, energy:.29, slots:1, level:1, price:120, description:'A light, responsive manual mount. Longer exposures drift more on its basic tracking.'},
  {id:'goto', name:'GoTo Mount', payload:5.5, speed:250, acceleration:1250, slew:15, precision:.88, tracking:.88, energy:.42, slots:2, auto:true, level:3, price:420, description:'Acquire a target with Q. Improved tracking keeps longer exposures tighter.'},
  {id:'harmonic', name:'Harmonic Drive Mount', payload:7, speed:320, acceleration:1720, slew:26, precision:.91, tracking:.92, energy:.56, slots:2, auto:true, level:4, price:720, description:'A quick GoTo upgrade with faster turns and travel. Draws more charge when moving or aligning.'},
  {id:'heavy', name:'Heavy Equatorial Mount', payload:13, speed:215, acceleration:960, slew:10, precision:.95, tracking:.93, energy:.51, slots:3, auto:true, level:6, price:1150, description:'Carries heavy optics and three accessories. Its high precision and tracking favor long exposures.'},
  {id:'direct-drive', name:'Direct-drive Equatorial Mount', payload:15, speed:345, acceleration:1900, slew:32, precision:.97, tracking:.96, energy:.76, slots:3, auto:true, level:7, price:1650, description:'Fastest turns and travel, with room for heavy optics and three accessories. Highest movement power draw.'}
];
export const filters = [
  {id:'clear', name:'No filter', color:'#83f4df', bands:[], broadband:1, weight:0, level:1, price:0, description:'Maximum broadband damage.'},
  {id:'lp', name:'Light pollution filter', color:'#ffc975', bands:['light'], broadband:.87, weight:.1, level:2, price:95, description:'Cuts through light pollution shields.'},
  {id:'ha', name:'H-alpha filter', color:'#ff809d', bands:['hydrogen'], broadband:.72, weight:.12, level:3, price:180, description:'Penetrates hydrogen shields. Reduces broadband damage.'},
  {id:'oiii', name:'OIII filter', color:'#83ddff', bands:['oxygen'], broadband:.72, weight:.12, level:4, price:240, description:'Penetrates oxygen shields. Reduces broadband damage.'},
  {id:'ha-oiii', name:'Hα/OIII dual narrowband', color:'#c5a5ff', bands:['hydrogen','oxygen'], broadband:.72, matched:1.55, weight:.13, level:4, price:325, description:'Counters hydrogen and oxygen shields. Single-band filters hit their matching shields harder.'},
  {id:'sii-oiii', name:'SII/OIII dual narrowband', color:'#b8e889', bands:['sulfur','oxygen'], broadband:.72, matched:1.55, weight:.14, level:5, price:375, description:'Counters sulfur and oxygen shields. Single-band filters hit their matching shields harder.'}
];
export function spectralMultiplier(filter,shield) {
  if(!shield) return filter.broadband;
  return filter.bands.includes(shield)?filter.matched??1.8:.64;
}
export const integratedCamera={name:'Integrated camera',qe:.70,pixelSize:3.76};
export const cameras = [
  {id:'high-qe-camera', name:'High-QE CMOS camera', qe:.88, pixelSize:2.4, weight:.26, level:2, price:210, description:'High quantum efficiency boosts damage. Small pixels tighten the shot spread.'},
  {id:'large-pixel-camera', name:'Large-pixel CMOS camera', qe:.78, pixelSize:5.8, weight:.38, level:3, price:290, description:'Large pixels gather more signal over a long exposure and widen the shot spread.'}
];
export const processing = [
  {id:'dark-calibration', name:'Dark Calibration', reduction:.4, weight:0, level:2, price:100, description:'Reduces damage from Hot and Dark Pixels by 40%. Applies before the cooling shield absorbs Dark Pixel hits.'},
  {id:'flat-calibration', name:'Flat Calibration', weight:0, level:2, price:120, shieldAgainst:'dust-mote', shield:24, recharge:5, rechargeDelay:2.5, shieldName:'Flat shield', shieldColor:'#ffc975', meter:'flat', description:'Applies flat frames for a 24-point shield against Dust Motes. Recharges 2.5 seconds after the last mote hit.'}
];
export function cameraFor(loadout) {
  return byId[loadout.cameras]??integratedCamera;
}
export const accessories = [
  {id:'cooler', name:'Active Cooling', weight:.40, energy:.24, shieldAgainst:'dark-pixel', shield:30, recharge:6, rechargeDelay:2.5, shieldName:'Cooling shield', shieldColor:'#8fe4ff', meter:'thermal', level:2, price:155, description:'Powers a 30-point shield against Dark Pixels. The shield recharges after 2.5 seconds without a Dark Pixel hit. Uses battery charge in flight.'},
  {id:'heater', name:'Dew heater', weight:.25, energy:.13, level:3, price:185, description:'Protects optics from clouds and debuffs.'},
  {id:'guide', name:'Autoguiding', weight:.45, energy:.25, level:5, price:340, description:'Reduces long-exposure drift and preserves concentrated shot power. Use G to toggle guiding in flight.'},
  {id:'cable-management', name:'Cable Management', weight:.04, usbProtection:.65, level:6, price:145, description:'Strain relief prevents 65% of mount and camera USB dropouts.'},
  {id:'power-box', name:'Power Box', weight:.08, level:4, price:310, description:'Shorter cables save payload on the camera, filter wheel, and powered accessories. Uses one accessory slot.'},
  {id:'focus', name:'Electronic focuser', weight:.35, energy:.14, level:7, price:525, description:'Reduces shot dispersion around each beam.'}
];
export const wheels = [
  {id:'small-wheel', name:'Small filter wheel', positions:3, weight:.25, level:2, price:110, description:'Switch between three numbered positions in flight.'},
  {id:'large-wheel', name:'Large filter wheel', positions:5, weight:.45, level:4, price:260, description:'Switch between five numbered positions in flight.'}
];
export const defaultPower={name:'Standard supply',capacity:175};
export const powerSupplies = [
  {id:'battery', name:'Larger battery', capacity:230, weight:0, level:2, price:135, description:'A ground battery with 55 more charge than the standard supply.'},
  {id:'power-bank', name:'Big Power Bank', capacity:285, weight:0, level:4, price:360, description:'A high-capacity ground power bank with 110 extra charge for longer sessions.'},
  {id:'field-station', name:'Field Power Station', capacity:350, weight:0, level:6, price:650, description:'A ground station with twice the standard capacity.'}
];
export function powerFor(loadout) {
  return byId[loadout.power]??defaultPower;
}
export const catalog = {weapons, mounts, cameras, filters, wheels, accessories, power:powerSupplies, processing};
export const labels = {weapons:'Optics', mounts:'Mounts', cameras:'Cameras', filters:'Filters', wheels:'Filter wheels', accessories:'Accessories', power:'Power supplies', processing:'Processing'};
export const byId = Object.fromEntries(Object.values(catalog).flat().map(item => [item.id,item]));
export function wheelFilters(loadout) {
  const capacity=byId[loadout.wheels]?.positions??0;
  return Array.from({length:capacity},(_,index)=>byId[loadout.wheelSlots[index]]??null);
}
function opticalTrain(loadout) {
  return loadout.wheels
    ? [loadout.wheels,...wheelFilters(loadout).map(filter=>filter?.id)]
    : [loadout.fixedFilter];
}
export function processingItems(loadout) {
  return Array.isArray(loadout.processing)?loadout.processing:loadout.processing?[loadout.processing]:[];
}
export function shieldsFor(loadout) {
  return [...loadout.accessories,...processingItems(loadout)].map(id=>byId[id]).filter(item=>item?.shieldAgainst);
}
export function mountedItems(loadout) {
  return [loadout.mounts,loadout.weapons,loadout.cameras,...processingItems(loadout),loadout.power,...opticalTrain(loadout),...loadout.accessories].filter(id=>id&&id!=='clear');
}
export function copiesOwned(state,id) {
  return state.owned.filter(item=>item===id).length;
}
export function copiesAvailable(state,id,ignoreRig=-1) {
  const reserved=state.rigs.reduce((sum,rig,index)=>
    sum+(index===ignoreRig?0:mountedItems(rig.loadout).filter(item=>item===id).length),0);
  return copiesOwned(state,id)-reserved;
}
export function inventoryConflict(state,loadout) {
  const mounted=mountedItems(loadout);
  return mounted.find(id=>mounted.filter(item=>item===id).length>copiesAvailable(state,id,state.activeRig));
}
export function cableSavings(loadout) {
  if(!loadout.accessories.includes('power-box')) return 0;
  const poweredAccessories=loadout.accessories.filter(id=>(byId[id]?.energy??0)>0).length;
  return (loadout.weapons ? .14:0)+(loadout.cameras ? .08:0)+(loadout.wheels ? .07:0)+poweredAccessories*.06;
}
export function payload(loadout) {
  const weight=[loadout.weapons,loadout.cameras,...opticalTrain(loadout),...loadout.accessories].reduce((sum,id)=>sum+(byId[id]?.weight??0),0);
  return Math.max(0,weight-cableSavings(loadout));
}
export function fits(loadout) {
  const mount=byId[loadout.mounts];
  return !mount||(payload(loadout)<=mount.payload+1e-8&&loadout.accessories.length<=mount.slots);
}
export function canFly(loadout) {
  return Boolean(loadout.mounts&&loadout.weapons&&fits(loadout));
}
