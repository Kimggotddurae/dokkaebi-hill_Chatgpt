// Node에서 공중제비 수, 화면 밖 잘림, 착지 정렬 및 동작 줄이기를 검사한다.
const assert=require('node:assert/strict')
global.window=global
require('../rendering/throw.js')
const {motion,placement,landings,swishes,turns,rebound}=ThrowTiming
const space={side:20,top:84}
assert.equal(placement.length,4)
assert.equal(turns,3)
assert.equal(new Set(landings).size,4)
assert.equal(swishes.length,turns)
assert(swishes.every((t,i)=>t>=0&&t<Math.min(...landings)&&(!i||t>swishes[i-1])))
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
      // 16×60 도트 한 가락의 회전 후 경계
      const c=Math.abs(Math.cos(m.angle)),s=Math.abs(Math.sin(m.angle))
      const w=8*c*m.width+30*s*m.height,h=30*c*m.height+8*s*m.width
      assert(m.x-w>=-space.side&&m.x+w<=144+space.side)
      assert(m.y-h>=-space.top&&m.y+h<=126)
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
    assert.equal(motion(i,stick.land,space,false).y,stick.y)
  }
}finally{Math.random=original}
console.log('네 가락의 3회전, 옆면 7단계, 착지, 4,004개 위치와 동작 줄이기 통과')
