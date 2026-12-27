// 29차 바람 마을·이슬 들판, 30차 그늘 숲·잿돌 폐광, 31차 망자의 성터·서리 봉우리의 새 그림. 보기만 바꾼다 — 지도 자료(wmap)·부딪힘·전투 계산은 읽기만 한다.
// 그림이 하나라도 없으면 그 부분(지역의 땅과 물건 / 몬스터마다 / 상인마다)만 예전 그림으로 돌아간다.
import { LAKE_BRIDGES, ICE_BRIDGES, LAVA_BRIDGES, LAIR_BRIDGES } from '../../data/maps.js';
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
// 31차 성터: 막힌 두 줄 바위 = 무너진 성벽(아래에 성벽이 또 있으면 윗면만 = top), 서리: 얼음 바위 = 얼음 절벽
const RUIN = [
  { c: 12, r: 10, w: 2, h: 2, img: ['wall0', 'wall1', 'wall0', 'wall2', 'wall0', 'wall3', 'wall0'], top: ['wall_top0', 'wall_top1'], wall: true, sh: 34 },
  { c: 12, r: 10, w: 2, h: 2, img: ['rubble', 'ruin_rem'], sh: 32 },
  { c: 17, r: 9, w: 1, h: 1, img: ['tomb'], sh: 16 },
  { c: 8, r: 13, w: 1, h: 1, img: ['brazier'], sh: 14, glow: 0x58e0d8 },
  { c: 0, r: 28, w: 2, h: 2, img: ['dead'], sh: 20 },
  { c: 14, r: 8, w: 1, h: 1, img: ['sign'], sh: 12 },
];
const FROST = [
  { c: 0, r: 19, w: 2, h: 2, img: ['snowfir'], sh: 26 },
  { c: 0, r: 22, w: 2, h: 2, img: ['snowfir_b'], sh: 24 },
  { c: 0, r: 25, w: 2, h: 2, img: ['snowbush'], sh: 26 },
  { c: 8, r: 25, w: 2, h: 2, img: ['icecliff', 'icerocks', 'icecliff'], wall: true, sh: 34 },
  { c: 10, r: 25, w: 2, h: 2, img: ['snowrock'], sh: 28 },
  { c: 6, r: 21, w: 1, h: 1, img: ['crys'], sh: 14, glow: 0x9fe8ff },
  { c: 6, r: 24, w: 1, h: 1, img: ['snowstone'], sh: 14 },
  { c: 14, r: 8, w: 1, h: 1, img: ['sign'], sh: 12 },
];
// 32차 지하: 갱도 = 폐광 바위 + 버팀목·부서진 수레·등불, 묘지 = 성벽 + 석관·뼈 무더기·촛대
const SHAFT = [
  { c: 12, r: 10, w: 2, h: 2, img: ['crag', 'cliff', 'crag'], wall: true, sh: 34 },
  { c: 12, r: 10, w: 2, h: 2, img: ['oldcart', 'cave_rock'], sh: 30 },
  { c: 0, r: 28, w: 2, h: 2, img: ['beam'], sh: 30 },
  { c: 17, r: 9, w: 1, h: 1, img: ['cave_stone'], sh: 14 },
  { c: 8, r: 12, w: 1, h: 1, img: ['crys'], sh: 14, glow: 0x58c8ff },
  { c: 8, r: 13, w: 1, h: 1, img: ['lamp'], sh: 10, glow: 0xffa850 },
];
const CRYPT = [
  { c: 12, r: 10, w: 2, h: 2, img: ['wall0', 'wall1', 'wall0', 'wall2', 'wall0', 'wall3', 'wall0'], top: ['wall_top0', 'wall_top1'], wall: true, sh: 34 },
  { c: 12, r: 10, w: 2, h: 2, img: ['coffin'], sh: 34 },
  { c: 17, r: 9, w: 1, h: 1, img: ['bones', 'tomb'], sh: 16 },
  { c: 8, r: 13, w: 1, h: 1, img: ['candle'], sh: 12, glow: 0xffb060 },
];
// 33차 바깥 두 구역: 호숫가 = 버드나무·갈대·이끼 바위·나룻배·연잎, 골짜기 = 큰 버섯 숲·빛나는 버섯
const LAKE = [
  { c: 0, r: 10, w: 2, h: 2, img: ['willow'], sh: 34 },
  { c: 6, r: 10, w: 2, h: 2, img: ['pine', 'oak', 'pine'], sh: 24, jit: 1 },
  { c: 12, r: 10, w: 2, h: 2, img: ['mossrock'], sh: 34 },
  { c: 0, r: 28, w: 2, h: 2, img: ['boat'], sh: 34 },
  { c: 0, r: 6, w: 1, h: 1, img: ['reeds'], sh: 14 },
  { c: 17, r: 9, w: 1, h: 1, img: ['stone'], sh: 18 },
  { c: 8, r: 12, w: 1, h: 1, img: ['lily'] },
];
const GLEN = [
  { c: 6, r: 10, w: 2, h: 2, img: ['mushtree', 'mushtree_b', 'mushtree'], sh: 26, jit: 1 },
  { c: 12, r: 10, w: 2, h: 2, img: ['crag', 'cliff', 'crag'], wall: true, sh: 34 },
  { c: 12, r: 10, w: 2, h: 2, img: ['mossrock'], sh: 34 },
  { c: 0, r: 28, w: 2, h: 2, img: ['mosslog'], sh: 34 },
  { c: 0, r: 6, w: 1, h: 1, img: ['fern', 'mush'], sh: 14 },
  { c: 17, r: 9, w: 1, h: 1, img: ['mush'], sh: 12 },
  { c: 8, r: 12, w: 1, h: 1, img: ['glowcap'], sh: 14, glow: 0x50f0e0 },
  { c: 8, r: 13, w: 1, h: 1, img: ['glowcap_p'], sh: 14, glow: 0xff80d0 },
];
// 34차 얼음 동굴: 얼음벽·빛나는 큰 수정·얼음에 갇힌 기사·얼음 가시
const ICECAVE = [
  { c: 12, r: 10, w: 2, h: 2, img: ['icecliff', 'icecliff', 'icewall', 'icecliff', 'icewall_b'], wall: true, sh: 34 },
  { c: 12, r: 10, w: 2, h: 2, img: ['iceboulder'], sh: 30 },
  { c: 0, r: 10, w: 2, h: 2, img: ['bigcrys'], sh: 34, glow: 0x70e8ff },
  { c: 0, r: 28, w: 2, h: 2, img: ['iceknight', 'bigcrys_b'], sh: 28, glow: 0x4a90c0 },
  { c: 0, r: 6, w: 1, h: 1, img: ['icespike'], sh: 16 },
  { c: 17, r: 9, w: 1, h: 1, img: ['snowstone', 'icespike', 'snowstone'], sh: 14 },
  { c: 8, r: 12, w: 1, h: 1, img: ['crys'], sh: 14, glow: 0x9fe8ff },
  { c: 8, r: 13, w: 1, h: 1, img: ['crys_v'], sh: 14, glow: 0xb890ff },
];
// 36차 불타는 협곡: 현무암 벽·불 수정·작은 분화구·불탄 나무·용의 머리뼈
const CANYON = [
  { c: 12, r: 10, w: 2, h: 2, img: ['lavacliff', 'basalt', 'lavacliff_b', 'basalt', 'lavacliff'], wall: true, sh: 34 },
  { c: 12, r: 10, w: 2, h: 2, img: ['lavaboulder'], sh: 30 },
  { c: 0, r: 10, w: 2, h: 2, img: ['firecrys', 'vent'], sh: 32, glow: 0xff7a28 },
  { c: 0, r: 28, w: 2, h: 2, img: ['burnttree', 'burnttree', 'dragonskull'], sh: 26 },
  { c: 0, r: 6, w: 1, h: 1, img: ['lavaspike'], sh: 16 },
  { c: 17, r: 9, w: 1, h: 1, img: ['ashstone', 'lavaspike', 'ashstone'], sh: 14 },
  { c: 8, r: 12, w: 1, h: 1, img: ['crys_f'], sh: 14, glow: 0xffb040 },
  { c: 8, r: 13, w: 1, h: 1, img: ['crys_r'], sh: 14, glow: 0xff5030 },
];
// jit: 줄지은 나무·큰 버섯이 바둑판처럼 보이지 않게 그림만 몇 점 비켜 세움(막힌 칸은 그대로)
// 땅 무리: 같은 무리끼리만 이웃 칸을 이어 봄. hi = 이음 그림에서 켜지는 땅, wall = 막힌 바위 사이를 메우는 색, dim = 숲 어둠을 입힘, spot = 밝기 얼룩(어두운 것·밝은 것)
const LANDS = {
  green: { src: 'ground', wall: '#26222b', dim: true, spot: ['12,44,40', '255,244,170'], shadow: 'rgba(10,28,18,.34)' },
  mine: { src: 'cave_ground', hi: 's', wall: '#26222b', spot: ['14,10,30', '255,196,130'], shadow: 'rgba(10,28,18,.34)' },
  ruin: { src: 'ruin_ground', hi: 'b', wall: '#221e2c', spot: ['16,8,34', '150,190,200'], shadow: 'rgba(12,8,22,.4)' },
  frost: { src: 'frost_ground', hi: 'i', wall: '#3a6188', spot: ['92,140,190', '255,255,255'], shadow: 'rgba(40,70,110,.3)' },
  shaft: { src: 'shaft_ground', hi: 'k', wall: '#26222b', spot: ['14,8,16', '255,170,90'], shadow: 'rgba(14,8,10,.4)' },
  crypt: { src: 'crypt_ground', hi: 'l', wall: '#1c2230', spot: ['6,10,24', '120,200,190'], shadow: 'rgba(6,10,18,.42)' },
  lake: { src: 'lake_ground', wall: '#26222b', spot: ['20,60,50', '255,240,150'], shadow: 'rgba(16,40,24,.34)' },
  glen: { src: 'glen_ground', hi: 'm', wall: '#1d2a30', spot: ['6,16,34', '90,230,220'], shadow: 'rgba(4,14,22,.42)' },
  icecave: { src: 'icecave_ground', hi: 'j', water: 'icecave_water', wall: '#1b2c4a', spot: ['8,18,46', '150,220,255'], shadow: 'rgba(8,18,40,.42)' }, // 34차: water = 물가는 다른 이음 그림을 덧그림
  canyon: { src: 'canyon_ground', hi: 'v', water: 'canyon_lava', wall: '#1c1418', spot: ['20,6,8', '255,120,40'], shadow: 'rgba(14,4,6,.45)' }, // 36차
};
LANDS.lair = { ...LANDS.canyon }; // 38차 고룡의 둥지(같은 땅·용암 그림, 이음은 따로)
const FIERY = new Set(['canyon', 'lair']);
// 지역: 한 지역의 그림이 하나라도 없으면 그 지역만 예전 타일
export const ZONES = [
  { id: 'town', land: 'green', x0: 0, x1: LOOK_W, objs: OBJS, extra: ['ground', 'decal'] },
  { id: 'forest', land: 'green', x0: LOOK_W, x1: 140, objs: FOREST, extra: ['ground', 'decal30'] },
  { id: 'mine', land: 'mine', x0: 140, x1: 204, objs: MINE, extra: ['cave_ground', 'decal30'] },
  { id: 'ruin', land: 'ruin', x0: 204, x1: 264, objs: RUIN, extra: ['ruin_ground', 'decal31'] },
  { id: 'frost', land: 'frost', x0: 264, x1: 324, objs: FROST, extra: ['frost_ground', 'decal31'] },
  { id: 'shaft', land: 'shaft', x0: 140, x1: 204, y0: 44, y1: 88, objs: SHAFT, extra: ['shaft_ground', 'decal30'] }, // 32차 지하
  { id: 'crypt', land: 'crypt', x0: 204, x1: 264, y0: 44, y1: 88, objs: CRYPT, extra: ['crypt_ground', 'decal31'] },
  { id: 'lake', land: 'lake', x0: 24, x1: 84, y0: 44, y1: 88, objs: LAKE, extra: ['lake_ground', 'decal'] }, // 33차
  { id: 'glen', land: 'glen', x0: 84, x1: 140, y0: 44, y1: 88, objs: GLEN, extra: ['glen_ground', 'decal30'] },
  { id: 'icecave', land: 'icecave', x0: 264, x1: 324, y0: 44, y1: 88, objs: ICECAVE, extra: ['icecave_ground', 'decal31', 'icecave_water'] }, // 34차
  { id: 'canyon', land: 'canyon', x0: 324, x1: 384, y0: 44, y1: 88, objs: CANYON, extra: ['canyon_ground', 'decal30', 'canyon_lava'] }, // 36차
  { id: 'lair', land: 'lair', x0: 324, x1: 384, objs: CANYON, extra: ['canyon_ground', 'decal30', 'canyon_lava'] }, // 38차
].map((z) => ({ y0: 0, y1: 44, ...z }));
// 40차 망각의 탑: 층마다 빛깔이 다른 성터 돌(도구/그림40.py가 다시 칠한 tw1~6). 돌문양은 같아도 색·수정 빛으로 층을 알아봄
const TW_LOOK = [ // [벽 메움, 어두운 얼룩, 밝은 얼룩, 수정 그림 둘, 빛]
  ['#1c1c22', '14,12,18', '255,220,170', 'candle', 'brazier', 0xffb060], ['#0c1a30', '6,14,40', '120,210,255', 'crys', 'crys', 0x58c8ff], ['#1c1030', '18,8,40', '220,150,255', 'crys_v', 'crys_p', 0xb870ff],
  ['#240a0e', '30,4,8', '255,120,90', 'crys_r', 'crys_f', 0xff5030], ['#2a1a08', '40,20,6', '255,230,140', 'candle', 'crys_f', 0xffc850], ['#0a0812', '4,2,10', '190,120,255', 'crys_p', 'crys_v', 0xa050ff]];
for (const [i, [wall, lo, hi, a, b, glow]] of TW_LOOK.entries()) {
  const n = i + 1, p = `tw${n}_`;
  LANDS[`tower${n}`] = { src: `${p}ground`, hi: 'b', wall, spot: [lo, hi], shadow: 'rgba(4,2,8,.45)' };
  ZONES.push({ id: `tower${n}`, land: `tower${n}`, x0: 384 + (i % 3) * 40, x1: 424 + (i % 3) * 40, y0: i < 3 ? 44 : 0, y1: i < 3 ? 88 : 44, extra: [`${p}ground`, 'decal31'], objs: [
    { c: 12, r: 10, w: 2, h: 2, img: ['wall0', 'wall1', 'wall0', 'wall2', 'wall0', 'wall3', 'wall0'].map((k) => p + k), top: [`${p}wall_top0`, `${p}wall_top1`], wall: true, sh: 34 },
    { c: 12, r: 10, w: 2, h: 2, img: [`${p}rubble`], sh: 32 },
    { c: 0, r: 28, w: 2, h: 2, img: ['coffin', `${p}rubble`], sh: 32 },
    { c: 17, r: 9, w: 1, h: 1, img: ['bones', 'tomb'], sh: 16 },
    { c: 8, r: 12, w: 1, h: 1, img: [a], sh: 14, glow },
    { c: 8, r: 13, w: 1, h: 1, img: [b], sh: 14, glow },
  ] });
}
export const LOOK_END = 504;
for (const z of ZONES) z.imgs = [...z.extra, ...new Set(z.objs.flatMap((o) => [...o.img, ...(o.top ?? [])]))];
// 물을 건너는 나무다리: 숲 개울 하나, 33차 호수 둘(LAKE_BRIDGES). x0·x1은 양쪽 땅까지 1칸씩 걸침, 그 안쪽이 물 칸
export const BRIDGES = { forest: [{ x0: 109, x1: 113, y0: 19, y1: 25 }], lake: LAKE_BRIDGES.map((b) => ({ ...b, x0: b.x0 - 1, x1: b.x1 + 1 })), icecave: ICE_BRIDGES.map((b) => ({ ...b, x0: b.x0 - 1, x1: b.x1 + 1, ice: true })), canyon: LAVA_BRIDGES.map((b) => ({ ...b, x0: b.x0 - 1, x1: b.x1 + 1, stone: true })), lair: LAIR_BRIDGES.map((b) => ({ ...b, x0: b.x0 - 1, x1: b.x1 + 1, stone: true })) };
const inBridge = (x, y) => (y < 44 ? (x < 324 ? BRIDGES.forest : BRIDGES.lair) : x < 264 ? BRIDGES.lake : x < 324 ? BRIDGES.icecave : BRIDGES.canyon).some((b) => x > b.x0 && x < b.x1 - 1 && y >= b.y0 && y < b.y1);

// 몬스터: 48×48 한 줄 — 0·1 서기, 2~7 걷기, 8~13 공격, 14~21 쓰러짐. top = 발에서 머리까지
export const MON_ART = { jelly: { top: 23 }, mouse: { top: 17 }, hopfrog: { top: 24 }, goblin: { top: 27 },
  raccoon: { top: 24 }, vine: { top: 24 }, nightwing: { top: 31 }, crab: { top: 25 }, ember: { top: 28 }, stalker: { top: 28 }, // 30차
  wisp: { top: 30 }, skull: { top: 34 }, warden: { top: 31 }, eye: { top: 31 }, frostjelly: { top: 23 }, icesprite: { top: 30 }, frostbeetle: { top: 22 }, blizzsnake: { top: 28 }, // 31차
  minecart: { top: 30 }, molefiend: { top: 37 }, bonesoldier: { top: 35 }, gravekeeper: { top: 40 }, // 32차
  reedturtle: { top: 28 }, bladefly: { top: 31 }, capling: { top: 30 }, sporemoth: { top: 35 }, // 33차
  frostling: { top: 38 }, icegolem: { top: 39 }, // 34차
  lavahound: { top: 34 }, scalelancer: { top: 38 }, lavagiant: { top: 41 }, // 36차
  tw1a: { top: 35 }, tw1b: { top: 34 }, tw2a: { top: 28 }, tw2b: { top: 38 }, tw3a: { top: 31 }, tw3b: { top: 40 }, tw4a: { top: 28 }, tw4b: { top: 37 }, tw5a: { top: 34 }, tw5b: { top: 39 }, // 40차 탑(다시 칠한 그림)
  tw1g: { top: 59, size: 72 }, tw2g: { top: 57, size: 72 }, tw3g: { top: 47, size: 72 }, tw4g: { top: 62, size: 72 }, tw5g: { top: 53, size: 72 } }; // 수호자(1.5배)
// 보스: 정사각 칸(size) 한 줄 — 0·1 서기, 2~7 걷기, 8~13 주먹, 14~21 땅 울림, 22~29 쓰러짐
export const BOSS_ART = { boss: { top: 57, size: 96, origin: 87 / 96, die: [22, 29], rate: 9, hold: 1700 },
  lich: { top: 70, size: 96, origin: 87 / 96, die: [22, 29], rate: 9, hold: 1700, body: 34 }, drake: { top: 75, size: 112, origin: 101 / 112, die: [22, 29], rate: 9, hold: 1700, body: 36 },
  wyrm: { top: 112, size: 168, origin: 152 / 168, die: [22, 29], rate: 8, hold: 2200, body: 54 },
  lord: { top: 105, size: 144, origin: 131 / 144, die: [22, 29], rate: 8, hold: 2200, body: 46 } }; // 40차(기사왕 그림을 어둡게 칠하고 1.5배) · 38차(서리 용 그림을 용암빛으로 칠하고 1.5배)
export const MON_ORIGIN = 42 / 48;
const ATK_MS = 420, HURT_MS = 200;
// 지금 자세의 칸 번호. now·atkAt·hurtAt = 게임 시계(ms)
export function monPose({ now, atkAt = -1e9, hurtAt = -1e9, moving = false, seed = 0, slamAt = -1e9, warn = 1100 }) {
  const a = now - atkAt, h = now - hurtAt, s = now - slamAt;
  if (s >= 0 && s < warn + 300) return s < warn ? 8 + Math.min(1, Math.floor((s * 4) / warn)) : 11 + Math.min(2, Math.floor((s - warn) / 100)); // 42차 수호자 큰 공격: 몸을 뺐다가 내려침
  if (a >= 0 && a < ATK_MS && !(h >= 0 && h < a)) return 8 + Math.min(5, Math.floor((a * 6) / ATK_MS));
  if (h >= 0 && h < HURT_MS) return 15;
  if (moving) return 2 + (Math.floor((now + seed) / 100) % 6);
  return Math.floor((now + seed) / 480) % 2;
}

// 보스 자세. 땅 울림은 warn(ms) 동안 주먹을 들고 있다가 판정 순간(slamAt + warn)부터 내려친 칸을 보여 준다
const BOSS_ATK_MS = 520, SLAM_AFTER = 480;
export function bossPose({ now, atkAt = -1e9, slamAt = -1e9, warn = 1000, moving = false, breath = false }) {
  const s = now - slamAt, a = now - atkAt;
  if (breath && s >= 0 && s < warn + SLAM_AFTER) return s < warn ? (s < warn * 0.5 ? 8 : 9) : 11; // 38차 숨결: 몸을 뒤로 뺐다가 입을 벌리고 내밂
  if (s >= 0 && s < warn + SLAM_AFTER) {
    if (s >= warn) return s < warn + 90 ? 20 : 21;
    if (s < warn * 0.32) return s < warn * 0.14 ? 14 : 15;
    return s >= warn * 0.93 ? 19 : 16 + (Math.floor(s / 90) % 3);
  }
  if (a >= 0 && a < BOSS_ATK_MS) return 8 + [0, 1, 2, 3, 4, 5][Math.min(5, Math.floor((a * 6) / BOSS_ATK_MS))];
  if (moving) return 2 + (Math.floor(now / 130) % 6);
  return Math.floor(now / 560) % 2;
}

export const IMG_KEYS = [...new Set([...ZONES.flatMap((z) => z.imgs), ...Object.values(TENTS), 'shadow', 'stair_down', 'stair_up', 'steps_down', 'steps_up', 'icestep_down', 'icestep_up', 'lavastep_down', 'lavastep_up', 'chest', 'chest_open'])];
const hash = (x, y) => (Math.imul(x + 1, 73856093) ^ Math.imul(y + 1, 19349663)) >>> 0;

// 땅 종류: g 풀 · d 흙 · p 돌바닥 · w 물 | 폐광 c 흙바닥 · s 돌바닥 | 성터 r 마른 흙 · b 성 돌바닥 | 서리 n 눈 · i 얼음 바닥. 마을 돌바닥 둘레 1칸은 그림만 흙(이음 그림이 돌↔흙이라)
const zoneAt = (x, y) => ZONES.find((z) => x >= z.x0 && x < z.x1 && y >= z.y0 && y < z.y1);
export function groundKinds(wmap, w = LOOK_W) {
  const H = wmap.ground.length;
  const raw = (x, y) => {
    const v = wmap.ground[y][x];
    if (y >= 44 && x < 84) return v === WATER ? 'w' : v === ROAD ? 'd' : 'g'; // 33차 호숫가
    if (y >= 44 && x < 140) return hash(x >> 2, (y + (x >> 2)) >> 2) % 9 < 3 || (hash(x >> 1, y >> 1) % 13 === 0) ? 'm' : 'o'; // 33차 골짜기: m 보랏빛 이끼 · o 흙
    if (x >= 384) return hash(x >> 2, (y + (x >> 3)) >> 2) % 9 < 4 || (y % 44 > 18 && y % 44 < 26 && hash(x, y) % 5) ? 'b' : 'r'; // 40차 탑: b 돌판 · r 닳은 바닥
    if (x >= 324) { // 38차 위층 고룡의 둥지도 같은 땅 · 36차 협곡: w 용암 · v 붉은 땅(용암가 2칸은 재) · a 재
      if (v === WATER) return 'w';
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (wmap.ground[y + j]?.[x + i] === WATER) return 'a';
      return Math.sin(x * 0.36 + Math.sin(y * 0.29) * 2.1) + Math.sin(y * 0.47 + Math.sin(x * 0.23 + 1) * 1.8) > 0.35 ? 'v' : 'a';
    }
    if (y >= 44 && x >= 264) { // 34차 얼음 동굴: w 언 호수 · j 얼음 바닥(물가 3칸은 바위) · q 바위
      if (v === WATER) return 'w';
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (wmap.ground[y + j]?.[x + i] === WATER) return 'q';
      return Math.sin(x * 0.42 + Math.sin(y * 0.31) * 1.9) + Math.sin(y * 0.55 + Math.sin(x * 0.27 + 2) * 1.7) > 0.75 ? 'j' : 'q'; // 둥글둥글한 얼음판
    }
    if (y >= 44) { // 32차 지하: 갱도 k 나무판 길 · c 흙, 묘지 l 돌판 · e 흙(지하 밖은 그리지 않음)
      if (x < 204) return (y >= 64 && y < 68 && !((y === 64 || y === 67) && hash(x, y) % 6 === 0)) || (x >= 148 && x < 154 && y >= 46 && y < 64) || (x >= 176 && x < 182 && y >= 68 && y < 86) || hash(x >> 2, (y + (x >> 3)) >> 2) % 9 < 1 ? 'k' : 'c';
      return hash(x >> 2, (y + (x >> 2)) >> 2) % 9 < 3 && !(y >= 64 && y < 68) ? 'e' : 'l';
    }
    if (x >= 264) return (x < 272 && y >= 34 && y < 38) || (x >= 308 && x < 322 && y >= 14 && y < 30 && (x >= 310 || (y >= 20 && y < 24))) ? 'i' : 'n';
    if (x >= 204) { // 굴 출구·가운데 길·서리로 가는 굴·기사왕의 방은 돌바닥, 그 밖은 흙에 돌바닥이 덩어리로 남음
      const road = y >= 20 && y < 24 && !((y === 20 || y === 23) && hash(x, y) % 4 === 0), cave = (x < 212 && y >= 6 && y < 10) || (x >= 246 && y >= 34 && y < 38);
      return road || cave || (x >= 250 && x < 262 && y >= 14 && y < 30) || hash(x >> 2, (y + (x >> 3)) >> 2) % 9 < 2 ? 'b' : 'r';
    }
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
      if (k === 'g' && x < LOOK_W && y < 44) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (y + j >= 0 && y + j < H && x + i >= 0 && x + i < w && raw(x + i, y + j) === 'p') k = 'd';
      out[y].push(k);
    }
  }
  return out;
}

// 물건 찾기: 묶음의 모든 칸이 맞을 때만(하나라도 다르면 예전 타일 그대로). used = 새 그림이 대신하는 칸
export function findObjects(wmap, zone = ZONES[0]) {
  const H = zone.y1, objs = [], used = new Set(), key = (x, y) => y * 1000 + x;
  const at = (x, y) => (wmap.deco[y][x] >= 0 ? wmap.deco[y][x] : wmap.over[y][x]);
  for (let y = zone.y0; y < H; y++) for (let x = zone.x0; x < zone.x1; x++) for (const o of zone.objs) {
    if (at(x, y) !== t(o.c, o.r) || used.has(key(x, y)) || x + o.w > zone.x1 || y + o.h > H) continue;
    let ok = true;
    for (let j = 0; j < o.h && ok; j++) for (let i = 0; i < o.w; i++) if (at(x + i, y + j) !== t(o.c + i, o.r + j) || (o.wall && !(wmap.deco[y + j][x + i] >= 0 && wmap.solid[y + j][x + i]))) { ok = false; break; }
    if (!ok) continue;
    for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) used.add(key(x + i, y + j));
    const n = hash(x, y);
    objs.push({ img: o.house ? o.img[y < 20 ? 0 : 1] : o.img[n % o.img.length], x: (x + o.w / 2) * 16 + (o.jit ? ((n >>> 6) % 11) - 5 : 0), y: (y + o.h) * 16 - (o.house ? 0 : 2) - (o.jit ? (n >>> 11) % 9 : 0), top: o.top?.[n % o.top.length], flip: !o.house && o.img[0] !== 'sign' && (n >>> 4) % 2 === 1, sh: o.sh, wall: !!o.wall, glow: o.glow });
  }
  const walls = new Set(objs.filter((o) => o.wall).map((o) => `${o.x},${o.y}`));
  for (const o of objs) if (o.top && walls.has(`${o.x},${o.y + 32}`)) o.img = o.top; // 성벽 덩어리의 안쪽은 윗면만
  return { objs, used };
}

export function preloadLook(scene) {
  for (const k of IMG_KEYS) scene.load.image(`lk_${k}`, `assets/look/${k}.png`);
  for (const [id, a] of Object.entries(MON_ART)) scene.load.spritesheet(`lk_mon_${id}`, `assets/look/mon_${id}.png`, { frameWidth: a.size ?? 48, frameHeight: a.size ?? 48 });
  for (const [id, a] of Object.entries(BOSS_ART)) scene.load.spritesheet(`lk_mon_${id}`, `assets/look/mon_${id}.png`, { frameWidth: a.size, frameHeight: a.size });
  for (const id of Object.keys(TENTS)) scene.load.spritesheet(`lk_npc_${id}`, `assets/look/npc_${id}.png`, { frameWidth: 32, frameHeight: 36 });
}
export const hasImg = (scene, k) => scene.textures.exists(`lk_${k}`);

// 숲으로 갈수록 어둑하게: 들판 x76부터 서서히 → 숲 전체 → 폐광 입구에서 더 어둡게(지역 그림 이음매가 보이지 않게 지도 좌표로 계산)
export const shadeAt = (x) => (x < 76 ? 0 : x < 92 ? ((x - 76) / 16) * 0.4 : x < 134 ? 0.4 : Math.min(0.56, 0.4 + ((x - 134) / 6) * 0.16));

// 지역마다 땅을 캔버스 한 장으로 미리 그리고 물건을 세운다. 돌려주는 used 칸과 fresh(x) 지역의 바닥은 예전 타일을 그리지 않는다. 하나도 못 그리면 null
export function buildLook(scene, wmap) {
  const kinds = groundKinds(wmap, LOOK_END), used = new Set(), done = new Set(), tall = [], props = [], glows = [], lava = [];
  for (const z of ZONES) {
    if (!z.imgs.every((k) => hasImg(scene, k))) continue;
    const r = findObjects(wmap, z);
    if (!paintZone(scene, wmap, z, kinds, r)) continue;
    done.add(z.id);
    for (const u of r.used) used.add(u);
    for (const o of r.objs) {
      const im = scene.add.image(o.x, o.y, `lk_${o.img}`).setOrigin(0.5, 1).setFlipX(o.flip).setDepth(10 + o.y / 1000);
      props.push(im); if ((z.id === 'icecave' || z.id === 'frost' || z.id.startsWith('tower')) && o.x + im.width / 2 > z.x1 * 16) im.setCrop(0, 0, im.width / 2 + z.x1 * 16 - o.x, im.height); // 36차: 동굴 끝 얼음이 옆 협곡 화면으로 삐져나오지 않게
      if (im.height > 34 && !o.wall) tall.push(im); // 기사가 뒤에 있으면 비쳐 보일 것(나무·집)
      if (o.glow && glowTexture(scene)) { const g = scene.add.image(o.x, o.y - 9, 'lk_glow').setTint(o.glow).setBlendMode('ADD').setAlpha(0.42).setDepth(976); props.push(g); glows.push(g); }
    }
  }
  if (glowTexture(scene)) for (let y = 1; y < 88; y += y === 43 ? 2 : 3) for (let x = 325; x < 384; x += 3) if (kinds[y][x] === 'w' && done.has(y < 44 ? 'lair' : 'canyon')) { // 36차 용암이 뿜는 빛(천천히 숨쉼)
    const g = scene.add.image(x * 16 + 8, y * 16 + 8, 'lk_glow').setTint(0xff6a1c).setBlendMode('ADD').setScale(1.7).setAlpha(0.26).setDepth(976); g.beat = hash(x, y) % 628 / 100; props.push(g); glows.push(g); lava.push(g);
  }
  return done.size ? { used, tall, props, glows, lava, zones: done, fresh: (x, y) => done.has(zoneAt(x, y)?.id), viewX: null } : null;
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
  const Y0 = z.y0, H = z.y1, W = z.x1 - z.x0, S = 16, id = `lk_land_${z.id}`, mine = z.id === 'mine' || z.id === 'shaft', L = LANDS[z.land], same = ZONES.filter((v) => v.land === z.land);
  if (scene.textures.exists(id)) scene.textures.remove(id);
  const tex = scene.textures.createCanvas(id, W * S, (H - Y0) * S);
  if (!tex) return false;
  const img = (k) => scene.textures.get(`lk_${k}`).getSourceImage();
  const c = tex.getContext(), src = img(L.src), dec = img(z.extra[1]);
  c.imageSmoothingEnabled = false; c.save(); c.translate(-z.x0 * S, -Y0 * S); // 아래는 모두 지도 좌표
  // 같은 땅 무리(마을·들판 ↔ 숲)는 이웃까지 이어서 보고, 그림 종류가 다른 지역은 자기 끝 칸을 늘려 봄
  const lo = same[0].x0, hi = same.at(-1).x1;
  const K = (x, y) => kinds[Math.max(Y0, Math.min(H - 1, y))][Math.max(lo, Math.min(hi - 1, x))];
  // 반 칸 어긋난 격자: 한 장이 네 칸의 가운데를 잇는다. 지도 끝은 끝 칸을 늘려 봄
  for (let y = Y0; y <= H; y++) for (let x = z.x0; x <= z.x1; x++) {
    const q = [K(x - 1, y - 1), K(x, y - 1), K(x - 1, y), K(x, y)];
    const m = (f) => q.reduce((s, k, i) => s + (f(k) ? 1 << i : 0), 0);
    const row = L.hi ? 0 : q.includes('w') ? 2 : q.includes('p') ? 1 : 0;
    const mask = L.hi ? m((k) => k === L.hi) : row === 2 ? m((k) => k !== 'w') : row === 1 ? m((k) => k === 'p') : m((k) => k === 'g');
    c.drawImage(src, mask * S, row * S, S, S, x * S - 8, y * S - 8, S, S);
  }
  if (L.water) for (let y = Y0; y <= H; y++) for (let x = z.x0; x <= z.x1; x++) { // 물가: 땅 위에 물 이음 그림을 덮어 그림
    const q = [K(x - 1, y - 1), K(x, y - 1), K(x - 1, y), K(x, y)];
    if (q.includes('w')) c.drawImage(img(L.water), q.reduce((s, k, i) => s + (k !== 'w' ? 1 << i : 0), 0) * S, 0, S, S, x * S - 8, y * S - 8, S, S);
  }
  if (FIERY.has(z.id)) for (let y = Y0; y < H; y++) for (let x = z.x0; x < z.x1; x++) { // 36차: 용암 위에 식어 굳은 껍질과 밝은 웅덩이를 얹어 무늬가 되풀이돼 보이지 않게
    const n = hash(x * 3 + 1, y * 5 + 2); if (n % 100 > 34 || K(x, y) !== 'w' || K(x - 1, y) !== 'w' || K(x + 1, y) !== 'w' || K(x, y - 1) !== 'w' || K(x, y + 1) !== 'w') continue;
    const hot = n % 3 === 0, rx = 4 + ((n >>> 5) % 6), ry = 3 + ((n >>> 9) % 4), cx = x * S + 8 + ((n >>> 12) % 7) - 3, cy = y * S + 8 + ((n >>> 15) % 7) - 3;
    for (const [g, col] of hot ? [[1, '#ffb52e'], [0, '#ffe36a']] : [[1, '#c42f0c'], [0, '#5e1a12'], [-2, '#43131a']]) { c.fillStyle = col; for (let v = -ry - 1; v <= ry + 1; v++) { const t = 1 - (v / (ry + g + 0.5)) ** 2; if (t <= 0) continue; const w = Math.round((rx + g) * Math.sqrt(t) + (hash(v + 40, n % 997) % 3) - 1); if (w > 0) c.fillRect(cx - w, cy + v, w * 2, 1); } }
  }
  // 작은 장식(예전 꽃 자리 + 빈 땅에 드문드문)
  for (let y = Y0; y < H; y++) for (let x = z.x0; x < z.x1; x++) {
    if (used.has(y * 1000 + x) || wmap.solid[y][x] || inBridge(x, y)) continue;
    const n = hash(x, y), flower = FLOWERS.indexOf(wmap.deco[y][x]), k = K(x, y);
    const grass = k === 'g' && K(x + 1, y) === 'g' && K(x, y + 1) === 'g';
    let d = -1;
    if (z.id === 'town' || z.id === 'lake') d = flower >= 0 ? (n >>> 3) % 4 : grass && n % 100 < 11 ? 4 + ((n >>> 8) % 3) : k === 'd' && n % 100 < 6 ? 7 : -1;
    else if (mine) d = n % 100 < 13 ? 6 + [0, 1, 2, 0, 1, 2, 3][(n >>> 8) % 7] : -1;
    else if (z.id === 'ruin' || z.id === 'crypt' || z.id.startsWith('tower')) d = n % 100 < 12 ? (k === 'b' || k === 'l' ? [2, 4, 4, 0, 2][(n >>> 8) % 5] : [3, 2, 3, 0, 3, 1, 2][(n >>> 8) % 7]) : -1;
    else if (FIERY.has(z.id)) d = -1; // 36차: 풀·꽃 장식 없음
    else if (z.id === 'icecave') d = k === 'j' && n % 100 < 10 ? [5, 7, 8][(n >>> 8) % 3] : -1; // 34차
    else if (z.id === 'frost') d = n % 100 < 15 && k === 'n' ? [5, 6, 5, 7, 5, 8][(n >>> 8) % 6] : -1;
    else d = grass && n % 100 < 26 ? [0, 1, 5, 2, 0, 1, 5, 3, 4, 2][(n >>> 8) % 10] : k === 'd' && n % 100 < 9 ? 2 : -1;
    if (d >= 0) c.drawImage(dec, d * S, 0, S, S, x * S, y * S, S, S);
  }
  for (const b of BRIDGES[z.id] ?? []) paintBridge(c, b);
  // 넓은 밝기 얼룩(땅이 한 가지 색으로 밋밋하지 않게)
  for (const v of same) for (let i = 0; i < 46; i++) { // 옆 지역의 얼룩도 넘어온 만큼 그림(이음매가 보이지 않게)
    const n = hash(i * 7 + v.x0, i * 13), x = v.x0 * S + (n % ((v.x1 - v.x0) * S)), y = Y0 * S + ((n >>> 7) % ((H - Y0) * S)), r = 50 + (n % 70), g = c.createRadialGradient(x, y, 4, x, y, r);
    const col = L.spot[i % 2 ? 0 : 1], a = i % 2 ? 0.16 : 0.1;
    g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // 암벽 자리는 바위 사이가 땅으로 보이지 않게 어두운 돌색으로 채움 + 물건 그림자
  const walls = new Set(objs.filter((o) => o.wall).map((o) => `${o.x},${o.y}`)), side = (o, d) => (walls.has(`${o.x + d},${o.y}`) || o.x + d < z.x0 * S || o.x + d > z.x1 * S ? 16 : 8); // 지역 끝에 붙은 벽은 끝까지 메움
  c.fillStyle = L.wall; for (const o of objs) if (o.wall) c.fillRect(o.x - side(o, -32), o.y - 30, side(o, -32) + side(o, 32), walls.has(`${o.x},${o.y + 32}`) ? 32 : 22);
  c.fillStyle = L.shadow;
  for (const o of objs) if (o.sh && !o.wall) { c.beginPath(); c.ellipse(Math.round(o.x) + 3, o.y - 2, o.sh / 2 + 3, o.sh / 5 + 1, 0, 0, Math.PI * 2); c.fill(); }
  if (L.dim) for (let x = z.x0; x < z.x1; x++) for (let h = 0; h < 2; h++) { const a = shadeAt(x + h / 2); if (a > 0) { c.fillStyle = `rgba(16,44,36,${a.toFixed(3)})`; c.fillRect(x * S + h * 8, 0, 8, H * S); } }
  if (z.id === 'forest') for (let y = 0; y < H * 2; y++) { // 폐광 가까이는 풀이 마르고 동굴 흙빛으로(줄마다 길이를 달리해 울퉁불퉁하게)
    const n = hash(y, 7) % 28, g = c.createLinearGradient(140 * S - 52 - n, 0, 140 * S, 0);
    g.addColorStop(0, 'rgba(112,92,84,0)'); g.addColorStop(0.55, 'rgba(112,92,84,.55)'); g.addColorStop(1, 'rgba(118,97,92,.97)'); c.fillStyle = g; c.fillRect(140 * S - 52 - n, y * 8, 52 + n, 8);
  }
  if (z.id === 'ruin') for (let y = 0; y < H * 2; y++) { // 폐광 쪽 끝은 굴 바닥 빛(굴 밖은 바위 그늘), 서리 쪽 끝은 얼음빛으로(줄마다 길이를 달리함)
    const n = hash(y, 11) % 26, a = c.createLinearGradient(204 * S, 0, 204 * S + 40 + n, 0), b = c.createLinearGradient(264 * S - 56 - n, 0, 264 * S, 0);
    const from = y >= 12 && y < 20 ? '111,107,138' : '38,34,43', to = y >= 68 && y < 76 ? '134,164,198' : '200,220,236';
    a.addColorStop(0, `rgba(${from},.75)`); a.addColorStop(1, `rgba(${from},0)`); c.fillStyle = a; c.fillRect(204 * S, y * 8, 40 + n, 8);
    b.addColorStop(0, `rgba(${to},0)`); b.addColorStop(1, `rgba(${to},.9)`); c.fillStyle = b; c.fillRect(264 * S - 56 - n, y * 8, 56 + n, 8);
  }
  if (z.id === 'crypt') for (let y = 128; y < 136; y++) { // 32차: 갱도에서 넘어오는 문턱은 흙이 쓸려 들어온 빛(줄마다 길이를 달리함)
    const n = hash(y, 17) % 34, g = c.createLinearGradient(204 * S, 0, 204 * S + 46 + n, 0);
    g.addColorStop(0, 'rgba(96,84,80,.95)'); g.addColorStop(0.5, 'rgba(96,84,80,.5)'); g.addColorStop(1, 'rgba(96,84,80,0)'); c.fillStyle = g; c.fillRect(204 * S, y * 8, 46 + n, 8);
  }
  if (z.id === 'glen' || z.id === 'lake') for (let y = Y0 * 2; y < H * 2; y++) { // 33차 두 구역의 이음매: 호숫가 쪽은 골짜기 흙빛으로 서서히, 골짜기 어귀(문)는 풀과 흙길이 조금 넘어 들어옴
    const n = hash(y, 19) % 30, door = y >= 128 && y < 136, path = y >= 130 && y < 136;
    if (z.id === 'lake') {
      const g = c.createLinearGradient(84 * S - 60 - n, 0, 84 * S, 0), t = path ? '140,120,84' : '31,72,71';
      g.addColorStop(0, `rgba(${t},0)`); g.addColorStop(1, `rgba(${t},.92)`); c.fillStyle = g; c.fillRect(84 * S - 60 - n, y * 8, 60 + n, 8);
    } else if (door) {
      const g = c.createLinearGradient(84 * S, 0, 84 * S + 60 + n, 0), t = path ? '140,120,84' : '31,72,71';
      g.addColorStop(0, `rgba(${t},.92)`); g.addColorStop(1, `rgba(${t},0)`); c.fillStyle = g; c.fillRect(84 * S, y * 8, 60 + n, 8);
    }
  }
  c.restore(); tex.refresh();
  scene.add.image(z.x0 * S, Y0 * S, id).setOrigin(0, 0).setDepth(0.5);
  return true;
}

function paintBridge(c, BRIDGE) {
  const x0 = BRIDGE.x0 * 16 + 4, x1 = BRIDGE.x1 * 16 - 4, y0 = BRIDGE.y0 * 16 - 2, y1 = BRIDGE.y1 * 16 + 2;
  if (BRIDGE.stone) { // 36차 돌다리: 모난 검은 돌을 두 줄로 쌓고 밑은 용암 빛으로 붉음
    c.fillStyle = 'rgba(40,6,4,.55)'; c.fillRect(x0, y1, x1 - x0, 6);
    c.fillStyle = '#1d1519'; c.fillRect(x0, y0, x1 - x0, y1 - y0);
    for (let x = x0, i = 0; x < x1; i++) { // 세로로 긴 판돌을 건너는 방향으로 이어 깔고, 판마다 가운데 이음 자리를 달리함
      const n = hash(x, y0), w = Math.min(12 + (n % 5), x1 - x), m = y0 + Math.round((y1 - y0) * (0.34 + ((n >>> 4) % 34) / 100));
      for (const [a, b, k] of [[y0, m, n >>> 9], [m, y1, n >>> 13]]) {
        c.fillStyle = ['#6b5a5c', '#75655f', '#5f5155', '#6f605f'][k % 4]; c.fillRect(x, a + 1, w - 1, b - a - 1); c.fillStyle = 'rgba(255,225,205,.16)'; c.fillRect(x, a + 1, w - 1, 1); c.fillRect(x, a + 1, 1, b - a - 1);
        c.fillStyle = 'rgba(24,14,18,.45)'; for (let t = 0; t < 4; t++) { const h = hash(x + t * 5, a + t * 11 + (k % 97)); c.fillRect(x + 2 + (h % Math.max(1, w - 5)), a + 3 + ((h >>> 6) % Math.max(1, b - a - 6)), 1 + (h >>> 12) % 3, 1); }
        if (k % 3 === 0) { c.fillStyle = 'rgba(255,120,40,.4)'; c.fillRect(x + 3 + (k % 4), b - 6, 1, 4); c.fillRect(x + 4 + (k % 4), b - 3, 2, 1); }
      }
      x += w;
    }
    for (const y of [y0 - 2, y1 - 2]) for (let x = x0 - 2, i = 0; x < x1; x += 13, i++) { // 난간은 띄엄띄엄 놓은 돌덩이
      const n = hash(x, y), h = 6 + (n % 2); c.fillStyle = '#1d1519'; c.fillRect(x, y - 2, 11, h + 2); c.fillStyle = '#86736f'; c.fillRect(x + 1, y - 2, 9, h - 1); c.fillStyle = '#b09a92'; c.fillRect(x + 2, y - 2, 7, 1); c.fillStyle = 'rgba(20,10,14,.35)'; c.fillRect(x + 1, y + h - 5, 9, 2);
    }
    c.fillStyle = 'rgba(255,110,30,.55)'; c.fillRect(x0 - 2, y1 + 5, x1 - x0 + 4, 2);
    return;
  }
  if (BRIDGE.ice) { // 34차 얼음 다리: 가장자리가 울퉁불퉁한 두꺼운 얼음판
    for (let x = x0; x < x1; x += 4) {
      const n = hash(x, 5), e = Math.max(0, 14 - Math.min(x - x0, x1 - 4 - x)), a = y0 + (n % 4) + e, b = y1 - ((n >>> 4) % 4) - e; // 양끝은 둥글게
      c.fillStyle = '#2b5f8c'; c.fillRect(x, b, 4, 7); c.fillStyle = 'rgba(6,20,40,.4)'; c.fillRect(x + 1, b + 7, 4, 3);
      c.fillStyle = ['#a9dcf2', '#b4e4f7', '#9fd4ee'][(n >>> 8) % 3]; c.fillRect(x, a, 4, b - a);
      c.fillStyle = '#ecfbff'; c.fillRect(x, a, 4, 2); c.fillStyle = '#6fb2d8'; c.fillRect(x, b - 2, 4, 2);
      if ((n >>> 12) % 3 === 0) { c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(x, a + 8 + ((n >>> 14) % 26), 4, 1); }
      if ((n >>> 18) % 4 === 0) { c.fillStyle = 'rgba(70,130,180,.6)'; c.fillRect(x + 1, a + 6 + ((n >>> 20) % 28), 1, 6); }
    }
    return;
  }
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

// 36차 협곡의 용암 빛과 날리는 불티(보기만). on = 지금 협곡인지, view = 화면에 보이는 지도 네모
export function lavaFx(scene, look, on, view, now) {
  if (!look.lava?.length) return;
  if (!look.embers) { if (!on) return; look.embers = Array.from({ length: 22 }, (_, i) => scene.add.rectangle(0, 0, i % 3 ? 1.5 : 2.5, i % 3 ? 1.5 : 2.5, [0xffd070, 0xff8a30, 0xff5a20][i % 3]).setBlendMode('ADD').setDepth(977)); }
  if (look.lavaOn !== on) { look.lavaOn = on; for (const e of look.embers) e.setVisible(on); }
  if (!on) return;
  for (const g of look.lava) if (g.visible) g.setAlpha(0.26 + 0.09 * Math.sin(now / 620 + g.beat));
  look.embers.forEach((e, i) => { // 지도에 붙어서 떠오르고, 화면 밖으로 나가면 반대쪽에서 다시
    const n = hash(i, 31), mod = (v, m) => ((v % m) + m) % m, w = view.width + 40, h = view.height + 40, life = mod(now / 1000 * (9 + (n % 9)) + (n >>> 8) % 997, h);
    e.setPosition(view.x - 20 + mod((n % 1009) + 9 * Math.sin(now / 900 + i) - view.x, w), view.y - 20 + mod((n >>> 5) % 1013 - life - view.y, h)).setAlpha(0.35 + 0.5 * Math.abs(Math.sin(now / 480 + i * 1.7)));
  });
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
