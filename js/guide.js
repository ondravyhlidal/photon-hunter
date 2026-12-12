import {drawEnemy,drawPickup} from './art.js';
import {enemies} from './enemies.js?v=4';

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
  boss:'The pulsar starts with aimed bursts. As the Crab weakens, the cannon switches to increasingly dense spinning volleys.'
};
const bossDescriptions={
  ursa:'An oversized Starlink Satellite that fires five bolts in a fan. Strafe away from the spread and keep firing.',
  orion:'A stronger Hydrogen Guardian that fans out five shots. Its red shield is still vulnerable to H-alpha.',
  taurus:descriptions.boss
};
const pickups=[
  {name:'Photons',battery:false,description:'Mint-green sparks dropped by defeated enemies. Fly close to pull them in, then spend them on gear. A camera USB dropout wipes loose photons from the field.'},
  {name:'Battery charge',battery:true,description:'Amber cells that occasionally drop from enemies. Each restores up to 35 charge.'}
];

export function openGuide(container,region) {
  const dialog=document.createElement('dialog');
  dialog.className='field-guide';
  dialog.setAttribute('aria-labelledby','guide-title');
  const kinds=[...new Set(region.waves.flat())].filter(kind=>kind!=='boss');
  const entries=kinds.map(kind=>({kind,name:enemies[kind].name,description:descriptions[kind],maxXpLevel:enemies[kind].maxXpLevel}));
  entries.push({...region.boss,elite:region.boss.kind!=='boss',description:bossDescriptions[region.id],maxXpLevel:enemies[region.boss.kind].maxXpLevel});
  const row=entry=>`<li><canvas width="112" height="96" aria-hidden="true"></canvas><div><h3>${entry.name}</h3><p>${entry.description}${entry.maxXpLevel?` Awards XP through LVL ${Math.min(entry.maxXpLevel,region.maxXpLevel)}.`:''}</p></div></li>`;
  dialog.innerHTML=`<header class="guide-header"><div><div class="eyebrow">${region.name.toUpperCase()}</div><h2 id="guide-title">Field guide</h2></div><form method="dialog"><button class="secondary" autofocus>Close</button></form></header>
    <div class="guide-body"><p>Drifting clouds block sight across their densest areas. Enemies lose sight of you there, and GoTo loses its lock.</p><h3>Enemies</h3><ul>${entries.map(row).join('')}</ul><h3>Pickups</h3><ul>${pickups.map(row).join('')}</ul></div>`;
  container.append(dialog);
  dialog.querySelectorAll('canvas').forEach((canvas,index)=>{
    const entry=[...entries,...pickups][index];
    const ctx=canvas.getContext('2d');
    if(!entry.kind) {
      drawPickup(ctx,56,48,entry.battery,2.4);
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
