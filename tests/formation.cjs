// 승패는 고정한다. 실제 전투 수치와 승패 검증은 tactics.cjs와 battle.cjs에서 한다.
const assert=require('node:assert/strict')
require('./bootstrap.cjs')
const finish=(s,won=true)=>{
  Run.finish(s,new Battle(s).units,won)
  s.draft=[]
}
const day='2026-12-23'
function start(){
  const s=Run.fresh(day)
  assert.equal(Recruit.draw(s).grade,'F')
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
  const gift=[2,3,5,7,9].includes(stage)
  assert.equal(Invites.pending(s),gift)
  if(!gift)continue
  const {ids}=s.invite,gold=s.gold,rolls={...s.rolls}
  assert.equal(new Set(ids).size,3)
  assert.ok(ids.every(id=>Run.available(s).includes(id)))
  assert.equal(Invites.select(s,s.party[0].id),false)
  assert.equal(Recruit.draw(s),null)
  assert.ok(Invites.select(s,ids[1]))
  assert.deepEqual(s.rolls,rolls)
  Run.save(s)
  s=Run.load(day)
  assert.deepEqual(s.invite,{stage,ids,choice:ids[1]})
  assert.equal(Recruit.draw(s).id,ids[1])
  assert.equal(s.gold,gold)
  assert.equal(s.party.length,Formation.cap(stage))
  assert.equal(new Set(s.party.map(p=>p.slot)).size,s.party.length)
  assert.ok(!s.freeDraw&&!s.invite)
}
assert.equal(s.party.length,6)
s=start()
finish(s)
const [first,second,third]=s.invite.ids
Invites.select(s,first)
assert.ok(Village.buy(s,'hire',first))
assert.deepEqual(s.invite.ids.slice(0,2),[second,third])
assert.ok(!s.invite.ids.includes(first)&&!Invites.chosen(s))
Invites.select(s,second)
assert.equal(Recruit.draw(s,()=>0).id,second)
assert.equal(s.reserve[0].id,second)
assert.equal(s.reserve[0].grade,'E')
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
assert.equal(s.invite,null)
assert.ok(!Invites.pending(s))
assert.equal(Formation.move(s,key,'bench'),'')
assert.ok(Formation.move(s,String(s.party[0].slot),'bench'))
assert.equal(Formation.move(s,'r1','5'),'')
Run.save(s)
assert.equal(Formation.at(Run.load(day),'5').id,second)
s=start()
finish(s)
s.auto=true
const expected=s.invite.ids[0]
assert.equal(Recruit.draw(s).id,expected)
for(const left of [2,1,0]){
  const t=start()
  finish(t)
  while(Run.available(t).length>left)Run.recruit(t,Run.available(t)[0])
  Invites.refill(t)
  assert.equal(t.invite?.ids.length||0,left)
  assert.equal(Invites.pending(t),left>0)
}
// 이전 저장의 초과 인원, 부상, 등급과 최초 후보를 보존한다.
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
delete s.invite
Run.save(s)
const migrated=Run.load()
assert.ok(Invites.pending(migrated))
assert.deepEqual(migrated.invite,Run.load().invite)
console.log('1→6명 정원, 후보 유지·고용·소진, 자동 선택, 교대·대기·재도전, 이전 원정 변환 통과')
