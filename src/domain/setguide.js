// 43차 세트 안내(보기만): 등급 세트·지역 세트마다 부위 구성, 낀 것·가방에 있는 것, 단계 효과. 능력치 계산은 progression.activeSets/activeRegionSets 그대로 쓴다
import { EQUIP_SLOTS, itemDef, slotOf } from './common.js';
import { activeSets, activeRegionSets } from './progression.js';
import { canWield, clsOf } from './classes.js';

const TIER_SLOTS = ['helm', 'shirt', 'cloak', 'gloves', 'belt', 'pants', 'boots'];
const MAIN_WEAPON = { knight: 'sword', elf: 'bow', wizard: 'staff', darkelf: 'claw' };
const inTierSet = (d, tier) => d?.kind === 'armor' && !!d.slot && d.slot !== 'armor' && !d.acc && d.tier === tier;

export function setGuide(save, bal) {
  const cls = clsOf(save), wornUid = new Set(Object.values(save.equip).filter(u => u !== null));
  const all = save.bag.map(it => ({ it, d: itemDef(it.id, bal) })).filter(x => x.d && slotOf(x.d));
  const worn = all.filter(x => wornUid.has(x.it.uid)), bag = all.filter(x => !wornUid.has(x.it.uid) && canWield(x.d, cls, bal));
  const wornDefs = worn.map(x => x.d), tierNow = activeSets(wornDefs, bal), regionNow = activeRegionSets(wornDefs, bal);
  const make = (kind, key, set, now, slots, match, sample) => {
    const pieces = slots.map(slot => {
      const w = worn.find(x => slotOf(x.d) === slot && match(x.d)), b = bag.find(x => slotOf(x.d) === slot && match(x.d));
      return { slot, id: (w ?? b)?.it.id ?? sample(slot), state: w ? 'worn' : b ? 'bag' : 'none' };
    }).filter(p => p.id);
    const count = now?.count ?? 0;
    return { kind, key, name: set.name, count, inBag: pieces.filter(p => p.state === 'bag').length, size: pieces.length,
      stages: set.stages.map(([need, fx]) => ({ need, fx, on: count >= need })), pieces };
  };
  const tiers = (bal.sets ?? []).map(set => make('tier', set.tier, set, tierNow.find(x => x.tier === set.tier), TIER_SLOTS,
    d => inTierSet(d, set.tier), slot => bal.armors.find(d => inTierSet(d, set.tier) && d.slot === slot && !d.rare && !d.rank && !d.named)?.id));
  const regions = (bal.regionSets ?? []).map(set => {
    const own = [...bal.weapons, ...bal.armors].filter(d => d.region === set.region && canWield(d, cls, bal));
    const slots = EQUIP_SLOTS.filter(sl => own.some(d => slotOf(d) === sl));
    const pick = slot => { const c = own.filter(d => slotOf(d) === slot); return (c.find(d => !d.ancient && (slot !== 'weapon' || d.type === MAIN_WEAPON[cls])) ?? c.find(d => slot !== 'weapon' || d.type === MAIN_WEAPON[cls]) ?? c[0])?.id; };
    return make('region', set.region, set, regionNow.find(x => x.region === set.region), slots, d => d.region === set.region, pick);
  });
  // 많이 낀 것 → 가방에 많은 것 → 높은 등급(표 뒤쪽) 순
  return [...tiers, ...regions].map((x, i) => ({ x, i })).sort((a, b) => b.x.count - a.x.count || b.x.inBag - a.x.inBag || b.i - a.i).map(o => o.x);
}
