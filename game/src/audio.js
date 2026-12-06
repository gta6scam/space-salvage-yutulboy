// Sound: tiny WebAudio blips for thrust, scan, pickup and delivery.
// Created lazily on the first user gesture; silence is fine before that.
export function createAudio() {
  let ctx = null;
  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = AC ? new AC() : null;
    } catch { ctx = null; }
    return ctx;
  }
  function blip(freq, dur, type, vol) {
    const ac = ensure();
    if (!ac) return;
    try {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = type || 'sine';
      o.frequency.value = freq;
      g.gain.setValueAtTime(vol || 0.08, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
      o.connect(g); g.connect(ac.destination);
      o.start(); o.stop(ac.currentTime + dur);
    } catch { /* audio is garnish, never fatal */ }
  }
  return {
    pickup() { blip(660, 0.12, 'triangle', 0.07); setTimeout(() => blip(880, 0.14, 'triangle', 0.07), 70); },
    scan() { blip(440, 0.25, 'sine', 0.06); setTimeout(() => blip(587, 0.25, 'sine', 0.06), 120); },
    grapple() { blip(220, 0.18, 'square', 0.05); },
    deliver() { blip(523, 0.16, 'triangle', 0.08); setTimeout(() => blip(659, 0.16, 'triangle', 0.08), 110); setTimeout(() => blip(784, 0.3, 'triangle', 0.08), 220); },
    thrust() { blip(90, 0.2, 'sawtooth', 0.03); },
  };
}
