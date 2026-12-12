// A small, original pentatonic music box. No audio starts until a gesture.
let ctx,
  bus,
  loop,
  n = 0;
const tune = [
  0, 4, 7, 11, 14, 11, 7, 4, -3, 0, 4, 7, 11, 7, 4, 0, -5, 0, 2, 7, 9, 7, 4, 2, -8, -1, 4, 6, 7, 4, 2, -1,
];
export let enabled = false;
export function bell(note, amp = 0.075, duration = 1.3, delay = 0) {
  if (!enabled || !ctx || document.hidden) return;
  const t = ctx.currentTime + delay;
  for (const [mult, gain] of [
    [1, amp],
    [2.004, amp * 0.19],
  ]) {
    const osc = ctx.createOscillator(),
      a = ctx.createGain();
    osc.frequency.value = 261.63 * 2 ** (note / 12) * mult;
    a.gain.setValueAtTime(0.0001, t);
    a.gain.exponentialRampToValueAtTime(gain, t + 0.026);
    a.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(a).connect(bus);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }
}
export async function toggle() {
  if (!ctx) {
    ctx = new AudioContext();
    bus = ctx.createGain();
    bus.connect(ctx.destination);
    bus.gain.value = 0.68;
  }
  enabled = !enabled;
  clearInterval(loop);
  if (enabled) {
    await ctx.resume();
    bell(12);
    bell(19, 0.055, 2, 0.16);
    loop = setInterval(() => {
      if (n % 4 === 0) bell(tune[n] - 12, 0.058, 3.5);
      bell(tune[n] + 12, 0.026, 2.6);
      n = (n + 1) % tune.length;
    }, 550);
  } else await ctx.suspend();
  return enabled;
}
document.addEventListener('visibilitychange', () => {
  if (ctx && enabled) (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => {});
});
