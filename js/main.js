import {createAudio} from './audio.js';
import {regions,unlocked} from './campaign.js';
import {byId,canFly} from './equipment.js';
import {createGame} from './game.js';
import {openGuide} from './guide.js';
import {currentRig,emptyLoadout,experience,load,rankName,rigCapacity,save} from './storage.js';
import {changeFilter,changeGear,renderCampaign,renderCombat,renderGear,renderHome} from './ui.js';

const state=load();
const main=document.querySelector('#main');
const levelLabel=document.querySelector('#level'), wallet=document.querySelector('#wallet'), mute=document.querySelector('#mute');
const rigNameLabel=document.querySelector('#current-rig-name');
const rigMount=document.querySelector('#rig-mount'), rigOptics=document.querySelector('#rig-optics');
const audio=createAudio(()=>state.mute);
let screen='campaign', category='weapons', notice='', game, mission;
let selected=regions.find(region=>unlocked(region,state)&&!state.conquered.includes(region.id))?.id??regions[0].id;

function header() {
  const xp=experience(state.xp);
  rigNameLabel.textContent=currentRig(state).name;
  rigMount.textContent=byId[currentRig(state).loadout.mounts]?.name??'No mount';
  rigOptics.textContent=byId[currentRig(state).loadout.weapons]?.name??'No optic';
  levelLabel.innerHTML=`LVL <b>${String(xp.level).padStart(2,'0')}</b> <span class="rank-name">${rankName(xp.level)}</span>`;
  levelLabel.title=xp.next?`${xp.current} / ${xp.next} XP to level ${xp.level+1}`:'Maximum level';
  wallet.innerHTML=`<b>✦</b> ${state.photons.toLocaleString()} <span>PHOTONS</span>`;
  mute.textContent=state.mute?'♪×':'♪';
  mute.setAttribute('aria-pressed',String(state.mute));
  mute.title=state.mute?'Unmute sound':'Mute sound';
}
function navigate(destination) {
  game?.dispose();game=null;
  screen=destination;
  document.querySelectorAll('nav [data-screen]').forEach(button=>{
    button.classList.toggle('active',button.dataset.screen===screen);
    if(button.dataset.screen===screen) button.setAttribute('aria-current','page');
    else button.removeAttribute('aria-current');
  });
  if(screen==='home') renderHome(main);
  if(screen==='campaign') renderCampaign(main,state,selected);
  if(screen==='shop'||screen==='loadout') renderGear(main,screen,state,category,notice);
  header();
}
function launch(region) {
  if(!region||!unlocked(region,state)||!canFly(currentRig(state).loadout)) return;
  mission=region;selected=region.id;
  navigate('combat');audio.wake();
  const view=renderCombat(main,region,state);
  game=createGame(view.canvas,region,currentRig(state).loadout,audio,{
    hud:view.hud,pause:view.pause,
    reward(photons,xp) { state.photons+=photons;state.xp+=xp;save(state);header(); },
    end(success,stats,animate) {
      if(success&&!state.conquered.includes(region.id)) {
        state.conquered.push(region.id);
        selected=regions[regions.indexOf(region)+1]?.id??region.id;
      }
      save(state);view.results(success,stats,animate);
    }
  });
}
main.addEventListener('change',event=>{
  if(screen!=='loadout') return;
  const {id,value}=event.target;
  const position=event.target.dataset.filterPosition;
  if(id==='rig-name') {
    currentRig(state).name=value.trim()||`Rig ${state.activeRig+1}`;
    save(state);
    event.target.value=currentRig(state).name;
    rigNameLabel.textContent=currentRig(state).name;
    main.querySelector('#active-rig').selectedOptions[0].text=currentRig(state).name;
    return;
  }
  if(id==='active-rig') {
    const index=Number(value);
    if(!state.rigs[index]||index>=rigCapacity(experience(state.xp).level)) return;
    state.activeRig=index;
    save(state);
    notice='';
    navigate(screen);
    main.querySelector('#active-rig').focus({preventScroll:true});
    return;
  }
  if(position===undefined) return;
  notice=changeFilter(state,position,event.target.value);
  save(state);
  navigate(screen);
  main.querySelector(`[data-filter-position="${position}"]`).focus({preventScroll:true});
});
document.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button) return;
  const {screen:destination,category:tab,item,region,launch:missionId,guide,action}=button.dataset;
  if(button===mute) {state.mute=!state.mute;save(state);header();audio.wake();return;}
  if(destination) {notice='';navigate(destination);return;}
  if(region) {
    selected=region;navigate('campaign');
    main.querySelector(`[data-region="${selected}"]`).focus({preventScroll:true});
  }
  if(guide) openGuide(main,regions.find(entry=>entry.id===guide));
  if(missionId) launch(regions.find(entry=>entry.id===missionId));
  if(tab) {
    category=tab;notice='';navigate(screen);
    main.querySelector(`[data-category="${tab}"]`).focus({preventScroll:true});
  }
  if(item) {
    notice=changeGear(state,screen,category,item);save(state);navigate(screen);
    const control=main.querySelector(`[data-item="${item}"]`);
    (control.disabled?main.querySelector('[data-category].active'):control).focus({preventScroll:true});
  }
  if(action==='new-rig'&&screen==='loadout'&&state.rigs.length<rigCapacity(experience(state.xp).level)) {
    const loadout=emptyLoadout();
    state.rigs.push({name:`Rig ${state.rigs.length+1}`,loadout});
    state.activeRig=state.rigs.length-1;
    save(state);
    notice='New rig created. Fit available equipment.';
    navigate(screen);
    main.querySelector('#rig-name').focus({preventScroll:true});
  }
  if(action==='pause') game?.togglePause();
  if(action==='restart') launch(mission);
});
navigate(screen);
