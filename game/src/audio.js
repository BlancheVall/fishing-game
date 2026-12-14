// Small WebAudio sounds, made on the spot: plips, splashes, a bite
// alarm and a catch jingle. Nothing loads from the network.
export function createAudio() {
  let ctx = null;
  const ensure = () => {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx?.state === 'suspended') ctx.resume();
    return ctx;
  };
  const tone = (freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) => {
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator(), g = ac.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g).connect(ac.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  };
  const noise = (dur, gain = 0.1, freq = 900) => {
    const ac = ensure();
    if (!ac) return;
    const len = Math.floor(ac.sampleRate * dur);
    const buffer = ac.createBuffer(1, len, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource(); src.buffer = buffer;
    const filter = ac.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq;
    const g = ac.createGain(); g.gain.value = gain;
    src.connect(filter).connect(g).connect(ac.destination);
    src.start();
  };
  return {
    unlock: ensure,
    cast: () => noise(0.35, 0.05, 1600),
    plip: () => tone(620, 0.16, 'sine', 0.1, 240),
    nibble: () => tone(880, 0.07, 'triangle', 0.05),
    bite: () => { tone(1174, 0.14, 'square', 0.07); tone(1568, 0.2, 'square', 0.07, null, 0.1); noise(0.3, 0.12, 700); },
    hook: () => tone(392, 0.18, 'triangle', 0.12, 784),
    miss: () => tone(330, 0.25, 'triangle', 0.08, 196),
    snap: () => { noise(0.12, 0.16, 2600); tone(196, 0.3, 'sawtooth', 0.05, 98); },
    buy: () => { tone(988, 0.1, 'triangle', 0.1); tone(1318, 0.16, 'triangle', 0.1, null, 0.09); },
    catchJingle: (rarity) => {
      const notes = rarity === 'legendary' ? [523, 659, 784, 1046, 1318] : [523, 659, 784, 1046];
      notes.forEach((n, i) => tone(n, 0.22, 'triangle', 0.11, null, i * 0.1));
      noise(0.4, 0.08, 800);
    },
  };
}
