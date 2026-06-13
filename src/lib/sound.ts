let ctx: AudioContext | null = null;

function getCtx() {
  if (!ctx) {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new AC();
  }
  return ctx;
}

function enabled() {
  return localStorage.getItem("stockflow.sound") === "1";
}

function blip(freq: number, durMs: number, type: OscillatorType = "sine", gain = 0.04) {
  if (!enabled()) return;
  try {
    const c = getCtx();
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.value = gain;
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + durMs / 1000);
    osc.connect(g).connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + durMs / 1000);
  } catch {
    // ignore
  }
}

export const sound = {
  click: () => blip(660, 60, "sine", 0.03),
  add: () => blip(880, 80, "triangle", 0.04),
  success: () => {
    blip(660, 100, "sine", 0.05);
    setTimeout(() => blip(880, 140, "sine", 0.05), 80);
  },
  error: () => blip(200, 160, "sawtooth", 0.04),
};
