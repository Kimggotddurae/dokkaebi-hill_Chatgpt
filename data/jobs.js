// 일반 세 명과 희귀 한 명이 한 병종이다. 기존 12명의 저장 ID와 명단 순서는 보존한다.
window.Jobs=(()=>{
  const byRole=[
    ['hwarang','spear','blade','biseong'],
    ['dosa','fox','talisman','dragon'],
    ['mudang','herbalist','medic','seonnyeo'],
    ['monk','shield','guard','haetae'],
    ['tiger','reaper','scout','goblin'],
    ['archer','gunner','crossbow','sunbow']
  ]
  const unusual=byRole.map(row=>row[3])
  const rare=id=>unusual.includes(id)
  // 희귀 직업은 같은 행의 새 일반 직업과 같은 기본 수치에서 체력·공격력만 8% 높인다.
  const bonus=8
  const rows=[
    ['blade','검객','검호',150,16,.89,35,54,'쌍월참','반달 모양으로 두 번 연달아 벱니다.','#98cdff'],
    ['talisman','부적사','영부사',104,18,1.16,135,43,'봉인부','부적으로 적을 공격하고 다음 기술을 한 차례 늦춥니다.','#f4c952'],
    ['medic','의원','어의',108,13,1.08,124,42,'온기침','체력 비율이 낮은 동료 두 명에게 침을 놓아 회복시킵니다.','#97f4c4'],
    ['guard','팽배수','금군장',179,13,1.06,32,41,'방패진','둥근 방패를 맞대어 앞줄 동료에게 보호막을 씌웁니다.','#efbc78'],
    ['scout','산척','산채지기',127,15,.82,34,64,'쌍비수','남은 체력이 가장 낮은 적에게 비수를 두 번 휘두릅니다.','#a6eb8b'],
    ['crossbow','쇠뇌수','노수장',116,19,1.19,162,40,'연노','방어를 뚫는 쇠뇌 화살 두 발을 쏩니다.','#f5d695']
  ]
  const special=[
    ['비형랑','귀문장','귀화검','도깨비불로 적 최대 세 명의 방어를 뚫습니다.','#88e9ff'],
    ['이무기','청룡','용오름','솟구치는 물결로 적의 앞줄과 뒷줄을 모두 덮칩니다.','#60e4ff'],
    ['선녀','천녀','하늘비단','모두를 치료하고 가장 위급한 동료에게 보호막을 씌웁니다.','#ffbbef'],
    ['해태','해치신','정화의 불','동료 전원의 독을 없애고 보호막을 펼칩니다.','#70c3ff'],
    ['깨비탈꾼','탈도깨비','탈바꿈','뒷줄을 노려 보호막을 훔치고 공격합니다.','#ff8160'],
    ['신궁의 후예','일궁장','해오름살','뒷줄을 포함해 최대 세 명에게 빗나가지 않는 화살을 쏩니다.','#ffdf72']
  ]
  for(const [id,...row] of rows)DB.heroes[id]=row
  const ordinary=Object.keys(DB.heroes)
  unusual.forEach((id,i)=>{
    const [name,evolved,...skill]=special[i]
    const [hp,power,...movement]=rows[i].slice(3,8)
    DB.heroes[id]=[name,evolved,Math.round(hp*(1+bonus/100)),Math.round(power*(1+bonus/100)),...movement,...skill]
  })
  return {byRole,ordinary,unusual,rare,bonus}
})()
