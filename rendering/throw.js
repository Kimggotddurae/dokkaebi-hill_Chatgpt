// 그림과 소리가 같은 시각표를 쓴다. 결과는 이미 결정되어 있고 여기서는 난수를 쓰지 않는다.
window.ThrowTiming=(()=>{
  const release=.14,contacts=[.62,.68,.74,.80],slam=1.26
  const riseEnd=1.03,dropStart=1.12,echo=.11
  const battle=.98,recruit=.98,shortRecruit=.45,turns=3
  const unit=t=>Math.max(0,Math.min(1,t)),mix=(a,b,t)=>a+(b-a)*t
  const arc=t=>4*t*(1-t),ease=t=>t*t*(3-2*t),tau=Math.PI*2
  const ramp=(t,a,b)=>unit((t-a)/(b-a))
  function timeline(duration,dramatic=false){
    const at=t=>t/Math.max(duration,.86)
    return Object.freeze({duration,dramatic,release:at(release),rebound:at(echo),
      landings:Object.freeze(contacts.map((t,i)=>at(i===3&&dramatic?slam:t))),
      focus:dramatic?at(contacts[2]):0})
  }
  const quick=timeline(battle),last=timeline(1.44,true)
  const reduced=timeline(.86),short=timeline(shortRecruit)
  // 왼쪽 셋만 보고 결정한다. 네 번째 면은 적중과 빗나감 모두 같은 시간에 열린다.
  function plan(faces,{reduce=false,summon=false}={}){
    if(reduce)return summon?short:reduced
    return !summon&&faces?.length===4&&faces[0]===faces[1]&&faces[1]===faces[2]?last:quick
  }
  const placement=[
    // 정착 위치, 각도, 부채꼴로 퍼질 때의 중심과 방향
    {x:37, y:64, angle:14, tipX:21,tipY:-15,spin:1},
    {x:61, y:52, angle:5,  tipX:53,tipY:-42,spin:-1},
    {x:84, y:72, angle:-10,tipX:91,tipY:-41,spin:1},
    {x:107,y:58, angle:-20,tipX:123,tipY:-14,spin:-1}
  ].map((stick,i)=>({...stick,launch:quick.release,land:quick.landings[i]}))
  // 면이 바뀌는 순간은 긴 축의 옆면이 보일 때다. 마지막 가락의 앞뒷면은 내리꽂을 때까지 감춘다.
  function motion(i,p,space,reduce,fx={},cue=quick){
    const {x,y,angle,tipX,tipY,spin}=placement[i]
    const tilt=angle*Math.PI/180
    if(reduce){
      const height=arc(unit((p-.08)/.73))
      return {x,y:y-Math.round(6*height),groundX:x,angle:tilt,width:1,height:1,air:height*.12}
    }
    const t=unit(p)*cue.duration,end=cue.landings[i]*cue.duration
    const hot=i===3&&cue.dramatic
    const flight=ramp(t,release,end)
    const gather=ease(ramp(t,.025,release))*(1-flight)**5
    let air=arc(flight)
    let phase=flight+.064*Math.sin(tau*flight)
    let size=1+air*.36+.19*air**8
    let px=mix(mix(x,72+(i-1.5)*9,gather),tipX,air)
    let py=mix(mix(y,77,gather),tipY,air)
    let spinCount=phase*turns,focus=0
    if(hot){
      // 앞의 세 가락과 나란히 떠오른 뒤 시선을 모아 한 번 크게 내리친다.
      const up=ramp(t,release,.49)
      const hover=ease(ramp(t,.49,contacts[2]))
      const pause=fx.stop===false?dropStart:riseEnd
      const close=ease(ramp(t,contacts[2],pause))
      const drop=ramp(t,dropStart,end),fall=drop*drop
      focus=close*(1-fall)
      air=(1-(1-up)**2)*(1-fall)
      px=mix(mix(mix(x,72+13.5,gather),tipX,air),72,focus)
      py=mix(mix(mix(y,77,gather),tipY-9*hover,air),-7,focus)
      size=1+air*.46+focus*.69
      // 3번 회전한 채 클로즈업을 잠시 잡고 마지막 1바퀴는 착지 직전에 가속한다.
      const rollIn=ramp(t,release,pause)
      spinCount=3*(rollIn+.18*rollIn*(1-rollIn))+.28*drop+.72*fall
      phase=spinCount/4
    }
    const hit=t-end,hold=fx.stop===false?0:.023
    const bounce=fx.recoil===false?0:arc(ramp(hit,hold,echo))
    const settle=fx.recoil===false?0:arc(ramp(hit,echo,echo+.052))
    const squash=fx.recoil===false?0:unit(1-Math.abs(hit)/.045)
    const turn=flight===1?0:tau*spinCount
    const horizontal=.78*spin*Math.sin(turn),vertical=Math.cos(turn)
    const roll=flight===1?0:tau*phase*2
    const flip=Math.cos(roll)
    const rad=mix(tilt*(1-.85*gather),.29,focus)+Math.atan2(horizontal,vertical)+spin*(air*.22*(1-focus)+bounce*.22)
    let width=size*(.67+.33*Math.abs(flip))*(1+.22*squash)
    let height=size*Math.hypot(horizontal,vertical)*(1-.18*squash-.14*gather)
    // 윷판 바깥 여백이 작은 화면에서도 회전한 가락의 끝을 자르지 않는다.
    const ca=Math.abs(Math.cos(rad)),sa=Math.abs(Math.sin(rad))
    const maxHalfHeight=Math.floor((126+space.top)/2)
    const fitScale=Math.min(1,(maxHalfHeight-.01)/(30*height*ca+8*width*sa))
    height*=fitScale
    width*=fitScale
    const marginX=Math.ceil(8*width*ca+30*height*sa),marginY=Math.min(maxHalfHeight,Math.ceil(30*height*ca+8*width*sa))
    const fit=(v,min,max)=>Math.max(min,Math.min(max,Math.round(v)))
    const landed=hit/battle
    return {x:fit(px,marginX-space.side,144+space.side-marginX),
      y:fit(py-12*bounce-3*settle,marginY-space.top,126-marginY),groundX:Math.round(mix(x,px,.46)),
      angle:rad,faceStep:Math.round(3*spin*Math.sin(roll)),turned:flip<0,
      width,height,air,landed,focus,hidden:hot&&t>release&&t<end,sealed:hot&&t>=contacts[2]&&t<end}
  }
  return {battle,recruit,shortRecruit,turns,placement,plan,quick,motion,
    landings:quick.landings,rebound:quick.rebound,swishes:[.14,.30,.46].map(t=>t/battle)}
})()
