import {createObservation} from './observations.js?v=28';
import {byId, cameraFor, integratedCamera, maxExposure, payload, powerFor, processingItems, shieldsFor, spectralMultiplier, wheelFilters} from './equipment.js?v=28';
import {enemies} from './enemies.js?v=24';
import {bortleLevel,defaultBortle,waveGroupCount,waveGroups} from './campaign.js?v=26';
import {drawBossDefeat, drawEnemy, drawNebula, drawObservationStar, drawPickup, drawProjectile, drawSatelliteTrail, drawShip, owlEyes, paintDriftingCloud, paintSky} from './art.js?v=28';

const tau=Math.PI*2;
const clamp=(value,min,max) => Math.max(min,Math.min(max,value));
const distance=(a,b) => Math.hypot(a.x-b.x,a.y-b.y);
const angleTo=(a,b) => Math.atan2(b.y-a.y,b.x-a.x);
const turn=(from,to,max) => from+clamp(Math.atan2(Math.sin(to-from),Math.cos(to-from)),-max,max);
const keysForGame = new Set(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','q','g','1','2','3','4','5','escape','p']);
const randomInterval=(min,max)=>min+Math.random()*(max-min);
const flipTime=.85;
const stackingDuration=10;
const stackingDamage=1.5;
const faultTypes=[
  {kind:'flip',duration:1.15,blocksMount:true,blocksExposure:true,notice:'Meridian flip · Rotating 180°',cleared:'Meridian flip complete'},
  {kind:'mount-usb',duration:2.2,blocksMount:true,notice:'Mount USB disconnected · Steering offline',cleared:'Mount USB reconnected'},
  {kind:'camera-usb',duration:2.4,blocksExposure:true,notice:'Camera USB disconnected · Shooting offline · Loose photons lost',cleared:'Camera USB reconnected'}
];

export function createGame(canvas,region,loadout,audio,callbacks,bortle,touchControls) {
  const bortleClass=bortleLevel(bortle);
  const difficulty=bortleClass-defaultBortle;
  const highBortle=Math.max(0,difficulty)/4;
  const enemyHealth=1+difficulty*.065+highBortle**2*.79;
  const enemyDamage=1+difficulty*.085+highBortle**2*.50;
  const width=1000,height=600;
  const ctx=canvas.getContext('2d');
  const sky=document.createElement('canvas');
  let pixelRatio=0;
  const mount=byId[loadout.mounts], weapon=byId[loadout.weapons];
  const accessories=new Set(loadout.accessories);
  const usbProtection=accessories.has('cable-management')?byId['cable-management'].usbProtection:0;
  const camera=cameraFor(loadout);
  const sampling=Math.sqrt(camera.pixelSize/integratedCamera.pixelSize);
  const quantumGain=camera.qe/integratedCamera.qe;
  const shieldStates=shieldsFor(loadout).map(item=>({...item,charge:item.shield,readyAt:0}));
  const shieldsBySource=Object.fromEntries(shieldStates.map(shield=>[shield.shieldAgainst,shield]));
  const calibration=processingItems(loadout).includes('dark-calibration')?byId['dark-calibration'].reduction:0;
  const maximum=powerFor(loadout).capacity;
  const player={x:width/2,y:height/2,vx:0,vy:0,angle:0,battery:maximum,shieldFlash:0,shieldColor:null,invulnerable:0,cooldown:0,cloud:0};
  const input={keys:new Set(),touchX:0,touchY:0,aimAngle:null,pointer:{x:width*.78,y:height/2}};
  const units=[], shots=[], drops=[], particles=[];
  const objective=region.objective;
  const observationStars=objective?.stars?.map(([x,y])=>({x,y,litUntil:0}));
  const starDuration=observationStars?objective.duration-difficulty*objective.bortleStep:0;
  let litStars=0;
  const observation=objective?.kind?createObservation(objective,difficulty):null;
  const listeners=new AbortController();
  const listen=(target,type,fn) => target.addEventListener(type,fn,{signal:listeners.signal});
  const mass=payload(loadout);
  const positions=wheelFilters(loadout);
  const guideInstalled=accessories.has('guide');
  let guiding=guideInstalled;
  const drain=loadout.accessories.reduce((sum,id)=>sum+(id==='guide'?0:byId[id].energy??0),0);
  let exposure=null,pendingExposure=null,stackingUntil=0;
  const speed=mount.speed/(1+mass*.065);
  const volleys=weapon.focal<100?3:weapon.focal<=200?2:1;
  const spread=.24*Math.sqrt(50/weapon.focal)*sampling;
  const damage=(8.5+Math.sqrt(weapon.focal)*.9+23/weapon.ratio)*weapon.transmission/(volleys===1?1:volleys===2?1.27:1.75);
  const stats={kills:0, photons:0,xp:0, time:0};
  let activePosition=positions.findIndex(Boolean);
  let activeFilter=positions[activePosition]??byId[loadout.fixedFilter];
  let wave=0,sequence=0,nextGroupAt=0,clearAt=null,target=null;
  let time=0,last=null,raf,paused=false,finished=false,toast='',toastUntil=0;

  let defeatedBoss, ending, motion, suppliedWave=-1;
  let fault=null,nextFaultAt=randomInterval(20,32);
  let weather=null,nextCloudAt=randomInterval(11,19);

  function updateWeather(dt) {
    if(weather) {
      weather.x+=weather.vx*dt;
      if(weather.x>width+weather.rx||weather.x<-weather.rx) {
        weather=null;
        nextCloudAt=time+randomInterval(15,24);
      }
    } else if(time>=nextCloudAt) {
      const rx=randomInterval(155,215), ry=randomInterval(100,145);
      const fromLeft=Math.random()<.5;
      weather={x:fromLeft?-rx:width+rx,
        y:clamp(player.y+randomInterval(-130,130),ry,height-ry),
        rx,ry,vx:randomInterval(100,135)*(fromLeft?1:-1),
        sprite:paintDriftingCloud(Math.floor(Math.random()*2**32))};
      message('Drifting cloud · Visibility reduced in its path');
    }
  }
  function cloudBlocksSight(from,to) {
    if(!weather) return false;
    const dx=to.x-from.x,dy=to.y-from.y;
    if(dx*dx+dy*dy<75**2) return false;
    const x=(from.x-weather.x)/weather.rx,y=(from.y-weather.y)/weather.ry;
    const u=dx/weather.rx,v=dy/weather.ry;
    const nearest=clamp(-(x*u+y*v)/(u*u+v*v),0,1);
    return (x+nearest*u)**2+(y+nearest*v)**2<.68**2;
  }
  function drawWeather() {
    if(!weather) return;
    const {x,y,rx,ry,sprite}=weather;
    ctx.drawImage(sprite,x-rx,y-ry,rx*2,ry*2);
  }

  function message(value) { toast=value;toastUntil=time+3.1; }
  const portrait=window.matchMedia('(pointer: coarse) and (orientation: portrait)');
  const flightStopped=()=>paused||portrait.matches||finished;
  function resetInput() {
    input.keys.clear();exposure=null;pendingExposure=null;
    for(const reset of resetPads) reset();
  }
  function togglePause(force) {
    if(finished) return;
    paused=force??!paused;
    resetInput();
    audio.setPaused(flightStopped());
    callbacks.pause(paused);
  }
  let pointerPosition;
  function alignPointer(rect) {
    if(!pointerPosition||!rect.width||!rect.height) return;
    input.pointer.x=(pointerPosition.x-rect.left)*width/rect.width;
    input.pointer.y=(pointerPosition.y-rect.top)*height/rect.height;
  }
  function point(event) {
    input.aimAngle=null;
    pointerPosition={x:event.clientX,y:event.clientY};
    alignPointer(canvas.getBoundingClientRect());
  }
  function syncResolution() {
    const rect=canvas.getBoundingClientRect();
    const dpr=window.devicePixelRatio||1;
    const pixelsWide=Math.max(1,Math.round(rect.width*dpr));
    const pixelsHigh=Math.max(1,Math.round(rect.height*dpr));
    alignPointer(rect);
    if(pixelRatio===dpr&&canvas.width===pixelsWide&&canvas.height===pixelsHigh) return;
    pixelRatio=dpr;
    canvas.width=sky.width=pixelsWide;
    canvas.height=sky.height=pixelsHigh;
    ctx.setTransform(pixelsWide/width,0,0,pixelsHigh/height,0,0);
    paintSky(sky,region.sectorId,width,height);
    draw();
  }
  function beginExposure(pointerId) {
    if(flightStopped()||fault?.blocksExposure||exposure||pendingExposure) return false;
    audio.wake();
    exposure={pointerId,seconds:0,drift:0};
    return true;
  }
  function queueExposure(pointerId) {
    if(exposure?.pointerId!==pointerId) return;
    pendingExposure={...exposure,filter:activeFilter};
    exposure=null;
  }
  function cancelExposure(pointerId) {
    if(exposure?.pointerId===pointerId) exposure=null;
  }
  listen(canvas,'pointermove',event=>{
    if(event.pointerType!=='touch'||exposure?.pointerId===event.pointerId) point(event);
  });
  listen(canvas,'pointerdown',event=>{
    if(event.button!==0||!beginExposure(event.pointerId)) return;
    event.preventDefault();point(event);
    canvas.setPointerCapture(event.pointerId);
  });
  listen(canvas,'pointerup',event=>{
    if(event.button!==0||exposure?.pointerId!==event.pointerId) return;
    point(event);
    queueExposure(event.pointerId);
  });
  for(const type of ['pointercancel','lostpointercapture']) {
    listen(canvas,type,event=>cancelExposure(event.pointerId));
  }

  function bindTouch(element,{start,move,release,clear}) {
    let active=null;
    function reset() {
      if(!active) return;
      const {id}=active;
      active=null;
      if(element.hasPointerCapture(id)) element.releasePointerCapture(id);
      clear?.(id);
    }
    listen(element,'pointerdown',event=>{
      if(event.button!==0||active||flightStopped()) return;
      event.preventDefault();
      active={id:event.pointerId,x:event.clientX,y:event.clientY};
      element.setPointerCapture(active.id);
      start?.(active);
    });
    function update(event) {
      if(active?.id!==event.pointerId||flightStopped()) return;
      move?.(event,active);
    }
    listen(element,'pointermove',update);
    listen(element,'pointerup',event=>{
      if(active?.id!==event.pointerId) return;
      update(event);
      release?.(active.id);
      reset();
    });
    for(const type of ['pointercancel','lostpointercapture']) listen(element,type,event=>{
      if(active?.id===event.pointerId) reset();
    });
    return reset;
  }
  const resetPads=[];
  if(touchControls) {
    const {root,move,aim}=touchControls;
    function bindStick(pad,update,start,release,clear) {
      const knob=pad.querySelector('.touch-knob');
      let centerX,centerY,radius;
      function steer(point) {
        const dx=point.x-centerX,dy=point.y-centerY;
        const range=Math.hypot(dx,dy), visual=Math.min(1,radius/(range||1));
        const strength=clamp((range/radius-.14)/.86,0,1);
        knob.style.transform=`translate(${dx*visual}px,${dy*visual}px)`;
        update(dx/(range||1)*strength,dy/(range||1)*strength);
      }
      return bindTouch(pad,{
        start(contact) {
          const rect=pad.getBoundingClientRect();
          centerX=rect.left+rect.width/2;centerY=rect.top+rect.height/2;
          radius=Math.min(rect.width,rect.height)*.32;
          steer(contact);
          start?.(contact.id);
        },
        move:event=>steer({x:event.clientX,y:event.clientY}),
        release,
        clear(id) {
          knob.style.transform='';
          update(0,0);
          clear?.(id);
        }
      });
    }
    resetPads.push(bindStick(move,(x,y)=>{input.touchX=x;input.touchY=y;}));
    resetPads.push(bindStick(aim,(x,y)=>{
      if((x||y)&&!fault?.blocksMount) {
        target=null;
        input.aimAngle=Math.atan2(y,x);
      }
    },beginExposure,queueExposure,cancelExposure));
    listen(root,'click',event=>{
      const button=event.target.closest('button');
      const action=button?.dataset;
      if(flightStopped()) return;
      if(action?.touchAction==='guide') toggleGuiding();
      if(action?.touchAction==='goto') toggleTarget();
      if(action?.flightFilter!==undefined) selectFilter(Number(action.flightFilter));
    });
  }
  listen(portrait,'change',()=>{
    if(finished) return;
    resetInput();
    audio.setPaused(flightStopped());
  });
  if(portrait.matches) audio.setPaused(true);
  listen(window,'blur',()=>togglePause(true));
  listen(window,'keydown',event=>{
    const key=event.key.toLowerCase();
    if (!keysForGame.has(key)) return;
    event.preventDefault();
    if((key==='escape'||key==='p')&&!event.repeat) {togglePause();return;}
    if(flightStopped()) return;
    input.keys.add(key);
    if(key==='g'&&!event.repeat) toggleGuiding();
    if(key==='q'&&!event.repeat) toggleTarget();
    const index=Number(key)-1;
    if(!event.repeat&&Number.isInteger(index)) selectFilter(index);
  });
  function toggleGuiding() {
    if(!guideInstalled) {message('Fit autoguiding to stabilize long exposures.');return;}
    guiding=!guiding;
    message(guiding?'Guiding on':'Guiding off · Long exposures drift more');
  }
  function aimPoint() {
    if(input.aimAngle===null) return input.pointer;
    return {x:clamp(player.x+Math.cos(input.aimAngle)*140,2,width-2),
      y:clamp(player.y+Math.sin(input.aimAngle)*140,2,height-2)};
  }
  function toggleTarget() {
    if(!mount.auto) {message('Manual mount · GoTo requires an upgrade.');return;}
    if(target) {target=null;message('Manual alignment restored.');return;}
    const aim=aimPoint();
    const nearest=units.filter(unit=>unit.hp>0&&!cloudBlocksSight(player,unit)).sort((a,b)=>distance(a,aim)-distance(b,aim))[0];
    if(nearest) {target=nearest;message(`GoTo acquired · ${target.def.name}`);}
    else message('GoTo · No targets in frame.');
  }
  function selectFilter(index) {
    if(!positions.length) message('Fixed filter · Fit a wheel to switch in flight.');
    else if(index>=positions.length) message('This wheel has no such position.');
    else if(!positions[index]) message(`Position ${index+1} is empty.`);
    else {
      activePosition=index;
      activeFilter=positions[index];
    }
  }
  listen(window,'keyup',event=>input.keys.delete(event.key.toLowerCase()));

  function spawn(kind,elite=false) {
    const def=enemies[kind], edge=Math.floor(Math.random()*4);
    const along=.15+Math.random()*.7;
    const x=edge<2?edge*(width-60)+30:along*width;
    const y=edge>=2?(edge-2)*(height-60)+30:along*height;
    const batteryMultiplier=elite?7.05*1.7:kind==='boss'?1.25*1.45:1;
    const maxHp=def.hp*batteryMultiplier*enemyHealth;
    for(let i=0;i<(elite?1:def.count);i++) {
      units.push({kind,def,hp:maxHp,maxHp,x:clamp(x+i*21,25,width-25),y:clamp(y+i*23,25,height-25),
        size:def.size*(elite?1.35:1),dodgeUntil:0,dodgeReadyAt:0,phase:Math.random()*tau,fire:1+i*.12,angle:0,shield:def.shield,elite,trail:def.trailColor?[]:null});
    }
  }
  function updateWaves() {
    const roster=region.waves[wave];
    const bossWave=roster[0]==='boss';
    if(bossWave) {
      if(sequence===0) {
        spawn(region.boss.kind,region.boss.kind!=='boss');
        audio.beginBoss();
        sequence++;
        if(region.batteryCarrier) {
          dropBattery(width/2,height/2,Infinity);
          message('Battery cache · Center of the field');
        }
      }
      return;
    }
    if(units.length) clearAt=null;
    else clearAt??=time+randomInterval(.8,1.7);
    if(sequence<waveGroupCount) {
      if(time<Math.min(nextGroupAt,clearAt??Infinity)) return;
      const groups=waveGroups(roster);
      for(const kind of groups.slice(sequence,sequence===waveGroupCount-1?undefined:sequence+1)) spawn(kind);
      sequence++;
      nextGroupAt=time+randomInterval(3,5.5);
      clearAt=null;
      return;
    }
    if(units.length||time<clearAt) return;
    if(wave===region.waves.length-1) {
      spawn(region.boss.kind,true);
      audio.beginBoss();
    } else {
      wave++;
      sequence=0;
      nextGroupAt=time;
      clearAt=null;
      message(`Wave ${wave+1} · Just one more sub!`);
    }
  }
  function burst(x,y,color,count) {
    for(let i=0;i<count;i++) {
      const angle=Math.random()*tau, velocity=32+Math.random()*190;
      const life=.22+Math.random()*.45;
      particles.push({x,y,vx:Math.cos(angle)*velocity,vy:Math.sin(angle)*velocity,life,initial:life,color,size:1+Math.random()*3});
    }
  }
  function shoot(x,y,angle,velocity,properties) {
    shots.push({x,y,vx:Math.cos(angle)*velocity,vy:Math.sin(angle)*velocity,...properties});
  }
  function updateFault() {
    if(fault) {
      if(fault.kind==='flip') player.angle=fault.angle+Math.PI*Math.min(1,(time-fault.start)/flipTime);
      if(time>=fault.ends) {
        message(fault.cleared);
        fault=null;
        nextFaultAt=time+randomInterval(24,38);
      }
      return;
    }
    if(time<nextFaultAt) return;
    const type=faultTypes[Math.floor(Math.random()*faultTypes.length)];
    if(usbProtection&&type.kind.endsWith('-usb')&&Math.random()<usbProtection) {
      nextFaultAt=time+randomInterval(24,38);
      return;
    }
    fault={...type,start:time,ends:time+type.duration,angle:player.angle};
    if(type.kind==='camera-usb') {
      for(let i=drops.length-1;i>=0;i--) {
        if(drops[i].kind==='photon') drops.splice(i,1);
      }
    }
    if(fault.blocksExposure) {
      exposure=null;
      pendingExposure=null;
    }
  }
  function movePlayer(dt) {
    const pressed=(a,b)=>Number(!fault?.blocksMount&&(input.keys.has(a)||input.keys.has(b)));
    const thumbMoving=!fault?.blocksMount&&(input.touchX||input.touchY);
    const forward=pressed('w','arrowup')-pressed('s','arrowdown');
    const dither=pressed('d','arrowright')-pressed('a','arrowleft');
    if(target?.hp<=0) target=null;
    if(target&&cloudBlocksSight(player,target)) {
      target=null;
      message('GoTo lost · Cloud in the line of sight');
    }
    const aim=target??input.pointer;
    const bearing=!target&&input.aimAngle!==null?input.aimAngle:distance(player,aim)<1e-6?player.angle:angleTo(player,aim);
    const scale=speed/Math.max(1,Math.hypot(forward,dither));
    const vx=thumbMoving?input.touchX*speed:(forward*Math.cos(bearing)-dither*Math.sin(bearing))*scale;
    const vy=thumbMoving?input.touchY*speed:(forward*Math.sin(bearing)+dither*Math.cos(bearing))*scale;
    const acceleration=mount.acceleration*dt/(1+mass*.06);
    const changeX=vx-player.vx, changeY=vy-player.vy;
    const change=Math.hypot(changeX,changeY);
    const blend=change>acceleration?acceleration/change:1;
    player.vx+=changeX*blend;
    player.vy+=changeY*blend;
    player.x=clamp(player.x+player.vx*dt,18,width-18);
    player.y=clamp(player.y+player.vy*dt,18,height-18);
    let desired=(!target&&input.aimAngle!==null)||distance(player,aim)<1e-6?bearing:angleTo(player,aim);
    if(target&&!guiding) desired+=Math.sin(time*9)*.13;
    if(target&&guiding) {
      const travel=distance(player,target)/(540+weapon.focal*.18);
      desired=angleTo(player,{x:target.x+(target.vx??0)*travel,y:target.y+(target.vy??0)*travel});
    }
    const angle=fault?.blocksMount?player.angle:turn(player.angle,desired,dt*mount.slew);
    const aligning=fault?.kind==='flip'||Math.abs(angle-player.angle)>1e-6;
    player.angle=angle;
    const moving=Math.hypot(player.vx,player.vy)>1e-6;
    if(moving&&(forward||thumbMoving)) motion='Slewing';
    else if(moving&&dither) motion='Dithering';
    else if(!moving) motion=aligning?'Aligning':'';
    player.battery-=dt*(.03+(moving||aligning?mount.energy:0)+(target?.hp>0?.36:0)+drain+(guiding?byId.guide.energy:0));
    for(const shield of shieldStates) {
      if(time>=shield.readyAt) shield.charge=Math.min(shield.shield,shield.charge+dt*shield.recharge);
    }
    player.shieldFlash=Math.max(0,player.shieldFlash-dt);
    player.invulnerable=Math.max(0,player.invulnerable-dt);
    player.cloud=Math.max(0,player.cloud-dt);
    player.cooldown-=dt;
    if(exposure) {
      const elapsed=Math.min(dt,maxExposure-exposure.seconds);
      exposure.seconds+=elapsed;
      exposure.drift+=elapsed*(1-mount.tracking)*(guiding?.22:1);
    }
    if(pendingExposure&&player.cooldown<=0) releaseShot();
  }
  function releaseShot() {
    const {seconds,drift,filter}=pendingExposure;
    pendingExposure=null;
    const signal=1+seconds*weapon.rate*.85;
    const capturedSignal=(1+(signal-1)*sampling)*quantumGain;
    const precisionError=.035+(1-mount.precision)*.22;
    const randomSpread=(precisionError+drift*.36)*sampling*(accessories.has('focus')?.48:1);
    const shotDamage=damage*capturedSignal/(1+drift*.75)*(player.cloud>0?.63:1);
    const shotScale=1+clamp(Math.log2(shotDamage/damage)*.26,0,.9);
    const boost=time<stackingUntil?stackingDamage:1;
    for(let i=0;i<volleys;i++) {
      const angle=player.angle+(i-(volleys-1)/2)*spread+(Math.random()*2-1)*randomSpread;
      shoot(player.x+Math.cos(angle)*18,player.y+Math.sin(angle)*18,angle,540+weapon.focal*.18,{
        life:1.9,damage:shotDamage*boost,filter,color:filter.color,radius:(volleys===1?4:2.5)*shotScale,
        style:weapon.shotStyle,head:(weapon.shotStyle==='lens'?2+weapon.focal/150:4)*shotScale,exposure:seconds
      });
    }
    player.battery-=weapon.energy*signal;
    player.cooldown=1/weapon.rate;
    audio.play('fire');
  }
  function hitPlayer(amount,source) {
    if(player.invulnerable>0) return;
    let incoming=amount*enemyDamage;
    if(source==='pixel'||source==='dark-pixel') incoming*=1-calibration;
    let absorbed=0;
    const shield=shieldsBySource[source];
    if(shield) {
      absorbed=Math.min(incoming,shield.charge);
      shield.charge-=absorbed;
      shield.readyAt=time+shield.rechargeDelay;
      if(absorbed) {
        player.shieldFlash=.32;
        player.shieldColor=shield.shieldColor;
      }
    }
    player.battery-=incoming-absorbed;
    player.invulnerable=.55;
    if(source==='cloud'&&!accessories.has('heater')) {
      player.cloud=5.5;
      message('Clouds detected. You must have purchased new equipment.');
    }
    burst(player.x,player.y,absorbed?shield.shieldColor:'#ffc397',13);
    audio.play('hit');
  }
  function soundEnemy(cue,enemy,range) {
    audio.enemy(cue,enemy.elite?'boss':enemy.kind,range,(enemy.x-player.x)/400);
  }
  function dodgeHeading(enemy,heading,pace,playerShots,isBoss) {
    if(time<enemy.dodgeUntil) return enemy.dodgeHeading;
    if(time<enemy.dodgeReadyAt) return null;

    const vx=Math.cos(heading)*pace, vy=Math.sin(heading)*pace;
    let threat, soonest=isBoss?.48:.36;
    for(const shot of playerShots) {
      const dx=enemy.x-shot.x, dy=enemy.y-shot.y;
      const relativeX=shot.vx-vx, relativeY=shot.vy-vy;
      const speedSquared=relativeX**2+relativeY**2;
      if(speedSquared<1) continue;
      const arrival=(dx*relativeX+dy*relativeY)/speedSquared;
      if(arrival<.04||arrival>=soonest||arrival>=shot.life||cloudBlocksSight(enemy,shot)) continue;
      const missX=dx-relativeX*arrival, missY=dy-relativeY*arrival;
      if(Math.hypot(missX,missY)>enemy.size+shot.radius+5) continue;
      threat={shot,missX,missY};
      soonest=arrival;
    }
    if(!threat) return null;

    const sideAngle=Math.atan2(threat.shot.vy,threat.shot.vx)+Math.PI/2;
    const nx=Math.cos(sideAngle), ny=Math.sin(sideAngle);
    const offset=threat.missX*nx+threat.missY*ny;
    let side=Math.sign(offset)||(enemy.phase<Math.PI?1:-1);
    const dodgeDuration=isBoss?.34:.24;
    const step=dodgeSpeed(pace,isBoss)*dodgeDuration;
    const room=sign=>{
      const dx=nx*step*sign, dy=ny*step*sign;
      return Math.hypot(clamp(enemy.x+dx,18,width-18)-enemy.x,clamp(enemy.y+dy,18,height-18)-enemy.y);
    };
    if(room(side)<step*.6&&room(-side)>room(side)) side=-side;
    enemy.dodgeHeading=sideAngle+(side<0?Math.PI:0);
    enemy.dodgeUntil=time+dodgeDuration;
    enemy.dodgeReadyAt=time+(isBoss?2.45:1.55)-(bortleClass-3)*.10;
    return enemy.dodgeHeading;
  }
  function dodgeSpeed(pace,isBoss) {
    return Math.max(isBoss?205:150,pace*1.35);
  }
  function bossHeading(enemy,aim,range,phase) {
    const preferredRange=enemy.kind==='boss'?260:200;
    const orbitSide=(enemy.phase<Math.PI?1:-1)*(phase===1?-1:1);
    // Close in from a distance, circle at firing range, and peel away from a close pursuit.
    const orbitAngle=clamp(Math.PI/2+(preferredRange-range)/90,.12,2.85);
    const heading=aim+orbitSide*orbitAngle;
    const edgeDistance=Math.min(enemy.x,width-enemy.x,enemy.y,height-enemy.y);
    const inward=clamp((92-edgeDistance)/74,0,1)*1.3;
    const center=angleTo(enemy,{x:width/2,y:height/2});
    return Math.atan2(Math.sin(heading)+inward*Math.sin(center),Math.cos(heading)+inward*Math.cos(center));
  }
  function moveEnemies(dt) {
    const playerShots=bortleClass>=3?shots.filter(shot=>!shot.hostile):[];
    let nearestMover, nearestRange=Infinity;
    for(const enemy of units) {
      const {def,kind}=enemy;
      const isBoss=enemy.elite||kind==='boss';
      const phase=enemy.hp>enemy.maxHp*.68?0:enemy.hp>enemy.maxHp*.35?1:2;
      const range=distance(enemy,player), canSeePlayer=!cloudBlocksSight(enemy,player);
      if(canSeePlayer) {
        enemy.lastSeenX=player.x;
        enemy.lastSeenY=player.y;
      }
      const aim=canSeePlayer?angleTo(enemy,player):Math.atan2(
        (enemy.lastSeenY??height/2)-enemy.y,(enemy.lastSeenX??width/2)-enemy.x);
      let heading=aim, pace=def.speed;
      if(isBoss) {
        heading=bossHeading(enemy,aim,range,phase);
        pace=clamp(def.speed*.82,52,115)*(1+phase*.18);
      } else if(kind==='satellite') {
        heading+=Math.sin(time*2.7+enemy.phase)*.85;
        if(range<130) heading+=1.75;
      } else if (['hydrogen','oxygen','sulfur','cloud'].includes(kind)) {
        const orbit=kind==='cloud'?190:175;
        if(range<orbit) heading+=range<orbit*.63?2.45:1.6;
      }
      if(bortleClass>=(isBoss?3:def.dodgeAt)) {
        const dodge=dodgeHeading(enemy,heading,pace,playerShots,isBoss);
        if(dodge!==null) {
          heading=dodge;
          pace=dodgeSpeed(pace,isBoss);
        }
      }
      enemy.vx=Math.cos(heading)*pace;
      enemy.vy=Math.sin(heading)*pace;
      enemy.x=clamp(enemy.x+enemy.vx*dt,18,width-18);
      enemy.y=clamp(enemy.y+enemy.vy*dt,18,height-18);
      enemy.angle=heading;
      if(pace>0&&range<nearestRange) {
        nearestMover=enemy;
        nearestRange=range;
      }
      if(enemy.trail) {
        const lastPoint=enemy.trail.at(-1);
        if(!lastPoint||time-lastPoint.time>=.035) {
          enemy.trail.push({x:enemy.x,y:enemy.y,time});
          if(time-enemy.trail[0].time>.65) enemy.trail.shift();
        }
      }
      enemy.covered=!enemy.shield&&units.some(other=>other.kind==='tower'&&other.hp>0&&distance(other,enemy)<162);
      if(range<enemy.size+13) hitPlayer(kind==='boss'?25:kind==='pixel'?9:kind==='dark-pixel'?10:kind==='dust-mote'?8:15,kind);
      const fireInterval=enemy.elite?region.boss.fire:def.fire;
      if(!fireInterval) continue;
      enemy.fire-=dt;
      if(enemy.fire>0||(isBoss&&time<enemy.dodgeUntil)) continue;
      if(!canSeePlayer&&(kind!=='boss'||phase===0)) {
        enemy.fire=0;
        continue;
      }
      enemy.fire=fireInterval*(kind==='boss'?1-phase*.19:1);
      const count=kind==='boss'?(phase===0?3:phase===1?9:13):enemy.elite?region.boss.volley:(kind==='hydrogen'||kind==='sulfur')?3:1;
      soundEnemy('fire',enemy,range);
      const pattern=enemy.elite?region.boss.pattern:null;
      const radial=(kind==='boss'&&phase>0)||pattern==='ring';
      const sweep=pattern==='sweep'?Math.sin(time*1.6)*.52:0;
      for(let i=0;i<count;i++) {
        const direction=radial?time*2.7+i*tau/count:aim+sweep+(i-(count-1)/2)*.21;
        shoot(enemy.x,enemy.y,direction,kind==='cloud'?145:kind==='boss'?225:245,{
          hostile:true,life:5,damage:kind==='boss'?15:kind==='cloud'?10:11,source:kind,
          color:def.color,radius:kind==='cloud'?8:4
        });
      }
    }
    if(nearestMover) soundEnemy('move',nearestMover,nearestRange);
  }
  function dropBattery(x,y,life) {
    drops.push({x:clamp(x,18,width-18),y:clamp(y,18,height-18),kind:'battery',life});
  }
  function eliminate(enemy) {
    const isBoss=enemy.elite||enemy.kind==='boss';
    if(isBoss) defeatedBoss=enemy;
    stats.kills++;
    stats.xp+=callbacks.reward(0,isBoss?region.bossXp:enemy.def.xp)??0;
    drops.push({x:enemy.x,y:enemy.y,kind:'photon',value:enemy.def.photons*(enemy.elite?3:1),life:20});
    if(region.batteryCarrier) {
      if(enemy.kind===region.batteryCarrier&&suppliedWave!==wave) {
        dropBattery(enemy.x+18,enemy.y,Infinity);
        suppliedWave=wave;
        message('Battery dropped · Amber cell');
      }
    } else if(stats.kills%9===0||enemy.elite) {
      dropBattery(enemy.x+18,enemy.y,22);
    }
    if(!isBoss&&stats.kills%10===0) {
      drops.push({x:clamp(enemy.x-18,18,width-18),y:enemy.y,kind:'stacking',life:18});
    }
    burst(enemy.x,enemy.y,enemy.def.color,enemy.elite||enemy.kind==='boss'?50:23);
    soundEnemy('destroy',enemy,distance(enemy,player));
  }
  function passesWithin(from,to,point,radius) {
    const dx=to.x-from.x,dy=to.y-from.y;
    const length=dx*dx+dy*dy;
    const t=length?clamp(((point.x-from.x)*dx+(point.y-from.y)*dy)/length,0,1):0;
    return (from.x+t*dx-point.x)**2+(from.y+t*dy-point.y)**2<=radius**2;
  }
  function owlHit(owl,eyes,shot,from) {
    if(eyes.some(eye=>passesWithin(from,shot,eye,eye.radius+Math.min(shot.radius,2.5)))) return 1.65;
    const radius=owl.size+shot.radius;
    // Let the exposure cross the shell before resolving a hull hit, so either eye remains reachable.
    shot.owlHull ||= passesWithin(from,shot,owl,radius);
    const leavesShell=distance(shot,owl)>=radius||shot.life<=0;
    return shot.owlHull&&leavesShell?.22:0;
  }
  function lightStar(shot,from) {
    if(!observationStars||shot.hostile) return false;
    const target=observationStars.find(star=>passesWithin(from,shot,star,objective.radius+shot.radius));
    if(!target) return false;
    target.litUntil=time+starDuration;
    burst(target.x,target.y,'#9de0df',5);
    audio.play('pickup');
    return true;
  }
  function moveShots(dt) {
    const owl=units.find(unit=>unit.kind==='owl'&&unit.hp>0);
    const eyes=owl?owlEyes(owl,time):null;
    for(let i=shots.length-1;i>=0;i--) {
      const shot=shots[i];
      const from=(owl||objective)&&!shot.hostile?{x:shot.x,y:shot.y}:null;
      shot.x+=shot.vx*dt;shot.y+=shot.vy*dt;shot.life-=dt;
      if(shot.x<0||shot.x>width||shot.y<0||shot.y>height) shot.life=0;
      if(shot.hostile&&shot.life>0&&distance(shot,player)<shot.radius+11) {
        hitPlayer(shot.damage,shot.source);shot.life=0;
      }
      if(shot.life>0&&(lightStar(shot,from)||(!shot.hostile&&observation?.hit(shot,from,passesWithin)))) {
        shots.splice(i,1);
        continue;
      }
      const hit=from&&owl?.hp>0?owlHit(owl,eyes,shot,from):0;
      if(!shot.hostile&&(shot.life>0||hit)) {
        const enemy=hit?owl:units.find(unit=>unit.hp>0&&unit.kind!=='owl'&&distance(shot,unit)<unit.size+shot.radius);
        if(enemy) {
          const shield=enemy.shield||(enemy.covered?'light':null);
          const spectral=spectralMultiplier(shot.filter,shield);
          const armor=enemy.def.armor??1;
          const penetration=Math.min(.99,armor+weapon.focal/1800);
          enemy.hp-=shot.damage*spectral*penetration*(hit||1);
          if(enemy.hp<=0) eliminate(enemy);
          else burst(shot.x,shot.y,shot.color,4);
          shot.life=0;
        }
      }
      if(shot.life<=0) shots.splice(i,1);
    }
    for(let i=units.length-1;i>=0;i--) if(units[i].hp<=0) units.splice(i,1);
  }
  function collect(drop) {
    if(drop.kind==='battery') player.battery=Math.min(maximum,player.battery+35);
    else if(drop.kind==='stacking') {
      stackingUntil=time+stackingDuration;
      message("Stacking active · +50% damage");
    } else {
      stats.photons+=drop.value;
      callbacks.reward(drop.value,0);
    }
    audio.play('pickup');
  }
  function moveEffects(dt) {
    for(let i=drops.length-1;i>=0;i--) {
      const drop=drops[i];drop.life-=dt;
      const range=distance(drop,player);
      if(range<170 && range>20) {
        const angle=angleTo(drop,player), pull=(310+(170-range)*2)*dt;
        drop.x+=Math.cos(angle)*pull;drop.y+=Math.sin(angle)*pull;
      }
      if(range<=20) {collect(drop);drops.splice(i,1);}
      else if(drop.life<=0) drops.splice(i,1);
    }
    for(let i=particles.length-1;i>=0;i--) {
      const p=particles[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;
      if(p.life<=0) particles.splice(i,1);
    }
  }
  function finish(success) {
    finished=true;
    for(const reset of resetPads) reset();
    audio.stopMission();
    exposure=null;pendingExposure=null;
    if(success) {
      // The salvage drone retrieves any photons still floating after the last kill.
      for(const drop of drops) if(drop.kind==='photon') collect(drop);
      stats.photons+=region.reward;
      callbacks.reward(region.reward,0);
      audio.play('win');
    }
    stats.time=time;
    listeners.abort();
    shots.length=0;
    drops.length=0;
    target=null;
    const animate=success&&defeatedBoss&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    ending={start:last,duration:animate?1500:0};
    callbacks.end(success,stats,Boolean(animate));
  }
  function draw(outroProgress=1) {
    ctx.drawImage(sky,0,0,width,height);
    ctx.save();ctx.fillStyle='#060b1984';ctx.fillRect(0,0,width,height);
    const visibleUnits=weather?units.filter(unit=>!cloudBlocksSight(player,unit)):units;
    for(const unit of visibleUnits) drawSatelliteTrail(ctx,unit,time);
    for(const drop of drops) drawPickup(ctx,drop.x,drop.y+Math.sin(time*8+drop.x)*2,drop.kind);
    for(const shot of shots) drawProjectile(ctx,shot);
    ctx.shadowBlur=0;
    for(const p of particles) {
      ctx.globalAlpha=p.life/p.initial;ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,p.size,p.size);
    }
    ctx.restore();
    for(const unit of visibleUnits) drawEnemy(ctx,unit,time);
    drawWeather();
    if(observationStars) drawNebula(ctx,'pleiades',525,285,800,550,.62,-.25);
    if(observationStars) for(const star of observationStars) {
      drawObservationStar(ctx,star.x,star.y,objective.radius,Math.max(0,star.litUntil-time)/starDuration);
    }
    observation?.draw(ctx);
    drawShip(ctx,player,mount,weapon,shieldStates);
    if(finished) {
      if(defeatedBoss&&outroProgress<1) drawBossDefeat(ctx,defeatedBoss,outroProgress,time);
      return;
    }
    ctx.strokeStyle=activeFilter.color;ctx.globalAlpha=.72;
    const reticle=aimPoint();
    ctx.beginPath();ctx.arc(reticle.x,reticle.y,9,0,tau);ctx.stroke();
    ctx.globalAlpha=1;
    if(target) {ctx.strokeStyle='#ffecae';ctx.strokeRect(target.x-23,target.y-23,46,46);}
  }
  function frame(now) {
    if(pixelRatio!==(window.devicePixelRatio||1)) syncResolution();
    const dt=last===null?0:clamp((now-last)/1000,0,.033);
    last=now;
    if(!flightStopped()) {
      time+=dt;
      audio.updateMusic();
      updateWeather(dt);updateFault();movePlayer(dt);moveEnemies(dt);
      observation?.update(time,dt,player,exposure,guiding,shoot);
      moveShots(dt);moveEffects(dt);
      if(observationStars) litStars=observationStars.filter(star=>star.litUntil>time).length;
      if(defeatedBoss||(observationStars&&litStars===observationStars.length)||(observation&&observation.progress>=observation.goal)) finish(true);
      else if(player.battery<=0) finish(false);
      else if(!objective) updateWaves();
    }
    if(finished) {
      const elapsed=now-ending.start;
      moveEffects(dt);
      draw(ending.duration?clamp(elapsed/ending.duration,0,1):1);
      if(elapsed<ending.duration) raf=requestAnimationFrame(frame);
      return;
    }
    const boss=units.find(enemy=>enemy.kind==='boss'||enemy.elite);
    callbacks.hud({litStars,observation:observation&&{progress:observation.progress,goal:observation.goal,status:observation.status()},battery:clamp(player.battery,0,maximum),maximum,shields:shieldStates,motion,wave:wave+1,boss,filter:activeFilter,activePosition,
      faultKind:fault?.kind,toast:fault?.notice??(time<toastUntil?toast:''),time,exposure:exposure?.seconds??pendingExposure?.seconds??0,
      queued:pendingExposure!==null,guiding,guideInstalled,stackingRemaining:Math.max(0,stackingUntil-time)});
    draw();
    raf=requestAnimationFrame(frame);
  }
  syncResolution();
  const resizeObserver=new ResizeObserver(syncResolution);
  resizeObserver.observe(canvas);
  raf=requestAnimationFrame(frame);
  return {togglePause,dispose(){
    cancelAnimationFrame(raf);
    resizeObserver.disconnect();
    listeners.abort();
  }};
}
