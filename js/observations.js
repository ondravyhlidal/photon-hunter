import {spectralMultiplier} from './equipment.js?v=27';
import {drawObservationStar} from './art.js?v=26';

const tau=Math.PI*2;
const center={x:690,y:300};
const hydrogen='#ff809d', oxygen='#83ddff';

export function createObservation(objective,difficulty) {
  const {kind}=objective;
  const goal=kind==='horsehead'?1:kind==='bubble'?2:3;
  const shieldHp=95*(1+difficulty*.045);
  const bubble=[{band:'hydrogen',color:hydrogen,hp:shieldHp},{band:'oxygen',color:oxygen,hp:shieldHp}];
  let progress=0, signal=0,revealedUntil=0,hitCycle=-1,nextVolley=1;
  let time=0,phase=0,cycle=0,targets=[];
  let lastExposure,lastSeconds=0;
  const period=kind==='butterfly'?5.8:4.2;
  const warning=kind==='butterfly'?3.6:2.55;
  const openAt=warning+.65;
  const openLength=(kind==='butterfly'?1.35:1.04)-difficulty*.055;
  const isOpen=()=>phase>=openAt&&phase<openAt+openLength;

  function update(clock,dt,player,exposure,guiding,shoot) {
    time=clock;
    cycle=Math.floor(time/period);
    phase=time%period;
    if(kind==='horsehead') {
      const rim={x:center.x+10*Math.sin(time*.7),y:center.y-37+13*Math.sin(time*.9),radius:20};
      targets=[rim];
      const angle=Math.atan2(rim.y-player.y,rim.x-player.x)-player.angle;
      const error=Math.abs(Math.atan2(Math.sin(angle),Math.cos(angle)));
      const steady=guiding||Math.hypot(player.vx,player.vy)<32;
      const aligned=error<(guiding?.13:.075);
      if(exposure!==lastExposure) {
        signal=0;
        lastSeconds=0;
        lastExposure=exposure;
      }
      const elapsed=exposure?Math.max(0,exposure.seconds-lastSeconds):0;
      lastSeconds=exposure?.seconds??0;
      if(steady&&aligned) signal=Math.min(1.25,signal+elapsed);
      else signal=Math.max(0,signal-dt*1.35);
      if(signal>=1.25) revealedUntil=time+2.2;
      if(time>=nextVolley) {
        nextVolley=time+2.2-difficulty*.13;
        const x=center.x+58,y=300+105*Math.sin(time*.8);
        const aim=Math.atan2(player.y-y,player.x-x);
        shoot(x,y,aim,190,{hostile:true,life:5,damage:12,color:'#cab0eb',radius:8,source:'horsehead'});
      }
    } else if(kind==='bubble') {
      targets=bubble.map((shield,index)=>{
        const angle=time*.68+index*Math.PI;
        return {x:center.x+Math.cos(angle)*111,y:center.y+Math.sin(angle)*111,radius:22,shield};
      });
    } else {
      targets=[{...center,radius:kind==='butterfly'?18:16}];
      if(kind==='butterfly'&&phase<warning&&time>=nextVolley) {
        nextVolley=time+.82-difficulty*.055;
        for(const y of [center.y-108,center.y+108]) {
          const aim=Math.atan2(player.y-y,player.x-center.x);
          for(const offset of [-.25,0,.25]) {
            shoot(center.x,y,aim+offset,225,{hostile:true,life:5,damage:10,color:'#f398c2',radius:5,source:'butterfly'});
          }
        }
      }
    }
  }

  function hit(shot,from,passesWithin) {
    const target=targets.find(point=>point.shield?.hp!==0&&passesWithin(from,shot,point,point.radius+shot.radius));
    if(!target) return false;
    if(kind==='horsehead') {
      if(time<revealedUntil) progress=1;
    } else if(kind==='bubble') {
      const shield=target.shield;
      shield.hp=Math.max(0,shield.hp-shot.damage*spectralMultiplier(shot.filter,shield.band));
      progress=bubble.filter(node=>!node.hp).length;
    } else if(isOpen()&&hitCycle!==cycle&&(kind!=='blink'||shot.exposure<=.38)) {
      hitCycle=cycle;
      progress++;
    }
    return true;
  }

  function status() {
    if(kind==='horsehead') return time<revealedUntil?'WEAK POINT EXPOSED':`TRACKING · ${Math.round(signal/1.25*100)}%`;
    if(kind==='bubble') return 'Hα / OIII SHIELDS';
    if(isOpen()) return kind==='blink'?'CORE OPEN · SNAPSHOT':'CENTER OPEN · SHOOT';
    if(phase>=warning&&phase<openAt) return kind==='blink'?'FLASH WARNING':'WINGS OPENING';
    return kind==='blink'?'CORE CLOSED':'DODGE WING VOLLEYS';
  }

  function draw(ctx) {
    ctx.save();
    ctx.lineWidth=2;
    ctx.strokeStyle='#789daf';
    ctx.fillStyle='#192940';
    if(kind==='horsehead') {
      ctx.beginPath();
      ctx.moveTo(604,433);ctx.lineTo(625,335);ctx.lineTo(646,294);ctx.lineTo(652,251);
      ctx.lineTo(690,239);ctx.lineTo(714,259);ctx.lineTo(737,276);ctx.lineTo(726,306);
      ctx.lineTo(691,302);ctx.lineTo(685,350);ctx.lineTo(735,433);ctx.closePath();
      ctx.fill();ctx.stroke();
    } else if(kind==='bubble') {
      ctx.beginPath();ctx.arc(center.x,center.y,111,0,tau);ctx.stroke();
    } else if(kind==='butterfly') {
      ctx.strokeStyle='#b174a5';
      const opening=isOpen()?35:phase>=warning&&phase<openAt?35*(phase-warning)/(openAt-warning):0;
      for(const sign of [-1,1]) {
        ctx.beginPath();
        ctx.ellipse(center.x,center.y+sign*(76+opening),52,86,sign*.28,0,tau);
        ctx.fill();ctx.stroke();
      }
    } else {
      ctx.beginPath();ctx.ellipse(center.x,center.y,56,41,-.25,0,tau);ctx.fill();ctx.stroke();
    }
    for(const point of targets) {
      if(point.shield) {
        if(!point.shield.hp) continue;
        ctx.strokeStyle=point.shield.color;
        ctx.fillStyle=point.shield.color+'55';
        ctx.beginPath();ctx.arc(point.x,point.y,point.radius,0,tau);ctx.fill();ctx.stroke();
        ctx.fillStyle=point.shield.color;
        ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='12px monospace';
        ctx.fillText(point.shield.band==='hydrogen'?'Hα':'OIII',point.x,point.y);
      } else {
        const glow=kind==='horsehead'?(time<revealedUntil?1:signal/1.25):isOpen()?1:phase>=warning&&phase<openAt?.55:0;
        drawObservationStar(ctx,point.x,point.y,point.radius,glow);
      }
    }
    ctx.restore();
  }

  return {update,hit,draw,status,goal,get progress(){return progress;}};
}
