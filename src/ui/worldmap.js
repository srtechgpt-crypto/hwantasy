// 6차 큰 지도: [전체](마을~성터 한 장) 또는 지역 하나를 캔버스에 그린다(보기 전용).
// 바닥(땅·벽·출구)은 지역·칸 크기마다 한 번 그려 캐시하고, 글자·표시는 매번 위에 그린다.
import bal from '../../data/balance.js';
import { REGIONS, ZONES, NPCS, BOSS_ROOMS, TELEPORTS, TILE, STAIRS, CHESTS, regionAtTile, regionName } from '../../data/maps.js';

const GROUND = { town: '#b89a6a', field: '#4f8a3e', forest: '#2e5e36', mine: '#6a5d55', ruin: '#5e5068', frost: '#cfe3f0', shaft: '#7a5f45', crypt: '#4a6670', lake: '#6f9a45', glen: '#3f6f72', icecave: '#5f86ad', canyon: '#7d4a3c', lair: '#6e3a30', tower1: '#6e6c74', tower2: '#35648c', tower3: '#6a4a94', tower4: '#8c3a38', tower5: '#a47a34', tower6: '#4a3a68' }; // 40차 · 21차 서리 봉우리, 32차 지하, 33차 호숫가·골짜기
const WATER = 6 * 28 + 23, WATER_COLOR = '#2f6c9c', LAVA_COLOR = '#ff7a24'; // 물은 막힌 칸이지만 파랗게
const WALL = 'rgba(12,14,22,0.85)';
const FONT = "bold %dpx system-ui, 'Malgun Gothic', sans-serif";
// 지도(wmap)는 buildWorld()가 매번 같은 모양으로 만들고 게임 장면도 하나라 지역·칸 크기만 키로 캐시한다
const cache = new Map();

const monName = (id) => bal.monsters.find((m) => m.id === id)?.name ?? id;
const monLevel = (id) => bal.monsters.find((m) => m.id === id)?.level ?? 0;
const recLevel = (id) => bal.maps.find((m) => m.id === id)?.recommendedLevel ?? null;
export const MAP_VIEWS = ['all', ...REGIONS.map((r) => r.id)];
// [전체] 그림에서 누른 위치(가로·세로 0~1) → 지역 id(지역 밖 = null). 32차: 지하는 아래쪽 절반
export function regionAtRatio(fx, fy, wmap) {
  const tx = fx * wmap.solid[0].length, ty = fy * wmap.solid.length;
  return REGIONS.find((r) => tx >= r.x0 && tx < r.x1 && ty >= r.y0 && ty < r.y1)?.id ?? null;
}
// 옆 지역: 순서가 아니라 자리로 찾는다(32차)
export const besideOf = (r, side) => REGIONS.find((o) => !r.id.startsWith('tower') && !o.id.startsWith('tower') && /* 40차: 탑은 계단으로만 이어짐 */ o.y0 === r.y0 && (side === 'L' ? o.x1 === r.x0 : o.x0 === r.x1)) ?? null;

function baseFor(wmap, x0, x1, y0, y1, px) {
  const key = `${x0}:${x1}:${y0}:${y1}:${px}`;
  if (cache.has(key)) return cache.get(key);
  const c = document.createElement('canvas');
  c.width = (x1 - x0) * px; c.height = (y1 - y0) * px;
  const g = c.getContext('2d');
  for (const r of REGIONS) {
    if (r.x1 <= x0 || r.x0 >= x1 || r.y1 <= y0 || r.y0 >= y1) continue;
    g.fillStyle = GROUND[r.id] ?? '#555';
    g.fillRect((Math.max(r.x0, x0) - x0) * px, (Math.max(r.y0, y0) - y0) * px, (Math.min(r.x1, x1) - Math.max(r.x0, x0)) * px, (Math.min(r.y1, y1) - Math.max(r.y0, y0)) * px);
  }
  for (const r of REGIONS) for (let y = Math.max(r.y0, y0); y < Math.min(r.y1, y1); y++) for (let x = Math.max(r.x0, x0); x < Math.min(r.x1, x1); x++) if (wmap.solid[y][x]) { g.fillStyle = wmap.ground[y][x] === WATER ? (r.id === 'canyon' || r.id === 'lair' ? LAVA_COLOR : WATER_COLOR) : WALL; g.fillRect((x - x0) * px, (y - y0) * px, px, px); }
  cache.set(key, c);
  return c;
}

function label(g, text, x, y, size, color = '#fff', align = 'center') {
  g.font = FONT.replace('%d', size);
  g.textAlign = align; g.textBaseline = 'middle';
  g.lineWidth = Math.max(2, size / 4); g.strokeStyle = 'rgba(0,0,0,.85)';
  g.strokeText(text, x, y);
  g.fillStyle = color; g.fillText(text, x, y);
}

function meMarker(g, x, y, r) {
  g.beginPath(); g.arc(x, y, r + 2, 0, Math.PI * 2); g.fillStyle = '#000'; g.fill();
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = '#ffe08a'; g.fill();
}

// view: 'all' 또는 지역 id. knight: {x,y}(픽셀). bossState(id) → {alive, remainMs}
export function drawWorldMap(canvas, { view, wmap, knight, bossState }) {
  const H = wmap.solid.length, W = wmap.solid[0].length;
  const g = canvas.getContext('2d');
  if (view === 'all') {
    const px = 4;
    canvas.width = W * px; canvas.height = H * px;
    g.drawImage(baseFor(wmap, 0, W, 0, H, px), 0, 0);
    for (const r of REGIONS) {
      const cx = ((r.x0 + r.x1) / 2) * px, cy = ((r.y0 + r.y1) / 2) * px;
      if (r.x0 > 0) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(r.x0 * px, r.y0 * px, 1, (r.y1 - r.y0) * px); }
      const lv = recLevel(r.id);
      label(g, r.name, cx, cy - 12, 18, '#ffffff');
      label(g, lv ? `권장 Lv ${lv.min}~${lv.max}` : r.id === 'town' ? '마을' : '보스', cx, cy + 12, 13, '#ffe7a8');
    }
    for (const R of BOSS_ROOMS) { g.strokeStyle = '#ff8a3d'; g.lineWidth = 2; g.strokeRect(R.x0 * px, R.y0 * px, (R.x1 - R.x0) * px, (R.y1 - R.y0) * px); }
    for (const v of STAIRS) { g.fillStyle = '#000'; g.fillRect(v.x * px - 4, v.y * px - 4, 12, 12); g.fillStyle = '#f2c94c'; g.fillRect(v.x * px - 2, v.y * px - 2, 8, 8); }
    if (knight) meMarker(g, (knight.x / TILE) * px, (knight.y / TILE) * px, 5);
    return;
  }
  const r = REGIONS.find((x) => x.id === view);
  if (!r) return;
  const px = 12;
  canvas.width = (r.x1 - r.x0) * px; canvas.height = (r.y1 - r.y0) * px;
  g.drawImage(baseFor(wmap, r.x0, r.x1, r.y0, r.y1, px), 0, 0);
  const X = (tx) => (tx - r.x0) * px, Y = (ty) => (ty - r.y0) * px;
  // 다른 지역으로 가는 길(가장자리의 걸을 수 있는 칸) — 노랑 + 옆 지역 이름
  g.fillStyle = '#f2c94c';
  const ends = [];
  for (let y = r.y0; y < r.y1; y++) {
    if (r.x0 > 0 && !wmap.solid[y][r.x0]) { g.fillRect(0, Y(y), px / 2, px); ends.push(['L', y]); }
    if (r.x1 < W && !wmap.solid[y][r.x1 - 1]) { g.fillRect(canvas.width - px / 2, Y(y), px / 2, px); ends.push(['R', y]); }
  }
  for (const side of ['L', 'R']) {
    const ys = ends.filter((e) => e[0] === side).map((e) => e[1]);
    if (!ys.length) continue;
    const next = besideOf(r, side);
    if (next) label(g, side === 'L' ? `◀ ${next.name}` : `${next.name} ▶`, side === 'L' ? 8 : canvas.width - 8, Y(ys[0]) - 10, 14, '#f2c94c', side === 'L' ? 'left' : 'right');
  }
  // 사냥 구역: 점선 테두리 + 몬스터 이름·레벨
  const used = []; // 40차: 탑은 구역이 겹쳐 이름이 포개짐 → 겹치면 한 줄씩 아래로
  const free = (x, y) => { while (used.some(([a, b]) => Math.abs(a - x) < 170 && Math.abs(b - y) < 22)) y += 22; used.push([x, y]); return y; };
  const tw = r.id.startsWith('tower'), said = new Set();
  if (tw) for (const v of STAIRS) if (regionAtTile(v.x, v.y).id === r.id) used.push([X(v.x), Y(v.y) - 14], [X(v.x), Y(v.y) + px / 2]);
  for (const z of ZONES.filter((z) => z.mapId === r.id).sort((a, b) => (tw ? (b.count === 1) - (a.count === 1) : 0))) { // 탑은 수호자 이름부터 제자리에
    g.setLineDash([6, 5]); g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 2;
    g.strokeRect(X(z.x0), Y(z.y0), (z.x1 - z.x0) * px, (z.y1 - z.y0) * px);
    g.setLineDash([]);
    const cx = X((z.x0 + z.x1) / 2);
    // 지도가 위아래로 길어 스크롤하므로 구역 위쪽과 가운데 두 곳에 적는다
    for (const top of z.count === 1 ? [Y(z.y0) + 30] : tw ? [Y(z.y0) + 26] : [Y(z.y0) + 26, Y((z.y0 + z.y1) / 2) - 10]) {
      [...new Set(z.monsters)].filter((id) => !tw || (!said.has(id) && said.add(id))).forEach((id, i) => label(g, `${monName(id)} Lv${monLevel(id)}`, cx, tw ? free(cx, top) : top + i * 22, 16, z.count === 1 ? '#ffd070' : '#ff9a9a'));
    }
  }
  // 보스 방
  for (const R of BOSS_ROOMS.filter((R) => R.x0 >= r.x0 && R.x1 <= r.x1 && R.y0 >= r.y0 && R.y1 <= r.y1)) {
    g.strokeStyle = '#ff8a3d'; g.lineWidth = 3;
    g.strokeRect(X(R.x0), Y(R.y0), (R.x1 - R.x0) * px, (R.y1 - R.y0) * px);
    const st = bossState?.(R.id);
    const cx = X((R.x0 + R.x1) / 2), cy = Y((R.y0 + R.y1) / 2);
    label(g, `${monName(R.id)} Lv${monLevel(R.id)}`, cx, cy - 12, 16, '#ffb070');
    label(g, st?.alive ? '깨어 있음' : st?.remainMs > 0 ? `${Math.ceil(st.remainMs / 60000)}분 뒤 깨어남` : '', cx, cy + 12, 13, '#ffe7a8');
  }
  // 순간이동 입구
  for (const t of TELEPORTS) {
    const tx = t.x / TILE, ty = t.y / TILE;
    if (tx < r.x0 || tx >= r.x1 || ty < r.y0 || ty >= r.y1) continue;
    label(g, '★', X(tx), Y(ty), 20, '#9fd8ff');
    label(g, '순간이동 도착', X(tx), Y(ty) + 18, 12, '#9fd8ff');
  }
  // 32차: 계단(노랑)·보물 상자
  for (const v of STAIRS.filter((v) => regionAtTile(v.x, v.y).id === r.id)) {
    g.fillStyle = '#000'; g.fillRect(X(v.x) - 4, Y(v.y) - 4, px + 8, px + 8); g.fillStyle = '#f2c94c'; g.fillRect(X(v.x) - 1, Y(v.y) - 1, px + 2, px + 2);
    const near = X(v.x) < 190 && Y(v.y) < 60; // 34차: 왼쪽 위 지역 이름과 겹치면 계단 오른쪽에
    const end = tw && X(v.x) > canvas.width - 110, head = tw && X(v.x) < 90; // 40차: 오른쪽 끝에서 잘리지 않게
    label(g, `계단 → ${regionName(regionAtTile(v.to.x, v.to.y).id)}`, end ? canvas.width - 6 : head ? 6 : near ? X(v.x) + px + 6 : X(v.x) + px / 2, near ? Y(v.y) + px / 2 : Y(v.y) - 14, 14, '#f2c94c', end ? 'right' : head || near ? 'left' : 'center');
  }
  for (const v of CHESTS.filter((v) => v.map === r.id)) label(g, '보물', X(v.x) + px / 2, Y(v.y) + px / 2, 13, '#ffd070');
  // 마을 사람
  if (r.id === 'town') for (const n of NPCS) {
    g.fillStyle = '#6fc3ff'; g.fillRect(X(n.x) + px / 2 - 5, Y(n.y) + px / 2 - 5, 10, 10);
    label(g, n.name, X(n.x) + px / 2, Y(n.y) - 8, 14, '#9fd8ff');
  }
  label(g, r.name, 10, 16, 18, '#ffffff', 'left');
  if (knight && regionAtTile(knight.x / TILE, knight.y / TILE).id === r.id) {
    meMarker(g, X(knight.x / TILE), Y(knight.y / TILE), 7);
    label(g, '나', X(knight.x / TILE), Y(knight.y / TILE) - 18, 14, '#ffe08a');
  }
}
