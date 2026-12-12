import {experience,rankName} from './storage.js?v=4';

function confirmPlayer(container,player,action,onAction,lastPlayer) {
  const restart=action==='restart';
  const dialog=document.createElement('dialog');
  dialog.className='player-confirm';
  dialog.setAttribute('aria-labelledby','confirm-player-title');
  dialog.setAttribute('aria-describedby','confirm-player-detail');
  dialog.innerHTML=`<h2 id="confirm-player-title"></h2><p id="confirm-player-detail"></p>
    <form method="dialog" class="actions">
      <button class="secondary" value="cancel" autofocus>Cancel</button>
      <button class="danger" value="confirm">${restart?'Restart progress':'Remove player'}</button>
    </form>`;
  dialog.querySelector('h2').textContent=restart?`Restart ${player.name}?`:`Remove ${player.name}?`;
  dialog.querySelector('p').textContent=restart
    ? 'This player will return to level 1 with starter gear. Photons, experience, conquered sectors, and saved rigs will be cleared.'
    : 'This player and their saved progress will be deleted from this browser.'+(lastPlayer?' A fresh Player 1 will be created.':'');
  dialog.addEventListener('close',()=>{
    dialog.remove();
    if(dialog.returnValue==='confirm') onAction(action,player.id);
  },{once:true});
  container.append(dialog);
  dialog.showModal();
}

export function renderPlayers(main,roster,activeId,onAction,notice) {
  main.innerHTML=`<div class="heading"><div><div class="eyebrow">OBSERVATORY</div>
    <h1 id="players-title" tabindex="-1">Observer Registry</h1><p>Each player has their own campaign progress, equipment, and rigs.</p>
    </div></div>
    <form class="surface rig-picker player-form">
      <div><label for="player-name">New player name</label><input id="player-name" name="name" maxlength="28" required></div>
      <button class="primary">Add player</button>
    </form>
    <div class="items" id="player-list"></div><p class="notice" role="status"></p>`;
  const form=main.querySelector('form');
  const input=form.elements.namedItem('name');
  input.addEventListener('input',()=>input.setCustomValidity(''));
  form.addEventListener('submit',event=>{
    event.preventDefault();
    const name=input.value.trim();
    if(name) onAction('add',name);
    else {
      input.setCustomValidity('Enter a player name.');
      input.reportValidity();
    }
  });
  const list=main.querySelector('#player-list');
  for(const player of roster) {
    const active=player.id===activeId;
    const {level}=experience(player.progress.xp);
    const card=document.createElement('article');
    card.className='item player-card';
    card.innerHTML=`<div class="card-kicker">${active?'ACTIVE PLAYER':rankName(level)}</div>
      <h2></h2><p>Level ${level} · ${player.progress.photons.toLocaleString()} photons · ${player.progress.conquered.length} sectors conquered</p>
      <div class="actions">
        ${active?'':'<button class="primary" data-player-action="select">Use player</button>'}
        <button class="secondary" data-player-action="restart">Restart progress</button>
        <button class="secondary" data-player-action="remove">Remove player</button>
      </div>`;
    card.querySelector('h2').textContent=player.name;
    card.addEventListener('click',event=>{
      const action=event.target.closest('button')?.dataset.playerAction;
      if(action==='select') onAction(action,player.id);
      if(action==='restart'||action==='remove') confirmPlayer(main,player,action,onAction,roster.length===1);
    });
    list.append(card);
  }
  main.querySelector('.notice').textContent=notice;
}
