import {chartRim,constellations,projectSkyDisk} from './constellations.js?v=15';

const skyThemes={
  atlas:{seed:4818,stars:930,base:[7,12,28],low:[69,155,218],high:[184,82,268],shape:(u,v,cloud)=>{
    const lane=.54-.25*Math.sin(u*4.2-.5)+.09*Math.sin(u*10);
    return Math.exp(-Math.pow((v-lane+(cloud-.5)*.49)/.29,2));
  }},
  ursa:{seed:2365,stars:610,base:[5,13,28],low:[24,122,168],high:[56,186,225],shape:(u,v,cloud)=>{
    const lane=.15+.27*u+.06*Math.sin(u*8);
    return .8*Math.exp(-Math.pow((v-lane+(cloud-.5)*.3)/.19,2));
  }},
  orion:{seed:8921,stars:440,base:[17,8,27],low:[100,56,200],high:[237,69,166],shape:(u,v,cloud)=>{
    const x=(u-.29)/.42,y=(v-.55+(cloud-.5)*.38)/.43;
    return 1.42*Math.exp(-(x*x+y*y));
  }},
  taurus:{seed:1327,stars:710,base:[16,13,20],low:[138,112,74],high:[232,139,83],shape:(u,v,cloud)=>{
    const lane=.88-.64*u+(cloud-.5)*.36;
    const distance=(v-lane)/.29;
    return 1.1*Math.exp(-distance*distance)*(1-.62*Math.exp(-distance*distance*13));
  }},
  cygnus:{seed:8147,stars:790,base:[5,16,24],low:[30,148,150],high:[124,190,228],shape:(u,v,cloud)=>{
    const lane=.55-.22*Math.sin(u*4);
    return Math.exp(-Math.pow((v-lane+(cloud-.5)*.51)/.22,2));
  }},
  cassiopeia:{seed:9479,stars:670,base:[16,9,27],low:[119,65,215],high:[225,100,180],shape:(u,v,cloud)=>{
    const arc=.21+.9*(u-.48)**2;
    return 1.15*Math.exp(-Math.pow((v-arc+(cloud-.5)*.4)/.24,2));
  }},
  scorpius:{seed:3763,stars:570,base:[22,10,17],low:[175,46,74],high:[240,137,64],shape:(u,v,cloud)=>{
    const x=(u-.68)/.34,y=(v-.55+(cloud-.5)*.4)/.29;
    return 1.28*Math.exp(-(x*x+y*y));
  }}
};

function randomGenerator(seed) {
  return () => {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function noiseField(random) {
  const grid = Array.from({length:4096},random);
  return (x,y) => {
    const ix = Math.floor(x), iy = Math.floor(y);
    let u=x-ix, v=y-iy;
    u=u*u*(3-2*u); v=v*v*(3-2*v);
    const at = (a,b) => grid[((b&63)*64)+(a&63)];
    return (at(ix,iy)*(1-u)+at(ix+1,iy)*u)*(1-v)+(at(ix,iy+1)*(1-u)+at(ix+1,iy+1)*u)*v;
  };
}

export function paintSky(canvas,themeName='atlas',w=canvas.width,h=canvas.height) {
  const theme=skyThemes[themeName]??skyThemes.atlas;
  const ctx=canvas.getContext('2d');
  ctx.save();
  ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
  const random = randomGenerator(theme.seed);
  const noise = noiseField(random);
  const layer = document.createElement('canvas');
  layer.width=480; layer.height=220;
  const brush=layer.getContext('2d'), pixels=brush.createImageData(480,220);
  for(let y=0;y<220;y++) for(let x=0;x<480;x++) {
    const u=x/480,v=y/220;
    const cloud = noise(u*7,v*6)*.49 + noise(u*16,v*15)*.27 + noise(u*38,v*35)*.15 + noise(u*87,v*83)*.09;
    const glow=Math.pow(Math.max(0,cloud-.23)*theme.shape(u,v,cloud),1.42);
    const mix=.5+.5*Math.sin(u*9-1);
    const i=(y*480+x)*4;
    for(let channel=0;channel<3;channel++) {
      const hue=theme.low[channel]*(1-mix)+theme.high[channel]*mix;
      pixels.data[i+channel]=theme.base[channel]+glow*hue;
    }
    pixels.data[i+3]=255;
  }
  brush.putImageData(pixels,0,0);
  ctx.drawImage(layer,0,0,w,h);
  for(let i=0;i<theme.stars;i++) {
    const x=random()*w,y=random()*h, size=random();
    const alpha=(random()*.66+.1)*(size>.95?1:.72);
    ctx.fillStyle=i%7===0?`rgba(175,161,255,${alpha})`:`rgba(198,223,255,${alpha})`;
    const radius=size>.985?1.8:size>.85?1:.53;
    ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fill();
    if(size>.988) star(ctx,x,y,radius*4,'#a9c7ff');
  }
  ctx.restore();
}

export function paintDriftingCloud(seed) {
  const sprite=document.createElement('canvas');
  sprite.width=256; sprite.height=160;
  const ctx=sprite.getContext('2d');
  const pixels=ctx.createImageData(sprite.width,sprite.height);
  const noise=noiseField(randomGenerator(seed));
  for(let y=0;y<sprite.height;y++) for(let x=0;x<sprite.width;x++) {
    const u=2*x/(sprite.width-1)-1, v=2*y/(sprite.height-1)-1;
    const radius=Math.hypot(u,v);
    const lobes=noise(12+u*2.7+v*.9,12+v*3.1);
    const wisps=noise(24+(u+v*.45)*6,24+v*10);
    const grain=noise(43+u*20,42+v*24);
    const thickness=1-radius+(lobes-.5)*.58+(wisps-.5)*.20;
    const fade=Math.max(0,Math.min(1,thickness*2.8,(1-Math.max(Math.abs(u),Math.abs(v)))*8));
    const density=.73+lobes*.19+wisps*.09;
    const light=lobes*20+wisps*16+grain*5;
    const i=(y*sprite.width+x)*4;
    pixels.data[i]=28+light;
    pixels.data[i+1]=42+light;
    pixels.data[i+2]=58+light;
    pixels.data[i+3]=255*fade*density;
  }
  ctx.putImageData(pixels,0,0);
  return sprite;
}

export function paintCampaignMap(canvas,regions) {
  const size=canvas.width, center=size/2, rim=size*chartRim;
  const ctx=canvas.getContext('2d');
  ctx.save();
  ctx.beginPath();ctx.arc(center,center,rim,0,Math.PI*2);ctx.clip();
  paintSky(canvas);
  ctx.strokeStyle='#8da6d445';ctx.lineWidth=1.5;
  for(let dec=60;dec>=-60;dec-=30) {
    ctx.beginPath();ctx.arc(center,center,(90-dec)/150*rim,0,Math.PI*2);ctx.stroke();
  }
  ctx.beginPath();
  for(let hour=0;hour<24;hour+=2) {
    const {x,y}=projectSkyDisk(hour*15,-60);
    ctx.moveTo(center,center);ctx.lineTo(x*size,y*size);
  }
  ctx.stroke();
  for(const {id,color,locked} of regions) {
    ctx.globalAlpha=locked?.37:1;
    ctx.setLineDash(locked?[6,6]:[]);
    const chart=constellations[id];
    const points=Object.fromEntries(Object.entries(chart.stars).map(([name,[ra,dec,magnitude]])=>
      [name,{...projectSkyDisk(ra,dec),magnitude}]));
    ctx.strokeStyle=color+'b3';
    ctx.lineWidth=2.8;
    for(const path of chart.lines) {
      ctx.beginPath();
      path.forEach((name,index)=>{
        const {x,y}=points[name];
        if(index) ctx.lineTo(x*size,y*size);
        else ctx.moveTo(x*size,y*size);
      });
      ctx.stroke();
    }
    for(const {x,y,magnitude} of Object.values(points)) {
      star(ctx,x*size,y*size,Math.max(3,10-magnitude*1.35),color);
    }
  }
  ctx.restore();
  ctx.strokeStyle='#799bbb';ctx.lineWidth=2.5;
  ctx.beginPath();ctx.arc(center,center,rim,0,Math.PI*2);ctx.stroke();
  ctx.fillStyle='#bad0e4';ctx.font='24px monospace';ctx.textAlign='center';ctx.textBaseline='middle';
  for(let hour=0;hour<24;hour+=2) {
    const {x,y}=projectSkyDisk(hour*15,-66);
    ctx.fillText(`${hour}h`,x*size,y*size);
  }
  ctx.fillText('NCP',center,center-18);
}

function star(ctx,x,y,size,color) {
  ctx.save();ctx.translate(x,y);
  ctx.fillStyle=color;ctx.shadowColor=color;ctx.shadowBlur=10;
  ctx.beginPath();ctx.moveTo(0,-size);ctx.lineTo(size*.17,-size*.16);ctx.lineTo(size*.8,0);
  ctx.lineTo(size*.17,size*.16);ctx.lineTo(0,size);ctx.lineTo(-size*.17,size*.16);
  ctx.lineTo(-size*.8,0);ctx.lineTo(-size*.17,-size*.16);ctx.closePath();ctx.fill();
  ctx.restore();
}

export function polygon(ctx,points) {
  ctx.beginPath();
  points.forEach(([x,y],i) => i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.closePath();ctx.fill();ctx.stroke();
}

function opticBarrel(ctx,weapon,simplified=false) {
  const {length,radius,body,trim,rings}=weapon.instrument;
  const left=-length/2,right=length/2;
  const edge=simplified?'#82f0df':'#8fa6c3';
  const narrow=weapon.shotStyle==='lens'?.78:.92;
  ctx.lineWidth=simplified?4:1.6;
  ctx.strokeStyle=edge;
  const sheen=ctx.createLinearGradient(0,-radius,0,radius);
  sheen.addColorStop(0,simplified?'#2a6575':'#8291a3');
  sheen.addColorStop(.28,simplified?'#184153':body);
  sheen.addColorStop(.72,simplified?'#122b3e':body);
  sheen.addColorStop(1,'#0c1421');
  ctx.fillStyle=sheen;
  polygon(ctx,[[left,-radius*narrow],[left+length*.18,-radius],[right-8,-radius],
    [right-8,radius],[left+length*.18,radius],[left,radius*narrow]]);
  if(weapon.shotStyle==='airy'||weapon.shotStyle==='donut') {
    ctx.fillStyle=simplified?'#163947':'#1f2835';
    ctx.fillRect(left-12,-radius*.36,12,radius*.72);
    ctx.strokeRect(left-12,-radius*.36,12,radius*.72);
  }
  if(weapon.shotStyle==='spikes') {
    ctx.fillStyle=simplified?'#204859':'#293441';
    ctx.fillRect(left+length*.3,-radius-10,23,10);
    ctx.strokeRect(left+length*.3,-radius-10,23,10);
  }
  rings.forEach((position,index)=>{
    const x=left+length*position;
    ctx.fillStyle=simplified?'#74cbbf':index===rings.length-1?trim:'#141d2a';
    ctx.fillRect(x-1.6,-radius,3.2,radius*2);
    if(!simplified&&index!==rings.length-1) {
      ctx.fillStyle='#748297';
      for(let offset=-radius+5;offset<radius;offset+=4) ctx.fillRect(x-2,offset,4,1);
    }
  });
  const glass=ctx.createLinearGradient(0,-radius,0,radius);
  glass.addColorStop(0,'#a2f9ed');
  glass.addColorStop(.35,simplified?'#52dbcf':'#527f9a');
  glass.addColorStop(.8,'#143653');
  glass.addColorStop(1,'#0b172a');
  ctx.fillStyle=glass;
  ctx.beginPath();ctx.ellipse(right-8,0,simplified?5:12,radius*.91,0,0,Math.PI*2);ctx.fill();ctx.stroke();
  if(weapon.shotStyle==='spikes'||weapon.shotStyle==='donut') {
    ctx.fillStyle='#142332';
    ctx.beginPath();ctx.ellipse(right-8,0,simplified?2.3:4,radius*.3,0,0,Math.PI*2);ctx.fill();
  }
}

export function paintOpticIllustration(canvas,weapon) {
  const ctx=canvas.getContext('2d');
  ctx.save();
  ctx.translate(canvas.width/2,canvas.height/2);
  const tilt=.30;
  const {length,radius}=weapon.instrument;
  const scale=Math.min(1.75,(canvas.height-20)/(length*Math.sin(tilt)+radius*2+10));
  ctx.scale(scale,scale);
  ctx.rotate(-tilt);
  ctx.shadowColor='#080c14';ctx.shadowBlur=15;
  opticBarrel(ctx,weapon);
  ctx.restore();
}

const mountHulls={
  tracker:[[-17,-10],[-8,-10],[3,-5],[13,0],[3,5],[-8,10],[-17,10],[-13,0]],
  goto:[[-17,-13],[-5,-13],[5,-8],[13,0],[5,8],[-5,13],[-17,13],[-12,0]],
  harmonic:[[-18,-14],[-9,-14],[4,-9],[15,0],[4,9],[-9,14],[-18,14],[-11,0]],
  heavy:[[-20,-15],[-7,-15],[-2,-10],[10,-10],[15,0],[10,10],[-2,10],[-7,15],[-20,15],[-16,0]],
  'direct-drive':[[-22,-16],[-13,-16],[-6,-11],[8,-11],[17,0],[8,11],[-6,11],[-13,16],[-22,16],[-15,0]]
};

export function drawShip(ctx,player,mount,weapon,shields=[]) {
  ctx.save();ctx.translate(player.x,player.y);
  const shieldColor=player.shieldFlash>0?player.shieldColor:shields.find(shield=>shield.charge>0)?.shieldColor;
  if(shieldColor) {
    const flash=(player.shieldFlash??0)/.32;
    ctx.save();
    ctx.strokeStyle=shieldColor;ctx.shadowColor=shieldColor;ctx.shadowBlur=6+flash*9;
    ctx.globalAlpha=.22+flash*.72;ctx.lineWidth=1+flash*2;
    ctx.beginPath();ctx.arc(0,0,23+flash*3,0,Math.PI*2);ctx.stroke();
    ctx.restore();
  }
  ctx.rotate(player.angle);
  const light=player.invulnerable>0?'#ffe9a8':'#83f4df';
  ctx.strokeStyle=light;ctx.fillStyle='#153647';
  ctx.shadowColor=light;ctx.shadowBlur=9;ctx.lineWidth=1.6;
  polygon(ctx,mountHulls[mount.id]);
  ctx.fillStyle=light;
  const runner=mount.slots===3?11:mount.slots===2?9:7;
  ctx.fillRect(-15,-runner,5,1.6);
  ctx.fillRect(-15,runner-1.6,5,1.6);
  ctx.translate(17-weapon.instrument.length*.13,0);
  ctx.scale(.26,.26);
  opticBarrel(ctx,weapon,true);
  ctx.restore();
}

export function drawSatelliteTrail(ctx,enemy,time) {
  if(!enemy.trail?.length) return;
  ctx.save();
  ctx.strokeStyle=enemy.def.trailColor;
  ctx.shadowColor=enemy.def.trailColor;
  ctx.lineCap='round';
  for(let i=0;i<enemy.trail.length;i++) {
    const from=enemy.trail[i],to=enemy.trail[i+1]??enemy;
    const strength=Math.max(0,1-(time-from.time)/.65);
    ctx.beginPath();ctx.moveTo(from.x,from.y);ctx.lineTo(to.x,to.y);
    ctx.globalAlpha=strength*.26;
    ctx.shadowBlur=12;
    ctx.lineWidth=3+strength*9;
    ctx.stroke();
    ctx.shadowBlur=0;
    ctx.globalAlpha=strength*.64;
    ctx.lineWidth=1+strength*2;
    ctx.stroke();
  }
  ctx.restore();
}

const nebulaPalettes={
  horsehead:{seed:8344,low:[92,23,56],high:[250,142,107],shape:(x,y,r)=>Math.exp(-Math.pow((x+.48*y)*3,2)-r*r*.65)},
  blink:{seed:6826,low:[29,115,148],high:[170,252,238],shape:(x,y,r)=>Math.exp(-Math.pow((r-.62)*6,2))+.32*Math.exp(-Math.pow((r-.29)*9,2))},
  bubble:{seed:7635,low:[87,54,151],high:[245,174,157],shape:(x,y,r)=>Math.exp(-Math.pow((r-.76)*9,2))*(.66+.34*x-.24*y)},
  wing:{seed:6302,low:[96,35,140],high:[255,162,100],shape:(x,y)=>{
    const width=.30+.42*(1-y)*.5;
    const plume=Math.exp(-Math.pow(x/width,2)-Math.pow((y+.03)*1.6,2));
    return plume*(.82+.24*Math.cos((x/width)*9+y*4));
  }},
  owl:{seed:97,low:[37,86,127],high:[155,230,215],shape:(x,y,r)=>.54*Math.exp(-r*r*2.2)+.62*Math.exp(-Math.pow((r-.69)*7,2))},
  pleiades:{seed:45,low:[31,59,139],high:[123,195,255],shape:(x,y,r)=>Math.exp(-r*r*2.6)*(.64+.36*Math.cos(y*10+x*6))}
};
const nebulaTextures=new Map();

function nebulaTexture(kind) {
  if(nebulaTextures.has(kind)) return nebulaTextures.get(kind);
  const {seed,low,high,shape}=nebulaPalettes[kind];
  const canvas=document.createElement('canvas');
  canvas.width=240;canvas.height=192;
  const brush=canvas.getContext('2d'), pixels=brush.createImageData(canvas.width,canvas.height);
  const noise=noiseField(randomGenerator(seed));
  for(let y=0;y<canvas.height;y++) for(let x=0;x<canvas.width;x++) {
    const u=2*x/(canvas.width-1)-1,v=2*y/(canvas.height-1)-1;
    const radial=Math.hypot(u,v);
    const detail=.58*noise(13+u*5,12+v*5)+.28*noise(32+u*16,33+v*16)+.14*noise(51+u*37,49+v*37);
    const filament=noise(24+u*8+v*4,25+v*6);
    const edge=Math.max(0,Math.min(1,(1-Math.max(Math.abs(u),Math.abs(v)))*8));
    const emission=shape(u,v,radial+(filament-.5)*.11);
    const light=Math.min(1,detail*.55+emission*.38);
    const index=(y*canvas.width+x)*4;
    for(let channel=0;channel<3;channel++) pixels.data[index+channel]=low[channel]+(high[channel]-low[channel])*light;
    pixels.data[index+3]=255*Math.min(1,emission*(.28+detail*1.04))*edge;
  }
  brush.putImageData(pixels,0,0);
  nebulaTextures.set(kind,canvas);
  return canvas;
}

export function drawNebula(ctx,kind,x,y,width,height,opacity=1,angle=0) {
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(angle);
  ctx.globalAlpha*=opacity;
  ctx.drawImage(nebulaTexture(kind),-width/2,-height/2,width,height);
  ctx.restore();
}

let horseheadSilhouette;
export function drawObservationBody(ctx,kind,x,y,opening=0) {
  ctx.save();
  ctx.translate(x,y);
  if(kind==='horsehead') {
    drawNebula(ctx,'horsehead',5,5,420,368,1,-.38);
    if(!horseheadSilhouette) horseheadSilhouette=new Path2D(
      'M-130 144 C-111 100-105 70-76 50 C-57 37-54 15-48-7 C-43-25-38-48-26-57 L-20-67 L-9-56 C5-60 12-55 18-46 C26-39 34-32 48-27 C59-22 60-7 51 3 C45 12 33 11 22 7 L5 3 C-4 12-7 37-1 50 C6 69 29 88 47 103 C67 117 86 130 106 145 C48 158-46 162-130 144 Z');
    const dust=ctx.createLinearGradient(-66,0,55,96);
    dust.addColorStop(0,'#1b1427');dust.addColorStop(.58,'#100d1c');dust.addColorStop(1,'#130f21');
    ctx.fillStyle=dust;ctx.fill(horseheadSilhouette);
    ctx.strokeStyle='#e49d895e';ctx.lineWidth=1.5;ctx.stroke(horseheadSilhouette);
    ctx.save();ctx.clip(horseheadSilhouette);
    drawNebula(ctx,'horsehead',-48,92,190,145,.23,-.5);
    ctx.restore();
  } else if(kind==='blink') {
    drawNebula(ctx,'blink',0,0,202,155,.53+opening*.45,-.28);
    drawNebula(ctx,'blink',0,0,119,94,.58+opening*.42,.31);
    if(opening>0) star(ctx,0,0,4+opening*9,'#c7fff2');
  } else if(kind==='bubble') {
    drawNebula(ctx,'bubble',0,0,294,294,1,-.2);
    ctx.strokeStyle='#eca4a875';ctx.lineWidth=1.3;
    ctx.beginPath();ctx.arc(0,0,111,0,tauForArt);ctx.stroke();
    star(ctx,-12,8,7,'#ffd9a8');
  } else if(kind==='butterfly') {
    for(const side of [-1,1]) {
      const tilt=(side<0?0:Math.PI)-.45+side*opening*.32;
      drawNebula(ctx,'wing',side*27,side*(69+opening*36),180,222,1,tilt);
      ctx.strokeStyle='#e99da13c';ctx.lineWidth=1.1;
      for(const fan of [-1,0,1]) {
        ctx.beginPath();
        ctx.moveTo(side*8,side*14);
        ctx.quadraticCurveTo(side*(21+fan*17),side*(63+opening*22),
          side*(49+fan*31),side*(133+opening*35));
        ctx.stroke();
      }
    }
    ctx.strokeStyle='#713d62';ctx.lineWidth=4;
    ctx.beginPath();ctx.moveTo(-26,12);ctx.quadraticCurveTo(0,-8,28,-10);ctx.stroke();
    if(opening>.8) star(ctx,0,0,11,'#ffe0ab');
  }
  ctx.restore();
}

const tauForArt=Math.PI*2;

export function drawObservationStar(ctx,x,y,radius,remaining) {
  ctx.save();
  ctx.strokeStyle=remaining>0?'#9de0df':'#8c9fb4';
  ctx.lineWidth=remaining>0?2.4:1.2;
  ctx.beginPath();
  ctx.arc(x,y,radius,0,Math.PI*2);
  ctx.stroke();
  if(remaining>0) {
    ctx.strokeStyle='#c9fff5';
    ctx.beginPath();
    ctx.arc(x,y,radius+4,-Math.PI/2,-Math.PI/2+Math.PI*2*remaining);
    ctx.stroke();
  }
  star(ctx,x,y,radius*.62,remaining>0?'#e7fff8':'#869ab1');
  ctx.restore();
}

export function paintObservationIcon(canvas,objective) {
  const ctx=canvas.getContext('2d');
  if(objective.kind) {
    ctx.save();
    ctx.translate(canvas.width/2,canvas.height/2);
    ctx.scale(.27,.27);
    drawObservationBody(ctx,objective.kind,0,0,.8);
    ctx.restore();
    return;
  }
  drawNebula(ctx,'pleiades',canvas.width/2,canvas.height/2,canvas.width,canvas.height,.82);
  for(const [x,y] of objective.stars) {
    drawObservationStar(ctx,(x-170)/700*canvas.width,y/600*canvas.height,3.8,1);
  }
}

export function owlEyes(enemy,time) {
  const phase=time*1.6+enemy.phase;
  const drift=Math.sin(phase*1.27)*enemy.size*.13;
  return [-1,1].map(side=>({
    x:enemy.x+side*enemy.size*(.37+.08*Math.sin(phase))+drift,
    y:enemy.y+enemy.size*(-.13+.16*Math.sin(phase+side*.65)),
    radius:enemy.size*.115
  }));
}

export function drawEnemy(ctx,e,time) {
  const {kind,def} = e;
  ctx.save();ctx.translate(e.x,e.y);
  ctx.strokeStyle=def.color;ctx.fillStyle=def.color+'33';ctx.lineWidth=1.6;
  ctx.shadowColor=def.color;ctx.shadowBlur=11;
  if(e.shield || e.covered) {
    ctx.beginPath();ctx.arc(0,0,e.size+5,0,Math.PI*2);
    ctx.globalAlpha=.55;ctx.strokeStyle=e.covered && !e.shield?'#ffc975':def.color;ctx.stroke();ctx.globalAlpha=1;
    ctx.strokeStyle=def.color;
  }
  if(kind==='pixel') {
    if(e.elite) ctx.scale(1.7,1.7);
    ctx.rotate(time*2+e.phase);ctx.fillRect(-5,-5,10,10);ctx.strokeRect(-5,-5,10,10);
    ctx.fillStyle='#ffe2f2';ctx.fillRect(-2,-2,4,4);
  } else if(kind==='dark-pixel') {
    if(e.elite) ctx.scale(1.6,1.6);
    ctx.rotate(.85+time*.6+e.phase);
    ctx.fillStyle='#160f2b';ctx.fillRect(-6,-6,12,12);
    ctx.strokeRect(-6,-6,12,12);
    ctx.fillStyle='#54478b';ctx.fillRect(-1.5,-1.5,3,3);
  } else if(kind==='dust-mote') {
    ctx.rotate(time*1.1+e.phase);
    ctx.beginPath();ctx.arc(0,0,6.6,0,Math.PI*2);ctx.stroke();
    ctx.fillStyle=def.color;ctx.fillRect(-1,-1,2,2);
    ctx.fillRect(-9,2,2,2);ctx.fillRect(6,-6,2,2);
  } else if(kind==='satellite') {
    ctx.rotate(e.angle);
    ctx.strokeRect(-7,-5,14,10);ctx.fillRect(-4,-4,8,8);
    ctx.strokeRect(-5,-18,10,9);ctx.strokeRect(-5,9,10,9);
    ctx.beginPath();ctx.moveTo(0,-18);ctx.lineTo(0,18);ctx.stroke();
  } else if(kind==='dust' || kind==='cloud') {
    for(let i=0;i<6;i++) {
      const angle=i*Math.PI/3+time*(kind==='cloud'?.25:.8);
      ctx.beginPath();ctx.arc(Math.cos(angle)*e.size*.49,Math.sin(angle)*e.size*.38,e.size*.46,0,Math.PI*2);ctx.fill();ctx.stroke();
    }
    ctx.fillStyle='#f9deff';ctx.fillRect(-7,-3,3,4);ctx.fillRect(4,-3,3,4);
  } else if(kind==='tower') {
    polygon(ctx,[[-15,18],[0,-21],[15,18]]);
    ctx.strokeRect(-5,-4,10,22);ctx.fillStyle='#ffddb6';
    ctx.beginPath();ctx.arc(0,-21,4,0,Math.PI*2);ctx.fill();
  } else if(kind==='owl') {
    ctx.shadowBlur=0;
    drawNebula(ctx,'owl',0,0,e.size*2.45,e.size*2.45,1,.25);
    ctx.strokeStyle='#b2e8cf70';ctx.lineWidth=1.1;
    ctx.beginPath();ctx.arc(0,0,e.size,0,tauForArt);ctx.stroke();
    for(const eye of owlEyes(e,time)) {
      ctx.fillStyle='#09101fc9';ctx.shadowBlur=0;
      ctx.beginPath();ctx.ellipse(eye.x-e.x,eye.y-e.y,eye.radius*1.8,eye.radius*1.54,-.22,0,tauForArt);ctx.fill();
      ctx.strokeStyle='#fff0ab';ctx.fillStyle='#352841';ctx.shadowColor='#ffe38c';ctx.shadowBlur=8;
      ctx.beginPath();ctx.arc(eye.x-e.x,eye.y-e.y,eye.radius,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.fillStyle='#fff0ab';
      ctx.beginPath();ctx.arc(eye.x-e.x,eye.y-e.y,eye.radius*.36,0,Math.PI*2);ctx.fill();
    }
  } else if(kind==='boss') {
    ctx.rotate(e.angle);
    for(const side of [-1,1]) {
      for(let leg=0;leg<3;leg++) {
        const x=-25+leg*13;
        ctx.beginPath();ctx.moveTo(x,side*18);ctx.lineTo(x-12,side*(36+leg*3));ctx.lineTo(x-24,side*(39+leg*3));ctx.stroke();
      }
      const lift=Math.sin(time*5)*5;
      polygon(ctx,[[5,side*19],[30,side*(34+lift)],[45,side*(29+lift)],[55,side*(34+lift)],[43,side*(44+lift)],[56,side*(51+lift)],[32,side*(54+lift)],[25,side*(42+lift)]]);
    }
    polygon(ctx,[[-35,-16],[-16,-30],[23,-27],[36,-11],[36,11],[23,27],[-16,30],[-35,16]]);
    ctx.rotate(time*2.7-e.angle);ctx.strokeRect(-9,-7,34,14);
    ctx.fillStyle='#fff0fb';ctx.beginPath();ctx.arc(0,0,8,0,Math.PI*2);ctx.fill();
  } else {
    ctx.rotate(time*.7);polygon(ctx,[[0,-19],[15,-7],[12,14],[-12,14],[-15,-7]]);
    ctx.rotate(-time*.7);ctx.fillStyle=def.color;ctx.fillRect(-8,-2,5,4);ctx.fillRect(3,-2,5,4);
  }
  if(e.elite) {
    ctx.strokeStyle='#ffe7a7';ctx.setLineDash([4,4]);ctx.beginPath();ctx.arc(0,0,e.size+10,0,Math.PI*2);ctx.stroke();
  }
  ctx.restore();
}

export function drawPickup(ctx,x,y,kind,scale=1) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(scale,scale);
  ctx.fillStyle=kind==='battery'?'#ffc975':kind==='stacking'?'#c5b2ff':'#a0ffeb';
  ctx.shadowColor=ctx.fillStyle;
  ctx.shadowBlur=14*scale;
  if(kind==='battery') {
    ctx.fillRect(-5,-7,10,14);
    ctx.fillRect(-2,-9,4,2);
  } else if(kind==='stacking') {
    ctx.strokeStyle=ctx.fillStyle;
    ctx.fillStyle='#241941';
    ctx.lineWidth=1.5;
    for(const offset of [4,0,-4]) {
      polygon(ctx,[[0,offset-6],[9,offset-1],[0,offset+4],[-9,offset-1]]);
    }
  } else {
    ctx.beginPath();
    ctx.arc(0,0,3.8,0,Math.PI*2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawBossDefeat(ctx,enemy,progress,time) {
  const {x,y,def}=enemy;
  ctx.save();
  ctx.translate(x,y);
  ctx.strokeStyle=def.color;
  ctx.shadowColor=def.color;
  ctx.shadowBlur=15;
  for(let i=0;i<3;i++) {
    const ring=progress*1.35-i*.17;
    if(ring<0||ring>=1) continue;
    ctx.globalAlpha=(1-ring)*.72;
    ctx.lineWidth=2;
    ctx.beginPath();
    ctx.arc(0,0,enemy.size+ring*150,0,Math.PI*2);
    ctx.stroke();
  }
  const fade=(1-progress)**1.5;
  for(let i=2;i>=0;i--) {
    ctx.save();
    ctx.globalAlpha=fade/(i+1);
    ctx.translate(i*progress*18,-i*progress*12);
    ctx.scale(1+progress*.65,Math.max(.05,1-progress));
    drawEnemy(ctx,{...enemy,x:0,y:0},time);
    ctx.restore();
  }
  ctx.restore();
}

export function drawProjectile(ctx,shot) {
  const {x,y,vx,vy,color,radius,style,head=radius}=shot;
  ctx.save();
  ctx.strokeStyle=color;
  ctx.fillStyle=color;
  ctx.shadowColor=color;
  ctx.shadowBlur=12+(shot.exposure??0)*5;
  ctx.lineWidth=radius;
  ctx.lineCap='round';
  ctx.beginPath();
  ctx.moveTo(x-vx*.023,y-vy*.023);
  const trailEnd=style ? .014 : 0;
  ctx.lineTo(x-vx*trailEnd,y-vy*trailEnd);
  ctx.stroke();
  if(style) {
    ctx.translate(x,y);
    ctx.lineWidth=style==='lens'?1:1.6;
    if(style==='donut'||style==='spikes'||style==='airy') {
      ctx.beginPath();
      ctx.arc(0,0,radius*(style==='donut'?1.65:1.33),0,Math.PI*2);
      ctx.stroke();
    }
    if(style==='lens'||style==='airy') {
      ctx.beginPath();
      ctx.arc(0,0,head*(style==='lens'?.82:.48),0,Math.PI*2);
      ctx.fill();
    }
    if(style==='spikes') {
      const inner=radius*1.35, outer=radius*3;
      ctx.lineWidth=1.2;
      ctx.beginPath();
      for(const side of [-1,1]) {
        ctx.moveTo(side*inner,0);ctx.lineTo(side*outer,0);
        ctx.moveTo(0,side*inner);ctx.lineTo(0,side*outer);
      }
      ctx.stroke();
    }
  }
  ctx.restore();
}
