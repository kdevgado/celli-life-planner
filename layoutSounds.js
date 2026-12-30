// A mono, locally bundled recording with three short effects at 375 ms intervals.
// Start audio only from a user gesture and never make a layout edit depend on it.
const cues = {
  lift: [2, 0.37, 1.04],
  tick: [1, 0.2, 1.12],
  drop: [0, 0.5, 1],
  reveal: [1, 0.32, 1.18],
  hide: [1, 0.29, 0.88],
  save: [0, 0.45, 1.22],
};
const key = "our-life:layout-sounds";
let enabled = true;
try {
  enabled = localStorage.getItem(key) !== "off";
} catch {}
let context,
  master,
  recording,
  request,
  lastTick = -Infinity;
export const soundsEnabled = () => enabled;
export function prepareSounds() {
  if (!enabled) return;
  try {
    if (!context) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      context = new Audio({ latencyHint: "interactive" });
      master = context.createGain();
      master.connect(context.destination);
    }
    if (context.state !== "running") context.resume().catch(() => {});
    if (!request) {
      request = fetch("/layout-pops.wav")
        .then((r) => {
          if (!r.ok) throw Error();
          return r.arrayBuffer();
        })
        .then((bytes) => context.decodeAudioData(bytes))
        .then((buffer) => {
          recording = buffer;
        })
        .catch(() => {
          request = null;
        });
    }
  } catch {}
}
export function sound(cue) {
  if (!enabled || !recording || context?.state !== "running") return;
  const now = performance.now();
  if (cue === "tick" && now - lastTick < 95) return;
  lastTick = now;
  const [index, volume, speed] = cues[cue];
  const source = context.createBufferSource();
  const level = context.createGain();
  source.buffer = recording;
  source.playbackRate.value = speed;
  level.gain.value = volume;
  source.connect(level).connect(master);
  source.onended = () => {
    source.disconnect();
    level.disconnect();
  };
  source.start(0, index * 0.375, 0.36);
}
export function setSounds(on) {
  enabled = on;
  try {
    localStorage.setItem(key, on ? "on" : "off");
  } catch {}
  if (master)
    master.gain.setTargetAtTime(on ? 1 : 0, context.currentTime, 0.008);
  if (on) {
    prepareSounds();
    request?.then(() => sound("reveal"));
  }
}
