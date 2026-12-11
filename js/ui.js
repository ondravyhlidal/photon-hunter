import {regions,unlocked} from './campaign.js';
import {catalog,labels,byId,filters,payload,fits} from './equipment.js';
import {experience} from './storage.js';
import {paintSky} from './art.js';

export const controls = '<div class="controls"><span><kbd>W / S</kbd> <kbd>↑ / ↓</kbd> Toward / away from aim</span><span><kbd>A / D</kbd> <kbd>← / →</kbd> Strafe</span><span><kbd>Mouse</kbd> Aim</span><span><kbd>LMB</kbd> Fire</span><span><kbd>1–4</kbd> Filter</span><span><kbd>Q</kbd> GoTo</span><span><kbd>Esc</kbd> Pause</span></div>';

const heading = (eyebrow,title,description,tag='') => `<div class="heading"><div><div class="eyebrow">${eyebrow}</div><h1>${title}</h1><p>${description}</p></div>${tag?'<span class="tag">'+tag+'</span>':''}</div>`;
const status = (region,state) => state.conquered.includes(region.id)?'Conquered':unlocked(region,state)?'Available':'Locked';

export function renderCampaign(main,state,selected) {
  main.innerHTML=heading('OBSERVATION PLANNER','Sky Campaign','Clear the night sky, one constellation at a time.',`${state.conquered.length} / ${regions.length} CONQUERED`)+
    `<section class="map" aria-label="Campaign star map">
      <canvas width="1200" height="460" aria-hidden="true"></canvas>
      <span class="map-label"><i class="signal"></i> DEEP SKY SURVEY</span>
      ${regions.map(region=>`<button class="pin ${selected===region.id?'selected':''} ${unlocked(region,state)?'':'locked'}" style="--pin:${region.color};left:${region.x}%;top:${region.y}%" data-region="${region.id}" aria-pressed="${selected===region.id}" aria-label="${region.name}, ${status(region,state)}"><span class="pin-dot">${region.symbol}</span><strong>${region.name.toUpperCase()}</strong></button>`).join('')}
      <span class="map-scale">RA 00h–24h <span>✦ J2000</span></span>
    </section>
    <div class="section-head"><h2>Mission sectors</h2></div>
    <div class="cards">${regions.map(region=>`<article class="region ${selected===region.id?'selected':''}" style="--pin:${region.color}">
      <div class="region-top"><span class="region-icon" aria-hidden="true">${region.symbol}</span><div><div class="card-kicker">${region.difficulty}</div><h3>${region.name}</h3></div><span class="status">${status(region,state)}</span></div>
      <p>${selected===region.id?region.mission+' · ':''}${region.description}</p>
      <div class="region-actions"><button class="secondary" data-guide="${region.id}" aria-haspopup="dialog" aria-label="Field guide for ${region.name}">Field guide</button><button class="${selected===region.id?'primary':'secondary'}" data-launch="${region.id}" ${unlocked(region,state)?'':'disabled'}>${state.conquered.includes(region.id)?'Replay mission →':unlocked(region,state)?'Launch mission →':'Sector locked'}</button></div>
    </article>`).join('')}</div>`+controls;
  paintSky(main.querySelector('canvas'));
}

export function renderHome(main) {
  main.innerHTML=`<section class="surface hero"><canvas width="1200" height="600" aria-hidden="true"></canvas><div class="eyebrow">DEEP SKY ARCADE</div><h1>Photon <span class="accent">Hunter</span></h1><p>The universe is tired of being photographed. Mount your optics, fight back, and take back the night sky.</p><div class="actions"><button class="primary" data-screen="campaign">Open Sky Campaign →</button><button class="secondary" data-screen="loadout">View loadout</button></div>${controls}</section>`;
  paintSky(main.querySelector('canvas'));
}

export function renderGear(main,screen,state,category,notice) {
  const shopping=screen==='shop';
  const {level}=experience(state.xp), mount=byId[state.loadout.mounts];
  const equippedIds=[state.loadout.weapons,state.loadout.mounts,'clear',...state.loadout.filters,...state.loadout.accessories];
  const tabItems=catalog[category].filter(item=>shopping||state.owned.includes(item.id));
  const stats=item=>{
    if(category==='weapons') return `${item.weight} kg · ${item.rate} shots/s · ${item.energy} charge/shot`;
    if(category==='mounts') return `${item.payload} kg payload · ${item.slots} accessory slots`;
    return `${item.weight} kg`;
  };
  main.innerHTML=heading('OBSERVATORY',shopping?'Equipment Shop':'Loadout',shopping?'Spend photons on new optics, mounts, filters, and accessories.':`Payload ${payload(state.loadout).toFixed(2)} / ${mount.payload} kg · Accessories ${state.loadout.accessories.length} / ${mount.slots}`,shopping?'PHOTON EXCHANGE':mount.name)+
    `<div class="tabs" aria-label="Equipment categories">${Object.entries(labels).map(([id,label])=>`<button class="${category===id?'active':''}" aria-pressed="${category===id}" data-category="${id}">${label}</button>`).join('')}</div>
    <div class="items">${tabItems.map(item=>{
      const owned=state.owned.includes(item.id), equipped=equippedIds.includes(item.id);
      const removable=category==='accessories'||(category==='filters'&&item.id!=='clear');
      const locked=level<item.level;
      const button=shopping?(owned?'Owned':locked?'Level locked':state.photons<item.price?'Need more photons':'Buy'):(equipped?(removable?'Remove':'Equipped'):'Equip');
      const disabled=shopping?(owned||locked||state.photons<item.price):(equipped&&!removable);
      return `<article class="item"><div class="card-kicker">${shopping?`LVL ${item.level} · ${item.price?item.price+' PHOTONS':'STARTER'}`:equipped?'EQUIPPED':'IN INVENTORY'}</div><h3>${item.name}</h3><p>${item.description}</p><small>${stats(item)}${category==='filters'?' · Key '+(filters.indexOf(item)+1):''}</small><button class="${disabled?'secondary':'primary'}" data-item="${item.id}" ${disabled?'disabled':''}>${button}</button></article>`;
    }).join('') || '<p>No owned items in this category.</p>'}</div>
    <p class="notice" role="status">${notice}</p>`;
}

export function changeGear(state,screen,category,id) {
  const item=catalog[category].find(entry=>entry.id===id);
  if(!item) return '';
  if(screen==='shop') {
    if(state.owned.includes(id)||state.photons<item.price||experience(state.xp).level<item.level) return '';
    state.photons-=item.price;state.owned.push(id);
    return `${item.name} purchased. Equip it in Loadout.`;
  }
  if(!state.owned.includes(id)||id==='clear') return '';
  const next={...state.loadout};
  if(category==='weapons'||category==='mounts') next[category]=id;
  else next[category]=next[category].includes(id)?next[category].filter(value=>value!==id):[...next[category],id];
  if(!fits(next)) return 'This configuration exceeds your mount payload or accessory slots.';
  state.loadout=next;
  return Array.isArray(next[category])&&!next[category].includes(id)?`${item.name} removed.`:`${item.name} equipped.`;
}

export function renderCombat(main,region,state) {
  const weapon=byId[state.loadout.weapons];
  main.innerHTML=heading(region.name.toUpperCase(),region.mission,'Keep your battery charged and clear every wave.')+
    `<div class="combat-hud">
      <div class="metric"><small>BATTERY</small><strong id="charge"></strong><progress id="battery-bar" aria-label="Battery charge"></progress></div>
      <div class="metric"><small>PHOTONS / EXPERIENCE</small><strong id="mission-wallet"></strong><progress id="xp-bar" aria-label="Experience progress"></progress></div>
      <div class="metric"><small>OPTICS / ACTIVE FILTER</small><strong>${weapon.name}</strong> · <span id="filter"></span></div>
      <div class="metric"><small>WAVE PROGRESS</small><strong id="wave"></strong></div>
    </div>
    <div class="arena">
      <canvas aria-label="Combat arena"></canvas>
      <div class="boss" hidden><span></span><progress aria-label="Boss health"></progress></div>
      <div id="combat-toast" class="toast"></div>
      <div class="overlay" id="pause-overlay" hidden><h2>Mission paused</h2><div class="actions"><button class="primary" data-action="pause">Resume</button><button class="secondary" data-action="restart">Restart</button><button class="secondary" data-screen="campaign">Campaign</button></div></div>
    </div>
    <div class="combat-toolbar">${controls}<div class="actions"><button class="secondary" data-action="pause">Pause</button></div></div>`;
  const refs=Object.fromEntries(['charge','battery-bar','mission-wallet','xp-bar','filter','wave','combat-toast','pause-overlay'].map(id=>[id,main.querySelector('#'+id)]));
  const boss=main.querySelector('.boss'), bossName=boss.querySelector('span'), bossBar=boss.querySelector('progress');
  function text(node,value) { if(node.textContent!==value) node.textContent=value; }
  function hud(frame) {
    const xp=experience(state.xp);
    refs['battery-bar'].max=frame.maximum;refs['battery-bar'].value=frame.battery;
    text(refs.charge,`${Math.ceil(frame.battery)} / ${frame.maximum}`);
    text(refs['mission-wallet'],`✦ ${state.photons} · LVL ${xp.level}`);
    refs['xp-bar'].max=xp.next||1;refs['xp-bar'].value=xp.next?xp.current:1;
    refs['xp-bar'].title=xp.next?`${xp.current} / ${xp.next} XP`:'Max level';
    refs.filter.style.color=frame.filter.color;text(refs.filter,frame.filter.name);
    text(refs.wave,`${frame.wave} / ${region.waves.length} · ${formatTime(frame.time)}`);
    text(refs['combat-toast'],frame.toast);
    boss.hidden=!frame.boss;
    if(frame.boss) {
      text(bossName,region.boss.name);
      bossBar.max=frame.boss.maxHp;bossBar.value=frame.boss.hp;
    }
  }
  function pause(paused) {
    refs['pause-overlay'].hidden=!paused;
    text(main.querySelector('.combat-toolbar [data-action="pause"]'),paused?'Resume':'Pause');
  }
  function results(success,stats,animate) {
    boss.hidden=true;
    refs['pause-overlay'].hidden=true;
    refs['combat-toast'].textContent='';
    main.querySelector('.combat-toolbar [data-action="pause"]').hidden=true;
    if(!success) {
      refs['battery-bar'].value=0;
      text(refs.charge,`0 / ${refs['battery-bar'].max}`);
    }
    const arena=main.querySelector('.arena');
    if(animate) {
      const banner=document.createElement('div');
      banner.className='victory-banner';
      banner.setAttribute('role','status');
      banner.innerHTML=`<small>${region.boss.name}</small><strong>${region.boss.result}</strong>`;
      arena.append(banner);
      banner.addEventListener('animationend',()=>banner.remove(),{once:true});
    }
    const report=document.createElement('section');
    report.className=animate?'field-results reveal':'field-results';
    report.setAttribute('aria-labelledby','flight-results');
    report.innerHTML=resultMarkup(region,success,stats,state);
    arena.append(report);
    const focusReport=()=>report.querySelector('h2').focus({preventScroll:true});
    if(animate) report.addEventListener('animationend',focusReport,{once:true});
    else focusReport();
  }
  return {canvas:main.querySelector('canvas'),hud,pause,results};
}
function formatTime(seconds) {
  return `${Math.floor(seconds/60)}:${String(Math.floor(seconds%60)).padStart(2,'0')}`;
}
function resultMarkup(region,success,stats,state) {
  const next=regions[regions.indexOf(region)+1];
  const metrics=[['PHOTONS',stats.photons],['EXPERIENCE',stats.xp],['TARGETS',stats.kills],['FLIGHT TIME',formatTime(stats.time)]];
  return `<div class="result-card">
    <div class="eyebrow">${region.name.toUpperCase()}</div>
    <h2 id="flight-results" tabindex="-1">${success?'Sector conquered':'Parking mount...'}</h2>
    <p>${success?region.boss.result:'Battery depleted. You kept the photons and experience you earned.'}</p>
    <div class="summary">${metrics.map(([key,value])=>`<div class="metric"><small>${key}</small><strong>${value}</strong></div>`).join('')}</div>
    <div class="actions">
      ${success&&next&&unlocked(next,state)?`<button class="primary" data-launch="${next.id}">Launch ${next.name} →</button>`:''}
      <button class="${success?'secondary':'primary'}" data-launch="${region.id}">${success?'Replay mission':'Retry mission'}</button>
      <button class="secondary" data-screen="campaign">Sky Campaign</button>
      <button class="secondary" data-screen="shop">Equipment Shop</button>
    </div>
  </div>`;
}
