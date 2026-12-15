const cues={
  fire:[470,195,.08,.046],
  pickup:[520,920,.09,.04],
  hit:[110,58,.15,.13],
  win:[330,880,.4,.11],
  enabled:[520,740,.18,.12]
};
const enemyVoices={
  pixel:{pitch:740,wave:'square'},
  'dark-pixel':{pitch:290,wave:'triangle'},
  satellite:{pitch:435,wave:'triangle'},
  dust:{pitch:115,wave:'triangle'},
  'dust-mote':{pitch:570,wave:'sine'},
  cloud:{pitch:154,wave:'sine'},
  tower:{pitch:218,wave:'square'},
  hydrogen:{pitch:335,wave:'triangle'},
  oxygen:{pitch:495,wave:'sine'},
  sulfur:{pitch:258,wave:'triangle'},
  boss:{pitch:92,wave:'sawtooth'}
};

// Four measures per sector. Pitches are MIDI note numbers.
const scores={
  ursa:{bpm:72,chords:[[45,52,55,60],[41,48,52,57],[48,55,59,64],[43,50,53,57]], melody:[0,2,1,-1,3,-1,2,-1]},
  orion:{bpm:76,chords:[[40,47,50,55],[43,50,54,57],[38,45,48,53],[45,52,55,59]], melody:[2,-1,3,1,-1,2,0,-1]},
  taurus:{bpm:80,chords:[[38,45,48,53],[34,41,45,50],[41,48,51,55],[36,43,46,50]], melody:[0,1,-1,2,3,-1,1,-1]},
  cygnus:{bpm:84,chords:[[43,50,55,59],[38,45,50,53],[41,48,53,57],[45,52,55,60]],melody:[0,2,-1,3,1,-1,2,-1]},
  cassiopeia:{bpm:87,chords:[[44,51,54,59],[40,47,51,56],[47,54,57,62],[42,49,52,57]],melody:[3,-1,1,2,-1,0,2,-1]},
  scorpius:{bpm:92,chords:[[36,43,48,51],[37,44,49,53],[39,46,51,55],[34,41,46,50]],melody:[0,1,2,-1,1,3,-1,2]}
};
const menuScore={
  bpm:62,
  chords:[[45,52,55,59],[40,47,50,54],[41,48,52,57],[43,50,54,57]],
  melody:[0,-1,2,-1,-1,3,-1,1]
};
const bossScore={
  bpm:126,
  chords:[[38,41,44,50],[34,41,46,49],[35,38,44,47],[33,40,43,46]],
  melody:[0,-1,2,1,-1,3,2,-1]
};
const frequency=note=>440*2**((note-69)/12);

export function createAudio(isMuted) {
  let context, output, effects, music, noiseBuffer;
  let score, paused=false, step=0, nextNote=0;
  const lastEnemyCue={move:-Infinity,fire:-Infinity,destroy:-Infinity};
  const notes=new Set();

  function audible() {
    return context?.state==='running'&&!paused&&!isMuted();
  }

  function adjustOutput() {
    if(!context) return;
    output.gain.setTargetAtTime(paused||isMuted()?0:.78,context.currentTime,.018);
  }

  async function wake() {
    if(isMuted()) {
      adjustOutput();
      stopNotes();
      return false;
    }
    const AudioEngine=window.AudioContext??window.webkitAudioContext;
    if(!AudioEngine) return false;
    try {
      if(!context) {
        context=new AudioEngine();
        output=context.createGain();
        output.gain.value=0;
        effects=context.createGain();
        music=context.createGain();
        music.gain.value=.90;
        const limiter=context.createDynamicsCompressor();
        effects.connect(output);music.connect(output);
        output.connect(limiter).connect(context.destination);
      }
      adjustOutput();
      if(context.state!=='running') await context.resume();
      return context.state==='running';
    } catch { return false; }
  }

  function panVoice(node,destination,pan) {
    if(!pan||!context.createStereoPanner) {
      node.connect(destination);
      return;
    }
    const panner=context.createStereoPanner();
    panner.pan.value=Math.max(-1,Math.min(1,pan));
    node.connect(panner).connect(destination);
  }

  function tone({from,to=from,length,volume,wave='sine',at=context.currentTime,attack=.012,pan=0,background=false}) {
    const oscillator=context.createOscillator(), envelope=context.createGain();
    oscillator.type=wave;
    oscillator.frequency.setValueAtTime(from,at);
    oscillator.frequency.exponentialRampToValueAtTime(to,at+length);
    envelope.gain.setValueAtTime(.0001,at);
    envelope.gain.exponentialRampToValueAtTime(volume,at+Math.min(length*.5,attack));
    envelope.gain.exponentialRampToValueAtTime(.0001,at+length);
    oscillator.connect(envelope);
    panVoice(envelope,background?music:effects,pan);
    if(background) {
      const note={oscillator,envelope};
      notes.add(note);
      oscillator.onended=()=>notes.delete(note);
    }
    oscillator.start(at);
    oscillator.stop(at+length+.01);
  }

  function noise(length,volume,cutoff,pan) {
    if(!noiseBuffer) {
      noiseBuffer=context.createBuffer(1,Math.ceil(context.sampleRate*.5),context.sampleRate);
      const samples=noiseBuffer.getChannelData(0);
      let seed=547;
      for(let i=0;i<samples.length;i++) {
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        samples[i]=seed/2147483648-1;
      }
    }
    const source=context.createBufferSource(), filter=context.createBiquadFilter(), envelope=context.createGain();
    const at=context.currentTime;
    source.buffer=noiseBuffer;
    filter.type='lowpass';filter.frequency.value=cutoff;
    envelope.gain.setValueAtTime(volume,at);
    envelope.gain.exponentialRampToValueAtTime(.0001,at+length);
    source.connect(filter).connect(envelope);
    panVoice(envelope,effects,pan);
    source.start(at);
    source.stop(at+length);
  }

  function stopNotes() {
    nextNote=0;
    for(const {oscillator,envelope} of notes) {
      const at=context.currentTime;
      envelope.gain.cancelScheduledValues(at);
      envelope.gain.setTargetAtTime(.0001,at,.01);
      oscillator.stop(at+.035);
    }
    notes.clear();
  }

  function updateMusic() {
    if(!score||!audible()) return;
    const now=context.currentTime;
    const interval=30/score.bpm;
    if(nextNote<now) nextNote=now+.018;
    while(nextNote<now+.14) {
      const beat=step%8;
      const chord=score.chords[Math.floor(step/8)%score.chords.length];
      const boss=score===bossScore, menu=score===menuScore;
      if(beat===0) {
        for(const note of chord.slice(1)) {
          tone({from:frequency(note),length:interval*7.9,volume:menu?.019:boss?.022:.032,wave:'sine',at:nextNote,attack:.48,background:true});
        }
      }
      if(boss) {
        const accent=beat===0||beat===4;
        if(accent) {
          tone({from:105,to:39,length:.18,volume:.085,wave:'sine',at:nextNote,background:true});
        }
        if(accent||beat===2||beat===3||beat===6||beat===7) {
          const bass=chord[beat===3||beat===7?2:0];
          tone({from:frequency(bass),length:interval*.88,volume:accent?.083:.057,
            wave:'triangle',at:nextNote,background:true});
        }
      } else if(beat===0||beat===4) {
        tone({from:frequency(chord[0]-12),length:interval*3.1,volume:menu?.027:.047,wave:'triangle',at:nextNote,attack:.07,background:true});
      }
      const note=score.melody[beat];
      if(note>=0) {
        tone({from:frequency(chord[note]+12),length:interval*(boss?.82:1.7),volume:menu?.025:boss?.048:.037,wave:boss?'triangle':'sine',
          at:nextNote,attack:.035,pan:beat%2?.28:-.24,background:true});
      }
      nextNote+=interval;
      step++;
    }
  }

  function enemy(cue,kind,range,pan) {
    if(!audible()||(cue==='move'&&range>395)) return;
    const at=context.currentTime;
    const interval=cue==='move'?.34:cue==='fire'?.085:.055;
    if(at-lastEnemyCue[cue]<interval) return;
    lastEnemyCue[cue]=at;
    const {pitch,wave}=enemyVoices[kind]??enemyVoices.pixel;
    const near=1/(1+range/285);
    if(cue==='move') {
      tone({from:pitch*.72,to:pitch,length:.18,volume:.068*near,wave,attack:.055,pan});
    } else if(cue==='fire') {
      tone({from:pitch*1.7,to:pitch*.76,length:kind==='boss'?.27:.13,volume:.135*near,wave,pan});
      if(kind==='boss') tone({from:pitch*.75,to:pitch*.42,length:.3,volume:.09*near,wave:'triangle',pan});
    } else {
      const large=kind==='boss';
      tone({from:pitch*.76,to:pitch*.16,length:large?.42:.19,volume:(large?.19:.14)*near,wave:'triangle',pan});
      noise(large?.46:.14,(large?.18:.12)*near,pitch*5,pan);
    }
  }

  return {
    wake,
    enemy,
    updateMusic,
    beginMenu() {
      if(score===menuScore) return;
      stopNotes();
      score=menuScore;
      step=0;
      paused=false;
      adjustOutput();
    },
    beginMission(regionId) {
      stopNotes();
      score=scores[regionId];
      step=0;
      paused=false;
      wake();
    },
    beginBoss() {
      stopNotes();
      score=bossScore;
      step=0;
      updateMusic();
    },
    stopMission() {
      score=null;
      paused=false;
      stopNotes();
      adjustOutput();
    },
    setPaused(value) {
      paused=value;
      if(paused) {
        stopNotes();
        adjustOutput();
      } else wake();
    },
    play(cue) {
      if(!audible()) return;
      const [from,to,length,volume]=cues[cue];
      tone({from,to,length,volume});
    }
  };
}
