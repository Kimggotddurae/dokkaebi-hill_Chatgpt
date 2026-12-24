// 공격자 기준. 여섯 병종 각각 강점 2개, 약점 2개, 대등한 타 병종 1개.
window.MatchupBonus=(()=>{
  const rows=[
    ['수비','사격','기습','방패로 화살을 막고 돌아드는 적을 저지해요.'],
    ['사격','술법','치유','주문을 외우거나 돌보는 틈에 멀리서 쏴요.'],
    ['술법','수비','무사','무거운 갑옷과 방패에 마법으로 맞서요.'],
    ['무사','기습','사격','근접전에서 가벼운 무장을 압도해요.'],
    ['기습','치유','술법','뒷줄에 숨은 지원병을 빠르게 덮쳐요.'],
    ['치유','무사','수비','전열의 공격을 버티며 약한 마법 방어를 노려요.']
  ]
  const table=Object.fromEntries(rows.map(([type,strong,soft,why])=>[type,{strong,soft,why}]))
  const strong=20,soft=10
  function percent(attacker,defender){
    const row=table[attacker]
    if(!row||!defender)return 0
    return row.strong===defender?strong:row.soft===defender?soft:0
  }
  const multiplier=(u,v)=>u.enemy===v.enemy?1:1+percent(u.type,v.type)/100
  const label=type=>table[type].strong+' +'+strong+'% · '+table[type].soft+' +'+soft+'%'
  return {table,percent,multiplier,label,strong,soft}
})()
