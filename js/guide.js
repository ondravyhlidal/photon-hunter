import {drawEnemy,drawPickup,paintObservationIcon} from './art.js?v=25';
import {enemies} from './enemies.js?v=24';

const descriptions={
  pixel:'Tiny sensor defects with a grudge. They rush in packs and try to run straight into your mount.',
  dust:'Slow, stubborn clumps of space dust. Give them room before they drift into ramming range.',
  'dark-pixel':'Dim squares that drift toward the ship. Active Cooling absorbs their hits, and Dark Calibration cuts damage from both Hot and Dark Pixels.',
  satellite:'They swoop past in formation, leaving glowing flight trails. They peel away at close range and fire as they pass.',
  'dust-mote':'Small motes that rush the rig in pairs. A Flat Calibration shield absorbs their contact damage.',
  cloud:'The Fog Monster’s purple shots fog your optics and lower damage for a few seconds. A dew heater keeps your optics clear.',
  tower:'A stationary floodlight that shoots and shields nearby enemies. A light pollution filter cuts through the glow.',
  hydrogen:'An orbiting guardian that fires three bolts at a time. H-alpha punches through its red shield.',
  oxygen:'A fast guardian with a cyan shield. Switch to a filter that passes OIII to hit it harder.',
  sulfur:'An orbiting guardian that fires three bolts at a time. SII/OIII cuts through its amber sulfur shield.',
  owl:'Aim at either of the two small moving eyes. The shell still takes reduced damage. A long focal length concentrates the exposure.',
  boss:'The pulsar starts with aimed bursts. As the Crab weakens, the cannon switches to increasingly dense spinning volleys.'
};
const pickups=[
  {name:'Photons',pickup:'photon',description:'Mint-green sparks dropped by defeated enemies. Fly close to pull them in, then spend them on gear. A camera USB dropout wipes loose photons from the field.'},
  {name:'Battery charge',pickup:'battery',description:'Amber cells that occasionally drop from enemies. Each restores up to 35 charge.'},
  {name:'Stacking',pickup:'stacking',description:'Violet image layers dropped every ten regular kills. For 10 seconds, released shots deal 50% more damage. Another pickup refreshes the timer.'}
];

export function openGuide(container,mission) {
  const dialog=document.createElement('dialog');
  dialog.className='field-guide';
  dialog.setAttribute('aria-labelledby','guide-title');
  const kinds=[...new Set(mission.waves.flat())].filter(kind=>kind!=='boss');
  const entries=kinds.map(kind=>({kind,name:enemies[kind].name,description:`${descriptions[kind]} Awards ${enemies[kind].xp} XP.`}));
  const boss=mission.boss;
  if(boss) {
    const pattern=boss.pattern==='ring'?' in a spinning ring':boss.pattern==='sweep'?' in a sweeping fan':'';
    const tactics=boss.kind==='boss'?descriptions.boss:
      `An elite ${enemies[boss.kind].name} that fires ${boss.volley} projectiles per volley${pattern}. ${descriptions[boss.kind]}`;
    entries.push({...boss,elite:boss.kind!=='boss',description:`${tactics} ${mission.bonus?'Awards photons on defeat.':`Awards ${mission.bossXp} XP and checks for a level-up on defeat.`}`});
  } else {
    entries.push({name:'Seven Sisters',objective:mission.objective,description:`${mission.briefing} A wide exposure can light neighboring stars together. With a narrow beam, aim at each one in turn and refresh any star whose ring is nearly empty.`});
  }
  const row=entry=>`<li><canvas width="112" height="96" aria-hidden="true"></canvas><div><h3>${entry.name}</h3><p>${entry.description}</p></div></li>`;
  dialog.innerHTML=`<header class="guide-header"><div><div class="eyebrow">${mission.mission.toUpperCase()}</div><h2 id="guide-title">Field guide</h2></div><form method="dialog"><button class="secondary" autofocus>Close</button></form></header>
    <div class="guide-body"><p>Drifting clouds block sight across their densest areas. Enemies lose sight of you there, and GoTo loses its lock.</p><h3>${mission.objective?'Observation targets':'Enemies'}</h3><ul>${entries.map(row).join('')}</ul><h3>Pickups</h3><ul>${pickups.map(row).join('')}</ul></div>`;
  container.append(dialog);
  dialog.querySelectorAll('canvas').forEach((canvas,index)=>{
    const entry=[...entries,...pickups][index];
    const ctx=canvas.getContext('2d');
    if(entry.objective) {
      paintObservationIcon(canvas,entry.objective);
      return;
    }
    if(!entry.kind) {
      drawPickup(ctx,56,48,entry.pickup,2.4);
      return;
    }
    const def=enemies[entry.kind];
    ctx.translate(56,48);
    const scale=entry.kind==='boss'?.7:1.04;
    ctx.scale(scale,scale);
    drawEnemy(ctx,{...entry,def,x:0,y:0,size:def.size*(entry.elite?1.35:1),angle:0,phase:0,shield:def.shield},.75);
  });
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  dialog.showModal();
}
