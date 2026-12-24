// node tests/progression.cjs
const assert=require('node:assert/strict')
const {trio}=require('./bootstrap.cjs')

// 전투 승패 자체는 battle.cjs에서 확인하고 여기서는 승리 뒤 규칙을 분리해 검증한다.
function clearStage(s){
  const stage=s.stage
  const result=Run.finish(s,new Battle(s).units,true)
  assert.equal(s.stage,stage+1)
  if(s.draft.length){
    assert(!Village.open(s))
    s.relics.push(s.draft[0]);s.draft=[]
  }
  assert(Village.open(s))
  return result
}
function drawOrdinary(s,id){
  const seq=[.99,(Jobs.ordinary.indexOf(id)+.5)/Jobs.ordinary.length]
  return Recruit.draw(s,()=>seq.shift(),()=>.2)
}
const s=Run.fresh()
Run.recruit(s,'hwarang')
assert(!Village.open(s))
assert(!Village.buy(s,'hire','archer'))
assert.equal(s.gold,120)
clearStage(s)
assert(s.arrival)
assert.equal(s.gold,162)
assert.equal(Journey.town(Journey.tier(s.stage)),'초가마을')
assert(!Village.buy(s,'hire','unknown'))
assert.deepEqual(Village.offers(s,'hire').map(o=>o.id),['hwarang'])
assert(!Village.buy(s,'hire','archer'))
assert.equal(s.gold,162)
assert.equal(drawOrdinary(s,'archer').grade,'F')
assert(Village.buy(s,'hire','archer'))
assert.equal(s.party.at(-1).grade,'E')
assert(!Village.buy(s,'hire','archer'))
assert(Village.buy(s,'hire','hwarang'))
assert.equal(s.party[0].grade,'E')
assert(!Village.buy(s,'forge','weapon'))
assert.equal(s.gold,42)
s.gold=10000
const [first]=s.party
const hp=Run.health(first),damage=Run.power(s,first)
assert(Village.buy(s,'forge','armor'))
assert(Village.buy(s,'forge','weapon'))
assert(!Village.buy(s,'forge','weapon'))
assert(first.hp===Run.health(first)&&first.hp>hp)
assert(Run.power(s,first)>damage)
assert(!Village.buy(s,'hire','monk'))
assert.equal(drawOrdinary(s,'monk').grade,'F')
assert(Village.buy(s,'hire','monk'))
assert.equal(s.reserve.at(-1).grade,'E')
assert.equal(s.reserve.at(-1).id,'monk')
assert.equal(s.reserve.at(-1).armor,1)
Village.prepare(s,'shop')
const stock=[...s.stock]
assert.equal(stock.length,3)
assert(Village.buy(s,'shop',stock[0]))
assert(!Village.buy(s,'shop',stock[0]))
Village.prepare(s,'shop')
assert.deepEqual(s.stock,stock)
assert.deepEqual(Run.load().stock,stock)
const towns=['초가마을','장터마을','산성도시','왕도','신선계','신선계 2천','신선계 3천','신선계 4천']
while(s.stage<=35){
  const stage=s.stage
  const boss=new Battle(s).units.find(u=>u.boss)
  assert.equal(boss?.id,stage%10===0?'king':stage%5===0?'boar':undefined)
  clearStage(s)
  const index=Math.floor(stage/5)
  assert.equal(Journey.town(Journey.tier(s.stage)),towns[index])
  assert.equal(s.status,'ready')
  assert.equal(Challenge.best(''),stage)
  if(stage===5){
    assert(Village.buy(s,'hire','hwarang'))
    assert.equal(first.grade,'D')
    assert(Village.buy(s,'forge','weapon'))
    assert.equal(s.weapon,2)
  }
}
assert.equal(Recruit.at(Village.rank(s)).id,'S')
for(const i of [1,5,9,10,11,48,49,50,100,1000,1000000]){
  const u=Journey.foe(i,'imp'),v=Journey.foe(i+1,'imp')
  assert(Number.isFinite(v.max+v.power))
  assert(v.max>u.max&&v.power>u.power)
}
const retry=trio()
assert.equal(retry.target,35)
retry.stage=35
assert(!clearStage(retry).passed)
assert(clearStage(retry).passed)
assert.equal(Challenge.best(''),36)
retry.auto=true
clearStage(retry)
assert(!retry.arrival)
Run.finish(retry,new Battle(retry).units,false)
assert(!Village.open(retry)&&!retry.auto)
assert.equal(Challenge.best(''),37)

// 지난 원정의 승리와 체력 비율을 보존한다. 변환은 한 번만 적용한다.
localStorage.clear()
const old={...trio(),version:2,stage:10,status:'won',gold:397}
old.party[0]={id:'hwarang',grade:'C',hp:77,xp:0}
old.party[1]={id:'dosa',hp:102,xp:0}
Challenge.set('palja.v1',old)
const migrated=Run.load()
assert.equal(migrated.stage,11)
assert.equal(migrated.status,'ready')
assert(migrated.arrival&&Village.open(migrated))
assert.equal(migrated.party[0].hp,Math.ceil(Run.health(migrated.party[0])/2))
assert.equal(migrated.party[1].grade,'F')
assert.equal(migrated.gold,397)
assert.equal(Challenge.best(''),10)
assert.deepEqual(Run.load(),migrated)

// 윷, 뽑기, 장터, 전투의 판정은 화면 연출과 무관하고 서로 독립적이다.
const day='2026-01-01',tomorrow='2026-01-02'
assert.equal(Challenge.today(Date.parse('2026-01-01T14:59:59Z')),day)
assert.equal(Challenge.today(Date.parse('2026-01-01T15:00:00Z')),tomorrow)
function daily(noise){
  const s=Run.fresh(day)
  if(noise)for(let i=0;i<200;i++)Math.random()
  const card=Recruit.draw(s)
  if(noise)Run.stock(s,'relic')
  do{assert(Yut.toss(s))}while(Yut.cost(s)===0)
  const shop=Run.stock(s)
  Run.save(s)
  const resume=Run.load(day)
  for(const ch of ['yut','draw','summon','shop']){
    assert.equal(Challenge.rng(resume,ch)(),Challenge.rng(s,ch)())
  }
  const b=new Battle(s,Yut.commit(s),()=>{if(noise)Math.random()})
  while(!b.done&&b.time<66)b.tick(1/60)
  assert(b.done)
  return [s.relics,s.throws,shop,card,b.done,b.time,b.units.map(u=>u.hp)]
}
assert.deepEqual(daily(true),daily(false))
const today=Run.fresh(day)
Recruit.draw(today)
clearStage(today)
assert.equal(Run.load(day).stage,2)
assert.equal(Run.load(tomorrow).stage,1)
assert.equal(Run.load().stage,11)
assert.equal(Challenge.best(day),1)
assert.equal(Challenge.best(tomorrow),0)
assert.equal(Challenge.best(''),10)

// 초반 보호 구간과 새 곡선의 경계, 전장 반복 후의 성장을 확인한다.
for(const [stage,expected] of [
  [1,.5],[2,.95],[3,2.4409660875],[9,6.3758814075],[10,7.09377024],
  [11,8.22810477125],[21,26.71284052125],[22,29.429808],[23,31.887020125],[26,40.01234944]
]){
  assert(Math.abs(Journey.strength(stage)-expected)<1e-8,'적 성장 수치 '+stage)
}
for(let i=1;i<=500;i++)assert(Journey.strength(i+1)>Journey.strength(i))

// 각 등급에서 동일 레벨 화랑 한 명은 패배, 두 명은 방어력 적용 후 한 명 이상 생존해 이긴다.
for(let i=0;i<Recruit.grades.length-1;i++){
  const solo=Duel.simulate(i,1)
  assert(!solo.win)
  assert(solo.frames.at(-1).boss>0)
  assert.equal(solo.frames.at(-1).troop[0],0)
  const trial=Duel.simulate(i,2)
  assert(trial.win)
  assert.equal(trial.frames.at(-1).boss,0)
  const p=grade=>({id:'hwarang',grade,xp:0})
  assert.equal(trial.lowPower,Run.power(Run.fresh(),p(trial.low)))
  assert.equal(trial.highPower,Run.power(Run.fresh(),p(trial.high)))
  assert.equal(trial.frames[0].boss,Run.health(p(trial.high)))
  assert.deepEqual(trial.frames[0].troop,Array(2).fill(Run.health(p(trial.low))))
  const dr=1-Tactics.get('hwarang').defense/100
  const hits=Math.ceil(trial.frames[0].boss/(2*Math.round(trial.lowPower*dr)))
  assert.equal(trial.frames.length,hits+1)
  const firstHP=trial.frames[0].troop[0]
  const firstGoneAfter=Math.ceil(firstHP/Math.round(trial.highPower*dr))
  const survivors=hits>=firstGoneAfter?1:2
  assert.equal(trial.frames.at(-1).troop.filter(v=>v>0).length,survivors)
}
console.log('마을과 강화, 35고개 진행, 기록 추월, 저장 변환, 일일 도전 재현, 대련 20건 통과')
