import {createAudio} from './audio.js?v=31';
import {bortleLevel,missionById,missions,regions,sectorCleared,unlocked} from './campaign.js?v=26';
import {byId,canFly} from './equipment.js?v=29';
import {createGame} from './game.js?v=29';
import {openGuide} from './guide.js?v=28';
import {renderPlayers} from './players.js?v=29';
import {activePlayer,addPlayer,currentRig,emptyLoadout,experience,levelForXp,load,players,rankName,removePlayer,restartPlayer,rigCapacity,save,selectPlayer} from './storage.js?v=29';
import {changeFilter,changeGear,renderCampaign,renderCombat,renderGear,renderHome} from './ui.js?v=32';

let state=load();
const main=document.querySelector('#main');
const levelLabel=document.querySelector('#level'), wallet=document.querySelector('#wallet'), mute=document.querySelector('#mute');
const headerExperience=document.querySelector('#header-xp');
const rigNameLabel=document.querySelector('#current-rig-name');
const rigMount=document.querySelector('#rig-mount'), rigOptics=document.querySelector('#rig-optics');
const audio=createAudio(()=>state.mute);
let screen='campaign', category='weapons', notice='', game, mission, flightView;
const nextSector=()=>missions.find(mission=>unlocked(mission,state)&&!state.clearedMissions.includes(mission.id))?.sectorId??regions[0].id;
let selected=nextSector();
const playerLabel=document.querySelector('#player-label');

const themeKey='photon-hunter-appearance';
const themes=new Set(['observatory','darkroom','ember','ruby']);
const requestedTheme=new URLSearchParams(location.search).get('theme');
let savedTheme;
try { savedTheme=localStorage.getItem(themeKey); } catch { /* Storage is optional. */ }
document.body.dataset.theme=themes.has(requestedTheme)?requestedTheme:themes.has(savedTheme)?savedTheme:'observatory';

function wakeMenu() {
  if(screen!=='combat') audio.wake();
}
document.addEventListener('pointerdown',wakeMenu,{once:true});
document.addEventListener('keydown',wakeMenu,{once:true});
document.addEventListener('visibilitychange',()=>{
  if(screen!=='combat') audio.setPaused(document.hidden);
});
window.setInterval(()=>{
  if(screen!=='combat'&&!document.hidden) audio.updateMusic();
},60);

function header() {
  const xp=experience(state);
  playerLabel.textContent=activePlayer().name;
  rigNameLabel.textContent=currentRig(state).name;
  rigMount.textContent=byId[currentRig(state).loadout.mounts]?.name??'No mount';
  rigOptics.textContent=byId[currentRig(state).loadout.weapons]?.name??'No optic';
  levelLabel.innerHTML=`LVL <b>${String(xp.level).padStart(2,'0')}</b> <span class="rank-name">${rankName(xp.level)}</span>`;
  levelLabel.title=xp.next?(xp.current===xp.next?'XP ready · Defeat campaign bosses to advance':`${xp.current} / ${xp.next} XP to level ${xp.level+1}`):'Maximum level';
  headerExperience.max=xp.next||1;
  headerExperience.value=xp.next?xp.current:1;
  headerExperience.title=levelLabel.title;
  wallet.innerHTML=`<b>✦</b> ${state.photons.toLocaleString()} <span>PHOTONS</span>`;
  mute.textContent=state.mute?'Sound off':'Sound on';
  mute.setAttribute('aria-pressed',String(state.mute));
  mute.title=state.mute?'Unmute sound':'Mute sound';
}
function navigate(destination) {
  game?.dispose();game=null;
  if(destination==='combat') audio.stopMission();
  else audio.beginMenu();
  flightView?.dispose();flightView=null;
  screen=destination;
  document.body.classList.toggle('combat-mode',screen==='combat');
  document.body.classList.toggle('atlas-mode',screen==='campaign');
  document.querySelectorAll('nav [data-screen]').forEach(button=>{
    button.classList.toggle('active',button.dataset.screen===screen);
    if(button.dataset.screen===screen) button.setAttribute('aria-current','page');
    else button.removeAttribute('aria-current');
  });
  if(screen==='players') renderPlayers(main,players(),activePlayer().id,updatePlayers,notice);
  if(screen==='home') renderHome(main);
  if(screen==='campaign') renderCampaign(main,state,selected);
  if(screen==='shop'||screen==='loadout') renderGear(main,screen,state,category,notice);
  header();
}
function updatePlayers(action,value) {
  if(action==='add') addPlayer(value);
  else if(action==='select') selectPlayer(value);
  else if(action==='restart') restartPlayer(value);
  else if(action==='remove') removePlayer(value);
  state=activePlayer().progress;
  selected=nextSector();
  category='weapons';
  mission=null;
  const persisted=save();
  const messages={add:'Player created.',select:'Player switched.',restart:'Progress restarted.',remove:'Player removed.'};
  notice=persisted?messages[action]:`${messages[action]} This browser blocked saving.`;
  navigate('players');
  main.querySelector('#players-title').focus({preventScroll:true});
}
function launch(region) {
  if(!region||!unlocked(region,state)||!canFly(currentRig(state).loadout)) return;
  mission=region;selected=region.sectorId;
  navigate('combat');audio.beginMission(region.sectorId);
  const view=renderCombat(main,region,state);
  flightView=view;
  game=createGame(view.canvas,region,currentRig(state).loadout,audio,{
    hud:view.hud,pause:view.pause,
    reward(photons,xp) {
      state.photons+=photons;state.xp+=xp;save();header();
      return xp;
    },
    end(success,stats,animate) {
      if(success) {
        if(!state.clearedMissions.includes(region.id)) state.clearedMissions.push(region.id);
        if(!region.bonus) {
          const sector=regions.find(entry=>entry.id===region.sectorId);
          const cleared=sector.missions.filter(entry=>state.clearedMissions.includes(entry.id)).length;
          if(sectorCleared(sector,state)&&!state.conquered.includes(sector.id)) state.conquered.push(sector.id);
          state.level=Math.max(state.level,Math.min(sector.levels[cleared-1],levelForXp(state.xp)));
          selected=nextSector();
        }
        header();
      }
      save();view.results(success,stats,animate);
    }
  },state.bortle,view.touchControls);
}
main.addEventListener('change',event=>{
  const {id,value}=event.target;
  if(id==='atlas-appearance'&&themes.has(value)) {
    document.body.dataset.theme=value;
    try { localStorage.setItem(themeKey,value); } catch { /* The theme still applies for this session. */ }
    const url=new URL(location.href);
    url.searchParams.delete('theme');
    history.replaceState(history.state,'',url);
    return;
  }
  if(screen==='campaign'&&id==='game-bortle') {
    state.bortle=bortleLevel(Number(value));
    save();
    return;
  }
  if(screen!=='loadout') return;
  const position=event.target.dataset.filterPosition;
  if(id==='rig-name') {
    currentRig(state).name=value.trim()||`Rig ${state.activeRig+1}`;
    save();
    event.target.value=currentRig(state).name;
    rigNameLabel.textContent=currentRig(state).name;
    main.querySelector('#active-rig').selectedOptions[0].text=currentRig(state).name;
    return;
  }
  if(id==='active-rig') {
    const index=Number(value);
    if(!state.rigs[index]||index>=rigCapacity(experience(state).level)) return;
    state.activeRig=index;
    save();
    notice='';
    navigate(screen);
    main.querySelector('#active-rig').focus({preventScroll:true});
    return;
  }
  if(position===undefined) return;
  notice=changeFilter(state,position,event.target.value);
  save();
  navigate(screen);
  main.querySelector(`[data-filter-position="${position}"]`).focus({preventScroll:true});
});
document.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button) return;
  const {screen:destination,category:tab,item,launch:missionId,guide,action}=button.dataset;
  if(button===mute||action==='mute-flight') {
    state.mute=!state.mute;
    save();header();
    audio.wake().then(ready=>{if(ready) audio.play('enabled');});
    if(action==='mute-flight') {
      for(const control of main.querySelectorAll('[data-action="mute-flight"]')) {
        control.textContent=mute.textContent;
        control.setAttribute('aria-pressed',String(state.mute));
      }
    }
    return;
  }
  if(destination) {notice='';navigate(destination);return;}
  if(guide) openGuide(main,missionById[guide]);
  if(missionId) launch(missionById[missionId]);
  if(tab) {
    category=tab;notice='';navigate(screen);
    main.querySelector(`[data-category="${tab}"]`).focus({preventScroll:true});
  }
  if(item) {
    notice=changeGear(state,screen,category,item);save();navigate(screen);
    const control=main.querySelector(`[data-item="${item}"]`);
    (control.disabled?main.querySelector('[data-category].active'):control).focus({preventScroll:true});
  }
  if(action==='new-rig'&&screen==='loadout'&&state.rigs.length<rigCapacity(experience(state).level)) {
    const loadout=emptyLoadout();
    state.rigs.push({name:`Rig ${state.rigs.length+1}`,loadout});
    state.activeRig=state.rigs.length-1;
    save();
    notice='New rig created. Fit available equipment.';
    navigate(screen);
    main.querySelector('#rig-name').focus({preventScroll:true});
  }
  if(action==='pause') game?.togglePause();
  if(action==='restart') launch(mission);
});
navigate(screen);
