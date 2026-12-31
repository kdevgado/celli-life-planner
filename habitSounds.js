// Web Audio must be unlocked by the tap itself, before the asynchronous save.
let context, loading;
async function drops() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  context ??= new Audio({ latencyHint: "interactive" });
  if (context.state !== "running") await context.resume();
  loading ??= fetch("/habit-drops.wav")
    .then((r) => {
      if (!r.ok) throw Error("Habit effects unavailable");
      return r.arrayBuffer();
    })
    .then((bytes) => context.decodeAudioData(bytes))
    .catch(() => {
      loading = undefined;
    });
  return loading;
}

// Three 200 ms slices in the locally bundled recording. A quiet plop on
// undo, a brighter drop on check and a double bubble for a complete set.
export async function saveCheck(save, checked, complete) {
  const sound = drops().catch(() => null);
  const saved = await save();
  if (saved) {
    sound
      .then((buffer) => {
        if (!buffer || context.state !== "running") return;
        const source = context.createBufferSource();
        source.buffer = buffer;
        const gain = context.createGain();
        gain.gain.value = checked ? 0.43 : 0.32;
        source.connect(gain).connect(context.destination);
        source.start(0, !checked ? 0 : complete ? 0.4 : 0.2, 0.18);
      })
      .catch(() => {});
  }
  return saved;
}
