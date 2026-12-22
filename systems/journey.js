// 고개 번호는 끝없이 올라간다. 열 장의 배경 및 요괴 편성만 순환한다.
window.Journey=(()=>{
  const names=['초가마을','장터마을','산성도시','왕도','신선계']
  const chapter=stage=>1+(stage-1)%10
  const tier=stage=>1+Math.floor((stage-1)/5)
  const town=n=>n<=5?names[n-1]:'신선계 '+(n-4)+'천'
  const nextBoss=stage=>10*Math.ceil(stage/10)
  // 첫 동료 한 명으로 출발한다. 첫 뽑기가 F이고 다음 동료가 중복이어도
  // 두 고개는 넘을 수 있게 한다. 첫 보스부터는 원래 편성과 성장 곡선을 쓴다.
  const opening=[
    {foes:'imp slime',strength:.5},
    {foes:'slime ghost',strength:.95},
    {foes:'imp ghost boar',strength:1.95},
    {foes:'imp ghost imp slime',strength:3.8}
  ]
  function wave(stage){
    const usual=DB.waves[chapter(stage)-1]
    return opening[stage-1]?[usual[0],opening[stage-1].foes]:usual
  }
  const reward=s=>40+Math.min(s.stage,60)*2+(s.relics.includes('bag')?35:0)+(s.stage%5===0?45:0)
  // 초중반에는 등급 상승에 맞춰 성장한다. 이후에는 무한히 커지는 지수 대신 다항식으로 이어간다.
  function strength(stage){
    const k=stage-1
    if(opening[k])return opening[k].strength
    return (1+.22*k)**1.38*1.32**Math.min(k,48)*(1+Math.max(0,k-48)/10)**1.6
  }
  function foe(stage,id){
    const [name,base,power,cd,range,speed]=DB.foes[id]
    const boss=id==='king'||(chapter(stage)===5&&id==='boar')
    const m=strength(stage)
    const max=Math.round(base*m*(boss&&id==='boar'?1.8:1))
    return {id,name,boss,max,hp:max,power:power*m,cd,range,speed}
  }
  function short(n){
    const v=Math.abs(n)
    if(v<10000)return String(Math.round(n))
    const unit=Math.min(4,Math.floor(Math.log10(v)/4))
    return Number((n/10000**unit).toFixed(1))+['','만','억','조','경'][unit]
  }
  return {chapter,tier,town,wave,reward,nextBoss,strength,foe,short}
})()
