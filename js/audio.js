export function createAudio(isMuted) {
  let context;
  return {
    wake() {
      if (isMuted() || !window.AudioContext) return;
      try { context ??= new AudioContext(); context.resume().catch(() => {}); } catch { /* Audio is optional. */ }
    },
    play(cue) {
      if (isMuted() || !context || context.state !== 'running') return;
      const tones = {fire:[470,195,.08,.046], kill:[155,45,.18,.11], pickup:[520,920,.09,.04], hit:[110,58,.15,.13], win:[330,880,.4,.11]};
      const [from,to,length,volume] = tones[cue];
      const time = context.currentTime;
      const oscillator = context.createOscillator(), gain = context.createGain();
      oscillator.type = cue === 'kill' ? 'triangle' : 'sine';
      oscillator.frequency.setValueAtTime(from,time);
      oscillator.frequency.exponentialRampToValueAtTime(to,time+length);
      gain.gain.setValueAtTime(volume,time);
      gain.gain.exponentialRampToValueAtTime(.001,time+length);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(time);
      oscillator.stop(time+length);
    }
  };
}
