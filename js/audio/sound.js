let ctx;
export function mute() {
  if (ctx) {
    ctx.close();
    ctx = null;
  }
}
export function playSound(a, enabled) {
  if (!enabled || document.hidden) return;
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    const start = ctx.currentTime;
    function note(freq, dt, len, volume = 0.046, end = freq, rise = 0.02) {
      let o = ctx.createOscillator(),
        g = ctx.createGain(),
        t = start + dt;
      o.frequency.setValueAtTime(freq, t);
      o.frequency.exponentialRampToValueAtTime(end, t + len * 0.8);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(volume, t + rise);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + len + 0.01);
    }
    function pop(t, f) {
      note(f, t, 0.165, 0.054, f * 2.15, 0.032);
      note(f * 2, t + 0.03, 0.125, 0.01, f * 3);
    }
    if (a === "pet") {
      const f = 456 + Math.random() * 42;
      note(f, 0, 0.26, 0.052, f * 1.48, 0.042);
      if (Math.random() < 0.32)
        note(f * 1.14, 0.15, 0.18, 0.022, f * 1.56, 0.03);
    } else if (a === "bath") {
      let buf = ctx.createBuffer(
          1,
          Math.ceil(ctx.sampleRate * 1.75),
          ctx.sampleRate,
        ),
        d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++)
        d[i] = (Math.random() * 2 - 1) * (0.75 + 0.25 * Math.sin(i / 1800));
      let src = ctx.createBufferSource(),
        filter = ctx.createBiquadFilter(),
        g = ctx.createGain();
      src.buffer = buf;
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(600, start);
      filter.frequency.linearRampToValueAtTime(2400, start + 0.48);
      filter.frequency.linearRampToValueAtTime(520, start + 1.7);
      g.gain.setValueAtTime(0, start);
      g.gain.linearRampToValueAtTime(0.12, start + 0.2);
      g.gain.exponentialRampToValueAtTime(0.001, start + 1.7);
      src.connect(filter).connect(g).connect(ctx.destination);
      src.start();
      for (let i = 0; i < 9; i++)
        pop(0.12 + i * 0.16, 220 + Math.random() * 360);
    } else if (a === "sleep") {
      [392, 329.63, 293.66, 261.63, 196].forEach((f, i) =>
        note(f, i * 0.48, 2.15, 0.033, f, 0.2),
      );
    } else if (a === "play") {
      [523, 659, 784, 1047, 880, 1047].forEach((f, i) =>
        note(f, i * 0.105, 0.24, 0.063, f * 1.05),
      );
    } else if (a === "feed") {
      [350, 440, 550].forEach((f, i) =>
        note(f, i * 0.14, 0.15, 0.07, f * 0.55),
      );
    } else {
      note(494, 0, 0.29);
      note(622, 0.11, 0.35);
    }
  } catch {}
}
