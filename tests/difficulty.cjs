// 기존 요괴의 성장 곡선과 혼성전 배치를 확인하고, 같은 편성에서 윷 보상만 바꿔 전투를 비교한다.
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

// 첫 2고개와 매 5번째 고개에서 만나는 보스는 그대로다.
const roles=new Set()
for(let stage=1;stage<=30;stage++){
  const wave=Journey.wave(stage)[1]
  if(stage<=2){
    assert.equal(wave,stage===1?'imp':'slime ghost')
  }else if(stage%5===0){
    assert.equal(wave,DB.waves[Journey.chapter(stage)-1][1])
  }else{
    const ids=wave.split(' ')
    assert(ids.some(Rivals.has)&&ids.some(id=>DB.foes[id]))
    for(const id of ids.filter(Rivals.has)){
      const u=Journey.foe(stage,id)
      const [, ,hp,power]=DB.heroes[id]
      assert.equal(u.max,Math.round(hp*Journey.strength(stage)*.52))
      assert.equal(u.power,power*Journey.strength(stage)*.39)
      roles.add(Tactics.foe(id).type)
    }
  }
}
assert.equal(roles.size,6)

function fight(s){
  const b=new Battle(s,Yut.commit(s))
  while(!b.done&&b.time<66)b.tick(1/60)
  assert(['win','lose'].includes(b.done))
  return b
}
// 무료 무작위 영입·첫 유물로 도달한 6고개 첫 시도. 도전 날짜, 목숨, 동료와 전투 난수를 고정한다.
const s=Run.fresh('2026-12-08')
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
assert.deepEqual(s.party.map(p=>p.id),['monk','archer','crossbow','shield'])
assert.equal(hp,98)
const results={}
for(const [label,masks] of Object.entries({'도':[1],'개':[3],'모+도':[0,1],'윷+도':[15,1]})){
  const twin=structuredClone(s)
  twin.throws=masks.map(mask=>[1,2,4,8].map(bit=>!!(mask&bit)))
  assert.equal(twin.throws.map(row=>Yut.result(row).name).join('+'),label)
  results[label]=fight(twin).done
}
assert.deepEqual(results,{'도':'lose','개':'win','모+도':'win','윷+도':'win'})
console.log('요괴·적군 6병종 능력치, 6고개 체력 98% 동일 편성·윷별 승패 검증 통과',results)
