// 적의 체력·공격력만 바뀐다. 같은 출전 상태에서 윷 보상만 달리해 자동 전투를 비교한다.
const assert=require('node:assert/strict')
require('./bootstrap.cjs')

for(const [stage,factor] of [[1,1],[2,1],[3,1.83],[5,1.73],[10,1.48],[15,1.605],[22,1.78],[32,1.78]]){
  const k=stage-2
  const base=stage===1?.5:stage===2?.95:(1+.25*k)*(1+.033*k)**2
  for(const [id,[name,hp,power,cd,range,speed]] of Object.entries(DB.foes)){
    const u=Journey.foe(stage,id)
    const bossBoar=id==='boar'&&stage%10===5
    const max=Math.round(hp*base*factor*(bossBoar?1.8:1))
    assert.equal(u.max,max)
    assert.equal(u.hp,max)
    assert(Math.abs(u.power-power*base*factor)<1e-8)
    assert.deepEqual([u.name,u.cd,u.range,u.speed,u.boss],[name,cd,range,speed,bossBoar||id==='king'])
  }
}

function fight(s){
  const b=new Battle(s,Yut.commit(s))
  while(!b.done&&b.time<66)b.tick(1/60)
  assert(['win','lose'].includes(b.done))
  return b
}
// 무료 영입·첫 후보·첫 유물로 도달한 6고개 첫 시도. 도전 날짜, 목숨, 동료와 전투 난수를 고정한다.
const s=Run.fresh('2026-12-06')
assert(Recruit.draw(s))
while(s.status==='ready'){
  s.auto=true
  while(Yut.cost(s)===0)assert(Yut.toss(s))
  if(s.freeDraw)assert(Recruit.draw(s))
  if(s.stage===6)break
  const b=fight(s)
  Run.finish(s,b.units,b.done==='win')
  if(s.draft.length){s.relics.push(s.draft[0]);s.draft=[]}
}
assert.equal(s.stage,6)
const hp=Math.round(100*s.party.reduce((n,p)=>n+p.hp,0)/s.party.reduce((n,p)=>n+Run.health(p),0))
assert.equal(hp,87)
const results={}
for(const [label,masks] of Object.entries({'도':[1],'개':[3],'모+도':[0,1],'윷+도':[15,1]})){
  const twin=structuredClone(s)
  twin.throws=masks.map(mask=>[1,2,4,8].map(bit=>!!(mask&bit)))
  assert.equal(twin.throws.map(row=>Yut.result(row).name).join('+'),label)
  results[label]=fight(twin).done
}
assert.deepEqual(results,{'도':'lose','개':'win','모+도':'win','윷+도':'win'})
console.log('적 능력치, 6고개 체력 87% 동일 편성·윷별 승패 검증 통과',results)
