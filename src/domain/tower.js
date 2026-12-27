// 40차 망각의 탑 잠금: 위층은 아래층 수호자를 그 캐릭터가 한 번 쓰러뜨려야 열린다(save.kills — 따로 저장하지 않음).
// 계단·마법사·사냥터 주문서·지도·즐겨찾기·목표판·자동 순환이 모두 이 함수 하나만 본다. 열려 있으면 null, 잠겼으면 이유
export function towerLock(save, mapId, bal) {
  const need = bal?.tower?.needs?.[mapId];
  if (!need || (save?.kills?.[need] ?? 0) >= 1) return null;
  const g = bal.monsters.find(m => m.id === need);
  const name = g?.name ?? '수호자', end = (name.charCodeAt(name.length - 1) - 0xac00) % 28; // 받침이 있으면 '을'
  return `잠긴 층입니다 — ${bal.maps.find(m => m.id === g?.mapId)?.name ?? '아래층'}의 ${name}${end ? '을' : '를'} 먼저 쓰러뜨리세요`;
}
export const isGuard = m => !!m?.guard;
