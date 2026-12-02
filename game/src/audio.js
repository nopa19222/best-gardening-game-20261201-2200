// Sunnybrook Garden — audio: tiny WebAudio synth, no sound files.
// Every sound is a few oscillators; nothing is loaded over the network.

let ctx = null;

function ac() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      return null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', vol = 0.12, when = 0) {
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime + when;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

function noiseBurst(dur = 0.25, vol = 0.08) {
  const c = ac();
  if (!c) return;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const g = c.createGain();
  g.gain.value = vol;
  const f = c.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = 1800;
  src.connect(f).connect(g).connect(c.destination);
  src.start();
}

export function playSound(name, muted) {
  if (muted) return;
  switch (name) {
    case 'plant':
      tone(520, 0.09, 'triangle', 0.14);
      tone(780, 0.12, 'triangle', 0.1, 0.07);
      break;
    case 'water':
      noiseBurst(0.3, 0.1);
      tone(300, 0.15, 'sine', 0.05, 0.05);
      break;
    case 'till':
      noiseBurst(0.12, 0.12);
      tone(180, 0.1, 'square', 0.05);
      break;
    case 'harvest':
      tone(660, 0.1, 'triangle', 0.13);
      tone(880, 0.1, 'triangle', 0.13, 0.08);
      tone(990, 0.16, 'triangle', 0.13, 0.16);
      break;
    case 'coin':
      tone(1046, 0.08, 'sine', 0.12);
      tone(1318, 0.18, 'sine', 0.12, 0.07);
      break;
    case 'fertilizer':
      tone(440, 0.08, 'sine', 0.1);
      tone(660, 0.08, 'sine', 0.1, 0.06);
      tone(880, 0.14, 'sine', 0.1, 0.12);
      break;
    case 'squish':
      tone(220, 0.08, 'square', 0.08);
      tone(110, 0.12, 'square', 0.08, 0.05);
      break;
    case 'error':
      tone(160, 0.18, 'square', 0.07);
      break;
    case 'day':
      tone(523, 0.12, 'triangle', 0.1);
      tone(659, 0.12, 'triangle', 0.1, 0.1);
      tone(784, 0.2, 'triangle', 0.1, 0.2);
      break;
    default:
      break;
  }
}
