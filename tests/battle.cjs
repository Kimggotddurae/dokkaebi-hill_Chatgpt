// node tests/battle.cjs
const assert=require('node:assert/strict')
const {trio}=require('./bootstrap.cjs')

// 기술을 준비하는 중에 적이 쓰러져도 회복과 보호막은 살아 있는 아군에게 적용된다.
const state=trio()
Run.recruit(state,'monk')
state.relics=['bead']
const support=new Battle(state)
const [ally,,healer,monk,enemy]=support.units
assert.equal(ally.charge,1)
ally.hp=10
enemy.hp=0
support.strike(healer,enemy,true)
support.strike(monk,enemy,true)
assert(ally.hp>10&&ally.shield>0)
assert.equal(healer.charge,0)
assert.equal(monk.charge,0)

const lost=trio()
lost.stage=10
for(let i=0;i<3;i++){
  Run.finish(lost,new Battle(lost).units,false)
  assert.equal(lost.lives,2-i)
  assert.equal(lost.stage,10)
  assert(!Village.open(lost))
}
assert.equal(lost.status,'lost')

const heroes=new Set(),bosses=new Set()
const runs=8,limit=50
let battles=0,cleared=0
const savedRandom=Math.random
for(let k=0;k<runs;k++){
  let seed=8930+137*k
  Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  // 새 원정의 1인 시작과 이전 저장의 3인 시작을 모두 끝까지 진행한다.
  const s=k<runs/2?Run.fresh():trio()
  for(let attempt=0;s.status==='ready'&&s.stage<=limit;attempt++){
    assert(attempt<limit+3,'원정이 진행되지 않습니다.')
    const stage=s.stage
    if(Village.open(s)){
      const missing=Run.available(s)
      if(missing.length)Village.buy(s,'hire',missing[0])
      if(s.party.some(p=>p.hp<Run.health(p)*.55))Village.buy(s,'inn','leaf')
    }
    do{assert(Yut.toss(s))}while(Yut.cost(s)===0)
    assert(Recruit.draw(s))
    assert(s.party.length<=6)
    assert.equal(new Set(s.party.map(p=>p.id)).size,s.party.length)

    const b=new Battle(s,Yut.commit(s),(type,{u})=>{
      if(type==='skill'&&!u.enemy)heroes.add(u.id)
      if(type==='slam'&&u.enemy&&u.boss)bosses.add(u.id)
    })
    assert.equal(new Set(b.units.map(u=>u.i)).size,b.units.length)
    while(!b.done&&b.time<66)b.tick(1/60)
    assert(['win','lose'].includes(b.done))
    assert(b.units.every(u=>Number.isFinite(u.x+u.y+u.hp+u.max+u.power)&&u.hp>=0&&u.hp<=u.max))
    const won=b.done==='win'
    Run.finish(s,b.units,won)
    assert.equal(s.stage,stage+Number(won))
    assert.equal(s.throws.length,0)
    assert(s.freeDraw)
    if(s.draft.length){
      assert.equal(new Set(s.draft).size,3)
      s.relics.push(s.draft[0]);s.draft=[]
    }
    assert.equal(Village.open(s),won)
    assert.equal(s.relics.length,new Set(s.relics).size)
    if(won){
      assert.equal(s.status,'ready')
      cleared=Math.max(cleared,stage)
    }
    battles++
  }
}
Math.random=savedRandom
assert(cleared>=11,'10고개를 넘은 후 11고개도 이겨야 합니다.')
for(const id of Object.keys(DB.heroes))assert(heroes.has(id),id+' 기술 미발동')
for(const id of ['boar','king'])assert(bosses.has(id),id+' 보스 강타 미발동')
console.log('자동전투 통과',{runs,battles,cleared,heroes:[...heroes],bosses:[...bosses]})
