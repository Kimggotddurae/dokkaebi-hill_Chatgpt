// 전투용 윷의 네 번째 면을 가린 채 같은 시각표로 보여 주는지 검사한다.
const assert=require('node:assert/strict')
global.window=global
require('../rendering/throw.js')
require('../rendering/focusfx.js')
const {motion,plan,placement,quick}=ThrowTiming
const faces=v=>[1,2,4,8].map(bit=>!!(v&bit))
const space={side:20,top:84}
const last=plan(faces(0))
const random=Math.random
Math.random=()=>assert.fail('연출은 난수를 소모할 수 없습니다.')
try{
  for(let bits=0;bits<16;bits++){
    const f=Object.freeze(faces(bits))
    const cue=plan(f)
    assert.equal(cue.dramatic,[0,7,8,15].includes(bits))
    assert.equal(cue,plan(faces(bits^8)))
    assert.equal(plan(f,{summon:true}),quick)
    assert.equal(plan(f,{reduce:true}).duration,.86)
    assert.equal(plan(f,{reduce:true}).dramatic,false)
    assert.equal(plan(f,{reduce:true,summon:true}).duration,.45)
    assert(cue.landings.every((n,i)=>n>cue.release&&n<1&&(!i||n>cue.landings[i-1])))
    assert.deepEqual(cue.landings.slice(0,3).map(t=>Math.round(t*cue.duration*1000)),[620,680,740])
  }
  assert.equal(last.duration,1.44)
  assert.equal(quick.duration,.98)
  assert.equal(last.focus,last.landings[2])
  assert.equal(Math.round(last.landings[3]*last.duration*1000),1260)
  for(const area of [space,{side:10,top:38},{side:0,top:0}]){
    for(const [i,stick] of placement.entries()){
      const at=p=>motion(i,p,area,false,{},last)
      let angle=at(0).angle,rotation=0
      for(let step=1;step<=1440;step++){
        const p=step/1440,m=at(p)
        const delta=m.angle-angle
        rotation+=Math.atan2(Math.sin(delta),Math.cos(delta))
        angle=m.angle
        const c=Math.abs(Math.cos(m.angle)),s=Math.abs(Math.sin(m.angle))
        const w=8*c*m.width+30*s*m.height,h=30*c*m.height+8*s*m.width
        assert(m.x-w>=-area.side&&m.x+w<=144+area.side)
        assert(m.y-h>=-area.top&&m.y+h<=126)
        if(step>=741&&step<1260&&i===3)assert(m.hidden&&m.sealed)
        if(step>=1260||i!==3)assert(!m.hidden&&!m.sealed)
      }
      assert(Math.abs(rotation/Math.PI/2-(i===3?4:3)*stick.spin)<1e-8)
      for(const key of ['x','y','angle','width','height','turned'])assert.equal(at(0)[key],at(1)[key])
    }
  }
  const top=motion(3,1.07/last.duration,space,false,{},last)
  assert(top.focus===1&&top.height>2&&top.hidden&&top.sealed)
  assert(motion(3,1.07/last.duration,space,false,{stop:false},last).sealed)
  assert(motion(3,1.07/last.duration,space,false,{stop:false},last).focus<1)
  // 설정을 끈 상태에서는 파문과 불티, 섬광 및 진동이 발생하지 않아야 한다.
  const c={save(){},restore(){},fillRect(){assert.fail('설정 무시')},translate(){assert.fail('진동 설정 무시')}}
  const off={particles:false,wave:false,shake:false,flash:false}
  FocusFx.board(c,1.27,last,off)
  FocusFx.strike(c,1.27,last,off)
}finally{Math.random=random}
console.log('윷 16개 면 조합, 마지막 한 가락 은폐·네 바퀴, 17,280개 위치, 영입과 동작 설정 검사 통과')
