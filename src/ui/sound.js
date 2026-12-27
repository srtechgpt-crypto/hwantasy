// 29차: 배경음악·효과음(WebAudio, assets/snd/*.ogg — 도구/소리만들기.py). 소리가 안 되는 기기에서도 게임은 그대로 간다.
// 브라우저 규칙상 처음 누른 뒤에 켜진다. 화면이 가려지면 멈추고, 돌아오면 설정이 켜진 것만 다시 난다.
const SFX = ['swing', 'hit', 'crit', 'hurt', 'die', 'coin', 'item', 'level', 'potion', 'arrow', 'magic', 'skill', 'slam', 'roar'];
const VOL = { swing: 0.28, hit: 0.5, crit: 0.65, hurt: 0.5, die: 0.4, coin: 0.32, item: 0.4, level: 0.6, potion: 0.42, arrow: 0.4, magic: 0.36, skill: 0.55, slam: 0.75, roar: 0.6 };
const MUSIC_VOL = 0.3, GAP_MS = 45;
// 30차: 지금 틀 곡. 보스 방 안에서 그 보스가 살아 있을 때만 보스 곡, 31차: 성터·서리도 제 곡
export const musicFor = (region, bossAlive) => (bossAlive ? 'boss' : region === 'lair' || region === 'tower6' ? 'canyon' : /^tower[12]$/.test(region) ? 'crypt' : /^tower[345]$/.test(region) ? 'ruin' : /* 40차 */ ['town', 'field', 'forest', 'ruin', 'frost', 'shaft', 'crypt', 'lake', 'glen', 'icecave', 'canyon'].includes(region) ? region : 'mine');

export function createSound(prefs, { win = window, doc = document } = {}) {
  const AC = win.AudioContext || win.webkitAudioContext;
  let ctx = null, want = null, cur = null; // want = 지금 틀어야 할 곡 이름, cur = {name, src, gain}
  const bufs = {}, ready = {}, last = {}; // bufs = 받는 중 약속, ready = 다 받은 소리
  const load = (n) => (bufs[n] ??= win.fetch(`assets/snd/${n}.ogg`).then((r) => { if (!r.ok) throw new Error(n); return r.arrayBuffer(); }).then((b) => ctx.decodeAudioData(b))
    .then((b) => (ready[n] = b), () => { bufs[n] = null; return null; }));
  function stopMusic(ms = 600) {
    if (!cur) return;
    const { src, gain } = cur, t = ctx.currentTime; cur = null;
    gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value, t); gain.gain.linearRampToValueAtTime(0, t + ms / 1000);
    try { src.stop(t + ms / 1000 + 0.05); } catch { /* 이미 멈춤 */ }
  }
  function sync() {
    if (!ctx) return;
    const name = prefs.music ? want : null;
    if (cur?.name === name || (!cur && !name)) return;
    stopMusic();
    if (!name) return;
    load(name).then((b) => {
      if (!b || cur || !prefs.music || want !== name) return; // 받는 동안 바뀌었으면 버림
      const src = ctx.createBufferSource(), gain = ctx.createGain(), t = ctx.currentTime;
      src.buffer = b; src.loop = true; gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(MUSIC_VOL, t + 1);
      src.connect(gain).connect(ctx.destination); src.start(); cur = { name, src, gain };
    });
  }
  const wake = () => { if (ctx && !doc.hidden && ctx.state !== 'running') ctx.resume().catch(() => {}); };
  function unlock() {
    if (!AC) return;
    try {
      if (!ctx) { ctx = new AC(); for (const n of SFX) load(n); }
      wake(); sync();
    } catch { ctx = null; }
  }
  for (const e of ['pointerup', 'touchend', 'keydown']) doc.addEventListener(e, unlock, { capture: true, passive: true });
  doc.addEventListener('visibilitychange', () => { if (!ctx) return; if (doc.hidden) ctx.suspend().catch(() => {}); else { wake(); sync(); } });
  return {
    sfx(n, rate = 1) {
      const b = ready[n];
      if (!prefs.sfx || !ctx || ctx.state !== 'running' || !b) return;
      const now = ctx.currentTime * 1000;
      if (now - (last[n] ?? -1e9) < GAP_MS) return; // 여러 마리를 한꺼번에 쳐도 소리가 겹쳐 터지지 않게
      last[n] = now;
      const src = ctx.createBufferSource(), g = ctx.createGain();
      src.buffer = b; src.playbackRate.value = rate * (0.94 + Math.random() * 0.12); g.gain.value = VOL[n] ?? 0.4; src.connect(g).connect(ctx.destination); src.start();
    },
    music(n) { if (want !== n) { want = n; sync(); } },
    changed: sync, // 설정을 바꾼 뒤
    state: () => ({ ctx: ctx?.state ?? null, want, playing: cur?.name ?? null, loaded: SFX.filter((n) => ready[n]).length }),
  };
}
