// 모든 시각은 던지기 시작 0, 결과 공개 1 기준이다. 판정이나 난수와 무관하다.
window.ThrowTiming=(()=>{
  const battle=.86,recruit=.98,shortRecruit=.45
  const turns=3,reboundTime=.115
  const placement=[
    // 두 바깥 가락은 낮게, 안쪽 두 가락은 높게. 네 개가 한 줄로 겹치지 않게 부채꼴로 펼친다.
    {x:37, y:64,angle:14, peak:53, spread:-17,launch:.055,land:.590,spin:1},
    {x:61, y:52,angle:5,  peak:95, spread:-17,launch:.072,land:.762,spin:-1},
    {x:84, y:72,angle:-10,peak:105,spread: 18,launch:.075,land:.675,spin:1},
    {x:107,y:58,angle:-20,peak:51, spread: 17,launch:.110,land:.840,spin:-1}
  ]
  const landings=placement.map(stick=>stick.land)
  const swishes=[.075,.275,.49]
  const unit=t=>Math.max(0,Math.min(1,t))
  const mix=(a,b,t)=>a+(b-a)*t
  const parabola=t=>4*t*(1-t)
  const tau=Math.PI*2
  function motion(i,p,space,reduce,fx={}){
    const {x,y,angle,peak,spread,launch,land,spin}=placement[i]
    const tilt=angle*Math.PI/180
    if(reduce){
      const arc=parabola(unit((p-launch)/.73))
      return {x,y:y-Math.round(6*arc),groundX:x,angle:tilt,width:1,height:1,air:arc*.12}
    }
    const flight=unit((p-launch)/(land-launch)),landed=p-land
    // 손에 모아 힘을 줬다가 빠르게 던진다. 정점에서 조금 느려져 옆면 회전이 보인다.
    const gather=unit(p/launch)*(1-flight)
    const air=1-Math.abs(1-2*flight)**2.55
    // 16×60 도트가 카메라 앞에서 1.30배까지 커질 때의 반대각선 여백.
    const margin=41
    const highY=Math.max(y-peak,margin-space.top)
    const highX=Math.max(margin-space.side,Math.min(144+space.side-margin,x+spread))
    const px=Math.round(mix(mix(x,72,.46*gather),highX,air))
    const py=mix(mix(y,79,gather),highY,air)
    // 가락별로만 한 프레임 멈춘다. 두 번째 접촉 시각은 나무 소리와 계속 맞춘다.
    const hold=fx.stop===false?0:.022
    const rebound=fx.recoil===false?0:parabola(unit((landed-hold)/(reboundTime-hold)))
    const settle=fx.recoil===false?0:parabola(unit((landed-reboundTime)/.042))
    const squash=fx.recoil===false?0:unit(1-Math.abs(landed)/.045)
    // 공중제비와 긴 축 주위의 굴림은 따로 계산한다. 마지막에는 원래 면에 정확히 정렬한다.
    const phase=flight+.068*Math.sin(tau*flight)
    const turn=flight===1?0:tau*turns*phase
    const horizontal=.78*spin*Math.sin(turn),vertical=Math.cos(turn)
    const roll=flight===1?0:tau*phase*(i%2?1:2)
    const flip=Math.cos(roll)
    const size=1+air*(.22+.08*Math.cos(turn+i))
    return {
      x:px,y:Math.round(py-11*rebound-2*settle),groundX:Math.round(mix(x,px,.45)),
      angle:tilt+Math.atan2(horizontal,vertical)+spin*(air*.25+rebound*.22),
      faceStep:Math.round(3*spin*Math.sin(roll)),turned:flip<0,
      width:size*(.68+.32*Math.abs(flip))*(1+.20*squash),
      height:size*Math.hypot(horizontal,vertical)*(1-.16*squash-.11*gather),
      air,landed
    }
  }
  return {battle,recruit,shortRecruit,turns,rebound:reboundTime,placement,landings,swishes,motion}
})()
