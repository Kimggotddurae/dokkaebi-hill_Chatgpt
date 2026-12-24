// 고개 번호는 끝없이 올라간다. 열 장의 배경 및 요괴 편성만 순환한다.
window.Journey=(()=>{
  const names=['초가마을','장터마을','산성도시','왕도','신선계']
  const chapter=stage=>1+(stage-1)%10
  const tier=stage=>1+Math.floor((stage-1)/5)
  const town=n=>n<=5?names[n-1]:'신선계 '+(n-4)+'천'
  const nextBoss=stage=>10*Math.ceil(stage/10)
  // 첫 네 고개에는 별도 적 편성을 사용한다. 11고개부터는 반복하지 않는다.
  const opening=['imp','slime ghost','imp ghost boar','imp ghost imp slime']
  function wave(stage){
    const usual=DB.waves[chapter(stage)-1]
    return Rivals.wave(stage,opening[stage-1]?[usual[0],opening[stage-1]]:usual)
  }
  const reward=s=>40+Math.min(s.stage,60)*2+(s.relics.includes('bag')?35:0)+(s.stage%5===0?45:0)
  // 첫 두 고개는 F 동료 한 명으로 돌파할 수 있게 유지한다.
  // 기존 성장 곡선에 곱하는 체력·공격력 배율은 3고개 1.83, 10고개 1.48, 22고개부터 1.78이다.
  // 배율이 낮아지는 초반에도 적의 실제 능력치는 고개마다 오른다.
  function strength(stage){
    if(stage===1)return .5
    if(stage===2)return .95
    const k=stage-2
    const base=(1+.25*k)*(1+.033*k)**2
    const factor=1.83-.05*Math.min(7,stage-3)+.025*Math.max(0,Math.min(12,stage-10))
    return base*factor
  }
  function foe(stage,id){
    if(Rivals.has(id))return Rivals.foe(stage,id,strength(stage))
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
