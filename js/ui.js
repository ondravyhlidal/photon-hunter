import {bonusMissions,bortleLevel,bortleLevels,missions,randomBossDefeat,regions,sectorCleared,unlocked} from './campaign.js?v=26';
import {catalog,labels,byId,filters,payload,cableSavings,fits,wheelFilters,canFly,copiesAvailable,copiesOwned,inventoryConflict,maxExposure,cameraFor,integratedCamera,defaultPower,powerFor,processingItems,shieldsFor} from './equipment.js?v=29';
import {currentRig,experience,rankName,rigCapacity,rigUnlockLevels} from './storage.js?v=29';
import {enemies} from './enemies.js?v=24';
import {drawEnemy,paintCampaignMap,paintObservationIcon,paintSky} from './art.js?v=28';
import {catalogueDrawing,rigDrawing} from './blueprints.js?v=27';
import {chartAnchors,constellations,projectSkyDisk} from './constellations.js?v=15';

export const controls = '<div class="controls"><span><kbd>W / S</kbd> <kbd>↑ / ↓</kbd> Slew toward / away</span><span><kbd>A / D</kbd> <kbd>← / →</kbd> Dither</span><span><kbd>Mouse</kbd> Align</span><span><kbd>LMB</kbd> Hold to expose · Release to shoot</span><span><kbd>G</kbd> Guiding</span><span><kbd>Q</kbd> GoTo</span><span><kbd>Esc</kbd> Pause</span></div>';

const heading = (eyebrow,title,description,tag='') => `<div class="heading"><div><div class="eyebrow">${eyebrow}</div><h1>${title}</h1><p>${description}</p></div>${tag?'<span class="tag">'+tag+'</span>':''}</div>`;
const status = (region,state) => sectorCleared(region,state)?'Conquered':region.missions.some(mission=>unlocked(mission,state))?'Available':'Locked';

const missionMarkers={
  ursa:{code:'U',points:[[42,68],[51,73],[61,65]]},
  orion:{code:'O',points:[[14,39],[12,48],[18,57]]},
  taurus:{code:'T',points:[[21,29],[30,30],[37,39]]},
  cygnus:{code:'CY',points:[[64,29],[73,35],[74,47]]},
  cassiopeia:{code:'CA',points:[[39,28],[48,25],[53,32]]},
  scorpius:{code:'S',points:[[88,53],[88,70],[79,76]]}
};
const missionState=(mission,state)=>state.clearedMissions.includes(mission.id)?'Cleared':unlocked(mission,state)?'Available':'Locked';

function atlasMarkers(region,state,selected) {
  const [ra,dec]=constellations[region.id].stars[chartAnchors[region.id]];
  const {x,y}=projectSkyDisk(ra,dec);
  const sectorStatus=status(region,state);
  const {code,points}=missionMarkers[region.id];
  return `<button type="button" class="atlas-target ${region.id===selected?'selected':''}" data-sector-status="${sectorStatus.toLowerCase()}" data-rank="${region.difficulty.toLowerCase()}" style="--target-color:${region.color};left:${x*100}%;top:${y*100}%" data-region="${region.id}" aria-haspopup="dialog" aria-label="${region.name}, ${sectorStatus}" title="${region.name} · ${region.difficulty} · ${sectorStatus}">
    <span class="atlas-target-symbol" aria-hidden="true">${region.symbol}</span>
    <span class="atlas-target-label" aria-hidden="true">${region.name}</span>
  </button>
  ${region.missions.map((mission,index)=>{
    const stateLabel=missionState(mission,state),[left,top]=points[index];
    const label=`${code}${String(mission.number).padStart(2,'0')}`;
    return `<button type="button" class="atlas-mission" data-region="${region.id}" data-atlas-mission="${mission.id}" data-mission-status="${stateLabel.toLowerCase()}" style="left:${left}%;top:${top}%" aria-haspopup="dialog" aria-label="${region.name}, ${mission.mission}, ${stateLabel}" title="${mission.mission} · ${stateLabel}">
      <span class="atlas-mission-glyph" aria-hidden="true">${stateLabel==='Cleared'?'✓':'◆'}</span>
      <span class="atlas-mission-code" aria-hidden="true">${label}</span>
    </button>`;
  }).join('')}`;
}

export function renderCampaign(main,state,selected) {
  main.innerHTML=heading('Equatorial charts / J2000','Sky Atlas','Drag to pan, scroll or pinch to zoom, and select a constellation or mission marker.',`${missions.filter(mission=>state.clearedMissions.includes(mission.id)).length} / ${missions.length} MISSIONS CLEARED`)+
    `<section class="atlas-panel" aria-label="Campaign star map">
      <div class="atlas-toolbar">
        <span>North celestial pole · Rim −60° declination</span>
        <div class="atlas-controls" aria-label="Chart zoom">
          <button type="button" class="secondary" data-chart-zoom="out" aria-label="Zoom out">−</button>
          <button type="button" class="secondary" data-chart-zoom="in" aria-label="Zoom in">+</button>
          <button type="button" class="secondary" data-chart-zoom="reset">Reset view</button>
        </div>
      </div>
      <div class="atlas-viewport" tabindex="0" role="group" aria-label="Star chart. Arrow keys pan, plus and minus zoom, zero resets.">
        <div class="atlas-disk">
          <canvas width="1400" height="1400" aria-hidden="true"></canvas>
          ${regions.map(region=>atlasMarkers(region,state,selected)).join('')}
        </div>
      </div>
      <div class="atlas-legend" aria-label="Map legend">
        <span><b data-mission-status="available">◆</b> Available</span>
        <span><b data-mission-status="locked">◆</b> Locked</span>
        <span><b data-mission-status="cleared">✓</b> Cleared</span>
      </div>
    </section>
    <div class="section-head">
      <label class="atlas-appearance" for="atlas-appearance">Appearance
        <select id="atlas-appearance">
          ${[['observatory','Observatory'],['darkroom','Darkroom red'],['ember','Signal ember'],['ruby','Ruby terminal']].map(([value,label])=>
            `<option value="${value}" ${document.body.dataset.theme===value?'selected':''}>${label}</option>`).join('')}
        </select>
      </label>
      <div class="game-difficulty" role="group" aria-labelledby="system-config-label"><span id="system-config-label">System Configuration</span><label for="game-bortle">Game difficulty</label>
        <select id="game-bortle" aria-describedby="bortle-scope">
          ${bortleLevels.map(level=>`<option value="${level}" ${level===bortleLevel(state.bortle)?'selected':''}>Bortle ${level}${level===1?' · Easiest':level===9?' · Hardest':''}</option>`).join('')}
        </select>
        <span id="bortle-scope">Applies to all sectors</span>
      </div>
    </div>`;
  const viewport=main.querySelector('.atlas-viewport');
  paintCampaignMap(viewport.querySelector('canvas'),regions.map(region=>({...region,locked:status(region,state)==='Locked'})));
  bindAtlasNavigation(viewport,main.querySelector('.atlas-controls'));
  viewport.addEventListener('click',event=>{
    const button=event.target.closest('[data-region]');
    if(button) openSectorMissions(main,state,regions.find(region=>region.id===button.dataset.region),button.dataset.atlasMission);
  });
}

function bindAtlasNavigation(viewport,controls) {
  const disk=viewport.querySelector('.atlas-disk');
  const pointers=new Map();
  let scale=1,x=0,y=0,suppressClick=false,frame=0,paintedScale=1;
  function paint() {
    if(frame) return;
    frame=requestAnimationFrame(()=>{
      frame=0;
      const limit=Math.min(viewport.clientWidth,viewport.clientHeight)*(.18+(scale-1)/2);
      x=Math.max(-limit,Math.min(limit,x));
      y=Math.max(-limit,Math.min(limit,y));
      disk.style.transform=`translate3d(${x}px,${y}px,0) scale(${scale})`;
      if(paintedScale!==scale) {
        disk.style.setProperty('--pin-scale',1/scale);
        paintedScale=scale;
      }
    });
  }
  function zoom(factor,anchorX=0,anchorY=0,panX=0,panY=0) {
    const next=Math.max(1,Math.min(4,scale*factor)), ratio=next/scale;
    x=anchorX+(x-anchorX)*ratio+panX;
    y=anchorY+(y-anchorY)*ratio+panY;
    scale=next;
    paint();
  }
  function reset() {scale=1;x=0;y=0;paint();}
  controls.addEventListener('click',event=>{
    const action=event.target.closest('[data-chart-zoom]')?.dataset.chartZoom;
    if(action==='reset') reset();
    if(action==='in'||action==='out') zoom(action==='in'?1.3:1/1.3);
  });
  viewport.addEventListener('wheel',event=>{
    event.preventDefault();
    const rect=viewport.getBoundingClientRect();
    const delta=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?rect.height:1);
    zoom(Math.exp(-delta*.0018),event.clientX-rect.left-rect.width/2,event.clientY-rect.top-rect.height/2);
  },{passive:false});
  viewport.addEventListener('pointerdown',event=>{
    if(event.button!==0||pointers.size>=2||(!event.isPrimary&&event.pointerType!=='touch')) return;
    if(!pointers.size) suppressClick=false;
    pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    if(pointers.size===2) {
      suppressClick=true;
      for(const id of pointers.keys()) viewport.setPointerCapture(id);
    }
  });
  viewport.addEventListener('pointermove',event=>{
    const point=pointers.get(event.pointerId);
    if(!point) return;
    const dx=event.clientX-point.x,dy=event.clientY-point.y;
    if(!suppressClick&&Math.hypot(dx,dy)<(event.pointerType==='touch'?2:5)) return;
    if(!suppressClick) viewport.setPointerCapture(event.pointerId);
    suppressClick=true;
    viewport.classList.add('dragging');
    if(pointers.size===2) {
      const other=[...pointers.values()].find(value=>value!==point);
      const before=Math.hypot(point.x-other.x,point.y-other.y);
      const after=Math.hypot(event.clientX-other.x,event.clientY-other.y);
      const rect=viewport.getBoundingClientRect();
      const anchorX=(point.x+other.x)/2-rect.left-rect.width/2;
      const anchorY=(point.y+other.y)/2-rect.top-rect.height/2;
      zoom(before>0?after/before:1,anchorX,anchorY,dx/2,dy/2);
    } else {
      x+=dx;y+=dy;paint();
    }
    point.x=event.clientX;point.y=event.clientY;
  });
  function stopDrag(event) {
    pointers.delete(event.pointerId);
    if(!pointers.size) viewport.classList.remove('dragging');
  }
  viewport.addEventListener('pointerup',stopDrag);
  viewport.addEventListener('pointercancel',stopDrag);
  viewport.addEventListener('lostpointercapture',event=>{
    if(event.target===viewport) stopDrag(event);
  });
  viewport.addEventListener('pointerleave',event=>{
    if(!viewport.hasPointerCapture(event.pointerId)) stopDrag(event);
  });
  viewport.addEventListener('click',event=>{
    if(!suppressClick||event.detail===0) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    suppressClick=false;
  },true);
  viewport.addEventListener('keydown',event=>{
    const directions={ArrowLeft:[-32,0],ArrowRight:[32,0],ArrowUp:[0,-32],ArrowDown:[0,32]};
    if(event.key in directions) {
      const [dx,dy]=directions[event.key];
      x+=dx;y+=dy;paint();
    } else if(event.key==='+'||event.key==='=') zoom(1.3);
    else if(event.key==='-') zoom(1/1.3);
    else if(event.key==='0') reset();
    else return;
    event.preventDefault();
  });
}

function openSectorMissions(main,state,region,selectedMission) {
  const ready=canFly(currentRig(state).loadout);
  const dialog=document.createElement('dialog');
  dialog.className='field-guide sector-dialog';
  dialog.setAttribute('aria-labelledby','sector-title');
  const entries=[...region.missions,...bonusMissions.filter(mission=>mission.sectorId===region.id)];
  dialog.innerHTML=`<header class="guide-header"><div><div class="eyebrow">${region.difficulty} · ${status(region,state)}</div>
      <h2 id="sector-title">${region.name}</h2></div>
      <form method="dialog"><button class="secondary" autofocus>Close</button></form></header>
    <div class="guide-body">
      <p>${region.description}</p>
      <ol class="sector-missions">${entries.map(mission=>{
        const available=unlocked(mission,state),cleared=state.clearedMissions.includes(mission.id);
        const status=missionState(mission,state);
        const badge=cleared?'✓':available?'▶':'🔒';
        return `<li data-mission-entry="${mission.id}" data-mission-status="${status.toLowerCase()}"${selectedMission===mission.id?' class="selected-mission" tabindex="-1"':''}>
          <div class="mission-emblem" aria-hidden="true">
            <canvas width="112" height="112" data-mission-icon="${mission.id}"></canvas>
            <span class="mission-emblem-badge">${badge}</span>
          </div>
          <div class="mission-entry">
          ${mission.bonus?'<span class="mission-state">Bonus Observation</span>':''}
          <span class="mission-state">${status}</span>
          <strong>${mission.mission}</strong>${mission.boss?`<small>${mission.boss.name}</small>`: ''}
          ${mission.bonus?`<p>${mission.recommendedRig?`Recommended: ${mission.recommendedRig}. `:''}${available?mission.briefing:mission.unlockHint}</p>`:''}
          <div class="region-actions">
            <button class="secondary" data-guide="${mission.id}" aria-haspopup="dialog" aria-label="Field guide for ${mission.mission}">Field guide</button>
            ${available&&!ready?'<button class="primary" data-screen="loadout">Complete rig →</button>':`<button class="${available&&!cleared?'primary':'secondary'}" data-launch="${mission.id}" ${available?'':'disabled'}>${cleared?'Replay mission →':available?'Launch mission →':'Locked'}</button>`}
          </div></div></li>`;
      }).join('')}</ol>
    </div>`;
  for(const canvas of dialog.querySelectorAll('[data-mission-icon]')) {
    const {boss,objective}=entries.find(mission=>mission.id===canvas.dataset.missionIcon);
    if(objective) {
      paintObservationIcon(canvas,objective);
      continue;
    }
    const def=enemies[boss.kind],ctx=canvas.getContext('2d');
    ctx.translate(56,56);
    if(boss.kind==='boss') ctx.scale(.7,.7);
    drawEnemy(ctx,{kind:boss.kind,def,x:0,y:0,size:def.size,angle:-.45,phase:0,shield:def.shield},.75);
  }
  main.append(dialog);
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  dialog.showModal();
  dialog.querySelector('.selected-mission')?.focus();
}

export function renderHome(main) {
  main.innerHTML=`<section class="surface hero"><canvas width="1200" height="600" aria-hidden="true"></canvas><div class="eyebrow">DEEP SKY ARCADE</div><h1>Photon <span class="accent">Hunter</span></h1><p>The universe is tired of being photographed. Mount your optics, fight back, and take back the night sky.</p><div class="actions"><button class="primary" data-screen="campaign">Open Sky Atlas →</button><button class="secondary" data-screen="loadout">Engineering Deck</button></div>${controls}</section>`;
  paintSky(main.querySelector('canvas'));
}

function rigFilters(state) {
  const {loadout}=currentRig(state);
  const owned=filters.filter(filter=>filter.id==='clear'||copiesOwned(state,filter.id));
  const options=(chosen,unavailable=[])=>owned.map(filter=>{
    const reserved=filter.id!=='clear'&&copiesAvailable(state,filter.id,state.activeRig)<=0;
    return `<option value="${filter.id}" ${chosen===filter.id?'selected':''} ${reserved||unavailable.includes(filter.id)?'disabled':''}>${filter.name}${reserved?' (on another rig)':''}</option>`;
  }).join('');
  if(!loadout.wheels) return `<section class="surface filter-setup"><label>Fixed filter <select aria-label="Fixed filter" data-filter-position="fixed">${options(loadout.fixedFilter)}</select></label><p>This filter stays in place for the whole mission. Install a wheel to switch filters in flight.</p></section>`;
  const positions=wheelFilters(loadout);
  return `<section class="surface filter-setup"><h2>${byId[loadout.wheels].name}</h2><p>Assign owned filters to numbered positions. Flight starts at the first assigned position.</p>
    <div class="filter-positions">${positions.map((filter,index)=>{
      const unavailable=positions.filter((_,position)=>position!==index).map(item=>item?.id);
      return `<label>Position ${index+1} <select aria-label="Position ${index+1}" data-filter-position="${index}"><option value="">Unassigned</option>${options(filter?.id,unavailable)}</select></label>`;
    }).join('')}</div></section>`;
}

export function changeFilter(state,position,value) {
  const loadout=currentRig(state).loadout;
  const id=value||null;
  if(id&&(!state.owned.includes(id)||!filters.some(filter=>filter.id===id))) return 'Choose an owned filter.';
  const next={...loadout};
  if(position==='fixed') {
    if(loadout.wheels||!id) return 'Choose an owned fixed filter.';
    next.fixedFilter=id;
  } else {
    const index=Number(position);
    const positions=wheelFilters(loadout);
    if(!Number.isInteger(index)||index<0||index>=positions.length) return 'This wheel has no such position.';
    if(id&&positions.some((filter,slot)=>slot!==index&&filter?.id===id)) return 'That filter is already assigned.';
    next.wheelSlots=positions.map((filter,slot)=>slot===index?id:filter?.id??null);
    if(!next.wheelSlots.some(Boolean)) return 'Keep at least one position assigned.';
  }
  const conflict=inventoryConflict(state,next);
  if(conflict) return `All copies of ${byId[conflict].name} are reserved on other rigs.`;
  if(!fits(next)) return 'This configuration exceeds your mount payload.';
  currentRig(state).loadout=next;
  return id?`${byId[id].name} assigned.`:'Position cleared.';
}

function rigPicker(state,level) {
  const capacity=rigCapacity(level);
  const next=rigUnlockLevels[capacity];
  return `<section class="surface rig-picker" aria-label="Saved rigs">
    <div><label for="active-rig">Active rig</label><select id="active-rig"></select></div>
    <div><label for="rig-name">Rig name</label><input id="rig-name" maxlength="28"></div>
    <div><button class="secondary" data-action="new-rig" ${state.rigs.length>=capacity?'disabled':''}>New rig</button></div>
    <p>${state.rigs.length} / ${capacity} rig slots in use${next?' · Next slot at level '+next:''}</p>
  </section>`;
}

function rigOverview(loadout) {
  const optic=byId[loadout.weapons], mount=byId[loadout.mounts];
  const components=[
    ['Optical tube',optic?.name??'Unassigned'],
    ['Mount',mount?.name??'Unassigned'],
    ['Sensor',cameraFor(loadout).name],
    ['Filter',byId[loadout.wheels??loadout.fixedFilter]?.name??'No filter'],
    ['Ground power',powerFor(loadout).name],
    ['Calibration',processingItems(loadout).map(id=>byId[id].name).join(' / ')||'None']
  ];
  return `<section class="surface rig-blueprint" aria-labelledby="rig-diagram-title">
    <div><h2 id="rig-diagram-title">Optical train · side elevation</h2>${rigDrawing(optic,mount)}</div>
    <dl>${components.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
  </section>`;
}
export function renderGear(main,screen,state,category,notice) {
  const shopping=screen==='shop';
  const {loadout}=currentRig(state);
  const {level}=experience(state), mount=byId[loadout.mounts];
  const equippedIds=[loadout.weapons,loadout.mounts,loadout.cameras,...processingItems(loadout),loadout.power,loadout.wheels,...loadout.accessories];
  const tabItems=catalog[category].filter(item=>shopping||state.owned.includes(item.id));
  if(category==='accessories') tabItems.sort((a,b)=>a.level-b.level);
  const stats=item=>{
    if(category==='weapons') return `${item.weight} kg · ${item.rate} exposure gain/s · ${item.energy} base charge`;
    if(category==='mounts') return `${item.payload} kg payload · ${item.slots} accessory slots · Travel ${item.speed} u/s · 180° turn ${(Math.PI/item.slew).toFixed(2)} s · Precision ${Math.round(item.precision*100)}% · Tracking ${Math.round(item.tracking*100)}%`;
    if(category==='cameras') return `${item.weight} kg · ${cameraStats(item)}`;
    if(category==='processing') return 'Calibration · No payload weight';
    if(category==='power') return `${item.capacity} charge · 0 kg payload`;
    return `${item.weight} kg${category==='wheels'?' · '+item.positions+' positions':''}`;
  };
  main.innerHTML=heading(shopping?'Optical catalogue':'Rig engineering',shopping?'Equipment Shop':'Engineering Deck',shopping?'Upgrade your optics, mounts, cameras, and equipment.':`Payload ${payload(loadout).toFixed(2)}${mount?' / '+mount.payload:''} kg · Accessories ${loadout.accessories.length}${mount?' / '+mount.slots:''}`,shopping?'':mount?.name??'Mount required')+
    `${shopping?'':rigPicker(state,level)+rigOverview(loadout)}${!shopping&&!canFly(loadout)?'<p class="rig-required">Fit a mount and an optic before launching.</p>':''}${shopping?'':'<h2 class="manifest-title">Equipment Manifest</h2>'}<div class="tabs" aria-label="Equipment categories">${Object.entries(labels).map(([id,label])=>`<button class="${category===id?'active':''}" aria-pressed="${category===id}" data-category="${id}">${label}</button>`).join('')}</div>
    ${!shopping&&loadout.accessories.includes('power-box')?`<p class="gear-note">Power Box · Short cables save ${cableSavings(loadout).toFixed(2)} kg. The box adds ${byId['power-box'].weight.toFixed(2)} kg, included in the payload above.</p>`: ''}
    ${category==='mounts'?'<p class="gear-note">Travel speeds are for unloaded mounts. Heavier equipment slows travel. Turn times show how quickly the mount can align with the cursor.</p>':''}
    ${category==='power'?`<p class="gear-note">${shopping?'Standard supply':powerFor(loadout).name} · ${shopping?defaultPower.capacity:powerFor(loadout).capacity} charge. Power supplies stay on the ground and use no payload weight or accessory slot.</p>`:''}
    ${category==='cameras'?`<p class="gear-note">${shopping?'Included on every rig':'Active camera'}: ${shopping?integratedCamera.name:cameraFor(loadout).name} · ${cameraStats(shopping?integratedCamera:cameraFor(loadout))}. Higher quantum efficiency captures more signal. Large pixels collect more during long exposures and widen the spread.</p>`:''}
    ${category==='weapons'?'<p class="gear-note">Hold to build exposure, then release to shoot. Longer exposures store more power and use more charge. Better mounts and autoguiding keep that power concentrated.</p>':''}
    ${!shopping&&category==='filters'?rigFilters(state):`<div class="items catalogue${category==='weapons'?' catalogue-optics':''}">${tabItems.map(item=>{
      const owned=copiesOwned(state,item.id), available=copiesAvailable(state,item.id);
      const equipped=equippedIds.includes(item.id);
      const locked=level<item.level;
      const button=shopping?(item.id==='clear'?'Open position':locked?'Level locked':state.photons<item.price?'Need more photons':owned?'Buy another':'Buy'):(equipped?'Remove':available?'Equip':'On another rig');
      const disabled=shopping?(item.id==='clear'||locked||state.photons<item.price):(!equipped&&available<=0);
      const detail=item.id==='clear'?'ALWAYS AVAILABLE':shopping?`LVL ${item.level} · ${item.price} PHOTONS`:equipped?'EQUIPPED':available?'AVAILABLE':'RESERVED';
      const illustration=catalogueDrawing(item,category);
      const model=item.instrument?`<strong class="optic-model">${item.instrument.name}</strong>`:'';
      return `<article class="item"><div class="card-kicker">${detail}</div>${illustration}<h3>${item.name}</h3>${model}<p>${item.description}</p><small>${stats(item)}${item.id==='clear'?'':` · ${owned} owned · ${available} free`}</small><button class="${disabled?'secondary':'primary'}" data-item="${item.id}" ${disabled?'disabled':''}>${button}</button></article>`;
    }).join('') || '<p>No owned items in this category.</p>'}</div>`}
    <p class="notice" role="status">${notice}</p>`;
  if(!shopping) {
    const picker=main.querySelector('#active-rig');
    state.rigs.forEach((rig,index)=>picker.add(new Option(rig.name,String(index),false,index===state.activeRig)));
    main.querySelector('#rig-name').value=currentRig(state).name;
  }
}

function equippedIn(loadout,category,id) {
  if(category==='accessories') return loadout.accessories.includes(id);
  if(category==='processing') return processingItems(loadout).includes(id);
  return loadout[category]===id;
}

export function changeGear(state,screen,category,id) {
  const item=catalog[category].find(entry=>entry.id===id);
  if(!item) return '';
  if(screen==='shop') {
    if(id==='clear'||state.photons<item.price||experience(state).level<item.level) return '';
    state.photons-=item.price;state.owned.push(id);
    return `${item.name} purchased. Fit it on the Engineering Deck.`;
  }
  if(!state.owned.includes(id)||category==='filters') return '';
  const next={...currentRig(state).loadout};
  const removed=equippedIn(next,category,id);
  if(category==='wheels') {
    next.wheels=next.wheels===id?null:id;
    if(next.wheels) {
      if(next.wheelSlots.slice(item.positions).some(Boolean)) return 'Fit the larger wheel and clear the extra positions first.';
      next.wheelSlots=next.wheelSlots.slice(0,item.positions);
    } else {
      next.wheelSlots=['clear'];
      if(copiesAvailable(state,next.fixedFilter,state.activeRig)<=0) next.fixedFilter='clear';
    }
  } else if(category==='accessories'||category==='processing') {
    const installed=category==='processing'?processingItems(next):next.accessories;
    next[category]=removed?installed.filter(value=>value!==id):[...installed,id];
  } else next[category]=removed?null:id;
  const conflict=inventoryConflict(state,next);
  if(conflict) return `All copies of ${byId[conflict].name} are reserved on other rigs.`;
  if(!fits(next)) return 'This configuration exceeds your mount payload or accessory slots.';
  currentRig(state).loadout=next;
  return removed?`${item.name} removed.`:`${item.name} equipped.`;
}

function cameraStats(camera) {
  return `${Math.round(camera.qe*100)}% QE · ${camera.pixelSize} µm pixels`;
}

function flightWheel(loadout) {
  const positions=wheelFilters(loadout);
  if(!positions.length) return '';
  const position=(filter,index)=>{
    const angle=index*2*Math.PI/positions.length-Math.PI/2;
    return `<span class="wheel-position" data-wheel-position="${index}" style="--slot-x:${50+34*Math.cos(angle)}%;--slot-y:${50+34*Math.sin(angle)}%;--slot-color:${filter?.color??'#6e7890'}">${index+1}</span>`;
  };
  return `<aside class="flight-wheel" aria-label="Filter wheel">
    <div class="wheel-face" aria-hidden="true">${positions.map(position).join('')}</div>
    <div><h2>${byId[loadout.wheels].name}<span class="keyboard-hint"> · Number keys</span></h2>
      <ul class="wheel-legend">${positions.map((filter,index)=>`<li data-wheel-position="${index}" style="--slot-color:${filter?.color??'#6e7890'}"><kbd>${index+1}</kbd><span title="${filter?.name??'Unassigned'}">${filter?.name??'Unassigned'}</span></li>`).join('')}</ul>
    </div>
  </aside>`;
}

const faultWarnings=[
  {kind:'flip', title:'Meridian flip', detail:'Rotating 180° · Steering and shooting paused',
    icon:'<path d="M21 11a9 9 0 0 0-15-6L3 8m0-5v5h5m-5 5a9 9 0 0 0 15 6l3-3m0 5v-5h-5"/><path d="m9 15 6-6"/>'},
  {kind:'mount-usb', title:'Mount USB disconnected', detail:'Steering offline',
    icon:'<path d="m5 7 11 4 2-5L7 2ZM11 9v5m0 0-5 7m5-7 5 7"/>'},
  {kind:'camera-usb', title:'Camera USB disconnected', detail:'Shooting offline · Loose photons lost',
    icon:'<path d="M17 11V7h-3l-2-3H7L5 7H2v11h10"/><circle cx="9.5" cy="12" r="2.5"/>'}
];
export function renderCombat(main,region,state) {
  const {loadout}=currentRig(state);
  const weapon=byId[loadout.weapons];
  const wheel=byId[loadout.wheels];
  const camera=cameraFor(loadout);
  const power=powerFor(loadout);
  const shields=shieldsFor(loadout);
  const shieldSlots=[byId.cooler,byId['flat-calibration']];
  main.innerHTML=`<section class="flight-layout" aria-labelledby="mission-title">
    <header class="flight-top">
      <div class="mission-strip"><span>${region.name} · Bortle ${bortleLevel(state.bortle)}</span><h1 id="mission-title">${region.mission}</h1></div>
      <div class="flight-rack">
        <div class="metric flight-power"><small id="battery-label">BATTERY</small><strong id="charge"></strong><small title="${power.name}">${power.name}</small>
          ${shieldSlots.map(shield=>{
            const installed=shields.some(equipment=>equipment.id===shield.id);
            return `<div class="shield-slot"${installed?'':' aria-hidden="true"'}>
              <small id="${shield.meter}-label" class="shield-label">${shield.shieldName.toUpperCase()} · ${shield.shield} / ${shield.shield}</small>
              <progress id="${shield.meter}-meter" aria-label="${shield.shieldName}" max="${shield.shield}" value="${shield.shield}" style="accent-color:${shield.shieldColor}"></progress>
            </div>`;
          }).join('')}
        </div>
        <div class="metric flight-status">
          <div><small>PHOTONS</small><strong id="mission-wallet"></strong><small id="flight-level"></small><progress id="xp-bar" aria-label="Experience progress"></progress></div>
          <div><small>${region.objective?.stars?'STARS':region.objective?'GOAL':'WAVE'}</small><strong id="wave"></strong><small id="flight-time"></small></div>
        </div>
        <div class="metric flight-optics"><small>OPTICS ${wheel?'/ FILTER':'/ FIXED FILTER'}</small>
          <div class="instrument-line"><strong title="${weapon.name}">${weapon.name}</strong> · <span id="filter"></span></div>
          <small class="camera-readout" title="${camera.name} · ${cameraStats(camera)}">${camera.name} · ${cameraStats(camera)}</small>
          <small id="exposure-readout">EXPOSURE · 0.0 s</small>
          <progress id="exposure-meter" aria-label="Exposure time" value="0" max="${maxExposure}"></progress>
          <small id="guiding-state" class="guiding-slot"></small>
        </div>
        <div class="flight-wheel-slot">${flightWheel(loadout)}</div>
      </div>
    </header>
    <div class="arena-stage">
      <div class="arena">
        <canvas aria-label="Combat arena"></canvas>
        <div class="arena-meter arena-battery">
          <progress id="battery-bar" aria-label="Player battery charge" value="1"></progress>
          <span id="battery-percent" aria-hidden="true">100%</span>
        </div>
        <div class="arena-meter arena-boss" hidden>
          <progress aria-label="Boss battery"></progress>
          <span></span>
        </div>
        ${faultWarnings.map(({kind,title,detail,icon})=>`
          <div class="fault-warning" data-flight-fault="${kind}" aria-hidden="true" hidden>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" focusable="false">${icon}${kind==='flip'?'':'<path d="m18 15 5 5m0-5-5 5"/>'}</svg>
            <div><strong>${title}</strong><span>${detail}</span></div>
          </div>`).join('')}
        ${region.objective?`<div class="observation-hud"><strong id="observation-stars">0</strong><span id="observation-detail">${region.objective.stars?' / 7 STARS LIT':''}</span></div>`:''}
        <div class="stacking-hud" hidden><span>STACKING · +50% DAMAGE</span> <span class="stacking-time"></span></div>
        <div class="mission-announcement" role="status" aria-atomic="true"></div>
        <div class="overlay" id="pause-overlay" hidden><h2>Mission paused</h2><div class="actions"><button class="primary" data-action="pause">Resume</button><button class="secondary" data-action="restart">Restart</button><button class="secondary" data-screen="campaign">Sky Atlas</button></div></div>
      </div>
    </div>
    <aside class="touch-rail touch-left" aria-label="Movement and flight controls">
      <div class="touch-tools">
        ${byId[loadout.mounts].auto?'<button type="button" class="secondary" data-touch-action="goto">GoTo</button>':''}
        ${loadout.accessories.includes('guide')?'<button type="button" class="secondary" data-touch-action="guide">Guiding</button>':''}
        <button class="secondary" data-action="mute-flight" aria-label="Toggle sound" aria-pressed="${state.mute}">${state.mute?'Sound off':'Sound on'}</button>
        <button class="secondary" data-action="pause">Pause</button>
      </div>
      <div class="touch-stick"><div class="touch-pad" data-flight-pad="move" role="group" aria-label="Movement thumbstick"><span class="touch-knob"></span></div><span>MOVE</span></div>
    </aside>
    <aside class="touch-rail touch-right" aria-label="Aiming and filter controls">
      ${wheel?`<div class="touch-wheel" aria-label="Filter wheel"><span>FILTER WHEEL</span>
        <div class="touch-filters">${wheelFilters(loadout).map((filter,index)=>`<button type="button" class="secondary" data-flight-filter="${index}" data-wheel-position="${index}" aria-label="Filter slot ${index+1}${filter?', '+filter.name:''}"${filter?'':' disabled'}>${index+1}</button>`).join('')}</div></div>`:''}
      <div class="touch-stick"><div class="touch-pad" data-flight-pad="aim" role="group" aria-label="Hold to expose, drag to aim, release to shoot"><span class="touch-knob"></span></div><span>AIM / SHOOT</span></div>
    </aside>
    <div class="rotate-flight"><h2>Rotate to landscape</h2><p>The mission waits while your phone is upright.</p>
      <button class="secondary" data-screen="campaign">Sky Atlas</button></div>
    <footer class="flight-footer">
      <div id="combat-toast" class="toast" role="status"></div>
      <div class="combat-toolbar">${controls}
        <div class="actions">
        <button class="secondary" data-action="mute-flight" aria-label="Toggle sound" aria-pressed="${state.mute}">${state.mute?'Sound off':'Sound on'}</button>
        <button class="secondary" data-action="pause">Pause</button>
      </div></div>
    </footer>
  </section>`;
  const refs=Object.fromEntries(['charge','battery-label','battery-bar','battery-percent','mission-wallet','xp-bar','filter','exposure-readout','exposure-meter','guiding-state','wave','flight-time','flight-level','combat-toast','pause-overlay'].map(id=>[id,main.querySelector('#'+id)]));
  const shieldMeters=shields.map(shield=>({
    label:main.querySelector(`#${shield.meter}-label`),
    progress:main.querySelector(`#${shield.meter}-meter`)
  }));
  const boss=main.querySelector('.arena-boss'), bossName=boss.querySelector('span'), bossBar=boss.querySelector('progress');
  const faultAlerts=main.querySelectorAll('[data-flight-fault]');
  const wheelPositions=main.querySelectorAll('[data-wheel-position]');
  const pauseButtons=main.querySelectorAll('.flight-layout [data-action="pause"]:not(.overlay button)');
  const announcement=main.querySelector('.mission-announcement');
  const stacking=main.querySelector('.stacking-hud'), stackingTime=stacking.querySelector('.stacking-time');
  const startingLevel=experience(state).level;
  let announcedBoss=false, announceUntil=0;
  let shownPosition;
  function announceBoss(time) {
    const label=document.createElement('small'), name=document.createElement('strong');
    label.textContent='Boss incoming';
    name.textContent=region.boss.name;
    announcement.replaceChildren(label,name);
    announceUntil=time+1.65;
  }
  function text(node,value) { if(node.textContent!==value) node.textContent=value; }
  function hud(frame) {
    const xp=experience(state);
    stacking.hidden=frame.stackingRemaining<=0;
    if(!stacking.hidden) text(stackingTime,`${Math.ceil(frame.stackingRemaining)}s`);
    if(frame.boss&&!announcedBoss) {
      announcedBoss=true;
      announceBoss(frame.time);
    } else if(frame.time>=announceUntil&&announcement.hasChildNodes()) announcement.replaceChildren();
    refs['battery-bar'].max=frame.maximum;refs['battery-bar'].value=frame.battery;
    text(refs['battery-percent'],`${Math.ceil(frame.battery/frame.maximum*100)}%`);
    text(refs['battery-label'],frame.motion?'BATTERY · '+frame.motion.toUpperCase():'BATTERY');
    text(refs.charge,`${Math.ceil(frame.battery)} / ${frame.maximum}`);
    frame.shields.forEach((shield,index)=>{
      const {label,progress}=shieldMeters[index];
      progress.value=shield.charge;
      text(label,`${shield.shieldName.toUpperCase()} · ${Math.ceil(shield.charge)} / ${shield.shield}`);
    });
    text(refs['mission-wallet'],`✦ ${state.photons}`);
    text(refs['flight-level'],`LVL ${xp.level}`);
    refs['xp-bar'].max=xp.next||1;refs['xp-bar'].value=xp.next?xp.current:1;
    refs['xp-bar'].title=xp.next?(xp.current===xp.next?`XP ready · ${xp.banked} banked · Defeat campaign bosses to advance`:`${xp.current} / ${xp.next} XP`):'Maximum level';
    refs.filter.style.color=frame.filter.color;refs.filter.title=frame.filter.name;text(refs.filter,frame.filter.name);
    refs['exposure-meter'].value=frame.exposure;
    const exposureLabel=frame.queued?'RELEASING':frame.exposure>=maxExposure?'EXPOSURE FULL':'EXPOSURE';
    text(refs['exposure-readout'],`${exposureLabel} · ${frame.exposure.toFixed(1)} s`);
    text(refs['guiding-state'],frame.guideInstalled?(frame.guiding?'GUIDING ON':'GUIDING OFF'):'');
    if(shownPosition!==frame.activePosition) {
      shownPosition=frame.activePosition;
      wheelPositions.forEach(position=>{
        if(Number(position.dataset.wheelPosition)===shownPosition) position.setAttribute('aria-current','true');
        else position.removeAttribute('aria-current');
      });
    }
    const goal=frame.observation?`${frame.observation.progress} / ${frame.observation.goal}`:
      region.objective?.stars?`${frame.litStars} / ${region.objective.stars.length}`:null;
    text(refs.wave,goal??`${frame.wave} / ${region.waves.length}`);
    if(goal) text(main.querySelector('#observation-stars'),frame.observation?goal+' · ':String(frame.litStars));
    if(frame.observation) text(main.querySelector('#observation-detail'),frame.observation.status);
    text(refs['flight-time'],formatTime(frame.time));
    text(refs['combat-toast'],frame.toast);
    for(const alert of faultAlerts) alert.hidden=alert.dataset.flightFault!==frame.faultKind;
    boss.hidden=!frame.boss;
    if(frame.boss) {
      text(bossName,`${region.boss.name} · ${Math.ceil(frame.boss.hp/frame.boss.maxHp*100)}%`);
      bossBar.max=frame.boss.maxHp;bossBar.value=frame.boss.hp;
    }
  }
  function pause(paused) {
    refs['pause-overlay'].hidden=!paused;
    for(const button of pauseButtons) button.style.visibility=paused?'hidden':'';
    if(paused) refs['pause-overlay'].querySelector('[data-action="pause"]').focus({preventScroll:true});
    else [...pauseButtons].find(button=>button.getClientRects().length)?.focus({preventScroll:true});
  }
  function results(success,stats,animate) {
    layout.classList.add('flight-ended');
    stacking.hidden=true;
    announcement.replaceChildren();
    for(const alert of faultAlerts) alert.hidden=true;
    boss.hidden=true;
    text(refs['battery-label'],'BATTERY');
    refs['exposure-meter'].value=0;
    text(refs['exposure-readout'],'EXPOSURE · 0.0 s');
    refs['pause-overlay'].hidden=true;
    refs['combat-toast'].textContent='';
    for(const button of pauseButtons) button.style.visibility='hidden';
    if(!success) {
      refs['battery-bar'].value=0;
      text(refs['battery-percent'],'0%');
      text(refs.charge,`0 / ${refs['battery-bar'].max}`);
    }
    const arena=main.querySelector('.arena');
    const defeatLine=success?(region.objective?(region.objective.complete??'All seven stars were lit at once.'):randomBossDefeat()):'';
    if(animate) {
      const banner=document.createElement('div');
      banner.className='victory-banner';
      banner.setAttribute('role','status');
      const level=experience(state).level;
      banner.innerHTML=`<small>${region.boss.name}</small><strong>${defeatLine}</strong>${level>startingLevel?`<small>Level up · ${levelTitle(level)}</small>`: ''}`;
      arena.append(banner);
      banner.addEventListener('animationend',()=>banner.remove(),{once:true});
    }
    const report=document.createElement('section');
    report.className=animate?'field-results reveal':'field-results';
    report.setAttribute('aria-labelledby','flight-results');
    report.innerHTML=resultMarkup(region,success,stats,state,defeatLine,startingLevel);
    arena.append(report);
    const focusReport=()=>report.querySelector('h2').focus({preventScroll:true});
    if(animate) report.addEventListener('animationend',focusReport,{once:true});
    else focusReport();
  }
  const layout=main.querySelector('.flight-layout'),arena=layout.querySelector('.arena');
  function alignInstruments() {
    const width=`${arena.getBoundingClientRect().width}px`;
    if(layout.style.getPropertyValue('--arena-span')!==width) layout.style.setProperty('--arena-span',width);
  }
  alignInstruments();
  const observer=new ResizeObserver(alignInstruments);
  observer.observe(arena,{box:'border-box'});
  const touchControls={root:layout,move:layout.querySelector('[data-flight-pad="move"]'),aim:layout.querySelector('[data-flight-pad="aim"]')};
  return {canvas:arena.querySelector('canvas'),touchControls,hud,pause,results,dispose(){observer.disconnect();}};
}
function formatTime(seconds) {
  return `${Math.floor(seconds/60)}:${String(Math.floor(seconds%60)).padStart(2,'0')}`;
}
function levelTitle(level) {
  return `Level ${level} · ${rankName(level)}`;
}
function resultMarkup(region,success,stats,state,defeatLine,startingLevel) {
  const level=experience(state).level;
  const next=region.bonus?null:missions[missions.indexOf(region)+1];
  const metrics=[['PHOTONS',stats.photons],['EXPERIENCE',stats.xp],...(region.objective?.kind?[]:[[region.objective?'STARS LIT':'TARGETS',region.objective?Number(success)*region.objective.stars.length:stats.kills]]),['FLIGHT TIME',formatTime(stats.time)]];
  return `<div class="result-card">
    <div class="eyebrow">${region.name.toUpperCase()}</div>
    <h2 id="flight-results" tabindex="-1">Observation Log</h2>
    <h3 class="observation-status">${success?(region.bonus?'Bonus observation complete':'Mission cleared'):'Parking mount...'}</h3>
    <p>${success?defeatLine:'Battery depleted. You kept the photons and experience you earned.'}</p>
    ${level>startingLevel?`<p class="result-level">Level up · ${levelTitle(level)}</p>`: ''}
    <div class="summary">${metrics.map(([key,value])=>`<div class="metric"><small>${key}</small><strong>${value}</strong></div>`).join('')}</div>
    <div class="actions">
      ${success&&next&&unlocked(next,state)?`<button class="primary" data-launch="${next.id}">Launch ${next.mission} →</button>`:''}
      <button class="${success?'secondary':'primary'}" data-launch="${region.id}">${success?'Replay mission':'Retry mission'}</button>
      <button class="secondary" data-screen="campaign">Sky Atlas</button>
      <button class="secondary" data-screen="shop">Equipment Shop</button>
    </div>
  </div>`;
}
