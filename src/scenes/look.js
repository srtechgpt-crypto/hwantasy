// 29차 바람 마을·이슬 들판, 30차 그늘 숲·잿돌 폐광의 새 그림. 보기만 바꾼다 — 지도 자료(wmap)·부딪힘·전투 계산은 읽기만 한다.
// 그림이 하나라도 없으면 그 부분(지역의 땅과 물건 / 몬스터마다 / 상인마다)만 예전 그림으로 돌아간다.
const COLS = 28, t = (c, r) => r * COLS + c;
export const LOOK_W = 84; // 29차 마을+들판의 폭
const ROAD = t(18, 11), PLAZA = t(26, 11), WATER = t(23, 6);
const FLOWERS = [t(1, 8), t(2, 8), t(14, 9)];
export const isFlower = (v) => FLOWERS.includes(v); // 새 땅에 이미 그려 넣은 꽃

// 물건: 예전 타일 묶음(왼위 칸 c,r · 크기 w,h) → 새 그림(여러 개면 자리마다 하나) · 그림자 너비
const OBJS = [
  { c: 0, r: 10, w: 2, h: 2, img: ['oak', 'apple', 'oak'], sh: 26 },
  { c: 6, r: 10, w: 2, h: 2, img: ['pine'], sh: 24 },
  { c: 12, r: 10, w: 2, h: 2, img: ['rock'], sh: 34 },
  { c: 17, r: 9, w: 1, h: 1, img: ['stone'], sh: 18 },
  { c: 0, r: 6, w: 1, h: 1, img: ['bush'], sh: 16 },
  { c: 4, r: 7, w: 1, h: 1, img: ['well'], sh: 22 },
  { c: 1, r: 6, w: 1, h: 1, img: ['barrel'], sh: 14 },
  { c: 2, r: 6, w: 1, h: 1, img: ['barrel'], sh: 14 },
  { c: 14, r: 8, w: 1, h: 1, img: ['sign'], sh: 12 },
  { c: 0, r: 0, w: 4, h: 3, img: ['shop', 'tower'], house: true },
  { c: 4, r: 0, w: 4, h: 3, img: ['smithy', 'store'], house: true },
  { c: 12, r: 0, w: 4, h: 3, img: ['inn', 'inn'], house: true },
];
export const TENTS = { shop: 'tent_shop', smith: 'tent_smith', bank: 'tent_bank', tele: 'tent_tele' };
// 30차 숲: 막힌 두 줄짜리 바위(윗줄이 deco) = 암벽, 윗줄이 over인 바위 = 낱개 바위
const FOREST = [
  { c: 0, r: 10, w: 2, h: 2, img: ['shade', 'oldoak', 'shade'], sh: 28 },
  { c: 6, r: 10, w: 2, h: 2, img: ['fir', 'fir_b', 'fir'], sh: 26 },
  { c: 0, r: 28, w: 2, h: 2, img: ['dead'], sh: 20 },
  { c: 12, r: 10, w: 2, h: 2, img: ['crag', 'cliff', 'crag'], wall: true, sh: 34 },
  { c: 12, r: 10, w: 2, h: 2, img: ['rock'], sh: 34 },
  { c: 0, r: 6, w: 1, h: 1, img: ['fern', 'mush', 'fern'], sh: 14 },
];
const MINE = [
  { c: 12, r: 10, w: 2, h: 2, img: ['crag', 'cliff', 'crag'], wall: true, sh: 34 },
  { c: 12, r: 10, w: 2, h: 2, img: ['cave_rock'], sh: 32 },
  { c: 17, r: 9, w: 1, h: 1, img: ['cave_stone'], sh: 14 },
  { c: 8, r: 12, w: 1, h: 1, img: ['crys'], sh: 14, glow: 0x58c8ff },
  { c: 8, r: 13, w: 1, h: 1, img: ['crys_p'], sh: 14, glow: 0xc070ff },
  { c: 14, r: 8, w: 1, h: 1, img: ['sign'], sh: 12 },
  { c: 8, r: 21, w: 3, h: 3, img: ['gate'], sh: 0 },
];
// 지역: 한 지역의 그림이 하나라도 없으면 그 지역만 예전 타일
export const ZONES = [
  { id: 'town', x0: 0, x1: LOOK_W, objs: OBJS, extra: ['ground', 'decal'] },
  { id: 'forest', x0: LOOK_W, x1: 140, objs: FOREST, extra: ['ground', 'decal30'] },
  { id: 'mine', x0: 140, x1: 204, objs: MINE, extra: ['cave_ground', 'decal30'] },
];
export const LOOK_END = 204;
for (const z of ZONES) z.imgs = [...z.extra, ...new Set(z.objs.flatMap((o) => o.img))];
const BRIDGE = { x0: 109, x1: 113, y0: 19, y1: 25 }; // 개울을 건너는 숲길 → 나무다리로 그림
const inBridge = (x, y) => (x === 110 || x === 111) && y >= BRIDGE.y0 && y < BRIDGE.y1;

// 몬스터: 48×48 한 줄 — 0·1 서기, 2~7 걷기, 8~13 공격, 14~21 쓰러짐. top = 발에서 머리까지
export const MON_ART = { jelly: { top: 23 }, mouse: { top: 17 }, hopfrog: { top: 24 }, goblin: { top: 27 },
  raccoon: { top: 24 }, vine: { top: 24 }, nightwing: { top: 31 }, crab: { top: 25 }, ember: { top: 28 }, stalker: { top: 28 } }; // 30차
// 보스: 96×96 한 줄 — 0·1 서기, 2~7 걷기, 8~13 주먹, 14~21 땅 울림, 22~29 쓰러짐
export const BOSS_ART = { boss: { top: 57, size: 96, origin: 87 / 96, die: [22, 29], rate: 9, hold: 1700 } };
export const MON_ORIGIN = 42 / 48;
const ATK_MS = 420, HURT_MS = 200;
// 지금 자세의 칸 번호. now·atkAt·hurtAt = 게임 시계(ms)
export function monPose({ now, atkAt = -1e9, hurtAt = -1e9, moving = false, seed = 0 }) {
  const a = now - atkAt, h = now - hurtAt;
  if (a >= 0 && a < ATK_MS && !(h >= 0 && h < a)) return 8 + Math.min(5, Math.floor((a * 6) / ATK_MS));
  if (h >= 0 && h < HURT_MS) return 15;
  if (moving) return 2 + (Math.floor((now + seed) / 100) % 6);
  return Math.floor((now + seed) / 480) % 2;
}

// 보스 자세. 땅 울림은 warn(ms) 동안 주먹을 들고 있다가 판정 순간(slamAt + warn)부터 내려친 칸을 보여 준다
const BOSS_ATK_MS = 520, SLAM_AFTER = 480;
export function bossPose({ now, atkAt = -1e9, slamAt = -1e9, warn = 1000, moving = false }) {
  const s = now - slamAt, a = now - atkAt;
  if (s >= 0 && s < warn + SLAM_AFTER) {
    if (s >= warn) return s < warn + 90 ? 20 : 21;
    if (s < warn * 0.32) return s < warn * 0.14 ? 14 : 15;
    return s >= warn * 0.93 ? 19 : 16 + (Math.floor(s / 90) % 3);
  }
  if (a >= 0 && a < BOSS_ATK_MS) return 8 + [0, 1, 2, 3, 4, 5][Math.min(5, Math.floor((a * 6) / BOSS_ATK_MS))];
  if (moving) return 2 + (Math.floor(now / 130) % 6);
  return Math.floor(now / 560) % 2;
}

export const IMG_KEYS = [...new Set([...ZONES.flatMap((z) => z.imgs), ...Object.values(TENTS), 'shadow'])];
const hash = (x, y) => (Math.imul(x + 1, 73856093) ^ Math.imul(y + 1, 19349663)) >>> 0;

// 땅 종류: g 풀 · d 흙 · p 돌바닥 · w 물 | 폐광 c 흙바닥 · s 돌바닥. 마을 돌바닥 둘레 1칸은 그림만 흙(이음 그림이 돌↔흙이라)
const zoneAt = (x) => ZONES.find((z) => x >= z.x0 && x < z.x1);
export function groundKinds(wmap, w = LOOK_W) {
  const H = wmap.ground.length;
  const raw = (x, y) => {
    const v = wmap.ground[y][x];
    if (x >= 140) {
      const path = y >= 20 && y < 24 && x < 190 && !((y === 20 || y === 23) && hash(x, y) % 5 === 0); // 길 가장자리는 군데군데 닳음
      return v === ROAD || path || (x >= 190 && x < 202 && y >= 14 && y < 30) ? 's' : 'c';
    }
    if (inBridge(x, y)) return 'w';
    return v === PLAZA ? 'p' : v === ROAD ? 'd' : v === WATER ? 'w' : 'g';
  };
  const out = [];
  for (let y = 0; y < H; y++) {
    out.push([]);
    for (let x = 0; x < w; x++) {
      let k = raw(x, y);
      if (k === 'g' && x < LOOK_W) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (y + j >= 0 && y + j < H && x + i >= 0 && x + i < w && raw(x + i, y + j) === 'p') k = 'd';
      out[y].push(k);
    }
  }
  return out;
}

// 물건 찾기: 묶음의 모든 칸이 맞을 때만(하나라도 다르면 예전 타일 그대로). used = 새 그림이 대신하는 칸
export function findObjects(wmap, zone = ZONES[0]) {
  const H = wmap.ground.length, objs = [], used = new Set(), key = (x, y) => y * 1000 + x;
  const at = (x, y) => (wmap.deco[y][x] >= 0 ? wmap.deco[y][x] : wmap.over[y][x]);
  for (let y = 0; y < H; y++) for (let x = zone.x0; x < zone.x1; x++) for (const o of zone.objs) {
    if (at(x, y) !== t(o.c, o.r) || used.has(key(x, y)) || x + o.w > zone.x1 || y + o.h > H) continue;
    let ok = true;
    for (let j = 0; j < o.h && ok; j++) for (let i = 0; i < o.w; i++) if (at(x + i, y + j) !== t(o.c + i, o.r + j) || (o.wall && !(wmap.deco[y + j][x + i] >= 0 && wmap.solid[y + j][x + i]))) { ok = false; break; }
    if (!ok) continue;
    for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) used.add(key(x + i, y + j));
    const n = hash(x, y);
    objs.push({ img: o.house ? o.img[y < 20 ? 0 : 1] : o.img[n % o.img.length], x: (x + o.w / 2) * 16, y: (y + o.h) * 16 - (o.house ? 0 : 2), flip: !o.house && o.img[0] !== 'sign' && (n >>> 4) % 2 === 1, sh: o.sh, wall: !!o.wall, glow: o.glow });
  }
  return { objs, used };
}

export function preloadLook(scene) {
  for (const k of IMG_KEYS) scene.load.image(`lk_${k}`, `assets/look/${k}.png`);
  for (const id of Object.keys(MON_ART)) scene.load.spritesheet(`lk_mon_${id}`, `assets/look/mon_${id}.png`, { frameWidth: 48, frameHeight: 48 });
  for (const [id, a] of Object.entries(BOSS_ART)) scene.load.spritesheet(`lk_mon_${id}`, `assets/look/mon_${id}.png`, { frameWidth: a.size, frameHeight: a.size });
  for (const id of Object.keys(TENTS)) scene.load.spritesheet(`lk_npc_${id}`, `assets/look/npc_${id}.png`, { frameWidth: 32, frameHeight: 36 });
}
export const hasImg = (scene, k) => scene.textures.exists(`lk_${k}`);

// 숲으로 갈수록 어둑하게: 들판 x76부터 서서히 → 숲 전체 → 폐광 입구에서 더 어둡게(지역 그림 이음매가 보이지 않게 지도 좌표로 계산)
export const shadeAt = (x) => (x < 76 ? 0 : x < 92 ? ((x - 76) / 16) * 0.4 : x < 134 ? 0.4 : Math.min(0.56, 0.4 + ((x - 134) / 6) * 0.16));

// 지역마다 땅을 캔버스 한 장으로 미리 그리고 물건을 세운다. 돌려주는 used 칸과 fresh(x) 지역의 바닥은 예전 타일을 그리지 않는다. 하나도 못 그리면 null
export function buildLook(scene, wmap) {
  const kinds = groundKinds(wmap, LOOK_END), used = new Set(), done = new Set(), tall = [], props = [], glows = [];
  for (const z of ZONES) {
    if (!z.imgs.every((k) => hasImg(scene, k))) continue;
    const r = findObjects(wmap, z);
    if (!paintZone(scene, wmap, z, kinds, r)) continue;
    done.add(z.id);
    for (const u of r.used) used.add(u);
    for (const o of r.objs) {
      const im = scene.add.image(o.x, o.y, `lk_${o.img}`).setOrigin(0.5, 1).setFlipX(o.flip).setDepth(10 + o.y / 1000);
      props.push(im);
      if (im.height > 34 && !o.wall) tall.push(im); // 기사가 뒤에 있으면 비쳐 보일 것(나무·집)
      if (o.glow && glowTexture(scene)) { const g = scene.add.image(o.x, o.y - 9, 'lk_glow').setTint(o.glow).setBlendMode('ADD').setAlpha(0.42).setDepth(976); props.push(g); glows.push(g); }
    }
  }
  return done.size ? { used, tall, props, glows, zones: done, fresh: (x) => done.has(zoneAt(x)?.id), viewX: null } : null;
}

function glowTexture(scene) { // 수정 둘레의 은은한 빛(폐광 어둠 그림 위에 더해짐)
  if (scene.textures.exists('lk_glow')) return true;
  const tex = scene.textures.createCanvas('lk_glow', 64, 64);
  if (!tex) return false;
  const c = tex.getContext(), g = c.createRadialGradient(32, 32, 2, 32, 32, 31);
  g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(0.35, 'rgba(255,255,255,.28)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g; c.fillRect(0, 0, 64, 64); tex.refresh(); return true;
}

function paintZone(scene, wmap, z, kinds, { objs, used }) {
  const H = wmap.ground.length, W = z.x1 - z.x0, S = 16, id = `lk_land_${z.id}`, mine = z.id === 'mine';
  if (scene.textures.exists(id)) scene.textures.remove(id);
  const tex = scene.textures.createCanvas(id, W * S, H * S);
  if (!tex) return false;
  const img = (k) => scene.textures.get(`lk_${k}`).getSourceImage();
  const c = tex.getContext(), src = img(mine ? 'cave_ground' : 'ground'), dec = img(z.id === 'town' ? 'decal' : 'decal30');
  c.imageSmoothingEnabled = false; c.save(); c.translate(-z.x0 * S, 0); // 아래는 모두 지도 좌표
  // 이웃 지역까지 이어서 본다(마을·들판 ↔ 숲). 폐광은 그림 종류가 달라 자기 끝 칸을 늘려 봄
  const lo = mine ? 140 : 0, hi = mine ? LOOK_END : 140;
  const K = (x, y) => kinds[Math.max(0, Math.min(H - 1, y))][Math.max(lo, Math.min(hi - 1, x))];
  // 반 칸 어긋난 격자: 한 장이 네 칸의 가운데를 잇는다. 지도 끝은 끝 칸을 늘려 봄
  for (let y = 0; y <= H; y++) for (let x = z.x0; x <= z.x1; x++) {
    const q = [K(x - 1, y - 1), K(x, y - 1), K(x - 1, y), K(x, y)];
    const m = (f) => q.reduce((s, k, i) => s + (f(k) ? 1 << i : 0), 0);
    const row = mine ? 0 : q.includes('w') ? 2 : q.includes('p') ? 1 : 0;
    const mask = mine ? m((k) => k === 's') : row === 2 ? m((k) => k !== 'w') : row === 1 ? m((k) => k === 'p') : m((k) => k === 'g');
    c.drawImage(src, mask * S, row * S, S, S, x * S - 8, y * S - 8, S, S);
  }
  // 작은 장식(예전 꽃 자리 + 빈 땅에 드문드문)
  for (let y = 0; y < H; y++) for (let x = z.x0; x < z.x1; x++) {
    if (used.has(y * 1000 + x) || wmap.solid[y][x] || inBridge(x, y)) continue;
    const n = hash(x, y), flower = FLOWERS.indexOf(wmap.deco[y][x]), k = K(x, y);
    const grass = k === 'g' && K(x + 1, y) === 'g' && K(x, y + 1) === 'g';
    let d = -1;
    if (z.id === 'town') d = flower >= 0 ? (n >>> 3) % 4 : grass && n % 100 < 11 ? 4 + ((n >>> 8) % 3) : k === 'd' && n % 100 < 6 ? 7 : -1;
    else if (mine) d = n % 100 < 13 ? 6 + [0, 1, 2, 0, 1, 2, 3][(n >>> 8) % 7] : -1;
    else d = grass && n % 100 < 26 ? [0, 1, 5, 2, 0, 1, 5, 3, 4, 2][(n >>> 8) % 10] : k === 'd' && n % 100 < 9 ? 2 : -1;
    if (d >= 0) c.drawImage(dec, d * S, 0, S, S, x * S, y * S, S, S);
  }
  if (z.id === 'forest') paintBridge(c);
  // 넓은 밝기 얼룩(땅이 한 가지 색으로 밋밋하지 않게)
  for (const v of ZONES) if (mine === (v.id === 'mine')) for (let i = 0; i < 46; i++) { // 옆 지역의 얼룩도 넘어온 만큼 그림(이음매가 보이지 않게)
    const n = hash(i * 7 + v.x0, i * 13), x = v.x0 * S + (n % ((v.x1 - v.x0) * S)), y = (n >>> 7) % (H * S), r = 50 + (n % 70), g = c.createRadialGradient(x, y, 4, x, y, r);
    const col = i % 2 ? (mine ? '14,10,30' : '12,44,40') : mine ? '255,196,130' : '255,244,170', a = i % 2 ? 0.16 : 0.1;
    g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // 암벽 자리는 바위 사이가 땅으로 보이지 않게 어두운 돌색으로 채움 + 물건 그림자
  const walls = new Set(objs.filter((o) => o.wall).map((o) => `${o.x},${o.y}`)), side = (o, d) => (walls.has(`${o.x + d},${o.y}`) ? 16 : 8);
  c.fillStyle = '#26222b'; for (const o of objs) if (o.wall) c.fillRect(o.x - side(o, -32), o.y - 30, side(o, -32) + side(o, 32), walls.has(`${o.x},${o.y + 32}`) ? 32 : 22);
  c.fillStyle = 'rgba(10,28,18,.34)';
  for (const o of objs) if (o.sh && !o.wall) { c.beginPath(); c.ellipse(Math.round(o.x) + 3, o.y - 2, o.sh / 2 + 3, o.sh / 5 + 1, 0, 0, Math.PI * 2); c.fill(); }
  if (!mine) for (let x = z.x0; x < z.x1; x++) for (let h = 0; h < 2; h++) { const a = shadeAt(x + h / 2); if (a > 0) { c.fillStyle = `rgba(16,44,36,${a.toFixed(3)})`; c.fillRect(x * S + h * 8, 0, 8, H * S); } }
  if (z.id === 'forest') for (let y = 0; y < H * 2; y++) { // 폐광 가까이는 풀이 마르고 동굴 흙빛으로(줄마다 길이를 달리해 울퉁불퉁하게)
    const n = hash(y, 7) % 28, g = c.createLinearGradient(140 * S - 52 - n, 0, 140 * S, 0);
    g.addColorStop(0, 'rgba(112,92,84,0)'); g.addColorStop(0.55, 'rgba(112,92,84,.55)'); g.addColorStop(1, 'rgba(118,97,92,.97)'); c.fillStyle = g; c.fillRect(140 * S - 52 - n, y * 8, 52 + n, 8);
  }
  c.restore(); tex.refresh();
  scene.add.image(z.x0 * S, 0, id).setOrigin(0, 0).setDepth(0.5);
  return true;
}

function paintBridge(c) {
  const x0 = BRIDGE.x0 * 16 + 4, x1 = BRIDGE.x1 * 16 - 4, y0 = BRIDGE.y0 * 16 - 2, y1 = BRIDGE.y1 * 16 + 2;
  c.fillStyle = 'rgba(8,20,24,.4)'; c.fillRect(x0 + 2, y1, x1 - x0, 5);
  for (let x = x0, i = 0; x < x1; x += 7, i++) { // 세로 널판
    const w = Math.min(7, x1 - x); c.fillStyle = ['#8a5f3a', '#7d5433', '#93683f'][i % 3]; c.fillRect(x, y0, w, y1 - y0);
    c.fillStyle = '#5a3b26'; c.fillRect(x + w - 1, y0, 1, y1 - y0); c.fillStyle = 'rgba(255,226,170,.18)'; c.fillRect(x, y0, 1, y1 - y0);
    for (let y = y0 + 9 + ((i * 17) % 23); y < y1; y += 31) { c.fillStyle = 'rgba(60,38,24,.5)'; c.fillRect(x + 2, y, 3, 1); }
  }
  for (const y of [y0 - 3, y1 - 2]) { // 위아래 난간
    c.fillStyle = '#4a2f20'; c.fillRect(x0 - 3, y, x1 - x0 + 6, 5); c.fillStyle = '#a87848'; c.fillRect(x0 - 3, y, x1 - x0 + 6, 2);
    for (let x = x0 - 3; x < x1 + 3; x += 18) { c.fillStyle = '#5a3b26'; c.fillRect(x, y - 4, 4, 10); c.fillStyle = '#b8864f'; c.fillRect(x, y - 4, 4, 2); }
  }
}

// 화면에서 먼 물건은 그리지 않는다(보기만). 기사가 32px 넘게 움직였을 때만 다시 고름. half = 화면 너비(지도 끝에서 카메라가 멈춰도 남게 반이 아니라 전체)
export function cullProps(look, x, half, y = 0, halfY = Infinity) {
  if (look.viewX !== null && Math.abs(x - look.viewX) < 32 && Math.abs(y - look.viewY) < 32 && look.viewHalf === half && look.viewHalfY === halfY) return;
  look.viewX = x; look.viewY = y; look.viewHalf = half; look.viewHalfY = halfY;
  for (const im of look.props) {
    const v = Math.abs(im.x - x) < half + 100 && Math.abs(im.y - y) < halfY + 130;
    if (v === im.visible) continue;
    im.setVisible(v);
    if (v) im.addToDisplayList(); else im.removeFromDisplayList(); // 안 보이는 것은 그리는 목록에서도 뺌(매번 줄 세우는 시간)
  }
}

// 기사가 나무·집·천막 뒤로 들어가면 그것만 비치게(보기만)
export function fadeTall(tall, x, y) {
  for (const im of tall) {
    if (!im.visible) { if (im.alpha !== 1) im.setAlpha(1); continue; }
    const hide = y < im.y && y > im.y - im.height + 4 && Math.abs(x - im.x) < im.width / 2 + 2;
    const a = hide ? Math.max(0.42, im.alpha - 0.08) : Math.min(1, im.alpha + 0.08);
    if (a !== im.alpha) im.setAlpha(a);
  }
}
