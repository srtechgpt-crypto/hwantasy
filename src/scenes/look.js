// 29차: 바람 마을·이슬 들판의 새 그림. 보기만 바꾼다 — 지도 자료(wmap)·부딪힘·전투 계산은 읽기만 한다.
// 그림이 하나라도 없으면 그 부분(땅과 물건 / 몬스터마다 / 상인마다)만 예전 그림으로 돌아간다.
const COLS = 28, t = (c, r) => r * COLS + c;
export const LOOK_W = 84; // x < 84칸(마을+들판)만 새 그림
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
const GROUND_IMGS = ['ground', 'decal', ...new Set(OBJS.flatMap((o) => o.img))];

// 몬스터: 48×48 한 줄 — 0·1 서기, 2~7 걷기, 8~13 공격, 14~21 쓰러짐. top = 발에서 머리까지
export const MON_ART = { jelly: { top: 23 }, mouse: { top: 17 }, hopfrog: { top: 24 }, goblin: { top: 27 } };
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

export const IMG_KEYS = [...GROUND_IMGS, ...Object.values(TENTS), 'shadow'];
const hash = (x, y) => (Math.imul(x + 1, 73856093) ^ Math.imul(y + 1, 19349663)) >>> 0;

// 땅 종류: g 풀 · d 흙 · p 돌바닥 · w 물. 돌바닥 둘레 1칸은 그림만 흙(이음 그림이 돌↔흙이라)
export function groundKinds(wmap, w = LOOK_W) {
  const H = wmap.ground.length;
  const raw = (x, y) => { const v = wmap.ground[y][x]; return v === PLAZA ? 'p' : v === ROAD ? 'd' : v === WATER ? 'w' : 'g'; };
  const out = [];
  for (let y = 0; y < H; y++) {
    out.push([]);
    for (let x = 0; x < w; x++) {
      let k = raw(x, y);
      if (k === 'g') for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (y + j >= 0 && y + j < H && x + i >= 0 && x + i < w && raw(x + i, y + j) === 'p') k = 'd';
      out[y].push(k);
    }
  }
  return out;
}

// 물건 찾기: 묶음의 모든 칸이 맞을 때만(하나라도 다르면 예전 타일 그대로). used = 새 그림이 대신하는 칸
export function findObjects(wmap, w = LOOK_W) {
  const H = wmap.ground.length, objs = [], used = new Set();
  const at = (x, y) => (wmap.deco[y][x] >= 0 ? wmap.deco[y][x] : wmap.over[y][x]);
  for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) for (const o of OBJS) {
    if (at(x, y) !== t(o.c, o.r) || x + o.w > w || y + o.h > H) continue;
    let ok = true;
    for (let j = 0; j < o.h && ok; j++) for (let i = 0; i < o.w; i++) if (at(x + i, y + j) !== t(o.c + i, o.r + j)) { ok = false; break; }
    if (!ok) continue;
    for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) used.add((y + j) * 1000 + x + i);
    const n = hash(x, y);
    objs.push({ img: o.house ? o.img[y < 20 ? 0 : 1] : o.img[n % o.img.length], x: (x + o.w / 2) * 16, y: (y + o.h) * 16 - (o.house ? 0 : 2), flip: !o.house && o.img[0] !== 'sign' && (n >>> 4) % 2 === 1, sh: o.sh });
  }
  return { objs, used };
}

export function preloadLook(scene) {
  for (const k of IMG_KEYS) scene.load.image(`lk_${k}`, `assets/look/${k}.png`);
  for (const id of Object.keys(MON_ART)) scene.load.spritesheet(`lk_mon_${id}`, `assets/look/mon_${id}.png`, { frameWidth: 48, frameHeight: 48 });
  for (const id of Object.keys(TENTS)) scene.load.spritesheet(`lk_npc_${id}`, `assets/look/npc_${id}.png`, { frameWidth: 32, frameHeight: 36 });
}
export const hasImg = (scene, k) => scene.textures.exists(`lk_${k}`);

// 땅을 캔버스 한 장으로 미리 그리고 물건을 세운다. 돌려주는 used 칸과 x<84 바닥은 예전 타일을 그리지 않는다. 못 그리면 null
export function buildLook(scene, wmap) {
  if (!GROUND_IMGS.every((k) => hasImg(scene, k))) return null;
  const H = wmap.ground.length, W = LOOK_W, S = 16;
  const { objs, used } = findObjects(wmap), kinds = groundKinds(wmap);
  if (scene.textures.exists('lk_land')) scene.textures.remove('lk_land');
  const tex = scene.textures.createCanvas('lk_land', W * S, H * S);
  if (!tex) return null;
  const c = tex.getContext(), src = scene.textures.get('lk_ground').getSourceImage(), dec = scene.textures.get('lk_decal').getSourceImage();
  c.imageSmoothingEnabled = false;
  const K = (x, y) => kinds[Math.max(0, Math.min(H - 1, y))][Math.max(0, Math.min(W - 1, x))];
  // 반 칸 어긋난 격자: 한 장이 네 칸의 가운데를 잇는다. 지도 끝은 끝 칸을 늘려 봄
  for (let y = 0; y <= H; y++) for (let x = 0; x <= W; x++) {
    const q = [K(x - 1, y - 1), K(x, y - 1), K(x - 1, y), K(x, y)];
    const m = (f) => q.reduce((s, k, i) => s + (f(k) ? 1 << i : 0), 0);
    const row = q.includes('w') ? 2 : q.includes('p') ? 1 : 0;
    const mask = row === 2 ? m((k) => k !== 'w') : row === 1 ? m((k) => k === 'p') : m((k) => k === 'g');
    c.drawImage(src, mask * S, row * S, S, S, x * S - 8, y * S - 8, S, S);
  }
  // 꽃·풀·자갈(예전 꽃 자리 + 빈 풀밭에 드문드문)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (used.has(y * 1000 + x) || wmap.solid[y][x]) continue;
    const n = hash(x, y), flower = FLOWERS.indexOf(wmap.deco[y][x]);
    const grass = K(x, y) === 'g' && K(x + 1, y) === 'g' && K(x, y + 1) === 'g';
    const id = flower >= 0 ? (n >>> 3) % 4 : grass && n % 100 < 11 ? 4 + ((n >>> 8) % 3) : K(x, y) === 'd' && n % 100 < 6 ? 7 : -1;
    if (id >= 0) c.drawImage(dec, id * S, 0, S, S, x * S, y * S, S, S);
  }
  // 넓은 밝기 얼룩(풀밭이 한 가지 색으로 밋밋하지 않게) + 물건 그림자
  for (let i = 0; i < 46; i++) {
    const n = hash(i * 7, i * 13), x = n % (W * S), y = (n >>> 7) % (H * S), r = 50 + (n % 70), g = c.createRadialGradient(x, y, 4, x, y, r);
    const col = i % 2 ? '12,44,40' : '255,244,170';
    g.addColorStop(0, `rgba(${col},${i % 2 ? 0.16 : 0.1})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  c.fillStyle = 'rgba(10,28,18,.34)';
  for (const o of objs) if (o.sh) { c.beginPath(); c.ellipse(Math.round(o.x) + 3, o.y - 2, o.sh / 2 + 3, o.sh / 5 + 1, 0, 0, Math.PI * 2); c.fill(); }
  // 숲(x=84)으로 갈수록 어둑하게 → 예전 숲 그림과 자연스럽게 이어짐
  const g = c.createLinearGradient((W - 5) * S, 0, W * S, 0); g.addColorStop(0, 'rgba(16,48,34,0)'); g.addColorStop(1, 'rgba(16,48,34,.42)');
  c.fillStyle = g; c.fillRect((W - 5) * S, 0, 5 * S, H * S);
  tex.refresh();
  scene.add.image(0, 0, 'lk_land').setOrigin(0, 0).setDepth(0.5);
  const tall = []; // 기사가 뒤에 있으면 비쳐 보일 것(나무·집)
  for (const o of objs) {
    const im = scene.add.image(o.x, o.y, `lk_${o.img}`).setOrigin(0.5, 1).setFlipX(o.flip).setDepth(10 + o.y / 1000);
    if (im.height > 34) tall.push(im);
  }
  return { used, tall };
}

// 기사가 나무·집·천막 뒤로 들어가면 그것만 비치게(보기만)
export function fadeTall(tall, x, y) {
  for (const im of tall) {
    const hide = y < im.y && y > im.y - im.height + 4 && Math.abs(x - im.x) < im.width / 2 + 2;
    const a = hide ? Math.max(0.42, im.alpha - 0.08) : Math.min(1, im.alpha + 0.08);
    if (a !== im.alpha) im.setAlpha(a);
  }
}
