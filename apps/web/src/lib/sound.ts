// Tiny WebAudio blips so we ship no audio files.
// shortcut: synthesized tones instead of recorded sounds, upgrade when licensing real assets.
let ctx: AudioContext | null = null;

function play(freq: number, duration: number, type: OscillatorType = 'sine', gain = 0.06) {
  if (typeof window === 'undefined') return;
  ctx ??= new AudioContext();
  if (ctx.state === 'suspended') void ctx.resume();
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
  osc.connect(g).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + duration);
}

export type SoundEvent = 'move' | 'capture' | 'check' | 'castle' | 'promote' | 'gameEnd';

export function playSound(event: SoundEvent) {
  switch (event) {
    case 'move':
      play(440, 0.06, 'triangle');
      break;
    case 'capture':
      play(220, 0.09, 'square', 0.05);
      break;
    case 'check':
      play(660, 0.1, 'sawtooth', 0.04);
      break;
    case 'castle':
      play(330, 0.05, 'triangle');
      setTimeout(() => play(440, 0.05, 'triangle'), 70);
      break;
    case 'promote':
      play(523, 0.06);
      setTimeout(() => play(784, 0.08), 80);
      break;
    case 'gameEnd':
      play(392, 0.12, 'triangle');
      setTimeout(() => play(523, 0.16, 'triangle'), 130);
      break;
  }
}
