// Node에서 공중제비 수, 화면 밖 잘림, 착지 정렬 및 동작 줄이기를 검사한다.
const assert=require('node:assert/strict')
global.window=global
require('../rendering/throw.js')
require('../rendering/flightfx.js')
const {motion,placement,landings,swishes,turns,rebound}=ThrowTiming
const space={side:20,top:84}
assert.equal(placement.length,4)
assert.equal(turns,3)
assert.equal(new Set(landings).size,4)
assert.equal(swishes.length,turns)
assert(swishes.every((t,i)=>t>=0&&t<Math.min(...landings)&&(!i||t>swishes[i-1])))
function bounds(m,{side,top}){
  // 16×60 도트 한 가락의 회전 후 경계. 작은 여백과 여백 없는 윷판도 확인한다.
  const c=Math.abs(Math.cos(m.angle)),s=Math.abs(Math.sin(m.angle))
  const w=8*c*m.width+30*s*m.height,h=30*c*m.height+8*s*m.width
  assert(m.x-w>=-side&&m.x+w<=144+side)
  assert(m.y-h>=-top&&m.y+h<=126)
}
function particles(p,fx){
  let count=0
  const c={save(){},restore(){},fillRect(x,y,w,h){
    assert([x,y,w,h].every(Number.isInteger))
    assert(w>0&&h>0)
    count++
  }}
  const layout=placement.map((_,i)=>motion(i,p,space,false,fx))
  FlightFx.draw(c,layout,p,space,fx)
  return count
}
const original=Math.random
Math.random=()=>assert.fail('연출에서 판정 난수를 사용했습니다.')
try{
  for(const [i,stick] of placement.entries()){
    assert.equal(stick.land,landings[i])
    assert(stick.launch<stick.land&&stick.land+rebound<1)
    let previous=motion(i,0,space,false).angle,rotation=0
    const sides=new Set()
    for(let step=0;step<=1000;step++){
      const t=step/1000,m=motion(i,t,space,false)
      const delta=m.angle-previous
      rotation+=Math.atan2(Math.sin(delta),Math.cos(delta))
      previous=m.angle
      sides.add(m.faceStep)
      bounds(m,space)
      for(const compact of [{side:10,top:38},{side:0,top:0}])bounds(motion(i,t,compact,false),compact)
      const small=motion(i,t,space,true)
      assert.equal(small.x,stick.x)
      assert(Math.abs(small.y-stick.y)<=6)
      assert.equal(small.angle,stick.angle*Math.PI/180)
    }
    assert.equal(sides.size,7)
    assert(Math.abs(rotation-2*Math.PI*turns*stick.spin)<1e-8)
    const start=motion(i,0,space,false),end=motion(i,1,space,false)
    for(const key of ['x','y','angle','width','height','turned'])assert.equal(start[key],end[key])
    assert.equal(end.turned,false)
    const at=(t,fx)=>motion(i,t,space,false,fx)
    const gathered=at(stick.launch),peak=at((stick.launch+stick.land)/2)
    assert(Math.abs(gathered.x-72)<Math.abs(stick.x-72))
    assert(peak.y<=stick.y-50&&peak.width>0&&peak.height>0)
    if(i===1||i===2)assert(peak.y<=-30)
    assert.equal(at(stick.land).y,stick.y)
    assert.equal(at(stick.land+.019).y,stick.y)
    assert(at(stick.land+.019,{stop:false}).y<stick.y)
    assert(at(stick.land+.067).y<=stick.y-10)
    assert.equal(at(stick.land+.067,{recoil:false}).y,stick.y)
    assert.equal(at(stick.land+rebound).y,stick.y)
  }
  for(const p of [.08,.22,.41,.66,.86]){
    assert.equal(particles(p,{particles:false,wave:false}),0)
    assert(particles(p,{particles:false})>0)
    assert(particles(p,{wave:false})>0)
    assert.equal(particles(p,{}),particles(p,{}))
  }
}finally{Math.random=original}
console.log('윷 세 바퀴, 옆면 7단계, 12,012개 위치, 개별 반동·정지·불티·파문 설정과 동작 줄이기 통과')
