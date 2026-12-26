// 38차 용암 고룡의 기술(화면과 무관한 계산). 칸 단위 좌표가 아니라 모두 픽셀. 숫자는 bal.wyrm
// 모양 shape = { kind, circles:[{x,y,r}] } 또는 { kind:'breath', x, y, a, len, half } — 예고를 시작할 때 정해지고 움직이지 않는다
export const raging = (hp, maxHp, W) => hp <= maxHp * W.rageHp;
export const nextSkill = (n, W) => W.order[n % W.order.length];
// 이번 공격 차례에 기술을 쓰나: 평타를 every번 쳤거나(붙어 있을 때), 마지막 기술 뒤 idleMs가 지남(멀리 있어도)
export const skillDue = ({ hits, sinceMs, near, rage }, W) => (near && hits >= W.every[rage ? 1 : 0]) || sinceMs >= W.idleMs[rage ? 1 : 0];
export const warnMs = (kind, rage, W) => Math.round(W.skills[kind].warnMs * (rage ? W.rageWarn : 1));

// boss·hero = {x, y}(발 위치), inside(x, y) = 싸움터 안 걸을 수 있는 곳, rand = 0~1 난수
export function makeShape(kind, boss, hero, { rage, W, tile, inside, rand }) {
  const k = W.skills[kind];
  if (kind === 'breath') return { kind, x: boss.x, y: boss.y, a: Math.atan2(hero.y - boss.y, hero.x - boss.x), len: k.len * tile, half: (k.halfDeg * Math.PI) / 180 };
  if (kind === 'stomp') return { kind, circles: [{ x: boss.x, y: boss.y, r: k.r * tile }] };
  const r = k.r * tile, circles = [{ x: hero.x, y: hero.y, r }], want = k.count[rage ? 1 : 0];
  for (let i = 0; i < want * 12 && circles.length < want; i++) { // 자리를 못 찾으면 적은 수로
    const a = rand() * Math.PI * 2, d = (k.near + rand() * (k.far - k.near)) * tile, x = hero.x + Math.cos(a) * d, y = hero.y + Math.sin(a) * d;
    if (inside(x, y) && circles.every(c => Math.hypot(c.x - x, c.y - y) >= r * k.gap)) circles.push({ x, y, r });
  }
  return { kind, circles };
}
export function inShape(s, x, y) {
  if (s.circles) return s.circles.some(c => Math.hypot(x - c.x, y - c.y) <= c.r);
  const dx = x - s.x, dy = y - s.y, d = Math.hypot(dx, dy);
  if (d > s.len) return false;
  if (d < 1) return true;
  let a = Math.abs(Math.atan2(dy, dx) - s.a); if (a > Math.PI) a = Math.PI * 2 - a;
  return a <= s.half;
}
// 용암 웅덩이: 분출이 터진 자리마다. 밟고 있으면 tickMs마다 최대 체력의 pct%(여러 개를 밟아도 한 번)
export const poolsOf = (s, now, W) => (s.kind === 'burst' ? s.circles.map(c => ({ x: c.x, y: c.y, r: c.r * W.pool.scale, until: now + W.pool.ms })) : []);
export const inPool = (pools, x, y, now) => pools.some(p => now < p.until && Math.hypot(x - p.x, y - p.y) <= p.r);
// 기술의 열기: 방어로 못 막는 몫(아머·불굴 감소는 받음)
export const heatDamage = (maxHp, pct, reduce = 0) => Math.floor((maxHp * pct * Math.round((1 - reduce) * 100)) / 10000);
export const poolDamage = (maxHp, W) => Math.max(1, Math.floor((maxHp * W.pool.pct) / 100));
