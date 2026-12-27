// All times are milliseconds unless their name ends in Sec. Prices are gold.
// v2 leaves individual normal drops and gold ranges open; their choices live here.
const weapons = [
  { id: 'woodSword', name: '나무검', kind: 'weapon', min: 1, max: 5, price: 50, shop: true, sellRate: 0.25 },
  { id: 'ironSword', name: '철검', kind: 'weapon', min: 3, max: 9, price: 300, shop: true, sellRate: 0.25, tier: 1 },
  { id: 'steelSword', name: '강철검', kind: 'weapon', min: 5, max: 14, price: 1500, shop: true, sellRate: 0.25, tier: 2 },
  { id: 'deepSword', name: '깊은돌검', kind: 'weapon', min: 8, max: 20, price: 6000, shop: false, sellRate: 0.25, tier: 3 },
  // 4차: 미스릴(대장장이 판매)·망령(기사왕 전용)
  { id: 'mithrilSword', name: '미스릴검', kind: 'weapon', min: 9, max: 22, price: 60000, shop: true, sellRate: 0.25, tier: 4 },
  { id: 'wraithSword', name: '망령검', kind: 'weapon', min: 13, max: 30, price: 30000, shop: false, sellRate: 0.25 },
  // 21차: 서리강(대장장이 판매, 5등급)·용비늘(서리 용 전용). p21 = 21차 아이템(v14 이하 기록에는 없음) [가정]
  { id: 'frostSword', name: '서리강검', kind: 'weapon', min: 14, max: 32, price: 750000, shop: true, sellRate: 0.25, tier: 5, p21: true },
  { id: 'drakeSword', name: '용비늘검', kind: 'weapon', min: 18, max: 40, price: 80000, shop: false, sellRate: 0.25, p21: true },
  // 36차: 용암강(대장장이 판매 + 불타는 협곡, 6등급). p36 = 36차 아이템(v24 이하 기록에는 없음) [가정]
  { id: 'lavaSword', name: '용암강검', kind: 'weapon', min: 20, max: 44, price: 3000000, shop: true, sellRate: 0.25, tier: 6, p36: true },
].map(def => ({ type: 'sword', ...def }));
// 10차 무기 계열: 검 등급(철·강철·깊은돌·미스릴)의 주사위를 바탕으로 계열마다 성격을 준다.
// dmgPct = 최종 피해 %(스킬·치명과 함께 곱함), speedPct = 공격 간격 %(+는 느림, 최소 간격도 같은 비율), crit = 치명 %p, hit = 명중 %p.
// 대검·단검은 피해와 간격이 같은 비율이라 초당 피해는 검과 거의 같고(대검 +4%), 성격(한 방·빠름·치명)만 다르다
export const WEAPON_TYPES = [
  { type: 'sword', noun: '검', desc: '기본 무기' },
  { type: 'twohand', key: 'Greatsword', noun: '대검', dmgPct: 40, speedPct: 35, desc: '느리지만 한 방이 큼' },
  { type: 'axe', key: 'Axe', noun: '도끼', die: [0.4, 1.3], crit: 5, hit: -3, desc: '피해가 들쭉날쭉 · 치명 +5%' },
  { type: 'spear', key: 'Spear', noun: '창', hit: 5, desc: '명중 +5%' },
  { type: 'dagger', key: 'Dagger', noun: '단검', dmgPct: -25, speedPct: -25, crit: 10, desc: '빠르고 치명 +10%' },
];
const WEAPON_TIERS = [['iron', '철', 'ironSword'], ['steel', '강철', 'steelSword'], ['deep', '깊은돌', 'deepSword'], ['mithril', '미스릴', 'mithrilSword'], ['frost', '서리강', 'frostSword'], ['lava', '용암강', 'lavaSword']];
for (const wt of WEAPON_TYPES.slice(1)) {
  WEAPON_TIERS.forEach(([key, pre, baseId], i) => {
    const b = weapons.find(w => w.id === baseId);
    const [lo, hi] = wt.die ?? [1, 1];
    weapons.push({
      id: `${key}${wt.key}`, name: `${pre} ${wt.noun}`, kind: 'weapon', type: wt.type, tier: i + 1,
      min: Math.max(1, Math.floor(b.min * lo)), max: Math.ceil(b.max * hi),
      ...(wt.dmgPct ? { dmgPct: wt.dmgPct } : {}), ...(wt.speedPct ? { speedPct: wt.speedPct } : {}),
      ...(wt.crit ? { crit: wt.crit } : {}), ...(wt.hit ? { hit: wt.hit } : {}),
      price: b.price, shop: b.shop, sellRate: 0.25, ...(b.p21 ? { p21: true } : {}), ...(b.p36 ? { p36: true } : {}),
    });
  });
}
const armors = [
  { id: 'clothArmor', name: '천옷', kind: 'armor', def: 1, price: 40, shop: true, sellRate: 0.25 },
  { id: 'leatherArmor', name: '가죽갑옷', kind: 'armor', def: 3, price: 250, shop: true, sellRate: 0.25, tier: 1 },
  { id: 'chainArmor', name: '사슬갑옷', kind: 'armor', def: 6, price: 1200, shop: true, sellRate: 0.25, tier: 2 },
  { id: 'plateArmor', name: '판금갑옷', kind: 'armor', def: 9, price: 4800, shop: false, sellRate: 0.25, tier: 3 },
  { id: 'mithrilArmor', name: '미스릴갑옷', kind: 'armor', def: 11, price: 50000, shop: true, sellRate: 0.25, tier: 4 },
  { id: 'wraithArmor', name: '망령갑옷', kind: 'armor', def: 14, price: 26000, shop: false, sellRate: 0.25 },
  { id: 'frostArmor', name: '서리강갑옷', kind: 'armor', def: 15, price: 600000, shop: true, sellRate: 0.25, tier: 5, p21: true },
  { id: 'drakeArmor', name: '용비늘갑옷', kind: 'armor', def: 19, price: 70000, shop: false, sellRate: 0.25, p21: true },
  { id: 'lavaArmor', name: '용암강갑옷', kind: 'armor', def: 20, price: 2400000, shop: true, sellRate: 0.25, tier: 6, p36: true }, // 36차
].map(def => ({ slot: 'armor', ...def }));
// 8차: 갑옷 외 7부위(kind 'armor' + slot). 4등급 = 들판·숲·폐광·성터(21차: 5등급 서리 봉우리). 강화는 갑옷 주문서, 1단계마다 방어 +1
const PARTS = [
  ['helm', '투구', ['가죽', '철', '강철', '미스릴', '서리강', '용암강'], t => ({ def: [1, 1, 2, 3, 4, 5][t], hp: [0, 10, 15, 25, 35, 50][t] })],
  ['shirt', '티셔츠', ['면', '질긴', '수호', '미스릴', '서리강', '용암강'], t => ({ hp: [10, 25, 45, 70, 100, 140][t] })],
  ['cloak', '망토', ['천', '가죽', '수호', '미스릴', '서리강', '용암강'], t => ({ def: [1, 1, 2, 3, 4, 5][t], regen: [0, 1, 1, 2, 2, 3][t] })],
  ['gloves', '장갑', ['가죽', '철', '강철', '미스릴', '서리강', '용암강'], t => ({ hit: [2, 4, 6, 8, 10, 12][t], dmg: [0, 1, 2, 3, 4, 6][t] })],
  ['belt', '벨트', ['가죽', '철', '강철', '미스릴', '서리강', '용암강'], t => ({ hp: [15, 30, 50, 80, 115, 160][t] })],
  ['pants', '바지', ['천', '가죽', '사슬', '미스릴', '서리강', '용암강'], t => ({ def: [1, 2, 2, 3, 4, 5][t], hp: [0, 0, 15, 25, 35, 50][t] })],
  ['boots', '부츠', ['가죽', '철', '강철', '미스릴', '서리강', '용암강'], t => ({ def: [0, 1, 1, 2, 3, 4][t], regen: t + 1 })],
];
export const PART_SLOTS = PARTS.map(([slot]) => slot);
const PART_PRICE = [120, 750, 3800, 25000, 360000, 1400000]; // 21차: 5등급은 30레벨대에 미리 사서 성터가 짧아지지 않게 비쌈(시뮬레이터)
const parts = PARTS.flatMap(([slot, noun, tiers, fx]) => tiers.map((pre, t) => ({
  id: `${slot}${t + 1}`, name: `${pre} ${noun}`, kind: 'armor', slot, tier: t + 1, def: 0, ...fx(t), price: PART_PRICE[t], shop: true, sellRate: 0.25, ...(t === 4 ? { p21: true } : {}), ...(t === 5 ? { p36: true } : {}),
})));
const partIds = t => PARTS.map(([slot]) => `${slot}${t}`);
armors.push(...parts);
// 18차 장신구(목걸이·반지): 대장장이에서만(드랍 없음), 세트에 안 셈(acc), 강화는 부위 규칙(갑옷 주문서, 안전 +2), 1단계마다 방어 +1 [가정]
const ACCS = [
  ['neck', '목걸이', ['가죽끈', '은', '금', '미스릴', '서리', '용암'], t => ({ hp: [20, 40, 70, 110, 160, 220][t], regen: [0, 1, 1, 2, 3, 4][t] })],
  ['ring', '반지', ['구리', '은', '금', '미스릴', '서리', '용암'], t => ({ dmg: [1, 2, 3, 5, 7, 10][t], hit: [1, 2, 4, 6, 8, 10][t] })],
];
const ACC_PRICE = [400, 2000, 9000, 60000, 750000, 3000000];
armors.push(...ACCS.flatMap(([slot, noun, tiers, fx]) => tiers.map((pre, t) => ({
  id: `${slot}${t + 1}`, name: `${pre} ${noun}`, kind: 'armor', slot, acc: true, tier: t + 1, def: 0, ...fx(t), price: ACC_PRICE[t], shop: true, sellRate: 0.25, p18: true, ...(t === 4 ? { p21: true } : {}), ...(t === 5 ? { p36: true } : {}),
}))));
// 23차 장신구 2칸(귀걸이·팔찌): 18차 장신구와 같은 규칙, p23 = 23차 아이템(v15 이하 기록에는 없음) [가정]
const ACCS23 = [
  ['ear', '귀걸이', ['구리', '은', '금', '미스릴', '서리', '용암'], t => ({ hit: [1, 2, 3, 4, 5, 6][t], hp: [10, 20, 30, 50, 70, 100][t] })],
  ['wrist', '팔찌', ['가죽', '은', '금', '미스릴', '서리', '용암'], t => ({ def: [1, 1, 2, 3, 4, 5][t], dmg: [0, 1, 1, 2, 3, 4][t] })],
];
armors.push(...ACCS23.flatMap(([slot, noun, tiers, fx]) => tiers.map((pre, t) => ({
  id: `${slot}${t + 1}`, name: `${pre} ${noun}`, kind: 'armor', slot, acc: true, tier: t + 1, def: 0, ...fx(t), price: ACC_PRICE[t], shop: true, sellRate: 0.25, p23: true, ...(t === 5 ? { p36: true } : {}),
}))));
const consumables = [
  { id: 'potion', name: '초급 회복 물약', kind: 'consumable', price: 10, heal: 30, cooldownMs: 1000, shop: true, sellRate: 0.25 },
  { id: 'potionMid', name: '중급 회복 물약', kind: 'consumable', price: 40, heal: 90, cooldownMs: 1000, shop: true, sellRate: 0.25 },
  { id: 'potionHigh', name: '고급 회복 물약', kind: 'consumable', price: 120, heal: 220, cooldownMs: 1000, shop: true, sellRate: 0.25 },
  { id: 'potionSuper', name: '최고급 회복 물약', kind: 'consumable', price: 300, heal: 400, cooldownMs: 1000, shop: true, sellRate: 0.25, p21: true }, // 21차 [가정]
  { id: 'returnScroll', name: '귀환 주문서', kind: 'consumable', price: 15, shop: true, sellRate: 0.25 },
  { id: 'weaponScroll', name: '무기 강화 주문서', kind: 'consumable', price: 120, shop: true, sellRate: 0.25 },
  { id: 'armorScroll', name: '갑옷 강화 주문서', kind: 'consumable', price: 80, shop: true, sellRate: 0.25 },
  // 10차 쓰는 아이템: 버프(bal.buffs, 게임 시계로 남은 시간 저장) · 사냥터 이동 주문서
  { id: 'powerPotion', name: '힘의 물약', kind: 'consumable', price: 150, buff: 'power', shop: true, sellRate: 0.25 },
  { id: 'hastePotion', name: '날쌘 물약', kind: 'consumable', price: 150, buff: 'haste', shop: true, sellRate: 0.25 },
  { id: 'guardPotion', name: '수호 물약', kind: 'consumable', price: 150, buff: 'guard', shop: true, sellRate: 0.25 },
  { id: 'expScroll', name: '경험치 두루마리', kind: 'consumable', price: 800, buff: 'exp', shop: true, sellRate: 0.25 },
  { id: 'huntScroll', name: '사냥터 이동 주문서', kind: 'consumable', price: 30, shop: true, sellRate: 0.25 },
  // 11차: 고급 강화(+1~3 무작위, bal.blessed)·강화 하락(−1, 안 사라짐)·변신(bal.morphs)
  { id: 'weaponScrollB', name: '고급 무기 강화 주문서', kind: 'consumable', price: 900, shop: true, sellRate: 0.25 },
  { id: 'armorScrollB', name: '고급 방어 강화 주문서', kind: 'consumable', price: 600, shop: true, sellRate: 0.25 },
  { id: 'downScroll', name: '강화 하락 주문서', kind: 'consumable', price: 60, shop: true, sellRate: 0.25 },
  { id: 'morphScroll', name: '변신 주문서', kind: 'consumable', price: 300, shop: true, sellRate: 0.25 },
];
// 14차 스킬 카드: 액티브 스킬마다 1종(card_<스킬id>). 등급(일반·고급·희귀·영웅)으로 값·드랍 지역이 다르다. 상점 없음 [가정]
export const SKILL_GRADES = { bash: 'common', block: 'common', dash: 'common', stun: 'uncommon', quake: 'uncommon', heal: 'uncommon', whirl: 'rare', guard: 'rare', counter: 'rare', ult: 'hero' };
export const GRADE_ORDER = ['common', 'uncommon', 'rare', 'hero'];
const CARD_NAMES = { bash: '강타', block: '방패 막기', dash: '돌진 베기', stun: '쇼크 스턴', quake: '대지 가르기', heal: '굳센 의지', whirl: '회오리 베기', guard: '리덕션 아머', counter: '반격의 기운', ult: '성검 강림' };
const CARD_PRICE = { common: 100, uncommon: 240, rare: 600, hero: 1600 };
consumables.push(...Object.entries(SKILL_GRADES).map(([skill, grade]) => ({ id: `card_${skill}`, name: `${CARD_NAMES[skill]} 카드`, kind: 'consumable', price: CARD_PRICE[grade], shop: false, sellRate: 0.25, card: skill, grade })));
const cardsOf = (...grades) => Object.keys(SKILL_GRADES).filter(s => grades.includes(SKILL_GRADES[s])).map(s => `card_${s}`);
// 15차 엘릭서(능력치 영구 +1, 능력치마다 최대 elixirMax)·마법인형 상자. p15 = 15차 아이템(옛 버전 기록에는 없음) [가정]
consumables.push(
  { id: 'elixirStr', name: '힘의 엘릭서', kind: 'consumable', price: 2000, shop: false, sellRate: 0.25, elixir: 'str', p15: true },
  { id: 'elixirDex', name: '민첩의 엘릭서', kind: 'consumable', price: 2000, shop: false, sellRate: 0.25, elixir: 'dex', p15: true },
  { id: 'elixirCon', name: '체력의 엘릭서', kind: 'consumable', price: 2000, shop: false, sellRate: 0.25, elixir: 'con', p15: true },
  { id: 'dollBox', name: '마법인형 상자', kind: 'consumable', price: 3000, shop: true, sellRate: 0.25, dollBox: true, p15: true },
);
const ELIXIRS = ['elixirStr', 'elixirDex', 'elixirCon'];
// 19차 보스 코인: 보스가 반드시 떨어뜨림(큰울림 2·기사왕 4), 잡화상 [보스 코인] 탭에서 특별 물건과 바꿈 [가정]
consumables.push({ id: 'bossCoin', name: '보스 코인', kind: 'consumable', price: 1000, shop: false, sellRate: 0.25, p19: true });
// 지역 단계별 카드 목록(14차 ⑤ #6: 깊은 지역도 낮은 등급이 나오게 누적 — 들판 일반 / 숲 +고급 / 폐광 +희귀 / 성터 +영웅), 보스는 희귀·영웅
const CARD_POOLS = [cardsOf('common'), cardsOf('common', 'uncommon'), cardsOf('common', 'uncommon', 'rare'), cardsOf('common', 'uncommon', 'rare', 'hero'), cardsOf('common', 'uncommon', 'rare', 'hero'), cardsOf('common', 'uncommon', 'rare', 'hero')]; // 21차: 5단계(36차: 6단계도) = 성터와 같음
const BOSS_CARDS = cardsOf('rare', 'hero');
// 10차 희귀 장비: 등급(1~4) 있는 무기·큰 갑옷·부위의 '빛나는' 판(별도 id `<원래>_r`, 상점 없음, 값 2배 — ⑤ #20 판매 돈이 너무 크지 않게).
// 무기 최소·최대 ×1.25 올림, 방어구는 0 아닌 수치 ×1.5 올림 + 최대 체력 +5×등급. 강화 규칙·부위·세트 등급은 원래와 같다
const RARE_FIELDS = ['def', 'hit', 'dmg', 'regen'];
const rareOf = d => (d.kind === 'weapon'
  ? { ...d, id: `${d.id}_r`, name: `빛나는 ${d.name}`, rare: true, base: d.id, shop: false, price: d.price * 2, min: Math.ceil(d.min * 1.25), max: Math.ceil(d.max * 1.25) }
  : { ...d, id: `${d.id}_r`, name: `빛나는 ${d.name}`, rare: true, base: d.id, shop: false, price: d.price * 2,
    ...Object.fromEntries(RARE_FIELDS.filter(f => d[f]).map(f => [f, Math.ceil(d[f] * 1.5)])), hp: Math.ceil((d.hp ?? 0) * 1.5) + 5 * d.tier });
const rareWeapons = weapons.filter(d => d.tier).map(rareOf);
const rareArmors = armors.filter(d => d.tier && !d.acc).map(rareOf); // 18차: 장신구는 희귀판 없음
weapons.push(...rareWeapons);
armors.push(...rareArmors);
export const RARE_POOLS = [1, 2, 3, 4, 5, 6].map(t => [...rareWeapons, ...rareArmors].filter(d => d.tier === t).map(d => d.id));
// 새 무기 계열(검·희귀 제외) 등급별 목록 — 일반 몬스터 드랍
const TYPE_POOLS = [1, 2, 3, 4, 5, 6].map(t => weapons.filter(d => d.tier === t && d.type !== 'sword' && !d.rare).map(d => d.id));
// 23차 영웅·전설 장비: 4·5등급(미스릴·서리강) 무기 5계열 + 큰 갑옷의 보스 전용판(id `<원래>_h`·`_l`, rank, from = 원래 id, 상점 없음).
// 무기 최소·최대 ×1.35/×1.6 올림, 갑옷 방어 ×1.35/×1.6 올림 + 최대 체력. 특수 효과는 종류로 고정(저장은 id만): [가정]
// 검·창 = 흡혈(stealPct, 때린 피해의 %만큼 회복), 대검·도끼 = 치명 %p(crit에 더함), 단검 = 공격 간격 −%(atkPct), 갑옷 = 최대 체력 %(hpPct)
export const RANKS = { hero: { pre: '영웅의', mult: 1.35, price: 3, i: 0 }, legend: { pre: '전설의', mult: 1.6, price: 6, i: 1 } };
const RANK_OPT = { sword: ['stealPct', 3, 6], spear: ['stealPct', 3, 6], twohand: ['crit', 6, 12], axe: ['crit', 6, 12], dagger: ['atkPct', 5, 10] };
const rankOf = (d, rank) => {
  const r = RANKS[rank], suffix = rank === 'hero' ? '_h' : '_l';
  const head = { ...d, id: `${d.id}${suffix}`, name: `${r.pre} ${d.name}`, rank, from: d.id, shop: false, price: d.price * r.price, p23: true };
  delete head.p21; // 5등급도 p23으로만 구분(v16에서 처음 생김)
  if (d.kind === 'weapon') {
    const [key, hero, legend] = RANK_OPT[d.type ?? 'sword'];
    return { ...head, min: Math.ceil(d.min * r.mult), max: Math.ceil(d.max * r.mult), [key]: (key === 'crit' ? d.crit ?? 0 : 0) + (r.i ? legend : hero) };
  }
  return { ...head, def: Math.ceil(d.def * r.mult), hp: [[40, 60, 80], [80, 120, 160]][r.i][d.tier - 4], hpPct: r.i ? 8 : 4 };
};
// 36차: 영웅·전설은 보스가 떨어뜨리는 4·5등급만 — ⑤ #1. 6등급(용암강)은 38차 맨 끝 블록에서 따로
const ranked = d => d.tier === 4 || d.tier === 5;
const rankBases = [...weapons.filter(d => ranked(d) && !d.rare), ...armors.filter(d => d.slot === 'armor' && ranked(d) && !d.rare)];
const rankItems = rank => rankBases.map(d => rankOf(d, rank));
const heroItems = rankItems('hero'), legendItems = rankItems('legend');
for (const d of [...heroItems, ...legendItems]) (d.kind === 'weapon' ? weapons : armors).push(d);
const rankPool = (list, t) => list.filter(d => d.tier === t).map(d => d.id);
export const HERO_POOLS = { 4: rankPool(heroItems, 4), 5: rankPool(heroItems, 5) };
export const LEGEND_POOLS = { 4: rankPool(legendItems, 4), 5: rankPool(legendItems, 5) };
// 25차 큰 갑옷 계열: 지금 줄 = 중갑(line 없음), 경갑(light: 방어 낮음 + 명중·공격 간격 −%), 로브(robe: 방어 낮음 + 체력·회복).
// 희귀·영웅·전설 목록을 만든 뒤에 넣어 RARE/HERO/LEGEND_POOLS 내용이 그대로. 값은 같은 등급 중갑과 같고 모두 대장장이 판매(드랍 없음) [가정]
export const ARMOR_LINES = [
  { line: 'heavy', noun: '중갑', desc: '방어가 가장 높음' },
  { line: 'light', noun: '경갑', desc: '가볍고 빠름 · 명중·공격 속도' },
  { line: 'robe', noun: '로브', desc: '방어는 낮고 체력·회복' },
];
const LINE_ROWS = {
  light: [['사냥꾼 가죽옷', 2, { hit: 2, atkPct: 2 }], ['그림자 가죽옷', 4, { hit: 3, atkPct: 3 }], ['정찰병 경갑', 6, { hit: 4, atkPct: 3 }], ['미스릴 경갑', 7, { hit: 5, atkPct: 4 }], ['서리강 경갑', 9, { hit: 6, atkPct: 5 }], ['용암강 경갑', 12, { hit: 8, atkPct: 6 }]],
  robe: [['수련자 로브', 1, { hp: 15, regen: 1 }], ['현자의 로브', 2, { hp: 25, regen: 2 }], ['마력 로브', 4, { hp: 40, regen: 2 }], ['미스릴 로브', 6, { hp: 50, regen: 2 }], ['서리 로브', 8, { hp: 70, regen: 3 }], ['용암 로브', 11, { hp: 95, regen: 4 }]], // 비교 점수(전투력)가 같은 등급 중갑보다 조금 낮게(⑤ 결정 12 — 시뮬레이터)
};
const HEAVY_BY_TIER = [1, 2, 3, 4, 5, 6].map(t => armors.find(d => d.slot === 'armor' && d.tier === t && !d.rare && !d.rank));
for (const [line, list] of Object.entries(LINE_ROWS)) {
  list.forEach(([name, def, fx], i) => armors.push({
    id: `${line}Armor${i + 1}`, name, kind: 'armor', slot: 'armor', line, tier: i + 1, def, ...fx,
    price: HEAVY_BY_TIER[i].price, shop: true, sellRate: 0.25, p25: true, ...(i === 5 ? { p36: true } : {}),
  }));
}
// 25차 이름난 장비: 몬스터마다 1개(그 몬스터만 떨어뜨림, drops 맨 끝). tier 없음(세트·희귀 목록·세트 후보에 안 셈 — 망령검처럼), 상점 없음.
// 무기는 그 지역 등급 같은 계열 무기를 복사(계열 성격 dmgPct·speedPct·crit·hit 그대로 — ⑤ #5)해 최소·최대 ×1.15 올림 + 효과(치명은 더함).
// 방어구 효과 필드: def·hp·hit·dmg·regen·crit·atkPct·movePct·expPct·goldPct·hpPct [가정]
const NAMED_ROWS = [
  ['jelly', 'jellyRing', '말랑 젤리 반지', 'ring', 1, { hp: 30, regen: 1 }],
  ['mouse', 'mouseBoots', '들쥐 가죽 부츠', 'boots', 1, { def: 1, movePct: 8 }],
  ['hopfrog', 'frogCloak', '개굴 망토', 'cloak', 1, { def: 1, hit: 3, regen: 1 }],
  ['goblin', 'goblinHelm', '고블린 족장 투구', 'helm', 1, { def: 2, hp: 15, dmg: 1 }],
  ['raccoon', 'raccoonNeck', '너구리 꼬리 목걸이', 'neck', 2, { hp: 30, goldPct: 8 }],
  ['vine', 'vineSpear', '덩굴 가시창', 'spear', 2, { stealPct: 2 }],
  ['nightwing', 'nightDagger', '밤깃 단검', 'dagger', 2, { crit: 5, atkPct: 3 }],
  ['crab', 'crabArmor', '게딱지 갑옷', 'armor', 3, { def: 10, hp: 20, hit: -2 }],
  ['ember', 'emberAxe', '잿불 도끼', 'axe', 3, { crit: 4 }],
  ['stalker', 'shadowGloves', '흑암의 장갑', 'gloves', 3, { hit: 8, dmg: 3, atkPct: 3 }],
  ['wisp', 'wispEar', '넋의 귀걸이', 'ear', 4, { hp: 40, expPct: 6 }],
  ['skull', 'skullBlade', '불꽃해골 대검', 'twohand', 4, { crit: 6 }],
  ['warden', 'wardenBelt', '파수꾼의 벨트', 'belt', 4, { hp: 100, def: 2 }],
  ['eye', 'eyeRing', '저주받은 눈 반지', 'ring', 4, { dmg: 6, crit: 3 }],
  ['frostjelly', 'frostWrist', '서리 젤리 팔찌', 'wrist', 5, { def: 4, regen: 3 }],
  ['icesprite', 'spriteCloak', '정령의 망토', 'cloak', 5, { def: 5, hit: 6, movePct: 5 }],
  ['frostbeetle', 'beetleHelm', '갑각충 투구', 'helm', 5, { def: 6, hp: 50 }],
  ['blizzsnake', 'blizzSword', '눈보라 검', 'sword', 5, { stealPct: 4, atkPct: 3 }],
  ['boss', 'echoBoots', '큰울림의 부츠', 'boots', 3, { def: 3, regen: 3, movePct: 12 }],
  ['lich', 'lichCloak', '기사왕의 망토', 'cloak', 4, { def: 4, dmg: 3, hpPct: 3 }],
  ['drake', 'drakeNeck', '서리 용의 목걸이', 'neck', 5, { hp: 120, dmg: 4, expPct: 5 }],
  // 36차 불타는 협곡
  ['lavahound', 'houndBoots', '사냥개 발톱 부츠', 'boots', 6, { def: 4, regen: 5, movePct: 10 }],
  ['scalelancer', 'scaleSpear', '불비늘 창', 'spear', 6, { stealPct: 3, crit: 4 }],
  ['lavagiant', 'giantBelt', '용암 거인의 벨트', 'belt', 6, { hp: 200, def: 4, dmg: 3 }],
  ['wyrm', 'wyrmRing', '고룡의 심장 반지', 'ring', 6, { hp: 100, dmg: 10, crit: 4 }], // 38차
  // 39차: 전용 장비가 없던 몬스터 10종(p39)
  ['reedturtle', 'turtleShirt', '갈대거북 등딱지 셔츠', 'shirt', 1, { hp: 25, def: 2 }],
  ['bladefly', 'bladeflyEar', '칼날잠자리 귀걸이', 'ear', 1, { hit: 4, atkPct: 2 }],
  ['capling', 'caplingHelm', '버섯돌이 갓', 'helm', 2, { def: 2, hp: 20, regen: 2 }],
  ['sporemoth', 'mothCloak', '포자나방 날개 망토', 'cloak', 2, { def: 2, movePct: 6, hit: 3 }],
  ['minecart', 'cartBoots', '폭주 광차 부츠', 'boots', 3, { def: 2, regen: 3, movePct: 8 }],
  ['molefiend', 'moleClaw', '굴착귀 발톱 장갑', 'gloves', 3, { hit: 6, dmg: 4, goldPct: 5 }],
  ['bonesoldier', 'boneSword', '해골 병사의 검', 'sword', 4, { stealPct: 3 }],
  ['gravekeeper', 'graveNeck', '묘지기의 목걸이', 'neck', 4, { hp: 90, regen: 3, expPct: 5 }],
  ['frostling', 'frostlingGloves', '새끼 서리용 장갑', 'gloves', 5, { hit: 10, dmg: 5, crit: 3 }],
  ['icegolem', 'golemPants', '얼음 골렘 바지', 'pants', 5, { def: 7, hp: 60 }],
];
const WEAPON_TYPE_IDS = WEAPON_TYPES.map(t => t.type);
const ACC_SLOTS = ['neck', 'ring', 'ear', 'wrist'];
const NAMED39 = new Set(['reedturtle', 'bladefly', 'capling', 'sporemoth', 'minecart', 'molefiend', 'bonesoldier', 'gravekeeper', 'frostling', 'icegolem']);
const NAMED_PRICE = PART_PRICE; // 팔면 같은 등급 부위값(파는 돈으로 성장이 빨라지지 않게 — 시뮬레이터)
export const NAMED_ITEMS = NAMED_ROWS.map(([from, id, name, where, tier, fx]) => {
  const head = { id, name, named: true, from, area: tier, shop: false, sellRate: 0.25, ...(NAMED39.has(from) ? { p39: true } : { p25: true }), ...(from === 'wyrm' ? { p38: true } : tier === 6 ? { p36: true } : {}) };
  if (WEAPON_TYPE_IDS.includes(where)) {
    const b = weapons.find(w => w.type === where && w.tier === tier && !w.rare && !w.rank);
    const { tier: _tier, p21: _p21, shop: _shop, price: _price, ...base } = b;
    return { ...base, ...head, min: Math.ceil(b.min * 1.05), max: Math.ceil(b.max * 1.05), price: b.price, ...fx, ...(fx.crit ? { crit: (b.crit ?? 0) + fx.crit } : {}) };
  }
  return { ...head, kind: 'armor', slot: where, ...(ACC_SLOTS.includes(where) ? { acc: true } : {}), def: 0, ...fx, price: NAMED_PRICE[tier - 1] };
});
for (const d of NAMED_ITEMS) (d.kind === 'weapon' ? weapons : armors).push(d);
// 몬스터 id → 이름난 장비 드랍(맨 끝에 붙임 — 한 번 굴릴 때 앞 항목 결과는 그대로, ⑤ #2). 들판 0.005·그 밖 일반 0.003·보스 0.1 [가정: 일반 200~333마리에 1개]
const NAMED_DROP = Object.fromEntries(NAMED_ROWS.map(([from, id]) => [from, id]));
// 일반 몬스터 드랍(지역 단계별). 4차부터 몬스터마다 드랍을 명시한다(순번으로 정하지 않음)
// 8차: 물약 종류(지역별)·부위 장비(그 지역 등급, 부위마다 partChance)
// 10차: pool 드랍 = 한 번 굴려 맞으면 목록 중 하나(다음 난수로 고름). 새 무기 계열(typeChance)·희귀(전체 0.002)
const normalDrops = (scroll, scrollA, weapon, armor, gearChance, potions, tier, partChance, typeChance) => [
  ...potions.map(([id, chance]) => ({ id, count: 1, chance })),
  ...partIds(tier).map(id => ({ id, count: 1, chance: partChance })),
  { id: 'weaponScroll', count: 1, chance: scroll },
  { id: 'armorScroll', count: 1, chance: scrollA },
  { id: weapon, count: 1, chance: gearChance },
  { id: armor, count: 1, chance: gearChance },
  { pool: TYPE_POOLS[tier - 1], count: 1, chance: typeChance },
  { pool: RARE_POOLS[tier - 1], count: 1, chance: 0.002 },
  // 11차: 고급 강화 주문서(폐광·성터만)
  ...(tier >= 3 ? [{ id: 'weaponScrollB', count: 1, chance: 0.002 }, { id: 'armorScrollB', count: 1, chance: 0.002 }] : []),
  // 14차: 스킬 카드(지역 단계 목록 중 하나) [가정]
  { pool: CARD_POOLS[tier - 1], count: 1, chance: tier === 1 ? 0.008 : 0.01 }, // ⑤ #5: 한 스킬 Lv5(11장)를 목표로 할 수 있게 [가정]
  // 15차: 성터에서만 엘릭서(아주 드묾) [가정]
  ...(tier >= 4 ? [{ pool: ELIXIRS, count: 1, chance: 0.0005 }] : []), // 21차: 서리 봉우리도
];
const FIELD_DROPS = normalDrops(0.01, 0.015, 'ironSword', 'leatherArmor', 0.005, [['potion', 0.06]], 1, 0.0015, 0.005);
const FOREST_DROPS = normalDrops(0.02, 0.025, 'steelSword', 'chainArmor', 0.01, [['potion', 0.04], ['potionMid', 0.02]], 2, 0.002, 0.008);
const MINE_DROPS = normalDrops(0.03, 0.04, 'steelSword', 'chainArmor', 0.01, [['potionMid', 0.04], ['potionHigh', 0.01]], 3, 0.002, 0.01);
const RUIN_DROPS = normalDrops(0.03, 0.04, 'mithrilSword', 'mithrilArmor', 0.01, [['potionMid', 0.03], ['potionHigh', 0.03]], 4, 0.002, 0.006);
const FROST_DROPS = normalDrops(0.03, 0.04, 'frostSword', 'frostArmor', 0.01, [['potionHigh', 0.04], ['potionSuper', 0.02]], 5, 0.002, 0.006); // 21차
const LAVA_DROPS = normalDrops(0.03, 0.04, 'lavaSword', 'lavaArmor', 0.004, [['potionHigh', 0.03], ['potionSuper', 0.04]], 6, 0.001, 0.003); // 36차
const towerStat = lv => { const n = lv - 59; return { hp: 3900 + 150 * n, atk: Math.round(134 + 3.2 * n), def: Math.round(128 + 2.4 * n), exp: 15600 + 900 * n, gold: 470 + 18 * n }; }; // 40차
// [id, 이름, 레벨, 체력, 공격, 방어, 경험치, 평균 돈, 지역, 보스, 드랍]
// 8차 몬스터: 기사 능력치 성장(힘·민첩·체력)·부위 장비를 상쇄하려고 체력 ×1.5~2.0, 방어는 지역 안 레벨이 높을수록 더(tools/tune8.mjs로 맞춤).
// 공격은 그대로(옛 기록이 변환 직후 위험해지지 않게)
const rows = [
  ['jelly', '풀젤리', 1, 24, 4, 2, 8, 5, 'field', false, FIELD_DROPS],
  ['mouse', '들쥐', 2, 36, 6, 3, 14, 7, 'field', false, FIELD_DROPS],
  ['hopfrog', '개굴새', 4, 60, 9, 4, 32, 11, 'field', false, FIELD_DROPS],
  ['goblin', '숲고블린', 6, 90, 12, 5, 58, 16, 'field', false, FIELD_DROPS],
  ['raccoon', '들너구리', 9, 166, 17, 8, 120, 26, 'forest', false, FOREST_DROPS],
  ['vine', '덩굴뱀', 11, 219, 20, 11, 170, 33, 'forest', false, FOREST_DROPS],
  ['nightwing', '밤깃발톱', 13, 263, 24, 13, 230, 40, 'forest', false, FOREST_DROPS],
  ['crab', '광맥게', 17, 437, 31, 22, 400, 60, 'mine', false, MINE_DROPS],
  ['ember', '잿불턱', 20, 551, 36, 28, 560, 75, 'mine', false, MINE_DROPS],
  ['stalker', '흑암보행자', 24, 703, 43, 35, 800, 95, 'mine', false, MINE_DROPS],
  // 9차: 스킬(성검·강타·막기·회복·반격)을 쓰면 보스가 쉬워져 큰울림 5600/74→6500/84, 기사왕 9000/96→10500/110
  //      (스킬을 써도 큰울림은 초급만이면 위험·중급이면 안전, 기사왕은 고급이면 물약 절반)
  ['boss', '폐광의 큰울림', 28, 6500, 84, 32, 9000, 1500, 'mine', true, [
    { id: 'weaponScroll', count: 2, guaranteed: true },
    { id: 'armorScroll', count: 2, guaranteed: true },
    { id: 'deepSword', count: 1, chance: 0.15 },
    { id: 'plateArmor', count: 1, chance: 0.15 },
    { pool: RARE_POOLS[2], count: 1, chance: 0.3 },
    { id: 'weaponScrollB', count: 1, chance: 0.2 },
    { id: 'armorScrollB', count: 1, chance: 0.2 },
    { pool: BOSS_CARDS, count: 1, chance: 0.4 },
    { pool: ELIXIRS, count: 1, chance: 0.15 }, // 15차
    { id: 'dollBox', count: 1, chance: 0.1 },
    { id: 'bossCoin', count: 2, guaranteed: true }, // 19차
    { pool: HERO_POOLS[4], count: 1, chance: 0.03 }, // 23차: 맨 끝에 붙여 앞 항목 난수 순서 그대로 [가정]
  ]],
  // 4차: 망자의 성터(권장 31~40). 10차: 미스릴 세트·희귀·새 무기로 30→40이 빨라져 경험치 ×0.93(1102·1598·2344·3380 → 아래 값)
  ['wisp', '떠도는 넋', 30, 940, 48, 40, 1025, 120, 'ruin', false, RUIN_DROPS],
  ['skull', '불꽃해골', 33, 1120, 64, 52, 1486, 140, 'ruin', false, RUIN_DROPS],
  ['warden', '성터 파수꾼', 36, 1400, 68, 64, 2180, 165, 'ruin', false, RUIN_DROPS],
  ['eye', '저주의 눈', 39, 1640, 70, 76, 3143, 190, 'ruin', false, RUIN_DROPS],
  ['lich', '망령 기사왕', 42, 10500, 110, 50, 30000, 3000, 'ruin', true, [
    { id: 'weaponScroll', count: 3, guaranteed: true },
    { id: 'armorScroll', count: 3, guaranteed: true },
    { id: 'wraithSword', count: 1, chance: 0.1 },
    { id: 'wraithArmor', count: 1, chance: 0.1 },
    { pool: RARE_POOLS[3], count: 1, chance: 0.3 },
    { id: 'weaponScrollB', count: 1, chance: 0.2 },
    { id: 'armorScrollB', count: 1, chance: 0.2 },
    { pool: BOSS_CARDS, count: 1, chance: 0.4 },
    { pool: ELIXIRS, count: 1, chance: 0.15 }, // 15차
    { id: 'dollBox', count: 1, chance: 0.1 },
    { id: 'bossCoin', count: 4, guaranteed: true }, // 19차
    { pool: HERO_POOLS[4], count: 1, chance: 0.08 }, // 23차 [가정]
    { pool: LEGEND_POOLS[4], count: 1, chance: 0.02 },
  ]],
  // 21차: 서리 봉우리(권장 41~50). 시뮬레이터 3회에서 젤리 39~40 → 정령 41~42 → 갑각충 43~44 → 뱀 45~49가 차례로 주 대상이 되게 맞춤
  //      (방어가 높을수록 경험치/체력 비율을 올림). 40→50 시간은 progression.late(필요치 ×1.33)로 맞춤 [계산: 시뮬레이터]
  ['frostjelly', '서리 젤리', 41, 1600, 84, 86, 3500, 215, 'frost', false, FROST_DROPS],
  ['icesprite', '얼음 정령', 44, 1920, 92, 98, 4860, 240, 'frost', false, FROST_DROPS],
  ['frostbeetle', '서리 갑각충', 47, 2240, 100, 106, 6300, 270, 'frost', false, FROST_DROPS],
  ['blizzsnake', '눈보라 뱀', 49, 2560, 108, 114, 7920, 300, 'frost', false, FROST_DROPS],
  ['drake', '서리 용', 52, 16000, 140, 70, 80000, 6000, 'frost', true, [
    { id: 'weaponScroll', count: 4, guaranteed: true },
    { id: 'armorScroll', count: 4, guaranteed: true },
    { id: 'drakeSword', count: 1, chance: 0.1 },
    { id: 'drakeArmor', count: 1, chance: 0.1 },
    { pool: RARE_POOLS[4], count: 1, chance: 0.3 },
    { id: 'weaponScrollB', count: 1, chance: 0.2 },
    { id: 'armorScrollB', count: 1, chance: 0.2 },
    { pool: BOSS_CARDS, count: 1, chance: 0.4 },
    { pool: ELIXIRS, count: 1, chance: 0.2 },
    { id: 'dollBox', count: 1, chance: 0.1 },
    { id: 'bossCoin', count: 6, guaranteed: true },
    { pool: HERO_POOLS[5], count: 1, chance: 0.08 }, // 23차 [가정]
    { pool: LEGEND_POOLS[5], count: 1, chance: 0.02 },
  ]],
  // 32차 지하(p32 = v20 이하 기록에는 없음): 옆 레벨 몬스터 사이 값 [가정]. 드랍은 바로 위층 표 그대로
  ['minecart', '폭주 광차', 26, 800, 46, 37, 820, 100, 'shaft', false, MINE_DROPS],
  ['molefiend', '굴착귀', 29, 900, 49, 40, 910, 112, 'shaft', false, MINE_DROPS],
  ['bonesoldier', '해골 병사', 34, 1200, 65, 55, 1600, 145, 'crypt', false, RUIN_DROPS],
  ['gravekeeper', '묘지기 망령', 38, 1560, 69, 72, 2850, 182, 'crypt', false, RUIN_DROPS],
  // 33차 바깥 두 구역(p33 = v21 이하 기록에는 없음): 들판 끝(6)과 숲(9), 숲 끝(13)과 폐광(17) 사이 값 [가정]
  ['reedturtle', '갈대거북', 5, 75, 10, 5, 44, 13, 'lake', false, FIELD_DROPS],
  ['bladefly', '칼날잠자리', 8, 132, 15, 7, 94, 22, 'lake', false, FIELD_DROPS],
  ['capling', '버섯돌이', 12, 240, 22, 12, 198, 36, 'glen', false, FOREST_DROPS],
  ['sporemoth', '포자나방', 15, 345, 28, 17, 300, 49, 'glen', false, FOREST_DROPS],
  // 34차 얼음 동굴(p34 = v22 이하 기록에는 없음): 서리 봉우리 네 종 사이·바로 위 값 [가정]
  ['frostling', '새끼 서리용', 46, 2100, 96, 103, 5700, 257, 'icecave', false, FROST_DROPS],
  ['icegolem', '얼음 골렘', 50, 2700, 111, 117, 8500, 312, 'icecave', false, FROST_DROPS],
  // 36차 불타는 협곡(p36 = v24 이하 기록에는 없음): 50~60레벨 [가정 — 시뮬레이터로 맞춤]
  ['lavahound', '용암 사냥개', 52, 2900, 114, 117, 10000, 350, 'canyon', false, LAVA_DROPS],
  ['scalelancer', '불비늘 창병', 55, 3300, 122, 122, 12300, 400, 'canyon', false, LAVA_DROPS],
  ['lavagiant', '용암 거인', 59, 3900, 134, 128, 15600, 470, 'canyon', false, LAVA_DROPS],
  // 38차 고룡의 둥지(p38 = v26 이하 기록에는 없음) [가정]. 영웅·전설 용암강 드랍은 그 장비를 만든 뒤 WYRM_DROPS에 채운다
  ['wyrm', '용암 고룡', 62, 34000, 185, 78, 170000, 9500, 'lair', true, []],
  // 40차 망각의 탑(p40 = v28 이하 기록에는 없음): 층마다 둘 [가정]. 협곡 마지막(59)에서 레벨마다 체력 +150·공격 +3.2·방어 +2.4·경험치 +900·돈 +18
  ...[['tw1a', '잊힌 병사', 61], ['tw1b', '돌비늘 사냥개', 62], ['tw2a', '심연 뱀', 64], ['tw2b', '물빛 창병', 65], ['tw3a', '환영의 눈', 67], ['tw3b', '보랏빛 망령', 68], ['tw4a', '핏빛 악귀', 70], ['tw4b', '쇠뿔 파쇄귀', 71], ['tw5a', '금빛 친위병', 73], ['tw5b', '황금 골렘', 75]]
    .map(([id, name, lv]) => { const s = towerStat(lv); return [id, name, lv, s.hp, s.atk, s.def, s.exp, s.gold, `tower${id[2]}`, false, LAVA_DROPS]; }),
  // 층 수호자(보스 아님, 층에 하나): 체력 4.5배(직접 싸워 2~3분)·경험치·돈 6배, 공격 1.3배. 드랍은 탑 장비를 만든 뒤 붙인다
  ...[['tw1g', '문지기 석상', 63], ['tw2g', '심연 비룡', 66], ['tw3g', '환영의 군주', 69], ['tw4g', '핏빛 거인', 72], ['tw5g', '금빛 친위대장', 76]]
    .map(([id, name, lv]) => { const s = towerStat(lv); return [id, name, lv, s.hp * 4.5, Math.round(s.atk * 1.3), s.def, s.exp * 6, s.gold * 6, `tower${id[2]}`, false, []]; }),
  ['lord', '망각의 군주', 78, 46000, 245, 105, 420000, 24000, 'tower6', true, []],
];
const P32_MAPS = ['shaft', 'crypt'], P33_MAPS = ['lake', 'glen'], P34_MAPS = ['icecave'], P36_MAPS = ['canyon'], P38_MAPS = ['lair'];
// 5차(대표님 의견 '돈이 너무 없다'): 일반 몬스터 돈 평균 × 2.5(반올림). 보스는 그대로
const NORMAL_GOLD_MULT = 2.5;
const monsters = rows.map(([id, name, level, hp, atk, def, exp, base, mapId, isBoss, drops]) => ({ id, name, level, hp, atk, def, exp, mapId, isBoss, drops, average: isBoss ? base : Math.round(base * NORMAL_GOLD_MULT) }))
  .map(({ id, name, level, hp, atk, def, exp, average, mapId, isBoss, drops }) => ({
  id, name, level, hp, atk, def, exp, mapId, isBoss, ...(P32_MAPS.includes(mapId) ? { p32: true } : P33_MAPS.includes(mapId) ? { p33: true } : P34_MAPS.includes(mapId) ? { p34: true } : P36_MAPS.includes(mapId) ? { p36: true } : P38_MAPS.includes(mapId) ? { p38: true } : mapId.startsWith('tower') ? { p40: true, ...(id.endsWith('g') ? { guard: true } : {}) } : {}),
  gold: { min: Math.ceil(average * 0.8), max: 2 * average - Math.ceil(average * 0.8) },
  drops: [
    ...drops.map(drop => (drop.pool ? { ...drop, pool: [...drop.pool] } : { ...drop })),
    ...(NAMED_DROP[id] ? [{ id: NAMED_DROP[id], count: 1, chance: isBoss ? 0.1 : mapId === 'field' || mapId === 'lake' ? 0.005 : 0.003 }] : []), // 25차
  ],
}));

// 12차 도감: 세트를 이루는 +0 장비를 넣으면 가방에서 사라지고, 세트를 **다 채우면** 효과(부분 효과 없음).
// 저장은 save.codex[세트 id] = 넣은 아이템 id 목록 — 세트 id·아이템 id는 지우거나 바꾸지 않는다(칸을 더하면 저장 버전을 올린다).
// 한 아이템은 도감 전체에서 한 세트에만 들어간다(tests/phase12가 확인)
const SET_NAMES = ['모험가', '숲지기', '광부', '미스릴 기사', '서리 기사', '용암 기사'];
const BODY_ARMORS = ['leatherArmor', 'chainArmor', 'plateArmor', 'mithrilArmor']; // 'body' 세트 칸(고정, 21차에도 4종)
const TIER_ARMORS = [...BODY_ARMORS, 'frostArmor', 'lavaArmor'];
const STEP2 = [1, 1, 2, 2, 3, 4];
const CODEX = [
  ...WEAPON_TIERS.map(([pre, name], i) => ({ id: `wpn${i + 1}`, name: `${name} 무기 모음`, items: ['Sword', 'Greatsword', 'Axe', 'Spear', 'Dagger'].map(s => pre + s), fx: { dmg: STEP2[i] } })),
  ...SET_NAMES.map((name, i) => ({ id: `top${i + 1}`, name: `${name} 머리·몸`, items: ['helm', 'shirt', 'cloak', 'gloves'].map(s => `${s}${i + 1}`), fx: { hp: 10 * (i + 1) } })),
  ...SET_NAMES.map((name, i) => ({ id: `low${i + 1}`, name: `${name} 허리·다리`, items: ['belt', 'pants', 'boots'].map(s => `${s}${i + 1}`), fx: { def: STEP2[i] } })),
  ...WEAPON_TIERS.map(([, name, sword], i) => ({ id: `rare${i + 1}`, name: `빛나는 ${name} 장비`, items: [`${sword}_r`, `${TIER_ARMORS[i]}_r`, `helm${i + 1}_r`], fx: { hit: STEP2[i], expPct: STEP2[i] } })),
  { id: 'body', name: '갑옷 수집', items: BODY_ARMORS, fx: { hp: 30, def: 1 } },
  { id: 'lich', name: '기사왕의 유품', items: ['wraithSword', 'wraithArmor'], fx: { dmg: 2, def: 2, hp: 30, goldPct: 5 } },
  { id: 'drake', name: '용의 유품', items: ['drakeSword', 'drakeArmor'], fx: { dmg: 3, def: 3, hp: 40, goldPct: 5 } }, // 21차
  { id: 'wyrm', name: '고룡의 유품', items: ['wyrmRing', 'lavaArmor_h'], fx: { dmg: 4, hp: 60 }, p38: true }, // 38차
  // 25차 이름난 장비 도감(지역 5 + 보스 1). p25 = v16 이하 기록에는 없음 [가정]
  ...[['named1', '들판의 이름난 장비', 'field', { hp: 20 }], ['named2', '숲의 이름난 장비', 'forest', { hit: 2 }], ['named3', '폐광의 이름난 장비', 'mine', { def: 2 }],
    ['named4', '성터의 이름난 장비', 'ruin', { dmg: 2 }], ['named5', '서리의 이름난 장비', 'frost', { dmg: 2, hp: 30 }], ['named7', '협곡의 이름난 장비', 'canyon', { dmg: 3, hp: 40 }]].map(([id, name, mapId, fx]) => ({
    id, name, items: NAMED_ROWS.filter(([from]) => rows.some(r => r[0] === from && r[8] === mapId && !r[9])).map(([, item]) => item), fx, p25: true })),
  { id: 'named6', name: '보스의 이름난 장비', items: ['echoBoots', 'lichCloak', 'drakeNeck'], fx: { expPct: 3, goldPct: 3 }, p25: true },
  ...[['named8', '호숫가의 이름난 장비', 'lake', { hp: 15 }], ['named9', '골짜기의 이름난 장비', 'glen', { hit: 1, hp: 10 }], ['named10', '갱도의 이름난 장비', 'shaft', { def: 1, hp: 15 }],
    ['named11', '묘지의 이름난 장비', 'crypt', { dmg: 1, hp: 20 }], ['named12', '얼음 동굴의 이름난 장비', 'icecave', { dmg: 2, hp: 20 }]].map(([id, name, mapId, fx]) => ({
    id, name, items: NAMED_ROWS.filter(([from]) => rows.some(r => r[0] === from && r[8] === mapId && !r[9])).map(([, item]) => item), fx, p39: true })), // 39차
];
// 12차 칭호(하나만 씀): 일반 몬스터마다 I 100·II 500·III 2000마리, 효과는 사냥터 종류별 × 단계. 보스 1회, 도감 세트 완성 수.
// 얻은 목록은 저장하지 않고 처치 수·도감에서 계산한다(처치 수는 줄지 않음)
const TITLE_STEPS = [[100, 'I'], [500, 'II'], [2000, 'III']];
const TITLE_FX = { tower: k => ({ dmg: 2 * k, hp: 15 * k }), field: k => ({ hp: 10 * k }), forest: k => ({ hit: k }), mine: k => ({ def: k }), ruin: k => ({ dmg: k }), frost: k => ({ dmg: k, hp: 10 * k }), shaft: k => ({ def: k }), crypt: k => ({ dmg: k }), lake: k => ({ hp: 10 * k }), glen: k => ({ hit: k }), icecave: k => ({ dmg: k, hp: 10 * k }), canyon: k => ({ dmg: k, hp: 15 * k }) };
const TITLES = [
  ...monsters.filter(m => !m.isBoss && !m.guard).flatMap(m => TITLE_STEPS.map(([need, roman], k) => ({ id: `${m.id}${k + 1}`, name: `${m.name} 사냥꾼 ${roman}`, kind: 'kills', mon: m.id, need, fx: (TITLE_FX[m.mapId] ?? TITLE_FX.tower)(k + 1), ...(m.p40 ? { p40: true } : {}) }))),
  { id: 'bossSlayer', name: '큰울림 사냥꾼', kind: 'kills', mon: 'boss', need: 1, fx: { def: 2, hp: 20 } },
  { id: 'lichSlayer', name: '기사왕 처단자', kind: 'kills', mon: 'lich', need: 1, fx: { dmg: 3, def: 2 } },
  { id: 'drakeSlayer', name: '서리 용 사냥꾼', kind: 'kills', mon: 'drake', need: 1, fx: { dmg: 4, def: 3 } }, // 21차
  { id: 'wyrmSlayer', name: '용암 고룡 토벌자', kind: 'kills', mon: 'wyrm', need: 1, fx: { dmg: 5, def: 4 }, p38: true }, // 38차
  { id: 'lordSlayer', name: '망각을 이긴 자', kind: 'kills', mon: 'lord', need: 1, fx: { dmg: 7, def: 5, hp: 50 }, p40: true }, // 40차
  ...[[5, 'I', 2], [10, 'II', 4], [15, 'III', 6]].map(([need, roman, pct], i) => ({ id: `collector${i + 1}`, name: `수집가 ${roman}`, kind: 'codex', need, fx: { expPct: pct } })),
];
// 12차 사냥 목표판: 일반 몬스터 N마리(사냥터별). 첫 완료 = 몬스터 N마리분 × firstRate, 반복 = 경험치 × repeatExp·돈 × repeatGold
// 시뮬레이터(예상 시간 표)는 도감·칭호·목표판을 쓰지 않는다(정비 때 ▲ 아닌 장비는 따로 팔아 도감 보호와 무관) → 실제 게임이 조금 빠름
const QUEST = { count: { field: 30, forest: 40, mine: 50, ruin: 60, frost: 70, shaft: 50, crypt: 60, lake: 30, glen: 40, icecave: 70, canyon: 80, tower1: 80, tower2: 80, tower3: 80, tower4: 80, tower5: 80 }, firstRate: 0.5, repeatExp: 0.1, repeatGold: 0.2, aheadLevels: 3, killsMax: 1e12 };

// 26차 요정: 활(type 'bow', 원거리). 같은 등급 검의 주사위·값을 바탕으로 최종 피해 % 를 낮춘다(사거리 값 — 시뮬레이터로 맞춤).
// 모든 활 = p26(v17 이하 기록에는 없음). 희귀·도감·이름난 목록을 다 만든 뒤에 넣어 RARE/HERO/LEGEND_POOLS·드랍 표 내용이 그대로 [가정]
export const BOW = { type: 'bow', key: 'Bow', noun: '활', dmgPct: -15, rangeTiles: 4.5, desc: '멀리서 쏨 · 요정만' };
WEAPON_TYPES.push(BOW);
const BOW_ROWS = [['woodSword', 'woodBow', '나무 활'], ['ironSword', 'ironBow', '철 활'], ['steelSword', 'steelBow', '강철 활'], ['deepSword', 'deepBow', '깊은돌 활'],
  ['mithrilSword', 'mithrilBow', '미스릴 활'], ['wraithSword', 'wraithBow', '망령 활'], ['frostSword', 'frostBow', '서리강 활'], ['drakeSword', 'drakeBow', '용비늘 활'], ['lavaSword', 'lavaBow', '용암강 활']];
const bowOf = (b, id, name) => {
  const { p21: _p21, type: _type, ...rest } = b;
  return { ...rest, id, name, type: 'bow', dmgPct: BOW.dmgPct, p26: true };
};
const bows = BOW_ROWS.map(([sid, id, name]) => bowOf(weapons.find(w => w.id === sid), id, name));
const rareBows = bows.filter(d => d.tier).map(d => ({ ...rareOf(d), p26: true }));
const rankBows = bows.filter(ranked).flatMap(d => ['hero', 'legend'].map(r => ({ ...rankOf({ ...d, type: 'sword' }, r), type: 'bow', dmgPct: BOW.dmgPct, p26: true })).map(({ p23: _p23, ...d2 }) => d2));
weapons.push(...bows, ...rareBows, ...rankBows);
// 요정 보기에서 검 드랍을 같은 등급 활로 바꾸는 표(난수 쓰는 횟수는 그대로 — 나오는 물건 id만 바뀜)
export const SWORD_TO_BOW = Object.fromEntries([
  ...BOW_ROWS.map(([sid, id]) => [sid, id]),
  ...BOW_ROWS.filter(([sid]) => weapons.find(w => w.id === sid).tier).map(([sid, id]) => [`${sid}_r`, `${id}_r`]),
  ...BOW_ROWS.filter(([sid]) => ranked(weapons.find(w => w.id === sid))).flatMap(([sid, id]) => [[`${sid}_h`, `${id}_h`], [`${sid}_l`, `${id}_l`]]),
]);
// 27차 마법사: 지팡이(type 'staff', 원거리 마법, pierce = 몬스터 방어를 그 % 만큼 무시). 활과 같은 방식으로 같은 등급 검 정의를 바탕으로 만든다.
// 모든 지팡이 = p27(v18 이하 기록에는 없음). 활 다음에 넣어 앞 목록(희귀·영웅·전설 풀·드랍 표·도감)이 그대로 [가정]
export const STAFF = { type: 'staff', key: 'Staff', noun: '지팡이', dmgPct: -25, rangeTiles: 5, pierce: 50, desc: '멀리서 마법 · 몬스터 방어 절반 무시 · 마법사만' };
WEAPON_TYPES.push(STAFF);
const STAFF_ROWS = [['woodSword', 'woodStaff', '나무 지팡이'], ['ironSword', 'ironStaff', '철 지팡이'], ['steelSword', 'steelStaff', '강철 지팡이'], ['deepSword', 'deepStaff', '깊은돌 지팡이'],
  ['mithrilSword', 'mithrilStaff', '미스릴 지팡이'], ['wraithSword', 'wraithStaff', '망령 지팡이'], ['frostSword', 'frostStaff', '서리강 지팡이'], ['drakeSword', 'drakeStaff', '용비늘 지팡이'], ['lavaSword', 'lavaStaff', '용암강 지팡이']];
const staffOf = (b, id, name) => {
  const { p21: _p21, type: _type, ...rest } = b;
  return { ...rest, id, name, type: 'staff', dmgPct: STAFF.dmgPct, pierce: STAFF.pierce, p27: true };
};
const staves = STAFF_ROWS.map(([sid, id, name]) => staffOf(weapons.find(w => w.id === sid), id, name));
const rareStaves = staves.filter(d => d.tier).map(d => ({ ...rareOf(d), p27: true }));
// 영웅·전설 지팡이 = 대검·도끼처럼 치명 %p(마력 폭주) [가정]
const rankStaves = staves.filter(ranked).flatMap(d => ['hero', 'legend'].map(r => ({ ...rankOf({ ...d, type: 'twohand', crit: 0 }, r), type: 'staff', dmgPct: STAFF.dmgPct, pierce: STAFF.pierce, p27: true })).map(({ p23: _p23, ...d2 }) => d2));
weapons.push(...staves, ...rareStaves, ...rankStaves);
// 마법사 보기에서 검 드랍을 같은 등급 지팡이로 바꾸는 표(난수 쓰는 횟수 그대로)
export const SWORD_TO_STAFF = Object.fromEntries([
  ...STAFF_ROWS.map(([sid, id]) => [sid, id]),
  ...STAFF_ROWS.filter(([sid]) => weapons.find(w => w.id === sid).tier).map(([sid, id]) => [`${sid}_r`, `${id}_r`]),
  ...STAFF_ROWS.filter(([sid]) => ranked(weapons.find(w => w.id === sid))).flatMap(([sid, id]) => [[`${sid}_h`, `${id}_h`], [`${sid}_l`, `${id}_l`]]),
]);
// 28차 다크엘프: 크로우(type 'claw', 검 바탕 — 치명·조금 빠름)·이도류(type 'dual', 단검 바탕 — 단검보다 셈). 근접, 다크엘프만.
// 모두 p28(v19 이하 기록에는 없음). 지팡이 다음에 넣어 앞 목록(희귀·영웅·전설 풀·드랍 표·도감)이 그대로 [가정 — 시뮬레이터로 맞춤]
export const CLAW = { type: 'claw', key: 'Claw', noun: '크로우', dmgPct: -10, speedPct: -10, crit: 8, desc: '빠르고 치명 +8% · 다크엘프만' };
export const DUAL = { type: 'dual', key: 'Dual', noun: '이도류', dmgPct: -15, speedPct: -30, crit: 10, desc: '두 손 단검 · 단검보다 세고 더 빠름 · 다크엘프만' };
WEAPON_TYPES.push(CLAW, DUAL);
const CLAW_ROWS = [['woodSword', 'woodClaw', '나무 크로우'], ['ironSword', 'ironClaw', '철 크로우'], ['steelSword', 'steelClaw', '강철 크로우'], ['deepSword', 'deepClaw', '깊은돌 크로우'],
  ['mithrilSword', 'mithrilClaw', '미스릴 크로우'], ['wraithSword', 'wraithClaw', '망령 크로우'], ['frostSword', 'frostClaw', '서리강 크로우'], ['drakeSword', 'drakeClaw', '용비늘 크로우'], ['lavaSword', 'lavaClaw', '용암강 크로우']];
const DUAL_ROWS = [['ironDagger', 'ironDual', '철 이도류'], ['steelDagger', 'steelDual', '강철 이도류'], ['deepDagger', 'deepDual', '깊은돌 이도류'],
  ['mithrilDagger', 'mithrilDual', '미스릴 이도류'], ['frostDagger', 'frostDual', '서리강 이도류'], ['lavaDagger', 'lavaDual', '용암강 이도류']];
const deOf = (wt, b, id, name) => {
  const { p21: _p21, type: _type, dmgPct: _d, speedPct: _s, crit: _c, ...rest } = b;
  return { ...rest, id, name, type: wt.type, dmgPct: wt.dmgPct, speedPct: wt.speedPct, crit: wt.crit, p28: true };
};
const claws = CLAW_ROWS.map(([sid, id, name]) => deOf(CLAW, weapons.find(w => w.id === sid), id, name));
const duals = DUAL_ROWS.map(([sid, id, name]) => deOf(DUAL, weapons.find(w => w.id === sid), id, name));
// 영웅·전설: 크로우 = 도끼처럼 치명 %p, 이도류 = 단검처럼 간격 −%
const rankDE = (d, as) => ['hero', 'legend'].map(r => ({ ...rankOf({ ...d, type: as }, r), type: d.type, p28: true })).map(({ p23: _p23, ...d2 }) => d2);
const deWeapons = [...claws, ...duals];
weapons.push(...deWeapons,
  ...deWeapons.filter(d => d.tier).map(d => ({ ...rareOf(d), p28: true })),
  ...deWeapons.filter(ranked).flatMap(d => rankDE(d, d.type === 'claw' ? 'axe' : 'dagger')));
// 다크엘프 보기에서 검 → 크로우, 단검 → 이도류(난수 쓰는 횟수 그대로)
const swapTable = rows => Object.fromEntries([
  ...rows.map(([sid, id]) => [sid, id]),
  ...rows.filter(([sid]) => weapons.find(w => w.id === sid).tier).map(([sid, id]) => [`${sid}_r`, `${id}_r`]),
  ...rows.filter(([sid]) => ranked(weapons.find(w => w.id === sid))).flatMap(([sid, id]) => [[`${sid}_h`, `${id}_h`], [`${sid}_l`, `${id}_l`]]),
]);
export const SWORD_TO_CLAW = { ...swapTable(CLAW_ROWS), ...swapTable(DUAL_ROWS) };
// 38차 영웅·전설 용암강(6등급, 용암 고룡만 떨어뜨림). 앞 목록·풀의 내용과 순서를 건드리지 않게 맨 끝에서 만들어 붙인다. 표시는 p38 하나만
const lavaOf = id => [...weapons, ...armors].find(d => d.id === id);
const LAVA_RANK = [['lavaSword'], ['lavaGreatsword'], ['lavaAxe'], ['lavaSpear'], ['lavaDagger'], ['lavaArmor'], ['lavaBow', 'sword'], ['lavaStaff', 'twohand'], ['lavaClaw', 'axe'], ['lavaDual', 'dagger']]; // 둘째 = 특수 효과를 빌려 올 계열(앞 차수와 같음)
const lavaRank = rank => LAVA_RANK.map(([id, as]) => {
  const b = lavaOf(id), d = rankOf(as ? { ...b, type: as, ...(as === 'twohand' ? { crit: 0 } : {}) } : b, rank);
  for (const k of ['p23', 'p26', 'p27', 'p28', 'p36']) delete d[k];
  return { ...d, ...(as ? { type: b.type } : {}), p38: true };
});
const heroLava = lavaRank('hero'), legendLava = lavaRank('legend');
for (const d of [...heroLava, ...legendLava]) (d.kind === 'weapon' ? weapons : armors).push(d);
export const HERO6 = heroLava.slice(0, 6).map(d => d.id), LEGEND6 = legendLava.slice(0, 6).map(d => d.id); // 검·대검·도끼·창·단검·갑옷(다른 직업은 아래 표로 바뀜)
for (const [table, rows6] of [[SWORD_TO_BOW, [['lavaSword', 'lavaBow']]], [SWORD_TO_STAFF, [['lavaSword', 'lavaStaff']]], [SWORD_TO_CLAW, [['lavaSword', 'lavaClaw'], ['lavaDagger', 'lavaDual']]]])
  for (const [a, b] of rows6) for (const s of ['_h', '_l']) table[a + s] = b + s;
monsters.find(m => m.id === 'wyrm').drops.unshift(
  { id: 'weaponScroll', count: 5, guaranteed: true }, { id: 'armorScroll', count: 5, guaranteed: true },
  { pool: RARE_POOLS[5], count: 1, chance: 0.3 }, { id: 'weaponScrollB', count: 1, chance: 0.25 }, { id: 'armorScrollB', count: 1, chance: 0.25 },
  { pool: BOSS_CARDS, count: 1, chance: 0.4 }, { pool: ELIXIRS, count: 1, chance: 0.25 }, { id: 'dollBox', count: 1, chance: 0.1 }, { id: 'bossCoin', count: 8, guaranteed: true },
  { pool: HERO6, count: 1, chance: 0.12 }, { pool: LEGEND6, count: 1, chance: 0.03 });
// 39차 지역 장비: 사냥터 11곳마다 무기 1 + 방어구 4칸, 보통판과 고대판(id 끝 _a). 그 지역 일반 몬스터만 떨어뜨리거나 그 지역 재료로 대장장이가 만든다(상점 없음).
// tier 없음(등급 세트·희귀 풀에 안 섞임, 이름난 장비와 같음) — region(지역)·area(등급)로 구분. 앞 목록·풀을 건드리지 않게 맨 끝에서 붙인다. 표시는 p39 [가정]
// [지역, 이름 앞말, 등급, 칸 묶음, 재료 이름, 방어구 특성(보통), 무기 특성(보통), 세트 단계]
const SLOTS_A = ['helm', 'gloves', 'boots', 'neck'], SLOTS_B = ['shirt', 'cloak', 'belt', 'ring'];
const REGION_ROWS = [
  ['field', '이슬', 1, SLOTS_A, '이슬 풀잎', { regen: 1 }, { hit: 2 }, [[2, { hp: 10 }], [3, { regen: 1 }], [5, { regen: 2, hp: 15 }]]],
  ['lake', '갈대', 1, SLOTS_B, '갈대 줄기', { hit: 1 }, { hit: 3 }, [[2, { hit: 2 }], [3, { movePct: 5 }], [5, { movePct: 5, atkPct: 3 }]]],
  ['forest', '그늘', 2, SLOTS_A, '그늘 나무껍질', { hit: 1 }, { crit: 2 }, [[2, { hit: 3 }], [3, { crit: 3 }], [5, { crit: 4, dmg: 2 }]]],
  ['glen', '버섯', 2, SLOTS_B, '반짝 포자', { hp: 10 }, { hit: 4 }, [[2, { hp: 25 }], [3, { poisonPct: 5 }], [5, { poisonPct: 7, hp: 25 }]]],
  ['mine', '잿돌', 3, SLOTS_A, '잿돌 조각', { def: 1 }, { crit: 3 }, [[2, { def: 2 }], [3, { def: 3 }], [5, { def: 4, hp: 40 }]]],
  ['shaft', '갱도', 3, SLOTS_B, '녹슨 톱니', { hit: 2 }, { atkPct: 2 }, [[2, { hit: 4 }], [3, { hp: 40 }], [5, { dmg: 4, hit: 6 }]]],
  ['ruin', '성터', 4, SLOTS_A, '성터 쇳조각', { dmg: 1 }, { crit: 3 }, [[2, { dmg: 2 }], [3, { dmg: 3 }], [5, { dmg: 4, crit: 4 }]]],
  ['crypt', '묘지', 4, SLOTS_B, '묘지 뼛가루', { hp: 20 }, { stealPct: 2 }, [[2, { hp: 50 }], [3, { stealPct: 1 }], [5, { stealPct: 2, dmg: 3 }]]],
  ['frost', '눈꽃', 5, SLOTS_A, '눈꽃 결정', { hit: 3 }, { atkPct: 3 }, [[2, { hit: 5 }], [3, { dmg: 4 }], [5, { atkPct: 4, dmg: 6 }]]],
  ['icecave', '빙정', 5, SLOTS_B, '만년 얼음', { hp: 30 }, { crit: 4 }, [[2, { def: 4 }], [3, { hpPct: 3 }], [5, { hpPct: 4, def: 5 }]]],
  ['canyon', '화염', 6, SLOTS_A, '용암 구슬', { dmg: 2 }, { crit: 4 }, [[2, { dmg: 4 }], [3, { crit: 4 }], [5, { dmg: 7, crit: 4 }]]],
];
const MAT_PRICE = [4, 8, 16, 32, 60, 80], REGION_SELL = 0.01; // 팔아서 버는 돈이 사냥 돈벌이를 바꾸지 않게 아주 낮게 [가정]
const R_FIELDS = ['def', 'hp', 'hit', 'dmg', 'regen'], R_NOUN = Object.fromEntries([...PARTS, ...ACCS].map(([slot, noun]) => [slot, noun]));
const plus = (d, fx, k) => { for (const [key, v] of Object.entries(fx)) d[key] = (d[key] ?? 0) + v * k; return d; };
const rgHead = (region, pre, t, id, noun, old) => ({ id: `rg_${region}_${id}${old ? '_a' : ''}`, name: `${old ? '고대 ' : ''}${pre} ${noun}`, region, area: t, ...(old ? { ancient: true } : {}), shop: false, sellRate: REGION_SELL, p39: true });
const rgPart = ([region, pre, t, , , fx], slot, old) => {
  const b = armors.find(d => d.id === `${slot}${t}`), k = old ? 1.6 : 1.25;
  return plus({ ...rgHead(region, pre, t, slot, R_NOUN[slot], old), kind: 'armor', slot, ...(b.acc ? { acc: true } : {}), def: 0,
    ...Object.fromEntries(R_FIELDS.filter(f => b[f]).map(f => [f, Math.ceil(b[f] * k)])), price: b.price * (old ? 2 : 1) }, fx, old ? 2 : 1);
};
const RG_WEAPONS = [['sword', '검', 'sword'], ['bow', '활', 'bow'], ['staff', '지팡이', 'staff'], ['claw', '크로우', 'claw']];
const rgWeapon = ([region, pre, t, , , , fx], [key, noun, type], old) => {
  const b = weapons.find(d => d.type === type && d.tier === t && !d.rare && !d.rank), k = old ? 1.3 : 1.1;
  const keep = Object.fromEntries(['dmgPct', 'speedPct', 'crit', 'hit', 'pierce'].filter(f => b[f]).map(f => [f, b[f]]));
  return plus({ ...rgHead(region, pre, t, key, noun, old), kind: 'weapon', type, min: Math.ceil(b.min * k), max: Math.ceil(b.max * k), ...keep, price: b.price * (old ? 2 : 1) }, fx, old ? 2 : 1);
};
const REGION_SETS = REGION_ROWS.map(([region, pre, tier, , , , , stages]) => ({ region, name: pre, area: tier, stages }));
const CRAFT = [];
for (const row of REGION_ROWS) {
  const [region, pre, t, slots, matName] = row, mat = `mat_${region}`;
  consumables.push({ id: mat, name: matName, kind: 'consumable', price: MAT_PRICE[t - 1], shop: false, sellRate: 0.25, mat: region, p39: true });
  const pools = [false, true].map(old => {
    const ws = RG_WEAPONS.map(w => rgWeapon(row, w, old)), ps = slots.map(sl => rgPart(row, sl, old));
    weapons.push(...ws); armors.push(...ps);
    for (const [i, table] of [[1, SWORD_TO_BOW], [2, SWORD_TO_STAFF], [3, SWORD_TO_CLAW]]) table[ws[0].id] = ws[i].id; // 직업 보기에서 드랍·제작 무기가 그 직업 것으로
    return [ws[0].id, ...ps.map(d => d.id)];
  });
  for (const m of monsters) if (m.mapId === region && !m.isBoss) m.drops.push({ id: mat, count: 1, chance: 0.2 }, { pool: [...pools[0]], count: 1, chance: 0.005 }, { pool: [...pools[1]], count: 1, chance: 0.0006 });
  CRAFT.push({ region, mat, items: pools.flatMap((ids, old) => ids.map((id, i) => ({ id, mats: (old ? 5 : 1) * (i ? 60 : 100), gold: Math.round(PART_PRICE[t - 1] * (old ? 1 : 0.3)) }))) });
  // 도감: 보통판 방어구 4칸(무기는 직업마다 달라 넣지 않음)
  CODEX.push({ id: `rg_${region}`, name: `${pre} 장비 모음`, items: pools[0].slice(1), fx: [{ hp: 10 }, { hp: 15 }, { def: 1 }, { dmg: 1 }, { dmg: 1, hp: 15 }, { dmg: 2, hp: 20 }][t - 1], p39: true });
}
// 40차 망각의 탑 장비: 무기 1(직업마다) + 방어구 12칸 = 장착 13칸 모두. 탑에서만 나오거나 탑 재료로 만든다(상점 없음). 39차 지역 장비와 같은 틀(region 'tower') [가정]
const TW_T = 7, TW_ARMOR = 1.9, TW_WEAPON = 1.45;
const TW_FX = { gloves: { hit: 6 }, belt: { hp: 60 }, boots: { movePct: 3 }, cloak: { def: 3 }, helm: { crit: 2 }, shirt: { regen: 3 }, pants: { def: 3 }, neck: { hp: 80 }, ring: { crit: 3 }, armor: { hp: 100, def: 4 }, ear: { dmg: 5 }, wrist: { atkPct: 2 } };
const TW_NOUN = { ...R_NOUN, armor: '갑옷', ear: '귀걸이', wrist: '팔찌' };
const twHead = (id, noun) => ({ id: `tw_${id}`, name: `망각의 ${noun}`, region: 'tower', area: TW_T, shop: false, sellRate: REGION_SELL, p40: true });
const twPart = slot => {
  const b = armors.find(d => d.id === (slot === 'armor' ? 'lavaArmor' : `${slot}6`));
  return plus({ ...twHead(slot, TW_NOUN[slot]), kind: 'armor', slot, ...(b.acc ? { acc: true } : {}), def: 0,
    ...Object.fromEntries(R_FIELDS.filter(f => b[f]).map(f => [f, Math.ceil(b[f] * TW_ARMOR)])), price: b.price * 2 }, TW_FX[slot], 1);
};
const twWeapon = ([key, noun, type]) => {
  const b = weapons.find(d => d.type === type && d.tier === 6 && !d.rare && !d.rank);
  const keep = Object.fromEntries(['dmgPct', 'speedPct', 'crit', 'hit', 'pierce'].filter(f => b[f]).map(f => [f, b[f]]));
  return plus({ ...twHead(key, noun), kind: 'weapon', type, min: Math.ceil(b.min * TW_WEAPON), max: Math.ceil(b.max * TW_WEAPON), ...keep, price: b.price * 2 }, { crit: 5, stealPct: 2 }, 1);
};
const TW_SLOTS = [['gloves', 'belt'], ['boots', 'cloak'], ['helm', 'shirt'], ['pants', 'neck', 'ring'], ['armor', 'ear', 'wrist']]; // 층마다 나오는 칸
const twWeapons = RG_WEAPONS.map(twWeapon), twParts = TW_SLOTS.flat().map(twPart);
weapons.push(...twWeapons); armors.push(...twParts);
for (const [i, table] of [[1, SWORD_TO_BOW], [2, SWORD_TO_STAFF], [3, SWORD_TO_CLAW]]) table.tw_sword = twWeapons[i].id;
consumables.push({ id: 'tw_shard', name: '망각의 조각', kind: 'consumable', price: 120, shop: false, sellRate: 0.25, mat: 'tower', p40: true });
REGION_SETS.push({ region: 'tower', name: '망각', area: TW_T, p40: true, stages: [[3, { hp: 80, dmg: 4 }], [5, { crit: 4, def: 5 }], [8, { atkPct: 5, hpPct: 4 }], [12, { dmg: 12, stealPct: 2, hpPct: 4 }]] });
CRAFT.push({ region: 'tower', mat: 'tw_shard', p40: true, items: [{ id: 'tw_sword', mats: 500, gold: 4000000 }, ...twParts.map(d => ({ id: d.id, mats: 200, gold: 2000000 }))] });
CODEX.push({ id: 'tw_relic', name: '망각의 유산', items: twParts.map(d => d.id), fx: { dmg: 5, def: 4, hp: 80 }, p40: true });
for (const m of monsters) if (m.p40) {
  const n = +m.mapId.slice(5), ids = (TW_SLOTS[n - 1] ?? []).map(s => `tw_${s}`);
  if (m.isBoss) m.drops.push(
    { id: 'tw_shard', count: 20, guaranteed: true }, { id: 'weaponScroll', count: 6, guaranteed: true }, { id: 'armorScroll', count: 6, guaranteed: true },
    { id: 'weaponScrollB', count: 1, chance: 0.3 }, { id: 'armorScrollB', count: 1, chance: 0.3 }, { pool: BOSS_CARDS, count: 1, chance: 0.4 }, { pool: ELIXIRS, count: 1, chance: 0.3 }, { id: 'dollBox', count: 1, chance: 0.1 }, { id: 'bossCoin', count: 10, guaranteed: true },
    { id: 'tw_sword', count: 1, chance: 0.15 }, { pool: twParts.map(d => d.id), count: 1, chance: 0.2 }, { pool: LEGEND6, count: 1, chance: 0.05 });
  else if (m.guard) m.drops.push({ id: 'tw_shard', count: 3, guaranteed: true }, { id: 'potionSuper', count: 5, guaranteed: true }, { id: 'weaponScrollB', count: 1, chance: 0.05 }, { id: 'armorScrollB', count: 1, chance: 0.05 }, { id: 'bossCoin', count: 1, chance: 0.3 }, { pool: ids, count: 1, chance: 0.1 }); // ⑤ #11: 5분마다 되살아나므로 확정 재료 3·코인은 확률로
  else m.drops.push({ id: 'tw_shard', count: 1, chance: 0.2 }, { pool: ids, count: 1, chance: 0.004 });
}
// 26차 직업. 기사 = 지금 밸런스 그대로(skills·passives·knight·stats·start). 요정은 classBal(src/domain/classes.js)이 이 값으로 바꿔 끼운다.
// 스킬 id는 기사와 같다(단축 칸·스킬 레벨·카드·자동 사냥이 그대로) — 이름·숫자·설명·아이콘만 요정 것 [가정]
const ELF_SKILLS = {
  bash: { name: '트리플 애로우', short: '트리플', mult: 2, desc: '화살 세 발 — 두 배 피해' },
  block: { name: '윈드 실드', short: '실드', desc: '8초 동안 공격을 40% 확률로 바람이 막음' },
  dash: { name: '윈드 샷', short: '윈드', mult: 1.6, rangeTiles: 6, shot: true, desc: '6칸 안 적에게 바람 화살 1.6배 피해' },
  stun: { name: '엔탱글', short: '묶기', desc: '1.2배 피해 + 2초 묶기(보스 제외)' },
  quake: { name: '스톰 샷', short: '스톰', radiusTiles: 4.5, arcDeg: 60, desc: '앞쪽 4.5칸 부채꼴 1.5배 피해 + 1.5초 느려짐' },
  heal: { name: '네이처스 터치', short: '치유', healPct: 30, desc: '최대 체력의 30% 즉시 회복' },
  whirl: { name: '윈드 버스트', short: '버스트', desc: '둘레 2.5칸 모든 적에게 바람 칼날' },
  ult: { name: '엘리멘탈 폴 다운', short: '정령', desc: '필살기: 둘레 3.5칸 4배 피해 + 1초 기절' },
  guard: { name: '어스 스킨', short: '스킨', reduce: 0.25, desc: '20초 동안 받는 피해 25% 감소' },
  counter: { name: '카운터 미러', short: '미러', desc: '10초 동안 받은 피해의 절반을 되돌려줌' },
};
const ELF_PASSIVES = [
  { id: 'p_e1', name: '정령의 눈', level: 3, critPct: 5, desc: '치명타 5% (피해 1.5배)' },
  { id: 'p_e2', name: '숲의 숨결', level: 12, hpPct: 6, desc: '최대 체력 +6%' },
  { id: 'p_e3', name: '나무 껍질', level: 18, def: 1, desc: '방어 +1' },
  { id: 'p_e4', name: '바람의 손', level: 27, atkPct: 5, desc: '공격 간격 -5%' },
  { id: 'p_e5', name: '자연의 가호', level: 38, lowHpReduce: 0.2, lowHpRatio: 0.25, desc: '체력 25% 미만일 때 받는 피해 -20%' },
];
// 27차 마법사: 스킬 id·레벨·종류는 기사와 같고 이름·숫자·설명만(라이트닝 = 요정 윈드 샷처럼 제자리 사격) [가정]
const WIZARD_SKILLS = {
  bash: { name: '에너지 볼트', short: '볼트', mult: 2.2, desc: '마력 화살 — 2.2배 피해' },
  block: { name: '매직 실드', short: '실드', desc: '8초 동안 공격을 40% 확률로 마력 방패가 막음' },
  dash: { name: '라이트닝', short: '번개', mult: 1.8, rangeTiles: 6, shot: true, desc: '6칸 안 적에게 번개 1.8배 피해' },
  stun: { name: '프로즌 클라우드', short: '얼음', stunMs: 2500, desc: '1.2배 피해 + 2.5초 얼림(보스 제외)' },
  quake: { name: '콘 오브 콜드', short: '냉기', mult: 1.6, radiusTiles: 4, arcDeg: 70, desc: '앞쪽 4칸 부채꼴 1.6배 피해 + 1.5초 느려짐' },
  heal: { name: '그레이터 힐', short: '힐', healPct: 30, desc: '최대 체력의 30% 즉시 회복' },
  whirl: { name: '파이어 스톰', short: '화염', mult: 1.1, radiusTiles: 3, desc: '둘레 3칸 모든 적에게 불기둥 1.1배' },
  ult: { name: '미티어 스트라이크', short: '운석', mult: 4.5, radiusTiles: 4, desc: '필살기: 둘레 4칸 4.5배 피해 + 1초 기절' },
  guard: { name: '마나 실드', short: '마나', reduce: 0.25, desc: '20초 동안 받는 피해 25% 감소' },
  counter: { name: '파이어 실드', short: '불꽃', desc: '10초 동안 받은 피해의 절반을 불꽃으로 되돌려줌' },
};
const WIZARD_PASSIVES = [
  { id: 'p_w1', name: '마력 집중', level: 3, critPct: 6, desc: '치명타 6% (피해 1.5배)' },
  { id: 'p_w2', name: '마나 순환', level: 12, hpPct: 5, desc: '최대 체력 +5%' },
  { id: 'p_w3', name: '마법 갑옷', level: 18, def: 1, desc: '방어 +1' },
  { id: 'p_w4', name: '빠른 영창', level: 27, atkPct: 6, desc: '공격 간격 -6%' },
  { id: 'p_w5', name: '마나 보호막', level: 38, lowHpReduce: 0.25, lowHpRatio: 0.25, desc: '체력 25% 미만일 때 받는 피해 -25%' },
];
// 28차 다크엘프: 스킬 id·레벨·종류는 기사와 같고 이름·숫자만. 독(poisonPct)·회피(evadePct)는 패시브 [가정]
const DARKELF_SKILLS = {
  bash: { name: '섀도 팽', short: '팽', mult: 2.1, desc: '그림자 송곳니 — 2.1배 피해' },
  block: { name: '드레스 이베이전', short: '이베', desc: '8초 동안 공격을 40% 확률로 흘려 막음' },
  dash: { name: '섀도 스텝', short: '스텝', mult: 1.7, desc: '4칸 안 적에게 그림자처럼 뛰어들어 1.7배 피해' },
  stun: { name: '다크 블라인드', short: '블라', desc: '1.2배 피해 + 2초 눈멀게(보스 제외)' },
  quake: { name: '포이즌 미스트', short: '독안개', mult: 1.4, arcDeg: 100, desc: '앞쪽 부채꼴 1.4배 피해 + 1.5초 느려짐' },
  heal: { name: '다크 리커버리', short: '회복', desc: '최대 체력의 25% 즉시 회복' },
  whirl: { name: '블레이드 스톰', short: '스톰', mult: 1.1, desc: '둘레 2.5칸 모든 적 1.1배' },
  ult: { name: '파이널 번', short: '파이널', mult: 4.2, desc: '필살기: 둘레 3.5칸 4.2배 피해 + 1초 기절' },
  guard: { name: '섀도 아머', short: '섀도', reduce: 0.28, desc: '20초 동안 받는 피해 28% 감소' },
  counter: { name: '베놈 리플렉트', short: '리플', desc: '10초 동안 받은 피해의 절반을 되돌려줌' },
};
const DARKELF_PASSIVES = [
  { id: 'p_d1', name: '독 바르기', level: 3, poisonPct: 20, desc: '때린 피해의 20%가 3초 동안 독으로 더 깎임' },
  { id: 'p_d2', name: '그림자 걸음', level: 12, evadePct: 6, desc: '몬스터 공격을 6% 확률로 피함' },
  { id: 'p_d3', name: '날카로운 손톱', level: 18, critPct: 5, desc: '치명타 5% (피해 1.5배)' },
  { id: 'p_d4', name: '더블 브레이크', level: 27, atkPct: 6, desc: '공격 간격 -6%' },
  { id: 'p_d5', name: '어둠의 가호', level: 38, lowHpReduce: 0.2, lowHpRatio: 0.25, desc: '체력 25% 미만일 때 받는 피해 -20%' },
];
const DE_ONLY = ['claw', 'dual'];
const CLASSES = {
  knight: { name: '기사', desc: '튼튼한 근접 전사 · 검·대검·도끼·창·단검', noWeapon: ['bow', 'staff', ...DE_ONLY] },
  elf: {
    name: '요정', desc: '멀리서 활을 쏘는 궁수 · 민첩이 높음', noWeapon: ['twohand', 'axe', 'staff', ...DE_ONLY],
    skills: ELF_SKILLS, passives: ELF_PASSIVES,
    base: { baseHp: 70, hpPerLevel: 13 },
    stats: { str: [1, 3], dex: [1, 1], con: [1, 3] }, // 시뮬레이터 2회: 활 −15%·민첩 1/레벨 → 레벨 50까지 30.1h(기사 힘 28.6h) [가정]
    start: { weapon: 'woodBow' },
  },
  // 27차 마법사: 지팡이 마법(방어 무시)·체력 낮음. 첫째 능력치(str 키)를 '지능'이라 부른다(저장·계산은 str 그대로) [가정 — 시뮬레이터로 맞춤]
  wizard: {
    name: '마법사', desc: '멀리서 마법을 쏘는 마법사 · 지팡이·검·단검', noWeapon: ['twohand', 'axe', 'spear', 'bow', ...DE_ONLY],
    skills: WIZARD_SKILLS, passives: WIZARD_PASSIVES, statNames: { str: '지능' },
    base: { baseHp: 60, hpPerLevel: 11 },
    stats: { str: [1, 1], dex: [1, 3], con: [1, 3] },
    start: { weapon: 'woodStaff' },
  },
  // 28차 다크엘프: 크로우·이도류(근접), 독·회피 패시브, 체력은 기사와 요정 사이 [가정 — 시뮬레이터로 맞춤]
  darkelf: {
    name: '다크엘프', desc: '독과 회피의 암살자 · 검·단검·크로우·이도류', noWeapon: ['twohand', 'axe', 'spear', 'bow', 'staff'],
    skills: DARKELF_SKILLS, passives: DARKELF_PASSIVES,
    base: { baseHp: 75, hpPerLevel: 14 },
    stats: { str: [1, 2], dex: [1, 2], con: [1, 3] },
    start: { weapon: 'woodClaw' },
  },
};
export default {
  version: 1,
  // 5차(스킬·돈 ×2.5): a=155, 성터 경험치 ×1.08 → 시뮬레이터 3회 1→30 10.12h, 30→40 9.85h, 합 19.97h(게임 시계).
  // 계수는 올리기만 한다(v3 기록의 exp가 새 필요치보다 작아야 검사 통과). v2 이하 기록은 save.js의 고정 공식으로 검사·비율 변환
  progression: { coefficient: 176, exponent: 2.15, early: { untilLevel: 22, startFactor: 0.04, power: 2.5 }, maxLevel: 999, simLevel: 50, gapLevel: 50, late: { fromLevel: 40, factor: 1.33 }, post: { fromLevel: 50, power: 2 }, deathLoss: 0.05, lowLevelGap: 5, lowLevelRate: 0.3 }, // 9차: 155→175. 10차: 새 무기 계열·세트·장비 판매로 빨라진 만큼 175→176 + 성터 경험치 ×0.93(6회: 0.92=20.56h·0.95=19.65h, 1→30 10.4h). v5 기록은 save.js V5_PROGRESSION(175)으로 검사 후 비율 변환
  knight: { baseHp: 80, hpPerLevel: 16, atkDivisor: 2, defDivisor: 4, attackMs: 750, regenBase: 2, regenDivisor: 4, regenMs: 3000 },
  combat: { playerHit: 0.8, monsterHit: 0.7, levelHit: 0.03, minHit: 0.3, maxHit: 0.95, minDamage: 1, weaponEnchantDamage: 2, monsterDefDivisor: 2, monsterAttackMs: 1200, bareMin: 1, bareMax: 1, critMult: 1.5, maxReduce: 0.6 },
  weapons, armors, consumables, monsters,
  maps: [
    { id: 'field', name: '이슬 들판', recommendedLevel: { min: 1, max: 7 } },
    { id: 'forest', name: '그늘 숲', recommendedLevel: { min: 8, max: 14 } },
    { id: 'mine', name: '잿돌 폐광', recommendedLevel: { min: 15, max: 29 } },
    { id: 'ruin', name: '망자의 성터', recommendedLevel: { min: 30, max: 40 } },
    { id: 'frost', name: '서리 봉우리', recommendedLevel: { min: 41, max: 50 } }, // 21차
    // 32차: 맨 뒤에(레벨로 찾을 때 앞의 옛 지역이 먼저 나오게)
    { id: 'shaft', name: '무너진 갱도', recommendedLevel: { min: 25, max: 31 }, p32: true },
    { id: 'crypt', name: '지하 묘지', recommendedLevel: { min: 32, max: 39 }, p32: true },
    { id: 'lake', name: '갈대 호숫가', recommendedLevel: { min: 5, max: 9 }, p33: true }, // 33차
    { id: 'glen', name: '버섯 골짜기', recommendedLevel: { min: 11, max: 16 }, p33: true },
    { id: 'icecave', name: '얼음 동굴', recommendedLevel: { min: 45, max: 50 }, p34: true }, // 34차
    { id: 'canyon', name: '불타는 협곡', recommendedLevel: { min: 50, max: 60 }, p36: true }, // 36차
    { id: 'lair', name: '고룡의 둥지', p38: true }, // 38차: 권장 레벨 없음(사냥터가 아님 — 비교 점수·안내의 기준 사냥터로 고르지 않게)
    ...[[61, 63], [64, 66], [67, 69], [70, 72], [73, 76]].map(([min, max], i) => ({ id: `tower${i + 1}`, name: `망각의 탑 ${i + 1}층`, recommendedLevel: { min, max }, p40: true })), // 40차
    { id: 'tower6', name: '망각의 탑 꼭대기', p40: true },
  ],
  town: { id: 'town', name: '바람 마을', x: 0, y: 0 },
  enchant: {
    weapon: { safe: 6, max: 10, scrollId: 'weaponScroll', riskyChances: [0.4, 0.33, 0.25, 0.15] },
    armor: { safe: 4, max: 8, scrollId: 'armorScroll', riskyChances: [0.4, 0.33, 0.25, 0.15] },
    // 8차: 7부위(투구·티셔츠·망토·장갑·벨트·바지·부츠)는 갑옷 주문서로, 안전 +2·최대 +6
    part: { safe: 2, max: 6, scrollId: 'armorScroll', riskyChances: [0.4, 0.33, 0.25, 0.15] },
  },
  rates: { exp: [0.5, 1, 2, 3, 5, 10, 20, 50, 100], drop: [0.5, 1, 2, 3, 5, 10, 20, 50, 100], gold: [0.5, 1, 2, 3, 5, 10, 20, 50, 100], enchant: [0.5, 1, 1.5, 2, 3] },
  // 8차: 9부위 장착(장착 장비도 가방 칸을 차지) → 가방 50·창고 100
  inventory: { bagSlots: 200, warehouseSlots: 100, stackMax: 999 }, // 43차: 가방 100 → 200
  // 8차 능력치: 자동(레벨) + 보너스(pointEvery 레벨마다 1점, 1점 = 능력치 pointValue). 계산은 progression.playerStats.
  // 힘 = 10 + floor((L−1)·str) + 3b → 피해 +1/힘. 민첩 = 10 + floor((L−1)·dex) + 3b → 명중 +1%p/dexPerHit, 공격 간격 −atkMsPerDex/민첩.
  // 체력 = 10 + floor((L−1)·con) + 3b → 최대 체력 +hpPerCon, 방어 +1/conPerDef, 재생 +1/conPerRegen.
  // 옛 값 이상 보장: 피해 ≥ floor(L/2), 방어 ≥ floor(L/4), 재생 ≥ 2 + floor(L/4)(knight 기존 식을 바탕으로 더함)
  stats: { base: 10, pointEvery: 5, pointValue: 2, str: [1, 1], dex: [1, 3], con: [1, 2],
    dexPerHit: 1, atkMsPerDex: 0.015, minAttackMs: 500, movePerLevels: 5, moveLevelMax: 20, /* 37차: 5레벨마다 이동 +1%, 최대 20 */ hpPerCon: 6, conPerDef: 3, conPerRegen: 1, resetGoldPerLevel: 1000 },
  // 8차 레벨 보상(한 번만, [내 정보] 창 보상 탭)
  levelRewards: [
    { level: 5, gold: 0, items: [{ id: 'potion', count: 30 }, { id: 'returnScroll', count: 3 }, { id: 'helm1', count: 1 }] },
    { level: 10, gold: 0, items: [{ id: 'potionMid', count: 20 }, { id: 'weaponScroll', count: 2 }, { id: 'gloves1', count: 1 }] },
    { level: 15, gold: 0, items: [{ id: 'potionMid', count: 30 }, { id: 'armorScroll', count: 3 }, { id: 'cloak2', count: 1 }] },
    { level: 20, gold: 0, items: [{ id: 'potionHigh', count: 10 }, { id: 'weaponScroll', count: 3 }, { id: 'boots2', count: 1 }] },
    { level: 25, gold: 0, items: [{ id: 'potionHigh', count: 20 }, { id: 'armorScroll', count: 3 }, { id: 'belt3', count: 1 }] },
    { level: 30, gold: 0, items: [{ id: 'potionHigh', count: 30 }, { id: 'weaponScroll', count: 3 }, { id: 'armorScroll', count: 3 }] },
    { level: 35, gold: 0, items: [{ id: 'potionHigh', count: 40 }, { id: 'shirt4', count: 1 }] },
    { level: 40, gold: 10000, items: [{ id: 'potionHigh', count: 50 }, { id: 'weaponScroll', count: 5 }, { id: 'armorScroll', count: 5 }] },
    // 21차 [가정]
    { level: 45, gold: 0, items: [{ id: 'potionSuper', count: 30 }, { id: 'helm5', count: 1 }] },
    { level: 50, gold: 30000, items: [{ id: 'potionSuper', count: 50 }, { id: 'weaponScroll', count: 5 }, { id: 'armorScroll', count: 5 }] },
    // 36차 [가정]. v24 이하는 50까지만(no36). 이미 지난 레벨도 받을 수 있음
    { level: 55, gold: 0, items: [{ id: 'potionSuper', count: 50 }, { id: 'weaponScrollB', count: 3 }, { id: 'helm6', count: 1 }] },
    { level: 60, gold: 1000000, items: [{ id: 'potionSuper', count: 80 }, { id: 'weaponScrollB', count: 5 }, { id: 'armorScrollB', count: 5 }] },
  ],
  start: { gold: 200, weapon: 'woodSword', armor: 'clothArmor', items: [{ id: 'potion', count: 30 }, { id: 'returnScroll', count: 3 }] },
  // 보스: 재등장은 실제 시각, 방 이탈 초기화·땅 울림은 게임 시각(멈추면 안 흐름)
  boss: { respawnMs: 600000, roomResetMs: 30000, slamEvery: 4, slamMult: 1.5, slamRadiusTiles: 2, slamWarnMs: 1000 },
  // 38차 용암 고룡의 기술(src/domain/wyrm.js). [보통, 분노] 순서. 분노 = 체력 rageHp 아래 [가정]. pct = 방어로 못 막는 최대 체력 %(물약만 마시며 버티지 못하게 — 봇으로 맞춤)
  wyrm: {
    order: ['burst', 'breath', 'burst', 'stomp'], every: [3, 2], idleMs: [4000, 3000], rageHp: 0.5, rageWarn: 0.85, speed: 1.3,
    skills: {
      burst: { name: '용암 분출', warnMs: 1100, mult: 1.4, pct: 25, r: 1.7, count: [5, 7], near: 3.7, far: 7.5, gap: 1.6 },
      breath: { name: '불길 숨결', warnMs: 1200, mult: 1.9, pct: 35, len: 8, halfDeg: 26 },
      stomp: { name: '발구르기', warnMs: 1200, mult: 1.7, pct: 30, r: 3.5 },
    },
    pool: { ms: 3500, tickMs: 500, pct: 9, scale: 0.8 },
  },
  // 40차 탑: 위층이 열리는 조건(아래층 수호자)·수호자 되살아나는 시간. 탑의 주인은 고룡 기술 틀을 제 숫자로 [가정 — 봇으로 맞춤]
  tower: { needs: Object.fromEntries([1, 2, 3, 4, 5].map(n => [`tower${n + 1}`, `tw${n}g`])), guardMs: 300000,
    guardSlam: { every: 4, warnMs: 1100, radiusTiles: 2, mult: 1.5, pct: 20 } }, // 42차 수호자 큰 공격(pct = 최대 체력 %) [가정 — 도구/수호자봇42.py로 맞춤]
  lord: {
    order: ['breath', 'burst', 'stomp', 'burst'], every: [3, 2], idleMs: [3800, 2800], rageHp: 0.5, rageWarn: 0.85, speed: 1.35,
    skills: {
      burst: { name: '망각의 불꽃', warnMs: 1050, mult: 1.4, pct: 26, r: 1.6, count: [6, 8], near: 3.5, far: 8, gap: 1.6 },
      breath: { name: '어둠의 칼바람', warnMs: 1150, mult: 1.9, pct: 36, len: 9, halfDeg: 28 },
      stomp: { name: '왕좌의 일격', warnMs: 1150, mult: 1.7, pct: 32, r: 3.7 },
    },
    pool: { ms: 3500, tickMs: 500, pct: 9, scale: 0.8 },
  },
  // 32차 보물 상자: 실제 시각 10분 뒤 다시 닫힘(연 시각을 저장), 보상 = 그 구역 몬스터 rolls마리분 돈·드랍(경험치 없음)
  chest: { respawnMs: 600000, rolls: 2, ids: ['shaft1', 'shaft2', 'shaft3', 'crypt1', 'crypt2', 'crypt3', 'lake1', 'lake2', 'lake3', 'glen1', 'glen2', 'glen3', 'icecave1', 'icecave2', 'icecave3', 'canyon1', 'canyon2', 'canyon3'], from: { shaft: ['minecart', 'molefiend'], crypt: ['bonesoldier', 'gravekeeper'], lake: ['reedturtle', 'bladefly'], glen: ['capling', 'sporemoth'], icecave: ['frostling', 'icegolem'], canyon: ['scalelancer', 'lavagiant'] } },
  // 마을 순간이동 마법사(2차 신규, ④ 승인 2026-10-12). 좌표는 data/maps.js TELEPORTS
  teleport: [
    { id: 'field', name: '이슬 들판 입구', price: 0 },
    { id: 'forest', name: '그늘 숲 입구', price: 40 },
    { id: 'mine', name: '잿돌 폐광 입구', price: 100 },
    { id: 'ruin', name: '망자의 성터 입구', price: 200 },
    { id: 'frost', name: '서리 봉우리 입구', price: 300 }, // 21차
    { id: 'shaft', name: '무너진 갱도 입구', price: 150, p32: true },
    { id: 'crypt', name: '지하 묘지 입구', price: 250, p32: true },
    { id: 'lake', name: '갈대 호숫가 입구', price: 20, p33: true }, // 33차
    { id: 'glen', name: '버섯 골짜기 입구', price: 70, p33: true },
    { id: 'icecave', name: '얼음 동굴 입구', price: 330, p34: true }, // 34차
    { id: 'canyon', name: '불타는 협곡 입구', price: 450, p36: true }, // 36차
    ...[1, 2, 3, 4, 5, 6].map(n => ({ id: `tower${n}`, name: n < 6 ? `망각의 탑 ${n}층` : '망각의 탑 꼭대기', price: 500 + 100 * n, p40: true })), // 40차(잠금은 domain/tower.js)
  ],
  autohunt: { radiusTiles: 8, stuckSec: 3, potionHp: 0.5, returnHp: 0.2, pickupNearTiles: 1.5, guardHp: 0.7, stunHpRatio: 0.4, healHp: 0.45, blockHp: 0.8, ultHits: 3, ultStrongRatio: 0.5 },
  // 5차 스킬(마나 없음, 레벨이 되면 배움, 쿨타임은 게임 시계·저장 안 함). 9차: 10개 + 패시브 5개.
  // kind: attack(공격 차례를 씀·대상 필요) / defense(대상 없이·공격 차례 안 씀) / ult(필살기, 둘레·공격 차례 씀)
  // needsTarget·usesAttack은 자동 사냥·실행부가 이름 대신 이 값으로 판단한다(⑤ #10)
  skills: [
    { id: 'bash', name: '강타', short: '강타', kind: 'attack', level: 5, cooldownMs: 6000, needsTarget: true, usesAttack: true, mult: 2, desc: '한 번에 두 배 피해' },
    { id: 'block', name: '방패 막기', short: '막기', kind: 'defense', level: 8, cooldownMs: 25000, needsTarget: false, usesAttack: false, blockPct: 40, durationMs: 8000, desc: '8초 동안 공격을 40% 확률로 막음' },
    { id: 'dash', name: '돌진 베기', short: '돌진', kind: 'attack', level: 10, cooldownMs: 10000, needsTarget: true, usesAttack: true, mult: 1.6, rangeTiles: 4, minTiles: 2, desc: '4칸 안 적에게 뛰어들어 1.6배 피해' },
    { id: 'stun', name: '쇼크 스턴', short: '스턴', kind: 'attack', level: 15, cooldownMs: 12000, needsTarget: true, usesAttack: true, mult: 1.2, stunMs: 2000, desc: '1.2배 피해 + 2초 기절(보스 제외)' },
    { id: 'quake', name: '대지 가르기', short: '대지', kind: 'attack', level: 20, cooldownMs: 14000, needsTarget: true, usesAttack: true, mult: 1.5, radiusTiles: 3, arcDeg: 90, slowMs: 1500, slowFactor: 1.5, desc: '앞쪽 부채꼴 1.5배 피해 + 1.5초 느려짐' },
    { id: 'heal', name: '굳센 의지', short: '회복', kind: 'defense', level: 22, cooldownMs: 40000, needsTarget: false, usesAttack: false, healPct: 25, desc: '최대 체력의 25% 즉시 회복' },
    { id: 'whirl', name: '회오리 베기', short: '회오리', kind: 'attack', level: 25, cooldownMs: 15000, needsTarget: true, usesAttack: true, mult: 1, radiusTiles: 2.5, desc: '둘레 2.5칸 모든 적 베기' },
    { id: 'ult', name: '성검 강림', short: '성검', kind: 'ult', level: 30, cooldownMs: 120000, needsTarget: false, usesAttack: true, mult: 4, radiusTiles: 3.5, stunMs: 1000, castMs: 650, desc: '필살기: 둘레 3.5칸 4배 피해 + 1초 기절' },
    { id: 'guard', name: '리덕션 아머', short: '아머', kind: 'defense', level: 32, cooldownMs: 60000, needsTarget: false, usesAttack: false, reduce: 0.3, durationMs: 20000, desc: '20초 동안 받는 피해 30% 감소' },
    { id: 'counter', name: '반격의 기운', short: '반격', kind: 'defense', level: 36, cooldownMs: 45000, needsTarget: false, usesAttack: false, counterPct: 50, durationMs: 10000, desc: '10초 동안 받은 피해의 절반을 되돌려줌' },
  ],
  // 9차 패시브: 레벨이 되면 항상 켜짐(능력치 계산 playerStats에 반영)
  passives: [
    { id: 'p_crit', name: '검술 숙련', level: 3, critPct: 5, desc: '치명타 5% (피해 1.5배)' },
    { id: 'p_body', name: '단련된 몸', level: 12, hpPct: 8, desc: '최대 체력 +8%' },
    { id: 'p_skin', name: '철갑 피부', level: 18, def: 2, desc: '방어 +2' },
    { id: 'p_focus', name: '전투 집중', level: 27, atkPct: 5, desc: '공격 간격 -5%' },
    { id: 'p_will', name: '불굴', level: 38, lowHpReduce: 0.2, lowHpRatio: 0.25, desc: '체력 25% 미만일 때 받는 피해 -20%' },
  ],
  // 9차 단축 칸에 넣을 수 있는 물건
  hotbarItems: ['potion', 'potionMid', 'potionHigh', 'potionSuper', 'returnScroll', 'powerPotion', 'hastePotion', 'guardPotion', 'expScroll', 'huntScroll', 'morphScroll'],
  // 13차 자동 보충: 마을에 들어오면 목표 개수까지 사는 물건(순서 = 돈이 모자랄 때 먼저 사는 순서)과 목표 단계
  restockItems: ['potion', 'potionMid', 'potionHigh', 'potionSuper', 'returnScroll', 'powerPotion', 'hastePotion', 'guardPotion', 'expScroll', 'huntScroll', 'morphScroll', 'weaponScroll', 'armorScroll'],
  restockSteps: [0, 5, 10, 20, 30, 50, 100, 200, 300, 500, 999],
  // 14차 스킬 레벨(1~maxLv): 올릴 때 그 스킬 카드 cards[L−1]장 + 돈 gold[L−1]. 효과는 skills.skillAt [가정]
  skillGrades: SKILL_GRADES, gradeOrder: GRADE_ORDER, gradeNames: { common: '일반', uncommon: '고급', rare: '희귀', hero: '영웅' },
  skillUp: { maxLv: 5, cards: [1, 2, 3, 5], gold: [500, 2000, 6000, 15000], multPerLv: 0.1, cdPerLv: 0.05, blockPerLv: 3, healPerLv: 3, guardPerLv: 0.03, counterPerLv: 10 },
  cardFuse: 3, // 같은 카드 이만큼 → 다음 등급 카드 1장
  // 15차 [가정]: 엘릭서 능력치마다 최대 5개, 경험치 복구 돈 = 잃은 경험치 × 0.5, 마법인형 4종(하나만 데리고 다님, 효과는 영구 효과와 같은 모양)
  elixirMax: 5, recoverGoldPerExp: 0.5, dollRefund: 1500,
  // 19차 보스 코인 교환표(코인 값) [가정]
  // ⑤ #1·#2: 확정 보상이라 기존 확률 보상을 앞지르지 않게 — 성검 카드 20(큰울림 10회·기사왕 5회), 엘릭서 15, 희귀 카드 5
  coinShop: [
    { id: 'elixirStr', coins: 15 }, { id: 'elixirDex', coins: 15 }, { id: 'elixirCon', coins: 15 },
    { id: 'card_ult', coins: 20 }, { id: 'card_whirl', coins: 5 }, { id: 'card_guard', coins: 5 }, { id: 'card_counter', coins: 5 },
    { id: 'dollBox', coins: 3 }, { id: 'weaponScrollB', coins: 2 }, { id: 'armorScrollB', coins: 2 },
  ],
  mapTeleportMin: 40, // 16차: 마을 밖에서 지도로 순간이동하면 마법사 값의 2배(최소 이 값) [가정]
  // 16차 자동 순환(⑤ #1·#4) [가정]: 출발 체력(최대의 비율)·최소 물약·체력 기다림 상한·출발 뒤 이 시간 안에 다시 귀환하면 연속으로 셈·연속 상한
  cycle: { hpRatio: 0.9, minPotions: 5, waitHpMs: 90000, quickMs: 60000, quickMax: 2 },
  dolls: [
    { id: 'wolf', name: '늑대 인형', color: 0xc9ccd8, fx: { dmg: 2 }, desc: '피해 +2' },
    { id: 'golem', name: '돌골렘 인형', color: 0xb08a5a, fx: { def: 3 }, desc: '방어 +3' },
    { id: 'fairy', name: '요정 인형', color: 0x8affb0, fx: { hp: 40 }, desc: '최대 체력 +40' },
    { id: 'owl', name: '올빼미 인형', color: 0xffd36a, fx: { expPct: 5 }, desc: '경험치 +5%' },
  ],
  // 10차 버프(쓰는 아이템). 남은 시간은 저장(save.buffs, 게임 시계 ms). 또 쓰면 남은 시간에 더함, 상한 = 시간 × buffStackMax
  buffs: [
    { id: 'power', item: 'powerPotion', name: '힘', durationMs: 600000, dmgPct: 15, desc: '10분 동안 주는 피해 +15%' },
    { id: 'haste', item: 'hastePotion', name: '날쌤', durationMs: 600000, speedPct: -15, desc: '10분 동안 공격 간격 −15%' },
    { id: 'guard', item: 'guardPotion', name: '수호', durationMs: 600000, defBase: 3, defPerLevels: 5, desc: '10분 동안 방어 +(3 + 레벨/5)' },
    { id: 'exp', item: 'expScroll', name: '경험치', durationMs: 1800000, expPct: 50, desc: '30분 동안 처치 경험치 +50%' },
  ],
  buffStackMax: 3,
  // 37차: 레벨이 높은 변신일수록 공격·이동이 모두 빠르고, attackPct는 무기 최소 간격에도 곱한다(morph.applyMorph)
  // 11차 변신(변신 주문서 → 목록에서 고름). attackPct = 공격 간격 %(−는 빠름), movePct = 이동 속도 %, dmgPct·critPct는 더함.
  // 변신할 때 무작위 능력치 1개(morphRolls 네 가지 중 하나를 같은 확률로, 값도 범위 안 같은 확률). 겉모습은 색(tint)·빛·이름표
  morphDurationMs: 1200000,
  morphRolls: { str: [2, 6], dex: [2, 6], crit: [2, 5], hit: [3, 8] },
  morphs: [
    { id: 'skeleton', name: '해골 전사', level: 1, attackPct: -5, movePct: 10, tint: 0xe8e4d8, glow: 0xd8d4c0, desc: '공격 간격 −5% · 이동 +10%' },
    { id: 'werewolf', name: '늑대인간', level: 10, attackPct: -8, movePct: 25, tint: 0xc8a070, glow: 0xe0b060, desc: '이동 +25% · 공격 간격 −8%' },
    { id: 'orc', name: '오크 투사', level: 15, attackPct: -11, movePct: 28, dmgPct: 5, tint: 0x90c070, glow: 0x80d060, desc: '공격 간격 −11% · 이동 +28% · 피해 +5%' },
    { id: 'darkelf', name: '다크엘프', level: 22, attackPct: -14, movePct: 32, critPct: 3, tint: 0xb090e0, glow: 0xa070ff, desc: '공격 간격 −14% · 이동 +32% · 치명 +3%' },
    { id: 'deathknight', name: '데스나이트', level: 30, attackPct: -17, movePct: 36, dmgPct: 8, tint: 0xff8080, glow: 0xff4040, desc: '공격 간격 −17% · 이동 +36% · 피해 +8%' },
    { id: 'wraithking', name: '망령 기사왕', level: 38, attackPct: -20, movePct: 40, dmgPct: 10, tint: 0x9fd8ff, glow: 0x60b0ff, desc: '공격 간격 −20% · 이동 +40% · 피해 +10%' },
    { id: 'frostknight', name: '서리 용기사', level: 45, attackPct: -24, movePct: 45, dmgPct: 12, tint: 0xd8f4ff, glow: 0x9fe8ff, desc: '공격 간격 −24% · 이동 +45% · 피해 +12%', p21: true }, // 21차
    { id: 'lavalord', name: '용암 군주', level: 55, attackPct: -28, movePct: 50, dmgPct: 14, tint: 0xffb070, glow: 0xff5010, desc: '공격 간격 −28% · 이동 +50% · 피해 +14%', p37: true }, // 37차
  ],
  // 11차 고급 강화: k단계 확률(1·2·3), 도착 단계가 안전을 넘으면 그 단계의 일반 확률로 성공/파괴
  blessed: { weights: [50, 30, 20], weaponScroll: 'weaponScrollB', armorScroll: 'armorScrollB' },
  // 10차 세트 효과: 7부위(큰 갑옷 제외) 중 같은 등급(희귀 포함) 장착 수 3·5·7에 단계별로 누적
  sets: [
    { tier: 1, name: '모험가', stages: [[3, { hp: 10 }], [5, { def: 1 }], [7, { dmg: 1, crit: 2 }]] },
    { tier: 2, name: '숲지기', stages: [[3, { hp: 20 }], [5, { def: 2 }], [7, { dmg: 2, crit: 3 }]] },
    { tier: 3, name: '광부', stages: [[3, { hp: 30 }], [5, { def: 3 }], [7, { dmg: 3, crit: 4 }]] },
    { tier: 4, name: '미스릴 기사', stages: [[3, { hp: 45 }], [5, { def: 4 }], [7, { dmg: 4, crit: 5 }]] },
    { tier: 5, name: '서리 기사', stages: [[3, { hp: 60 }], [5, { def: 5 }], [7, { dmg: 5, crit: 6 }]] }, // 21차
    { tier: 6, name: '용암 기사', stages: [[3, { hp: 80 }], [5, { def: 6 }], [7, { dmg: 7, crit: 7 }]] }, // 36차
  ],
  regionSets: REGION_SETS, craft: CRAFT, // 39차 지역 세트(2·3·5개)·대장장이 지역 제작
  // 12차 도감·칭호·사냥 목표판(위 CODEX·TITLES·QUEST)
  codex: CODEX,
  titles: TITLES,
  quest: QUEST,
  // 23차 선물: 게임에 들어가면 안 받은 선물을 한 번 받는다(save.gifts에 받은 id). id는 지우거나 바꾸지 않는다. 새 게임은 모두 받은 것으로 시작
  gifts: [{ id: 'gift23', gold: 10000000, text: '23차 기념 선물' }],
  // 26차 직업(classes)·캐릭터 최대 수·창고 돈 상한
  classes: CLASSES, maxChars: 6, wgoldMax: 1e15,
  // walkSpeed: 기사 걸음(px/초, World SPEED) — 시뮬레이터 돌진이 줄이는 걷기 시간 계산용
  simulation: { walkSpeed: 70, walkSec: 3.5, serviceSec: 60, potionStock: 200, seed: 20261011 },
};
