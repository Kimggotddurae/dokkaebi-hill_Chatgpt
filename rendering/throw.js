// 모든 시각은 던지기 시작 0, 결과 공개 1 기준이다. 판정이나 난수와 무관하다.
window.ThrowTiming=(()=>{
  const battle=.86,recruit=.98,shortRecruit=.45
  const turns=3,reboundTime=.115
  const placement=[
    // 착지 좌표와 기울기, 높이, 벌어짐, 출발·착지 시각, 회전 방향
    {x:37, y:64,angle:14, peak:54,spread:-22,launch:.055,land:.590,spin:1},
    {x:61, y:52,angle:5,  peak:74,spread: -9,launch:.072,land:.762,spin:-1},
    {x:84, y:72,angle:-10,peak:63,spread:  8,launch:.075,land:.675,spin:1},
    {x:107,y:58,angle:-20,peak:72,spread: 21,launch:.110,land:.840,spin:-1}
  ]
  const landings=placement.map(stick=>stick.land)
  const swishes=[.075,.275,.49]
  const unit=t=>Math.max(0,Math.min(1,t))
  const parabola=t=>4*t*(1-t)
  function motion(i,p,space,reduce){
    const {x,y,angle,peak,spread,launch,land,spin}=placement[i]
    const tilt=angle*Math.PI/180
    if(reduce){
      const arc=parabola(unit((p-launch)/.73))
      return {x,y:y-Math.round(6*arc),groundX:x,angle:tilt,width:1,height:1,air:arc*.12}
    }
    const flight=unit((p-launch)/(land-launch)),landed=p-land
    const air=parabola(flight)
    // 손에서 잠깐 눌렸다 튀어 오르고, 착지한 뒤 다시 두 번 짧게 튄다.
    const dip=parabola(unit(p/launch))
    const rebound=parabola(unit(landed/reboundTime))
    const settle=parabola(unit((landed-reboundTime)/.042))
    const limit=Math.min(peak,y+space.top-39)
    const lift=Math.round(air*limit+rebound*7+settle*2-4*dip)
    const dx=spread*air*(.38+.62*unit(space.side/20))
    // 공중제비와 긴 축 주위의 굴림은 따로 계산한다. 마지막에는 원래 면에 정확히 정렬한다.
    const phase=flight+.15*flight*(1-flight)
    const turn=flight===1?0:2*Math.PI*turns*phase
    const horizontal=.73*spin*Math.sin(turn),vertical=Math.cos(turn)
    const roll=flight===1?0:2*Math.PI*phase*(i%2?1:2)
    const flip=Math.cos(roll)
    const size=1+.135*air
    return {
      x:Math.round(x+dx),y:y-lift,groundX:Math.round(x+dx*.39),
      angle:tilt+Math.atan2(horizontal,vertical)+spin*(air*.18+rebound*.12),
      faceStep:Math.round(3*spin*Math.sin(roll)),turned:flip<0,
      width:size*(.69+.31*Math.abs(flip)),height:size*Math.hypot(horizontal,vertical),
      air,landed
    }
  }
  return {battle,recruit,shortRecruit,turns,rebound:reboundTime,placement,landings,swishes,motion}
})()
