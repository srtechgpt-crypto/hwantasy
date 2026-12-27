// 「환타지」 지도: 바람 마을 | 이슬 들판 | 그늘 숲 | 잿돌 폐광(큰울림의 방) | 망자의 성터(기사왕의 방)가 이어진 한 장.
// 4차: 폭 204 → 264. x < OLD_W(204)는 3차와 같은 모양(같은 난수 순서) — 바뀌는 곳은 성터로 가는 굴(CHANGED_4)뿐.
// 21차: 폭 264 → 324. x < RUIN_W(264)는 20차와 같은 모양 — 바뀌는 곳은 서리 봉우리로 가는 굴(TUNNEL2·FROST_PATH)뿐.
// 마을·들판 좌표는 1차와 같다(1차 저장 위치가 그대로 맞음). 타일 번호 = 행 × 28 + 열 (assets/tiles.png, 16×16).
import { FLOORS40, TOWER_STAIRS, TOWER_X0, belowSpot } from './tower.js';
const COLS = 28;
const t = (c, r) => r * COLS + c;

export const TILE = 16;
export const W = 504; // 36차: 324 → 384(협곡·둥지), 40차: 384 → 504(망각의 탑 여섯 층, data/tower.js)
export const LAVA_W = TOWER_X0; // 36~39차의 폭(이 안쪽은 바꾸지 않는다)
export const ICE_W = 324; // 21~35차의 폭(이 안쪽은 바꾸지 않는다)
export const OLD_W = 204; // 3차까지의 폭(이 안쪽은 모양을 바꾸지 않는다)
export const RUIN_W = 264; // 4차~20차의 폭(21차: 이 안쪽은 굴 칸 말고 바꾸지 않는다)
export const H0 = 44; // 31차까지의 높이(이 위쪽은 모양을 바꾸지 않는다)
export const H = 88; // 32차: 아래쪽 44칸 = 지하 구역(무너진 갱도·지하 묘지), 33차 왼쪽은 호숫가·버섯 골짜기. 그 밖의 아래쪽은 모두 막힘
export const TOWN_W = 24; // x < TOWN_W 는 마을

// 지역(칸 단위, x0 이상 x1 미만)
export const REGIONS = [
  { id: 'town', name: '바람 마을', x0: 0, x1: 24 },
  { id: 'field', name: '이슬 들판', x0: 24, x1: 84 },
  { id: 'forest', name: '그늘 숲', x0: 84, x1: 140 },
  { id: 'mine', name: '잿돌 폐광', x0: 140, x1: OLD_W },
  { id: 'ruin', name: '망자의 성터', x0: OLD_W, x1: RUIN_W }, // 21차 ⑤ #8: 서리 봉우리와 겹치지 않게
  { id: 'frost', name: '서리 봉우리', x0: RUIN_W, x1: ICE_W },
  { id: 'shaft', name: '무너진 갱도', x0: 140, x1: OLD_W, y0: H0, y1: H }, // 32차 지하(아래쪽 층)
  { id: 'crypt', name: '지하 묘지', x0: OLD_W, x1: RUIN_W, y0: H0, y1: H },
  { id: 'lake', name: '갈대 호숫가', x0: 24, x1: 84, y0: H0, y1: H }, // 33차(아래층이지만 바깥 — 어둡지 않음)
  { id: 'glen', name: '버섯 골짜기', x0: 84, x1: 140, y0: H0, y1: H },
  { id: 'icecave', name: '얼음 동굴', x0: RUIN_W, x1: ICE_W, y0: H0, y1: H }, // 34차
  { id: 'canyon', name: '불타는 협곡', x0: ICE_W, x1: LAVA_W, y0: H0, y1: H }, // 36차(바깥 — 어둡지 않음)
  { id: 'lair', name: '고룡의 둥지', x0: ICE_W, x1: LAVA_W }, // 38차: 협곡 동쪽 끝 용암 계단으로만(위층이지만 서리 봉우리와 이어지지 않음)
  ...FLOORS40.map(({ id, name, x0, x1, y0, y1 }) => ({ id, name, x0, x1, y0, y1 })), // 40차
].map(r => ({ y0: 0, y1: H0, ...r }));
// 32차 계단: 조이스틱으로 (x, y) 칸 가운데를 밟으면 to 칸으로. 걸을 수 있는 칸 위에 그림만 얹는다(옛 지도 칸은 그대로)
export const STAIRS = [
  { id: 'mineDown', kind: 'down', x: 145, y: 38, to: { x: 150, y: 50 } },
  { id: 'shaftUp', kind: 'up', x: 150, y: 47, to: { x: 145, y: 36 } },
  { id: 'ruinDown', kind: 'down', x: 225, y: 31, to: { x: 214, y: 50 } },
  { id: 'cryptUp', kind: 'up', x: 214, y: 47, to: { x: 225, y: 29 } },
  // 33차 풀밭 돌계단(look: 그림만 다름)
  { id: 'fieldDown', kind: 'down', look: 'steps', x: 69, y: 39, to: { x: 30, y: 50 } },
  { id: 'lakeUp', kind: 'up', look: 'steps', x: 30, y: 47, to: { x: 69, y: 36 } },
  { id: 'forestDown', kind: 'down', look: 'steps', x: 91, y: 41, to: { x: 132, y: 50 } },
  { id: 'glenUp', kind: 'up', look: 'steps', x: 132, y: 47, to: { x: 96, y: 41 } },
  { id: 'frostDown', kind: 'down', look: 'icestep', x: 283, y: 40, to: { x: 274, y: 50 } }, // 34차
  { id: 'caveUp', kind: 'up', look: 'icestep', x: 274, y: 47, to: { x: 283, y: 37 } },
  { id: 'caveDown', kind: 'down', look: 'lavastep', x: 318, y: 70, to: { x: 334, y: 66 } }, // 36차
  { id: 'canyonUp', kind: 'up', look: 'lavastep', x: 330, y: 66, to: { x: 314, y: 70 } },
  { id: 'lairDown', kind: 'down', look: 'lavastep', x: 380, y: 66, to: { x: 335, y: 22 } }, // 38차
  { id: 'lairUp', kind: 'up', look: 'lavastep', x: 331, y: 22, to: { x: 379, y: 70 } },
  ...TOWER_STAIRS, // 40차: 층마다 오르내림(잠금은 domain/tower.js)
];
// 32차 보물 상자(칸). 다시 닫히는 시간·보상은 balance.chest
export const CHESTS = [
  { id: 'shaft1', map: 'shaft', x: 145, y: 83 }, { id: 'shaft2', map: 'shaft', x: 199, y: 48 }, { id: 'shaft3', map: 'shaft', x: 198, y: 83 },
  { id: 'crypt1', map: 'crypt', x: 208, y: 83 }, { id: 'crypt2', map: 'crypt', x: 258, y: 48 }, { id: 'crypt3', map: 'crypt', x: 258, y: 83 },
  { id: 'lake1', map: 'lake', x: 28, y: 83 }, { id: 'lake2', map: 'lake', x: 54, y: 63 }, { id: 'lake3', map: 'lake', x: 79, y: 48 }, // 33차(lake2 = 호수 가운데 섬)
  { id: 'glen1', map: 'glen', x: 88, y: 49 }, { id: 'glen2', map: 'glen', x: 88, y: 82 }, { id: 'glen3', map: 'glen', x: 132, y: 81 },
  { id: 'icecave1', map: 'icecave', x: 270, y: 82 }, { id: 'icecave2', map: 'icecave', x: 298, y: 66 }, { id: 'icecave3', map: 'icecave', x: 318, y: 50 }, // 34차(icecave2 = 언 호수의 섬)
  { id: 'canyon1', map: 'canyon', x: 338, y: 82 }, { id: 'canyon2', map: 'canyon', x: 369, y: 65 }, { id: 'canyon3', map: 'canyon', x: 378, y: 49 }, // 36차(canyon2 = 용암 호수의 섬)
];
// 33차 호수의 나무다리 두 개(섬 양쪽). x0~x1(끝 미포함)은 걸을 수 있는 물 칸
export const LAKE_BRIDGES = [{ x0: 38, x1: 49, y0: 65, y1: 68 }, { x0: 59, x1: 70, y0: 65, y1: 68 }];
// 34차 언 호수의 얼음 다리(서쪽에서만 섬으로)
export const ICE_BRIDGES = [{ x0: 288, x1: 296, y0: 66, y1: 69 }];
// 36차 돌다리: 용암 강 둘, 용암 호수의 섬(서쪽에서만)
export const LAVA_BRIDGES = [{ x0: 352, x1: 359, y0: 54, y1: 57 }, { x0: 348, x1: 355, y0: 76, y1: 79 }, { x0: 361, x1: 367, y0: 65, y1: 68 }];
// 보스 방 안쪽(칸). 입구는 각 방 왼쪽 벽의 y 20~23. id = 보스 몬스터 id
export const BOSS_ROOMS = [
  { id: 'boss', name: '큰울림의 방', x0: 190, x1: 202, y0: 14, y1: 30 },
  { id: 'lich', name: '기사왕의 방', x0: 250, x1: 262, y0: 14, y1: 30 },
  { id: 'drake', name: '서리 용의 둥지', x0: 310, x1: 322, y0: 14, y1: 30 }, // 21차
  { id: 'wyrm', name: '용암 고룡의 싸움터', x0: 345, x1: 372, y0: 12, y1: 33 }, // 38차: 용암 호수 가운데 둥근 바위섬(ARENA)을 감싼 네모
  { id: 'lord', name: '망각의 왕좌', x0: 478, x1: 502, y0: 4, y1: 40 }, // 40차: 탑 꼭대기 둥근 방
];
// 38차 싸움터 바위섬(칸, 타원)과 서쪽 대기 바위에서 건너오는 돌다리
export const ARENA = { x: 358.5, y: 22.5, rx: 12.6, ry: 9.8 };
export const LAIR_BRIDGES = [{ x0: 338, x1: 347, y0: 21, y1: 24 }];
const LAIR_STAIRS = ['lairDown', 'lairUp']; // 협곡 장식 난수가 그대로이게 buildCanyon의 keep에서 뺌
export const bossRoomOf = id => BOSS_ROOMS.find(r => r.id === id) ?? null;
// 폐광 → 성터 굴(큰울림의 방 위, y 6~9). 이 칸들만 3차와 달라도 된다(시험이 확인)
export const TUNNEL = { x0: 188, x1: OLD_W, y0: 6, y1: 10 };
export const CHANGED_4 = [TUNNEL];
// 21차: 성터 → 서리 봉우리 굴(기사왕의 방 아래, y 34~37). 성터를 다 그린 뒤 이 칸만 비운다(⑤ #9)
export const TUNNEL2 = { x0: 246, x1: RUIN_W, y0: 34, y1: 38 };
// 굴 출구 ~ 순간이동 자리(서리 쪽, 물건을 놓지 않는 칸 — ⑤ #10)
export const FROST_PATH = { x0: RUIN_W, x1: 272, y0: 32, y1: 40 };
export const CHANGED_21 = [TUNNEL2];
const PATH_Y0 = 19, PATH_Y1 = 25; // 지역 사이 길(y 19~24)

// 순간이동 목적지(픽셀, 각 지역 입구)
export const TELEPORTS = [
  { id: 'field', x: 27 * TILE + 8, y: 22 * TILE + 8 },
  { id: 'forest', x: 87 * TILE + 8, y: 22 * TILE + 8 },
  { id: 'mine', x: 143 * TILE + 8, y: 22 * TILE + 8 },
  { id: 'ruin', x: 207 * TILE + 8, y: 8 * TILE + 8 },
  { id: 'frost', x: 268 * TILE + 8, y: 36 * TILE + 8 }, // 21차: 굴 출구 옆
  { id: 'shaft', x: 150 * TILE + 8, y: 50 * TILE + 8 }, // 32차: 올라가는 계단 앞
  { id: 'crypt', x: 214 * TILE + 8, y: 50 * TILE + 8 },
  { id: 'lake', x: 30 * TILE + 8, y: 50 * TILE + 8 }, // 33차
  { id: 'glen', x: 132 * TILE + 8, y: 50 * TILE + 8 },
  { id: 'icecave', x: 274 * TILE + 8, y: 50 * TILE + 8 }, // 34차
  { id: 'canyon', x: 334 * TILE + 8, y: 66 * TILE + 8 }, // 36차
  ...FLOORS40.map(f => { const s = belowSpot(f); return { id: f.id, x: s.x * TILE + 8, y: s.y * TILE + 8 }; }), // 40차
];

// 마을 NPC(칸). kind는 창 종류
export const NPCS = [
  { id: 'shop', name: '잡화상 노인', kind: 'shop', x: 8, y: 17 },
  { id: 'smith', name: '대장장이', kind: 'smith', x: 16, y: 17 },
  { id: 'bank', name: '창고지기', kind: 'bank', x: 8, y: 25 },
  { id: 'tele', name: '순간이동 마법사', kind: 'tele', x: 16, y: 25 },
];

const GRASS = [t(14, 16), t(14, 16), t(14, 16), t(14, 16), t(22, 11)];
const GRASS_DECO = [t(13, 16), t(15, 16)];
const STONE = t(18, 11);
const PLAZA = t(26, 11);
const SAND = t(18, 11);
const WATER = t(23, 6);
const CAVE_FLOOR = [t(16, 31), t(16, 32), t(16, 31), t(16, 32), t(15, 32)];

// 여러 칸짜리 물건: 위쪽 줄은 캐릭터 위로(over), 아래쪽 줄은 막힘(solid)
const OBJECTS = {
  roundTree: { c: 0, r: 10, w: 2, h: 2, solidRows: 1 },
  pine: { c: 6, r: 10, w: 2, h: 2, solidRows: 1 },
  rock: { c: 12, r: 10, w: 2, h: 2, solidRows: 1 },
  wallRock: { c: 12, r: 10, w: 2, h: 2, solidRows: 2 },
  stone: { c: 17, r: 9, w: 1, h: 1, solidRows: 1 },
  bush: { c: 0, r: 6, w: 1, h: 1, solidRows: 1 },
  deadTree: { c: 0, r: 28, w: 2, h: 2, solidRows: 1 },
  cave: { c: 8, r: 21, w: 3, h: 3, solidRows: 3 },
  crystal: { c: 8, r: 12, w: 1, h: 1, solidRows: 1 },
  crystalP: { c: 8, r: 13, w: 1, h: 1, solidRows: 1 },
  houseA: { c: 0, r: 0, w: 4, h: 3, solidRows: 3 },
  houseB: { c: 4, r: 0, w: 4, h: 3, solidRows: 3 },
  houseC: { c: 12, r: 0, w: 4, h: 3, solidRows: 3 },
  well: { c: 4, r: 7, w: 1, h: 1, solidRows: 1 },
  pot: { c: 1, r: 6, w: 1, h: 1, solidRows: 1 },
  barrel: { c: 2, r: 6, w: 1, h: 1, solidRows: 1 },
  sign: { c: 14, r: 8, w: 1, h: 1, solidRows: 1 },
};
const FLOWERS = [t(1, 8), t(2, 8), t(14, 9)];

// 지역별 색 입히기(숲은 어둡고 푸르게, 폐광은 어둡고 차갑게)
export const TINTS = {
  forest: { ground: 0x6f9a72, deco: 0x8fb08c },
  mine: { ground: 0x8a7f92, deco: 0x9d93a6 },
  ruin: { ground: 0x9c8aa6, deco: 0xb09cb8 },
  shaft: { ground: 0x8a7466, deco: 0x9d8876 }, // 32차
  crypt: { ground: 0x6f8790, deco: 0x8aa2aa },
  glen: { ground: 0x5f8f86, deco: 0x86b0a8 }, // 33차
  icecave: { ground: 0x7fa6c8, deco: 0xa8cce6 }, // 34차
  canyon: { ground: 0x7a5a52, deco: 0xc08468 }, // 36차
};

// 사냥 구역(칸). 보스 방은 따로
export const ZONES = [
  { id: 'fieldNear', mapId: 'field', x0: 28, x1: 52, y0: 3, y1: 40, monsters: ['jelly', 'mouse'], count: 21 },
  { id: 'fieldFar', mapId: 'field', x0: 52, x1: 80, y0: 3, y1: 40, monsters: ['hopfrog', 'goblin'], count: 18 },
  { id: 'forestNear', mapId: 'forest', x0: 88, x1: 110, y0: 3, y1: 40, monsters: ['raccoon', 'vine'], count: 18 },
  { id: 'forestFar', mapId: 'forest', x0: 113, x1: 136, y0: 3, y1: 40, monsters: ['nightwing', 'vine'], count: 15 },
  { id: 'mineNear', mapId: 'mine', x0: 144, x1: 166, y0: 3, y1: 40, monsters: ['crab', 'ember'], count: 18 },
  { id: 'mineFar', mapId: 'mine', x0: 166, x1: 186, y0: 3, y1: 40, monsters: ['ember', 'stalker'], count: 15 },
  { id: 'ruinNear', mapId: 'ruin', x0: 208, x1: 230, y0: 3, y1: 40, monsters: ['wisp', 'skull'], count: 18 },
  { id: 'ruinFar', mapId: 'ruin', x0: 230, x1: 246, y0: 3, y1: 40, monsters: ['warden', 'eye'], count: 15 },
  { id: 'frostNear', mapId: 'frost', x0: 272, x1: 290, y0: 3, y1: 40, monsters: ['frostjelly', 'icesprite'], count: 18 },
  { id: 'frostFar', mapId: 'frost', x0: 290, x1: 306, y0: 3, y1: 40, monsters: ['frostbeetle', 'blizzsnake'], count: 15 },
  // 32차 지하
  { id: 'shaftNear', mapId: 'shaft', x0: 146, x1: 172, y0: 50, y1: 84, monsters: ['minecart', 'minecart', 'molefiend'], count: 18 },
  { id: 'shaftFar', mapId: 'shaft', x0: 174, x1: 200, y0: 50, y1: 84, monsters: ['molefiend', 'minecart'], count: 15 },
  { id: 'cryptNear', mapId: 'crypt', x0: 208, x1: 232, y0: 50, y1: 84, monsters: ['bonesoldier', 'bonesoldier', 'gravekeeper'], count: 18 },
  { id: 'cryptFar', mapId: 'crypt', x0: 234, x1: 260, y0: 50, y1: 84, monsters: ['gravekeeper', 'bonesoldier'], count: 15 },
  // 33차
  { id: 'lakeNear', mapId: 'lake', x0: 28, x1: 52, y0: 50, y1: 84, monsters: ['reedturtle', 'reedturtle', 'bladefly'], count: 18 },
  { id: 'lakeFar', mapId: 'lake', x0: 56, x1: 80, y0: 50, y1: 84, monsters: ['bladefly', 'reedturtle'], count: 15 },
  { id: 'glenNear', mapId: 'glen', x0: 112, x1: 136, y0: 50, y1: 84, monsters: ['capling', 'capling', 'sporemoth'], count: 18 },
  { id: 'glenFar', mapId: 'glen', x0: 88, x1: 110, y0: 50, y1: 84, monsters: ['sporemoth', 'capling'], count: 15 },
  // 34차
  { id: 'caveNear', mapId: 'icecave', x0: 268, x1: 292, y0: 48, y1: 86, monsters: ['frostling', 'frostling', 'icegolem'], count: 18 },
  { id: 'caveFar', mapId: 'icecave', x0: 296, x1: 320, y0: 48, y1: 86, monsters: ['icegolem', 'frostling'], count: 15 },
  // 36차: 계단 쪽은 약한 것, 강 건너는 센 것
  { id: 'canyonNear', mapId: 'canyon', x0: 328, x1: 348, y0: 48, y1: 86, monsters: ['lavahound', 'lavahound', 'scalelancer'], count: 18 },
  { id: 'canyonFar', mapId: 'canyon', x0: 359, x1: 381, y0: 48, y1: 86, monsters: ['scalelancer', 'lavagiant'], count: 16 },
  // 40차 탑: 층마다 일반 몬스터 둘(들어오는 쪽·깊은 쪽)과 수호자 하나
  ...FLOORS40.slice(0, 5).flatMap(f => {
    const near = { x0: f.x0 + 2, x1: f.x1 - 2, y0: f.y0 + 2, y1: f.y1 - 3 }, a = `tw${f.n}a`, b = `tw${f.n}b`;
    return [{ id: `${f.id}Near`, mapId: f.id, ...near, monsters: [a, a, b], count: 16 }, { id: `${f.id}Far`, mapId: f.id, ...near, monsters: [b, a], count: 14 },
      { id: `${f.id}Guard`, mapId: f.id, x0: f.guard.x, x1: f.guard.x + 1, y0: f.guard.y, y1: f.guard.y + 1, monsters: [`tw${f.n}g`], count: 1 }];
  }),
];

function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

// 33차: 층마다 왼쪽부터 차례로(목록에 없는 자리는 가장 가까운 끝 지역)
const FLOORS = [0, 1].map(f => REGIONS.filter(r => (r.y0 >= H0) === !!f).sort((a, b) => a.x0 - b.x0));
// 32차: 층(y)까지 본다. y를 빠뜨리면 지하를 위층으로 잘못 읽으므로 던진다(⑤ #5)
export function regionAtTile(tx, ty) {
  if (!Number.isFinite(ty)) throw new TypeError('지역을 찾으려면 세로 위치도 필요합니다');
  const floor = FLOORS[ty >= H0 ? 1 : 0];
  return floor.find(r => tx >= r.x0 && tx < r.x1) ?? (tx < floor[0].x0 ? floor[0] : floor[floor.length - 1]);
}
export function mapIdAt(px, py) { return regionAtTile(Math.floor(px / TILE), Math.floor(py / TILE)).id; }
export function regionName(id) { return REGIONS.find((r) => r.id === id)?.name ?? id; }
// 그 위치의 보스 방(없으면 null). 참/거짓처럼 써도 되고, 어느 방인지는 .id로 본다
export function inBossRoom(px, py) {
  const tx = px / TILE, ty = py / TILE;
  return BOSS_ROOMS.find(R => tx >= R.x0 && tx < R.x1 && ty >= R.y0 && ty < R.y1) ?? null;
}

// 21차 눈 타일(assets/tiles.png). 눈 바닥·눈 소나무·눈 덤불·얼음 수정·눈 바위
const SNOW = [t(19, 18), t(19, 18), t(19, 18), t(20, 18), t(19, 19)];
const FROST_OBJECTS = {
  snowPine: { c: 0, r: 19, w: 2, h: 2, solidRows: 1 },
  snowPine2: { c: 0, r: 22, w: 2, h: 2, solidRows: 1 },
  snowBush: { c: 0, r: 25, w: 2, h: 2, solidRows: 1 },
  iceRock: { c: 8, r: 25, w: 2, h: 2, solidRows: 2 },
  snowRock: { c: 10, r: 25, w: 2, h: 2, solidRows: 1 },
  iceCrystal: { c: 6, r: 21, w: 1, h: 1, solidRows: 1 },
  snowStone: { c: 6, r: 24, w: 1, h: 1, solidRows: 1 },
};
function buildFrost({ ground, deco, over, solid, place, free, onPath }) {
  const fr = rng(20261021);
  const putF = (name, x, y) => {
    const o = FROST_OBJECTS[name];
    for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) {
      if (y + j < 0 || y + j >= H0 || x + i < 0 || x + i >= ICE_W) continue;
      const idx = t(o.c + i, o.r + j);
      if (j >= o.h - o.solidRows) { deco[y + j][x + i] = idx; solid[y + j][x + i] = true; } else over[y + j][x + i] = idx;
    }
  };
  const inRect = (x, y, w, h, R) => x < R.x1 && x + w > R.x0 && y < R.y1 && y + h > R.y0;
  for (let y = 0; y < H0; y++) for (let x = RUIN_W; x < ICE_W; x++) ground[y][x] = SNOW[Math.floor(fr() * SNOW.length)];
  for (let y = FROST_PATH.y0 + 2; y < FROST_PATH.y1 - 2; y++) for (let x = FROST_PATH.x0; x < FROST_PATH.x1; x++) ground[y][x] = STONE;
  // 위아래·오른쪽 끝 벽(얼음 바위), 서리 용의 둥지(입구 = 왼쪽 벽 y 20~23)
  for (let x = RUIN_W; x < ICE_W; x += 2) { putF('iceRock', x, 0); putF('iceRock', x, H0 - 2); }
  for (let y = 2; y < H0 - 2; y += 2) putF('iceRock', ICE_W - 2, y);
  const R3 = BOSS_ROOMS[2];
  for (let y = R3.y0 - 2; y < R3.y1 + 2; y += 2) if (y + 2 <= 20 || y >= 24) putF('iceRock', R3.x0 - 2, y);
  for (let x = R3.x0 - 2; x < ICE_W - 2; x += 2) { putF('iceRock', x, R3.y0 - 2); putF('iceRock', x, R3.y1); }
  for (let y = 2; y < R3.y0 - 2; y += 2) for (let x = R3.x0 - 2; x < ICE_W - 2; x += 2) if (free(x, y, 2, 2)) putF('iceRock', x, y);
  for (let y = R3.y1 + 2; y < H0 - 2; y += 2) for (let x = R3.x0 - 2; x < ICE_W - 2; x += 2) if (free(x, y, 2, 2)) putF('iceRock', x, y);
  for (let y = R3.y0; y < R3.y1; y++) for (let x = R3.x0; x < R3.x1; x++) ground[y][x] = t(20, 19);
  place('sign', R3.x0 - 4, 19);
  // 눈밭 물건: 굴 출구·순간이동 자리(FROST_PATH)와 보스 방 앞길은 비운다
  const objs = ['snowPine', 'snowPine2', 'snowBush', 'iceCrystal', 'snowRock', 'snowStone', 'snowPine'];
  for (let n = 0; n < 360; n++) {
    const name = objs[Math.floor(fr() * objs.length)];
    const o = FROST_OBJECTS[name];
    const x = RUIN_W + 2 + Math.floor(fr() * 42), y = 3 + Math.floor(fr() * (H0 - 7));
    if (inRect(x - 1, y - 1, o.w + 2, o.h + 2, FROST_PATH)) continue;
    if (onPath(y, o.h) && x > R3.x0 - 8) continue;
    if (x + o.w > R3.x0 - 3) continue;
    if (free(x - 1, y - 1, o.w + 2, o.h + 2)) putF(name, x, y);
  }
}

// 32차 지하: 바깥은 모두 막힘. 갱도 = 긴 굴 세 줄을 세로 굴로 이음, 묘지 = 방 여섯 칸을 문으로 이음. 두 곳은 x 203·204, y 64~67에서 이어진다
function buildUnder({ ground, deco, over, solid }) {
  const ur = rng(20261225), S = REGIONS.filter(r => r.id === 'shaft' || r.id === 'crypt'); // 33차: 새 지역은 buildWest가 그린다
  for (let y = H0; y < H; y++) { ground[y] = Array(W).fill(-1); deco[y] = Array(W).fill(-1); over[y] = Array(W).fill(-1); solid[y] = Array(W).fill(true); }
  const put = (name, x, y) => {
    const o = OBJECTS[name];
    for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) {
      const idx = t(o.c + i, o.r + j);
      if (j >= o.h - o.solidRows) { deco[y + j][x + i] = idx; solid[y + j][x + i] = true; } else over[y + j][x + i] = idx;
    }
  };
  const wall = (x0, x1, y0, y1) => { for (let y = y0; y < y1; y += 2) for (let x = x0; x < x1; x += 2) if (deco[y][x] < 0) put('wallRock', x, y); };
  for (const r of S) {
    for (let y = r.y0; y < r.y1; y++) for (let x = r.x0; x < r.x1; x++) { ground[y][x] = CAVE_FLOOR[Math.floor(ur() * CAVE_FLOOR.length)]; solid[y][x] = false; }
    wall(r.x0, r.x1, r.y0, r.y0 + 2); wall(r.x0, r.x1, r.y1 - 2, r.y1);
  }
  const DOOR = y => y >= 64 && y < 68;
  for (let y = H0 + 2; y < H - 2; y += 2) { wall(140, 142, y, y + 2); wall(262, 264, y, y + 2); if (!DOOR(y)) { wall(202, 204, y, y + 2); wall(204, 206, y, y + 2); } }
  // 갱도: 가로 벽 두 줄(세로 굴 자리만 뚫림) + 막장 기둥
  for (const [y, gaps] of [[58, [148, 166, 186]], [74, [154, 176, 194]]]) for (let x = 142; x < 202; x += 2) if (!gaps.some(g => x >= g && x < g + 6)) wall(x, x + 2, y, y + 2);
  for (const [x, y] of [[158, 50], [178, 48], [178, 50], [170, 78], [170, 80], [188, 80]]) wall(x, x + 4, y, y + 2);
  // 묘지: 세로 벽 두 줄·가로 벽 두 줄에 폭 4~6칸 문
  for (const x of [224, 244]) for (let y = 46; y < 86; y += 2) if (!(y >= 50 && y < 54) && !DOOR(y) && !(y >= 78 && y < 82)) wall(x, x + 2, y, y + 2);
  for (const y of [58, 74]) for (let x = 206; x < 262; x += 2) if (![212, 232, 250].some(g => x >= g && x < g + 6)) wall(x, x + 2, y, y + 2);
  // 비워 둘 곳: 계단·상자 둘레, 가운데 길
  const keep = [...STAIRS.flatMap(v => [v, v.to]), ...CHESTS].filter(v => v.y >= H0);
  const clear = (x, y, w, h) => {
    for (let j = y - 1; j <= y + h; j++) for (let i = x - 1; i <= x + w; i++) if (solid[j][i] || deco[j][i] >= 0 || over[j][i] >= 0) return false;
    return !(y + h > 63 && y < 69) && !keep.some(v => x + w > v.x - 2 && x < v.x + 3 && y + h > v.y - 2 && y < v.y + 3);
  };
  const KIT = { shaft: ['rock', 'deadTree', 'stone', 'crystal', 'stone', 'crystalP'], crypt: ['rock', 'crystalP', 'stone', 'rock', 'stone'] };
  for (const r of S) for (let n = 0; n < 260; n++) {
    const name = KIT[r.id][Math.floor(ur() * KIT[r.id].length)], o = OBJECTS[name];
    const x = r.x0 + 3 + Math.floor(ur() * (r.x1 - r.x0 - 7)), y = r.y0 + 3 + Math.floor(ur() * (H - H0 - 7));
    if (clear(x, y, o.w, o.h)) put(name, x, y);
  }
}

// 33차 갈대 호숫가·버섯 골짜기(별도 난수, 지하를 다 그린 뒤 x 24~139·y 44~87만). 두 곳은 x 82~85, y 64~67에서 이어진다
const WEST = {
  ...OBJECTS,
  hedge: { c: 6, r: 10, w: 2, h: 2, solidRows: 2 }, // 줄지은 나무(호숫가)·큰 버섯(골짜기) — 사이로 못 지나감
  lily: { c: 8, r: 12, w: 1, h: 1, solidRows: 1 },
};
function buildWest({ ground, deco, over, solid }) {
  const wr = rng(20261226), pick = a => a[Math.floor(wr() * a.length)];
  const put = (name, x, y) => {
    const o = WEST[name];
    for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) {
      const idx = t(o.c + i, o.r + j);
      if (j >= o.h - o.solidRows) { deco[y + j][x + i] = idx; solid[y + j][x + i] = true; } else over[y + j][x + i] = idx;
    }
  };
  const [lake, glen] = ['lake', 'glen'].map(id => REGIONS.find(r => r.id === id)), DOOR = y => y >= 64 && y < 68;
  for (const r of [lake, glen]) for (let y = r.y0; y < r.y1; y++) for (let x = r.x0; x < r.x1; x++) { ground[y][x] = pick(GRASS); solid[y][x] = false; }
  for (let x = lake.x0; x < glen.x1; x += 2) { put('hedge', x, H0); put('hedge', x, H - 2); }
  for (let y = H0 + 2; y < H - 2; y += 2) { put('hedge', 24, y); put('wallRock', 138, y); if (!DOOR(y)) { put('hedge', 82, y); put('hedge', 84, y); } }
  // 호수: 울퉁불퉁한 타원 + 가운데 섬 + 다리 줄은 반듯하게
  const wet = (x, y) => { ground[y][x] = WATER; solid[y][x] = true; };
  const blob = (cx, cy, rx, ry, edge) => { for (let y = cy - ry - 1; y <= cy + ry + 1; y++) for (let x = cx - rx - 1; x <= cx + rx + 1; x++) { const a = Math.atan2(y - cy, x - cx); if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1 + edge * Math.sin(a * 5 + cx) + edge * 0.6 * Math.sin(a * 3 + cy)) wet(x, y); } };
  blob(54, 66, 16, 10, 0.1); blob(72, 52, 4, 2, 0.12); blob(37, 81, 5, 2, 0.12); blob(74, 80, 3, 2, 0.1);
  for (let y = 64; y < 69; y++) for (let x = 38; x < 70; x++) wet(x, y);
  for (let y = 61; y < 72; y++) for (let x = 48; x < 60; x++) if (((x - 53.5) / 5.2) ** 2 + ((y - 66) / 4.6) ** 2 < 1) { ground[y][x] = pick(GRASS); solid[y][x] = false; }
  for (const b of LAKE_BRIDGES) for (let y = b.y0; y < b.y1; y++) for (let x = b.x0; x < b.x1; x++) solid[y][x] = false;
  // 흙길: 계단 → 호숫가 → 다리 → 골짜기
  const road = (x0, x1, y0, y1) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (ground[y][x] !== WATER && deco[y][x] < 0) ground[y][x] = SAND; };
  road(29, 32, 48, 66); road(29, 38, 65, 68); road(49, 59, 65, 68); road(70, 86, 65, 68);
  // 골짜기: 구불구불한 길과 빈터만 비우고 나머지는 큰 버섯 숲
  const LINES = [[132, 47, 124, 53], [124, 53, 110, 50], [110, 50, 90, 51], [124, 53, 124, 66], [124, 66, 104, 64], [104, 64, 84, 66], [124, 66, 131, 79], [131, 79, 112, 79], [112, 79, 91, 80], [91, 80, 94, 65], [106, 64, 110, 50]];
  const GLADES = [[130, 52, 6], [98, 52, 7], [120, 67, 8], [98, 66, 7], [130, 78, 7], [104, 79, 7], [90, 80, 5]];
  const open = (x, y) => GLADES.some(([a, b, r]) => Math.hypot(x - a, y - b) < r) || LINES.some(([a, b, c, d]) => { const k = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); return Math.hypot(x - a - k * (c - a), y - b - k * (d - b)) < 3.6; });
  for (let y = H0 + 2; y < H - 2; y += 2) for (let x = 86; x < 138; x += 2) if (!open(x + 1, y + 1)) put('hedge', x, y);
  // 물건: 계단·상자 둘레와 길은 비운다
  const keep = [...STAIRS.flatMap(v => [v, v.to]), ...CHESTS].filter(v => v.y >= H0 && v.x < 140);
  const clear = (x, y, w, h) => {
    for (let j = y - 1; j <= y + h; j++) for (let i = x - 1; i <= x + w; i++) if (solid[j][i] || deco[j][i] >= 0 || over[j][i] >= 0 || ground[j][i] === SAND || ground[j][i] === WATER) return false;
    return !keep.some(v => x + w > v.x - 2 && x < v.x + 3 && y + h > v.y - 2 && y < v.y + 3);
  };
  const scatter = (r, kit, n) => { for (let i = 0; i < n; i++) { const name = pick(kit), o = WEST[name], x = r.x0 + 3 + Math.floor(wr() * (r.x1 - r.x0 - 7)), y = r.y0 + 3 + Math.floor(wr() * (H - H0 - 7)); if (clear(x, y, o.w, o.h)) put(name, x, y); } };
  for (const [x, y] of [[33, 73], [76, 61]]) if (clear(x, y, 2, 2)) put('deadTree', x, y); // 나룻배
  scatter(lake, ['roundTree', 'bush', 'bush', 'rock', 'bush', 'stone', 'bush'], 330);
  scatter(glen, ['crystal', 'crystalP', 'bush', 'rock', 'stone', 'deadTree', 'crystal', 'bush'], 300);
  // 물가 갈대(물 칸에 붙은 땅 말고 물 쪽)·연잎: 이미 막힌 물 칸 위에만 얹는다
  for (let y = H0 + 2; y < H - 2; y++) for (let x = 26; x < 82; x++) {
    if (ground[y][x] !== WATER || !solid[y][x] || (y >= 62 && y < 70 && !(x >= 48 && x < 60))) continue;
    const shore = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => ground[y + j][x + i] !== WATER), n = wr();
    if (shore && n < 0.3) put('bush', x, y); else if (!shore && n < 0.07) put('lily', x, y);
  }
  // 걸어서 못 가는 외딴 칸은 덤불로 막는다(몬스터가 갇혀 나오지 않게 — ⑤ #5)
  const seen = new Set(), q = [[30, 50]];
  while (q.length) { const [x, y] = q.pop(), k = y * W + x; if (x < 24 || x >= 140 || solid[y][x] || seen.has(k)) continue; seen.add(k); q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
  for (let y = H0; y < H; y++) for (let x = 24; x < 140; x++) if (!solid[y][x] && !seen.has(y * W + x)) { if (deco[y][x] < 0 && over[y][x] < 0) put('stone', x, y); else solid[y][x] = true; }
}

// 34차 얼음 동굴(별도 난수, x 264~323·y 44~87만). 얼음벽 속에 길과 빈터만 비우고, 가운데 큰 공간에 언 호수와 섬
function buildIce({ ground, deco, over, solid }) {
  const ir = rng(20261227), pick = a => a[Math.floor(ir() * a.length)], C = REGIONS.find(r => r.id === 'icecave');
  const put = (name, x, y) => {
    const o = OBJECTS[name];
    for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) {
      const idx = t(o.c + i, o.r + j);
      if (j >= o.h - o.solidRows) { deco[y + j][x + i] = idx; solid[y + j][x + i] = true; } else over[y + j][x + i] = idx;
    }
  };
  for (let y = C.y0; y < C.y1; y++) for (let x = C.x0; x < C.x1; x++) { ground[y][x] = pick(CAVE_FLOOR); solid[y][x] = false; }
  const LINES = [[274, 47, 274, 54], [274, 52, 292, 50], [292, 50, 308, 53], [308, 53, 318, 50], [274, 52, 270, 66], [270, 66, 286, 67], [270, 66, 272, 80], [272, 80, 292, 82], [292, 82, 314, 80], [314, 80, 318, 66], [318, 66, 308, 53], [308, 67, 318, 66], [296, 78, 294, 82], [298, 56, 300, 50]];
  const GLADES = [[274, 52, 6.5], [292, 51, 5], [308, 52, 6], [317, 51, 5], [297, 67, 13], [270, 66, 6], [272, 80, 7], [292, 82, 5], [314, 80, 7], [318, 66, 6]];
  const open = (x, y) => GLADES.some(([a, b, r]) => Math.hypot(x - a, y - b) < r) || LINES.some(([a, b, c, d]) => { const k = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); return Math.hypot(x - a - k * (c - a), y - b - k * (d - b)) < 3.4; });
  for (let y = C.y0; y < C.y1; y += 2) for (let x = C.x0; x < C.x1; x += 2) if (x < C.x0 + 2 || x >= C.x1 - 2 || y < C.y0 + 2 || y >= C.y1 - 2 || !open(x + 1, y + 1)) put('wallRock', x, y);
  // 언 호수(물 = 막힘) + 섬 + 서쪽 얼음 다리
  for (let y = 58; y < 77; y++) for (let x = 286; x < 309; x++) {
    const a = Math.atan2(y - 67, x - 297);
    if (((x - 297) / 9) ** 2 + ((y - 67) / 7) ** 2 < 1 + 0.08 * Math.sin(a * 5) + 0.06 * Math.sin(a * 3 + 1)) { ground[y][x] = WATER; solid[y][x] = true; }
  }
  for (let y = 65; y < 70; y++) for (let x = 288; x < 296; x++) { ground[y][x] = WATER; solid[y][x] = true; }
  for (let y = 62; y < 73; y++) for (let x = 293; x < 304; x++) if (((x - 298) / 3.4) ** 2 + ((y - 67) / 3.2) ** 2 < 1) { ground[y][x] = pick(CAVE_FLOOR); solid[y][x] = false; }
  for (const b of ICE_BRIDGES) for (let y = b.y0; y < b.y1; y++) for (let x = b.x0; x < b.x1; x++) { solid[y][x] = false; }
  const keep = [...STAIRS.filter(v => !['caveDown', 'canyonUp'].includes(v.id)).flatMap(v => [v, v.to]), ...CHESTS].filter(v => v.y >= H0 && v.x >= C.x0); // 36차 계단은 다 만든 동굴의 빈 칸에 얹음
  const clear = (x, y, w, h) => {
    for (let j = y - 1; j <= y + h; j++) for (let i = x - 1; i <= x + w; i++) if (solid[j][i] || deco[j][i] >= 0 || over[j][i] >= 0 || ground[j][i] === WATER) return false;
    return !(x + w > 283 && x < 289 && y + h > 64 && y < 71) && !keep.some(v => x + w > v.x - 2 && x < v.x + 3 && y + h > v.y - 2 && y < v.y + 3);
  };
  const KIT = ['rock', 'crystal', 'deadTree', 'stone', 'crystalP', 'stone', 'crystal', 'bush', 'roundTree'];
  for (let n = 0; n < 420; n++) { const name = pick(KIT), o = OBJECTS[name], x = C.x0 + 3 + Math.floor(ir() * 53), y = C.y0 + 3 + Math.floor(ir() * 37); if (clear(x, y, o.w, o.h)) put(name, x, y); }
  // 걸어서 못 가는 외딴 칸은 막는다
  const seen = new Set(), q = [[274, 50]];
  while (q.length) { const [x, y] = q.pop(), k = y * W + x; if (x < C.x0 || x >= C.x1 || y < H0 || y >= H || solid[y][x] || seen.has(k)) continue; seen.add(k); q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
  for (let y = C.y0; y < C.y1; y++) for (let x = C.x0; x < C.x1; x++) if (!solid[y][x] && !seen.has(y * W + x)) { if (deco[y][x] < 0 && over[y][x] < 0) put('stone', x, y); else solid[y][x] = true; }
}

// 36차 불타는 협곡(별도 난수, x 324~383·y 44~87만). 바위산 사이 넓은 골짜기, 가운데를 남북으로 가르는 용암 강, 동쪽에 용암 호수와 섬
function buildCanyon({ ground, deco, over, solid }) {
  const cr = rng(20261236), pick = a => a[Math.floor(cr() * a.length)], C = REGIONS.find(r => r.id === 'canyon');
  const put = (name, x, y) => {
    const o = OBJECTS[name];
    for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) {
      const idx = t(o.c + i, o.r + j);
      if (j >= o.h - o.solidRows) { deco[y + j][x + i] = idx; solid[y + j][x + i] = true; } else over[y + j][x + i] = idx;
    }
  };
  for (let y = C.y0; y < C.y1; y++) for (let x = C.x0; x < C.x1; x++) { ground[y][x] = pick(CAVE_FLOOR); solid[y][x] = false; }
  const river = y => 353.5 + 2.2 * Math.sin((y - 44) * 0.16), isle = (x, y) => ((x - 369.5) / 3.6) ** 2 + ((y - 66.5) / 3.3) ** 2 < 1;
  const lake = (x, y) => { const a = Math.atan2(y - 66.5, x - 369.5); return ((x - 369.5) / 7.6) ** 2 + ((y - 66.5) / 6.4) ** 2 < 1 + 0.08 * Math.sin(a * 5) + 0.06 * Math.sin(a * 3 + 2); };
  const lava = (x, y) => y >= C.y0 && y < C.y1 && (Math.abs(x + 0.5 - river(y)) < 2.6 + 0.5 * Math.sin(y * 0.7) || (lake(x, y) && !isle(x, y)));
  const GLADES = [[333, 66, 7.5], [338, 53, 7.5], [337, 80, 7.5], [345, 66, 7], [344, 78, 6], [364, 53, 7], [376, 51, 6.5], [369, 66, 12.5], [365, 80, 7], [376, 79, 7]];
  const LINES = [[338, 53, 333, 66], [333, 66, 337, 80], [338, 55, 364, 55.5], [337, 78, 365, 77.5], [364, 53, 376, 51], [376, 51, 379, 66], [365, 80, 376, 79], [376, 79, 379, 66], [364, 53, 361, 66], [361, 66, 364, 80]];
  const open = (x, y) => GLADES.some(([a, b, r]) => Math.hypot(x - a, y - b) < r) || LINES.some(([a, b, c, d]) => { const k = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); return Math.hypot(x - a - k * (c - a), y - b - k * (d - b)) < 3.4; });
  for (let y = C.y0; y < C.y1; y++) for (let x = C.x0; x < C.x1; x++) if (lava(x, y)) { ground[y][x] = WATER; solid[y][x] = true; }
  for (const b of LAVA_BRIDGES) for (let y = b.y0; y < b.y1; y++) for (let x = b.x0; x < b.x1; x++) { ground[y][x] = WATER; solid[y][x] = false; } // 다리 밑은 늘 용암
  const wet = (x, y, w, h) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (ground[j][i] === WATER) return true; return false; };
  for (let y = C.y0; y < C.y1; y += 2) for (let x = C.x0; x < C.x1; x += 2) if ((x < C.x0 + 2 || x >= C.x1 - 2 || y < C.y0 + 2 || y >= C.y1 - 2 || !open(x + 1, y + 1)) && !wet(x, y, 2, 2)) put('wallRock', x, y);
  const keep = [...STAIRS.filter(v => !LAIR_STAIRS.includes(v.id)).flatMap(v => [v, v.to]), ...CHESTS].filter(v => v.y >= H0 && v.x >= C.x0);
  const clear = (x, y, w, h) => {
    for (let j = y - 1; j <= y + h; j++) for (let i = x - 1; i <= x + w; i++) if (solid[j][i] || deco[j][i] >= 0 || over[j][i] >= 0 || ground[j][i] === WATER) return false;
    return !LAVA_BRIDGES.some(b => x + w > b.x0 - 4 && x < b.x1 + 4 && y + h > b.y0 - 1 && y < b.y1 + 1) && !keep.some(v => x + w > v.x - 2 && x < v.x + 3 && y + h > v.y - 2 && y < v.y + 3);
  };
  const KIT = ['rock', 'crystal', 'deadTree', 'stone', 'deadTree', 'stone', 'crystalP', 'bush', 'roundTree'];
  for (let n = 0; n < 420; n++) { const name = pick(KIT), o = OBJECTS[name], x = C.x0 + 3 + Math.floor(cr() * 53), y = C.y0 + 3 + Math.floor(cr() * 37); if (clear(x, y, o.w, o.h)) put(name, x, y); }
  // 걸어서 못 가는 외딴 칸은 막는다
  const seen = new Set(), q = [[334, 66]];
  while (q.length) { const [x, y] = q.pop(), k = y * W + x; if (x < C.x0 || x >= C.x1 || y < H0 || y >= H || solid[y][x] || seen.has(k)) continue; seen.add(k); q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
  for (let y = C.y0; y < C.y1; y++) for (let x = C.x0; x < C.x1; x++) if (!solid[y][x] && !seen.has(y * W + x)) { if (deco[y][x] < 0 && over[y][x] < 0) put('stone', x, y); else solid[y][x] = true; }
}

// 38차 고룡의 둥지(별도 난수, x 324~383·y 0~43만): 서쪽 대기 바위 → 돌다리 → 용암 호수 가운데 바위섬
function buildLair({ ground, deco, over, solid }) {
  const lr = rng(20261238), pick = a => a[Math.floor(lr() * a.length)], L = REGIONS.find(r => r.id === 'lair');
  const put = (name, x, y) => {
    const o = OBJECTS[name];
    for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) {
      const idx = t(o.c + i, o.r + j);
      if (j >= o.h - o.solidRows) { deco[y + j][x + i] = idx; solid[y + j][x + i] = true; } else over[y + j][x + i] = idx;
    }
  };
  const isle = (x, y) => ((x + 0.5 - ARENA.x) / ARENA.rx) ** 2 + ((y + 0.5 - ARENA.y) / ARENA.ry) ** 2 < 1;
  const lake = (x, y) => { const a = Math.atan2(y + 0.5 - ARENA.y, x + 0.5 - ARENA.x); return ((x + 0.5 - ARENA.x) / 20) ** 2 + ((y + 0.5 - ARENA.y) / 16) ** 2 < 1 + 0.05 * Math.sin(a * 7) + 0.05 * Math.sin(a * 4 + 1); };
  const pad = (x, y) => ((x + 0.5 - 333.5) / 6.5) ** 2 + ((y + 0.5 - 22.5) / 7) ** 2 < 1;
  const onBridge = (x, y) => LAIR_BRIDGES.some(b => x >= b.x0 && x < b.x1 && y >= b.y0 && y < b.y1);
  for (let y = L.y0; y < L.y1; y++) for (let x = L.x0; x < L.x1; x++) {
    const lava = lake(x, y) && !isle(x, y), walk = isle(x, y) || pad(x, y) || onBridge(x, y);
    ground[y][x] = lava ? WATER : pick(CAVE_FLOOR); solid[y][x] = lava && !onBridge(x, y); // 다리 밑은 늘 용암, 나머지 바닥은 아래에서 바위로 채움
    if (!lava && !walk) solid[y][x] = null; // 채울 자리
  }
  const fill = (x, y) => y >= L.y0 && y < L.y1 && x >= L.x0 && x < L.x1 && solid[y][x] === null;
  for (let y = L.y0; y < L.y1; y += 2) for (let x = L.x0; x < L.x1; x += 2) if (fill(x, y) && fill(x + 1, y) && fill(x, y + 1) && fill(x + 1, y + 1)) put('wallRock', x, y);
  for (let y = L.y0; y < L.y1; y++) for (let x = L.x0; x < L.x1; x++) if (solid[y][x] === null) put('stone', x, y);
  // 대기 바위의 장식(계단·다리 길은 비움)
  for (const [name, x, y] of [['crystal', 329, 18], ['deadTree', 333, 16], ['crystalP', 336, 18], ['bush', 329, 27], ['deadTree', 334, 26], ['crystal', 337, 27]]) {
    const o = OBJECTS[name]; let ok = true;
    for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) if (solid[y + j][x + i] || ground[y + j][x + i] === WATER) ok = false;
    if (ok) put(name, x, y);
  }
}

// 40차 망각의 탑(별도 난수, x 384~503만): 글자 그림대로 벽을 세우고, 바닥에 넓은 자리만 골라 장식을 놓는다
function buildTower({ ground, deco, over, solid }) {
  for (const f of FLOORS40) {
    const fr = rng(20261240 + f.n), pick = a => a[Math.floor(fr() * a.length)];
    const put = (name, x, y) => {
      const o = OBJECTS[name];
      for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) {
        const idx = t(o.c + i, o.r + j);
        if (j >= o.h - o.solidRows) { deco[y + j][x + i] = idx; solid[y + j][x + i] = true; } else over[y + j][x + i] = idx;
      }
    };
    for (let y = f.y0; y < f.y1; y++) for (let x = f.x0; x < f.x1; x++) { ground[y][x] = pick(CAVE_FLOOR); solid[y][x] = false; }
    f.plan.forEach((line, r) => [...line].forEach((ch, c) => { if (ch === '#') put('wallRock', f.x0 + c * 2, f.y0 + r * 2); }));
    const keep = [f.down, belowSpot(f), f.up, f.guard, f.up && { x: f.up.x - 3, y: f.up.y }].filter(Boolean);
    // 벽에서 1칸, 다른 물건에서 2칸 떨어진 자리에만 → 어디서도 길이 막히지 않는다
    const props = [];
    const clear = (x, y, w, h) => {
      for (let j = y - 1; j <= y + h; j++) for (let i = x - 1; i <= x + w; i++) if (solid[j]?.[i] !== false || deco[j][i] >= 0 || over[j][i] >= 0) return false;
      return props.every(p => x + w + 1 < p.x || x > p.x + p.w + 1 || y + h + 1 < p.y || y > p.y + p.h + 1) && !keep.some(v => x + w > v.x - 2 && x < v.x + 3 && y + h > v.y - 2 && y < v.y + 3);
    };
    const KIT = f.n === 6 ? ['crystalP', 'crystalP', 'crystal'] : ['stone', 'crystalP', 'stone', 'crystal', 'rock', 'crystalP', 'deadTree'];
    const R = BOSS_ROOMS.find(b => b.id === 'lord'), arena = (x, y) => f.n === 6 && x >= R.x0 && x < R.x1; // 꼭대기 싸움터는 비움
    for (let n = 0; n < 260; n++) { const name = pick(KIT), o = OBJECTS[name], x = f.x0 + 2 + Math.floor(fr() * 35), y = f.y0 + 2 + Math.floor(fr() * 38); if (!arena(x, y) && clear(x, y, o.w, o.h)) { put(name, x, y); props.push({ x, y, w: o.w, h: o.h }); } }
  }
}

export function buildWorld() {
  const r = rng(20261011);
  const ground = [], deco = [], over = [], solid = [];
  for (let y = 0; y < H0; y++) {
    ground.push(new Array(W).fill(0)); deco.push(new Array(W).fill(-1));
    over.push(new Array(W).fill(-1)); solid.push(new Array(W).fill(false).fill(true, ICE_W)); // 36차: 위층 x324부터는 모두 막힘
  }
  const free = (x, y, w, h) => {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
      if (i < 1 || j < 1 || i >= ICE_W - 1 || j >= H0 - 1 || solid[j][i] || deco[j][i] !== -1 || over[j][i] !== -1) return false;
    }
    return true;
  };
  const place = (name, x, y) => {
    const o = OBJECTS[name];
    for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) {
      if (y + j < 0 || y + j >= H0 || x + i < 0 || x + i >= W) continue;
      const idx = t(o.c + i, o.r + j);
      const isSolidRow = j >= o.h - o.solidRows;
      if (isSolidRow) { deco[y + j][x + i] = idx; solid[y + j][x + i] = true; }
      else over[y + j][x + i] = idx;
    }
  };
  const onPath = (y, h) => y + h > PATH_Y0 - 1 && y < PATH_Y1 + 1;
  // 21차: 성터는 20차 폭(RUIN_W) 기준의 끝 판정으로 놓는다(지도 폭이 늘어도 같은 모양)
  const freeR = (x, y, w, h) => {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= RUIN_W - 1) return false;
    return free(x, y, w, h);
  };

  // ---------- 마을 + 들판 (1차와 같은 순서·같은 난수 → 같은 모양) ----------
  const FIELD_END = 84;
  // 1차 지도 폭(84)만큼은 1차와 같은 난수 순서로, 그 오른쪽은 다른 난수로
  const gr = rng(20261014);
  for (let y = 0; y < H0; y++) for (let x = 0; x < OLD_W; x++) {
    const g = x < FIELD_END ? r : gr;
    ground[y][x] = g() < 0.03 ? GRASS_DECO[Math.floor(g() * 2)] : GRASS[Math.floor(g() * GRASS.length)];
  }
  for (let y = 10; y < 13; y++) for (let x = 3; x < TOWN_W - 2; x++) ground[y][x] = STONE;
  for (let y = 26; y < 29; y++) for (let x = 3; x < TOWN_W - 2; x++) ground[y][x] = STONE;
  for (let y = 10; y < 29; y++) for (let x = 11; x < 13; x++) ground[y][x] = STONE;
  for (let y = 18; y < 26; y++) for (let x = 8; x < 16; x++) ground[y][x] = PLAZA;
  for (let y = 20; y < 24; y++) for (let x = TOWN_W - 2; x < TOWN_W + 8; x++) ground[y][x] = SAND;

  // 바깥 테두리: 들판까지는 소나무, 숲은 소나무, 폐광은 바위
  for (let x = 0; x < 140; x += 2) { place('pine', x, 0); place('pine', x, H0 - 2); }
  for (let y = 2; y < H0 - 2; y += 2) place('pine', 0, y);

  place('houseA', 4, 7); place('houseC', 10, 7); place('houseB', 16, 7);
  place('houseB', 4, 30); place('houseA', 16, 30);
  place('well', 12, 15); place('pot', 9, 12); place('barrel', 10, 12); place('barrel', 15, 12);
  place('sign', TOWN_W - 3, 19);
  for (let i = 0; i < 6; i++) { place('bush', 3 + i * 3, 5); }
  for (let y = 2; y < H0 - 2; y++) {
    if (y >= 19 && y <= 24) continue;
    if (free(TOWN_W, y, 1, 1)) place('bush', TOWN_W, y);
  }

  // 들판 오른쪽 끝(숲과의 경계): 소나무 벽, 가운데 길만 열림 — 들판 물건보다 먼저 세운다
  for (let y = 2; y < H0 - 2; y += 2) if (!onPath(y, 2)) place('pine', FIELD_END - 2, y);

  for (let y = 30; y < 36; y++) for (let x = 56; x < 64; x++) { ground[y][x] = WATER; solid[y][x] = true; }
  for (let y = 8; y < 12; y++) for (let x = 66; x < 71; x++) { ground[y][x] = WATER; solid[y][x] = true; }
  const fieldObjs = ['roundTree', 'roundTree', 'pine', 'rock', 'stone', 'bush'];
  for (let n = 0; n < 70; n++) {
    const name = fieldObjs[Math.floor(r() * fieldObjs.length)];
    const o = OBJECTS[name];
    const x = TOWN_W + 3 + Math.floor(r() * (FIELD_END - TOWN_W - 6)), y = 3 + Math.floor(r() * (H0 - 7));
    if (y + o.h >= 18 && y <= 25 && x < TOWN_W + 12) continue; // 입구 길 비움
    if (x + o.w > FIELD_END - 3) continue;
    if (free(x - 1, y - 1, o.w + 2, o.h + 2)) place(name, x, y);
  }
  for (let n = 0; n < 60; n++) {
    const x = TOWN_W + 2 + Math.floor(r() * (FIELD_END - TOWN_W - 4)), y = 2 + Math.floor(r() * (H0 - 4));
    if (!solid[y][x] && deco[y][x] === -1 && over[y][x] === -1) deco[y][x] = FLOWERS[Math.floor(r() * FLOWERS.length)];
  }

  // ---------- 그늘 숲 ----------
  const fr = rng(20261012);
  for (let y = PATH_Y0 + 1; y < PATH_Y1 - 1; y++) for (let x = 82; x < 140; x++) ground[y][x] = SAND; // 숲길
  // 개울(다리 = 숲길)
  for (let y = 2; y < H0 - 2; y++) {
    if (y >= PATH_Y0 && y < PATH_Y1) continue;
    for (let x = 110; x < 112; x++) { ground[y][x] = WATER; solid[y][x] = true; }
  }
  // 숲과 폐광 경계: 바위 벽(길만 열림)
  for (let y = 2; y < H0 - 2; y += 2) if (!onPath(y, 2)) place('wallRock', 138, y);
  const forestObjs = ['pine', 'pine', 'pine', 'roundTree', 'deadTree', 'bush', 'rock'];
  for (let n = 0; n < 700; n++) {
    const name = forestObjs[Math.floor(fr() * forestObjs.length)];
    const o = OBJECTS[name];
    const x = 86 + Math.floor(fr() * 50), y = 3 + Math.floor(fr() * (H0 - 7));
    if (onPath(y, o.h)) continue;
    if (free(x, y - 1, o.w + 1, o.h + 1)) place(name, x, y);
  }

  // ---------- 잿돌 폐광 ----------
  const mr = rng(20261013);
  for (let y = 0; y < H0; y++) for (let x = 140; x < OLD_W; x++) ground[y][x] = CAVE_FLOOR[Math.floor(mr() * CAVE_FLOOR.length)];
  for (let x = 140; x < OLD_W; x += 2) { place('wallRock', x, 0); place('wallRock', x, H0 - 2); }
  const tunnelRow = y => y + 2 > TUNNEL.y0 && y < TUNNEL.y1; // 굴 줄(y 6·8)은 바위를 세우지 않는다
  for (let y = 2; y < H0 - 2; y += 2) if (!tunnelRow(y)) place('wallRock', OLD_W - 2, y);
  // 동굴 입구 장식(길 양옆)
  place('cave', 140, PATH_Y0 - 3); place('cave', 140, PATH_Y1);
  // 보스 방: 왼쪽 벽(입구 y 20~23), 위·아래 벽
  const R = BOSS_ROOMS[0];
  for (let y = R.y0 - 2; y < R.y1 + 2; y += 2) if (y + 2 <= 20 || y >= 24) place('wallRock', R.x0 - 2, y);
  for (let x = R.x0 - 2; x < OLD_W - 2; x += 2) { place('wallRock', x, R.y0 - 2); place('wallRock', x, R.y1); }
  // 보스 방 바깥(위·아래 남는 곳)은 막힌 바위 — 위쪽은 성터로 가는 굴만 비움
  for (let y = 2; y < R.y0 - 2; y += 2) if (!tunnelRow(y)) for (let x = R.x0 - 2; x < OLD_W - 2; x += 2) if (free(x, y, 2, 2)) place('wallRock', x, y);
  for (let y = R.y1 + 2; y < H0 - 2; y += 2) for (let x = R.x0 - 2; x < OLD_W - 2; x += 2) if (free(x, y, 2, 2)) place('wallRock', x, y);
  place('sign', R.x0 - 4, 19);
  const mineObjs = ['rock', 'rock', 'stone', 'crystal', 'crystalP', 'stone'];
  for (let n = 0; n < 400; n++) {
    const name = mineObjs[Math.floor(mr() * mineObjs.length)];
    const o = OBJECTS[name];
    const x = 144 + Math.floor(mr() * 42), y = 3 + Math.floor(mr() * (H0 - 7));
    if (onPath(y, o.h) && x < 150) continue;
    if (free(x - 1, y - 1, o.w + 2, o.h + 2)) place(name, x, y);
  }

  // ---------- 망자의 성터 (4차, 별도 난수 — 3차 칸의 모양에 영향 없음) ----------
  const ur = rng(20261015);
  const RUIN_FLOOR = [...CAVE_FLOOR, STONE, STONE];
  for (let y = 0; y < H0; y++) for (let x = OLD_W; x < RUIN_W; x++) ground[y][x] = RUIN_FLOOR[Math.floor(ur() * RUIN_FLOOR.length)];
  for (let y = TUNNEL.y0; y < TUNNEL.y1; y++) for (let x = TUNNEL.x0; x < TUNNEL.x1; x++) ground[y][x] = STONE; // 굴 바닥
  for (let x = OLD_W; x < RUIN_W; x += 2) { place('wallRock', x, 0); place('wallRock', x, H0 - 2); }
  for (let y = 2; y < H0 - 2; y += 2) place('wallRock', RUIN_W - 2, y);
  const R2 = BOSS_ROOMS[1];
  for (let y = R2.y0 - 2; y < R2.y1 + 2; y += 2) if (y + 2 <= 20 || y >= 24) place('wallRock', R2.x0 - 2, y);
  for (let x = R2.x0 - 2; x < RUIN_W - 2; x += 2) { place('wallRock', x, R2.y0 - 2); place('wallRock', x, R2.y1); }
  for (let y = 2; y < R2.y0 - 2; y += 2) for (let x = R2.x0 - 2; x < RUIN_W - 2; x += 2) if (freeR(x, y, 2, 2)) place('wallRock', x, y);
  for (let y = R2.y1 + 2; y < H0 - 2; y += 2) for (let x = R2.x0 - 2; x < RUIN_W - 2; x += 2) if (freeR(x, y, 2, 2)) place('wallRock', x, y);
  place('sign', R2.x0 - 4, 19);
  // 무너진 성터: 마른 나무·돌·보라 수정·바위 기둥. 굴 입구와 보스 방 앞길은 비운다
  const ruinObjs = ['deadTree', 'stone', 'crystalP', 'rock', 'wallRock', 'stone'];
  for (let n = 0; n < 320; n++) {
    const name = ruinObjs[Math.floor(ur() * ruinObjs.length)];
    const o = OBJECTS[name];
    const x = OLD_W + 3 + Math.floor(ur() * 40), y = 3 + Math.floor(ur() * (H0 - 7));
    if (x < OLD_W + 8 && y < TUNNEL.y1 + 3) continue; // 굴 입구·순간이동 자리
    if (onPath(y, o.h) && x > R2.x0 - 8) continue;    // 보스 방 앞길
    if (x + o.w > R2.x0 - 3) continue;
    if (freeR(x - 1, y - 1, o.w + 2, o.h + 2)) place(name, x, y);
  }
  // 21차 ⑤ #9: 성터를 20차 순서대로 다 그린 뒤 굴 칸의 네 층을 비운다(바닥은 돌길)
  for (let y = TUNNEL2.y0; y < TUNNEL2.y1; y++) for (let x = TUNNEL2.x0; x < TUNNEL2.x1; x++) {
    ground[y][x] = STONE; deco[y][x] = -1; over[y][x] = -1; solid[y][x] = false;
  }
  // 2칸짜리 바위 윗줄이 굴 바로 위 칸(y 33)에 걸쳐 있으면 아래 반쪽이 사라져 보이므로, 굴 위 칸의 over도 둔다(그림만, 막힘 없음)

  // ---------- 서리 봉우리 (21차, 별도 난수 — 20차 칸의 모양에 영향 없음) ----------
  buildFrost({ ground, deco, over, solid, place, free, onPath });

  // ---------- 32차 지하(별도 난수 — y < H0 칸에 영향 없음) ----------
  buildUnder({ ground, deco, over, solid });
  buildWest({ ground, deco, over, solid }); // 33차(그 밖의 칸에 영향 없음)
  buildIce({ ground, deco, over, solid }); // 34차
  buildCanyon({ ground, deco, over, solid }); // 36차
  buildLair({ ground, deco, over, solid }); // 38차
  buildTower({ ground, deco, over, solid }); // 40차

  // NPC 자리는 막힘(그림은 장면이 그림)
  for (const n of NPCS) solid[n.y][n.x] = true;

  return {
    ground, deco, over, solid, zones: ZONES,
    spawn: { x: 12 * TILE + 8, y: 22 * TILE + 8 },
    labels: [
      { x: 12 * TILE, y: 4 * TILE + 6, text: '바람 마을' },
      { x: (TOWN_W + 4) * TILE, y: 18 * TILE, text: '이슬 들판 →' },
      { x: 87 * TILE, y: 18 * TILE, text: '그늘 숲 →' },
      { x: 145 * TILE, y: 18 * TILE, text: '잿돌 폐광 →' },
      { x: (R.x0 - 4) * TILE + 8, y: 17 * TILE + 8, text: '큰울림의 방' },
      { x: (TUNNEL.x0 - 3) * TILE, y: (TUNNEL.y0 - 1) * TILE, text: '망자의 성터 →' },
      { x: (R2.x0 - 4) * TILE + 8, y: 17 * TILE + 8, text: '기사왕의 방' },
      { x: (TUNNEL2.x0 - 1) * TILE, y: (TUNNEL2.y0 - 1) * TILE, text: '서리 봉우리 →' },
      { x: (BOSS_ROOMS[2].x0 - 4) * TILE + 8, y: 17 * TILE + 8, text: '서리 용의 둥지' },
      { x: 341 * TILE, y: 17 * TILE + 8, text: '용암 고룡의 싸움터 →' }, // 38차
      { x: 472 * TILE, y: 20 * TILE + 2, text: '망각의 왕좌 →' }, // 40차
      ...STAIRS.map(v => ({ x: v.x * TILE + (v.id.startsWith('tw') ? 24 : 8), y: v.y * TILE - 20, text: regionName(regionAtTile(v.to.x, v.to.y).id).replace('망각의 탑 ', v.id.startsWith('tw') ? '' : '망각의 탑 ') + (v.kind === 'down' ? ' ↓' : ' ↑') })),
    ],
  };
}
