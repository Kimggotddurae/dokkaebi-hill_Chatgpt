// 승패는 고정한다. 실제 전투 수치와 승패 검증은 tactics.cjs와 battle.cjs에서 한다.
const assert=require('node:assert/strict')
require('./bootstrap.cjs')
const finish=(s,won=true)=>{
  Run.finish(s,new Battle(s).units,won)
  s.draft=[]
}
const day='2026-12-23'
// 등급·직업 난수와 윷을 고정해 칸이 열려도 중복과 신규 영입을 모두 재현한다.
function draw(s,id,grade=.99){
  const pool=Jobs.rare(id)?Jobs.unusual:Jobs.ordinary
  const values=[grade,(pool.indexOf(id)+.5)/pool.length]
  return Recruit.draw(s,()=>values.shift(),()=>Jobs.rare(id)?0:.2)
}
function start(){
  const s=Run.fresh(day)
  assert.equal(draw(s,'hwarang').grade,'F')
  assert.ok(Recruit.firstReady(s))
  assert.equal(Recruit.draw(s),null)
  assert.equal(new Battle(s).units.length,2)
  return s
}
let s=start()
for(const stage of [2,3,4,5,6,7,8,9,10]){
  finish(s)
  assert.equal(s.stage,stage)
  assert.equal(Formation.cap(stage),[1,2,3,3,4,4,5,5,6,6][stage-1])
  assert.ok(s.freeDraw&&!Object.hasOwn(s,'invite'))
  const gold=s.gold
  // 이 고개에서 첫 무료 뽑기로 미보유 동료가 나오면 빈 출전 칸을 채운다.
  const id=Run.available(s)[0]
  assert.equal(draw(s,id).id,id)
  assert.equal(s.gold,gold)
  assert.equal(s.party.length,Formation.cap(stage))
  assert.equal(new Set(s.party.map(p=>p.slot)).size,s.party.length)
  assert.ok(!s.freeDraw)
}
assert.equal(s.party.length,6)
// 같은 동료가 계속 나와도 정원을 자동으로 채우거나 다른 직업을 보장하지 않는다.
for(const auto of [false,true]){
  s=start()
  s.auto=auto
  while(s.stage<9){
    finish(s)
    const {xp}=s.party[0]
    const card=draw(s,'hwarang')
    assert.ok(card.dup)
    assert.equal(s.party[0].xp,xp+1)
    assert.equal(Formation.all(s).length,1)
    assert.equal(Recruit.cost(s),40)
  }
}
// 출전이 가득 찼을 때의 대기, 중복, 교대 및 부상 보존
s=start()
finish(s)
assert.equal(draw(s,'spear').id,'spear')
const second='sunbow'
assert.equal(draw(s,second,0).id,second)
assert.equal(s.reserve[0].id,second)
assert.equal(s.reserve[0].grade,'E')
const xp=s.reserve[0].xp
assert.equal(draw(s,second).kept,'E')
assert.equal(s.reserve[0].xp,xp+1)
assert.ok(Formation.move(s,'r0','2'))
const out=s.party[0],key=String(out.slot)
assert.equal(Formation.move(s,'r0',key),'')
assert.equal(Formation.at(s,key).id,second)
assert.equal(s.reserve[0],out)
out.hp=5
const copy={...out}
s.throws=[[true,true,true,false]]
Yut.commit(s)
finish(s,false)
assert.deepEqual(s.reserve[0],copy)
assert.ok(s.freeDraw&&!Object.hasOwn(s,'invite'))
assert.equal(Formation.move(s,key,'bench'),'')
assert.ok(Formation.move(s,String(s.party[0].slot),'bench'))
assert.equal(Formation.move(s,'r1','5'),'')
Run.save(s)
assert.equal(Formation.at(Run.load(day),'5').id,second)
// 이전 버전에서 지명한 미보유 후보가 있어도 무료·재화·도전 기록을 보존하고 새 규칙을 쓴다.
s=start()
finish(s)
s.invite={stage:2,ids:['spear','archer','dosa'],choice:'spear'}
s.rolls={invite:23,draw:17,yut:18}
Run.save(s)
const restored=Run.load(day)
assert.equal(restored.freeDraw,true)
assert.equal(restored.gold,s.gold)
assert.deepEqual(restored.party,s.party)
assert.deepEqual(restored.rolls,{draw:17,yut:18})
assert.ok(!Object.hasOwn(restored,'invite'))
assert.deepEqual(Challenge.get(Challenge.key(day)),restored)
assert.ok(draw(restored,'hwarang').dup)
// 이전 저장의 초과 인원, 부상과 등급 보존
s=start()
s.stage=5
for(const id of Run.available(s).slice(0,3))Run.recruit(s,id,'B')
s.stage=2
s.party[2].hp=17
s.party.forEach(p=>delete p.slot)
delete s.reserve
s.access=true
s.freeDraw=true
Run.save(s)
const old=Run.load(day)
assert.equal(old.party.length,2)
assert.equal(old.reserve.length,2)
assert.equal(old.reserve[0].hp,17)
assert.equal(old.reserve[0].grade,'B')
assert.deepEqual(Formation.all(old).map(p=>p.id),s.party.map(p=>p.id))
s=Run.fresh()
Recruit.draw(s)
finish(s)
delete s.reserve
Run.save(s)
const migrated=Run.load()
assert.ok(migrated.freeDraw&&!Object.hasOwn(migrated,'invite'))
assert.deepEqual(migrated,Run.load())
console.log('1→6명 정원, 새 칸·자동·대기 중복, 교대·부상, 이전 지명과 저장 변환 통과')
