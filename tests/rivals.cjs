// node tests/rivals.cjs
// 진영이 바뀌어도 기술이 같은 편에 적용되는지, 상대편 유물과 기록이 섞이지 않는지 확인한다.
const assert=require('node:assert/strict')
require('./bootstrap.cjs')
const jobs=['hwarang','shield','reaper','archer','dosa','herbalist']
assert.equal(new Set(jobs.map(id=>Tactics.foe(id).type)).size,6)
function scenario(ids,party=['hwarang','mudang','dosa'],relics=[]){
  const s=Run.fresh()
  s.stage=6
  s.relics=relics
  for(const id of party)Run.recruit(s,id)
  const events=[]
  // 적의 명단만 고정한다. 배치, 수치, 기술은 게임에서 계산한다.
  const actual=Journey.wave
  let b
  try{
    Journey.wave=()=>['시험',ids.join(' ')]
    b=new Battle(s,{},(type,data)=>events.push({type,...data}))
  }finally{Journey.wave=actual}
  b.rng=()=>.5
  const heroes=b.units.filter(u=>!u.enemy),enemies=b.units.filter(u=>u.enemy)
  assert.equal(new Set(b.units.map(u=>u.i)).size,b.units.length)
  assert.equal(new Set(enemies.map(u=>u.slot)).size,enemies.length)
  for(const u of enemies){
    if(!jobs.includes(u.id))continue
    assert(u.rival&&!u.boss&&u.enemy)
    assert.equal(u.type,Tactics.get(u.id).type)
    assert([u.max,u.power,u.magic,u.physical,u.range,u.cd].every(n=>Number.isFinite(n)&&n>0))
  }
  return {b,heroes,enemies,events}
}
// 두 진영에 동일한 직업이 있더라도 다른 진영의 기술과 혼동하지 않는다.
{
  const {b,heroes:[attacker],enemies:[medic,tank,boar],events}=scenario(['herbalist','shield','boar'],['shield','herbalist'])
  assert.equal(boar.slot,1)
  assert.equal(tank.slot+3,medic.slot)
  b.damage(attacker,medic,50,false,{sure:true})
  assert(tank.hp<tank.max&&medic.hp===medic.max)
  assert.equal(events.find(e=>e.text==='호위').u,tank)
  assert.equal(b.report,'')
  const old=tank.hp
  b.damage(attacker,medic,20,true,{pierce:true})
  assert(tank.hp===old&&medic.hp<medic.max)
  b.strike(tank,attacker,true)
  assert(tank.shield>0&&!medic.shield&&!attacker.shield)
  assert(!events.some(e=>e.type==='slam'))
  tank.hp=0
  const medicHp=medic.hp
  b.damage(attacker,medic,20,false,{sure:true})
  assert(medic.hp<medicHp)
}
{
  const {b,heroes:[target],enemies:[medic,imp],events}=scenario(['herbalist','imp'],['herbalist'],['fan','jade','bead'])
  assert(target.shield>0&&target.charge>0&&!imp.shield&&!medic.shield)
  target.hp=1
  imp.hp=1
  b.strike(medic,target,true)
  assert.equal(imp.hp,Math.min(imp.max,1+Math.round(medic.magic*4.3)))
  assert.equal(target.hp,1)
  assert.equal(events.find(e=>e.type==='heal').v,imp)
  assert.equal(b.report,'')
}
// 원정대 유물로 적 기술이 강화되지 않는다. 방패장수는 광역 공격을 한 번만 받는다.
for(const id of ['hwarang','reaper','archer','dosa']){
  const fire=relics=>{
    const {b,heroes,enemies:[u],events}=scenario([id],['shield','mudang','archer'],relics)
    const [guard,protectedHero]=heroes
    assert.equal(guard.slot+3,protectedHero.slot)
    for(const v of heroes){v.x=110;v.wait=10;v.hp=v.max=10000}
    u.wait=10
    const target=Tactics.choose(u,heroes,true)
    if(id==='reaper')assert(target.back)
    b.strike(u,target,true)
    for(let tick=0;tick<90;tick++)b.tick(1/60)
    const hits=events.filter(e=>e.type==='hit')
    assert.equal(hits.length,id==='reaper'?1:3)
    assert(hits.every(e=>e.u===u&&!e.v.enemy))
    assert(!events.some(e=>e.type==='slam'))
    if(id==='hwarang'||id==='dosa')assert.equal(new Set(hits.map(e=>e.v)).size,3)
    assert.equal(b.report,'')
    return hits.map(e=>e.total)
  }
  assert.deepEqual(fire([]),fire(['fan','flower','drum','scroll']))
}
// 기술을 직접 호출하지 않아도 모든 병종이 자동으로 기술을 쓴다.
for(const id of jobs){
  const {b,heroes:[target],enemies:[u],events}=scenario([id],['monk'])
  target.hp=target.max=100000
  target.wait=30
  for(let i=0;i<1200&&!events.some(e=>e.type==='skill');i++)b.tick(1/60)
  assert(events.some(e=>e.u===u&&e.type==='skill'),id)
  assert(!events.some(e=>e.type==='slam'))
}
console.log('적 6병종의 기술 자동 발동, 양 진영 호위, 치유 대상, 후열 조준, 광역 피해, 유물과 전투 기록 분리 통과')

// 아군 24직업과 적군 6병종의 실제 피해량을 양방향으로 확인한다.
// 모든 병종은 유리 두 종류, 불리 두 종류, 대등 두 종류를 갖는다.
for(const role of Jobs.byRole){
  const types=new Set(role.map(id=>Tactics.get(id).type))
  assert.equal(types.size,1)
  const [type]=types
  const bonuses=jobs.map(id=>{
    const other=Tactics.get(id).type
    return MatchupBonus.percent(type,other)-MatchupBonus.percent(other,type)
  })
  assert.deepEqual(bonuses.sort((a,b)=>a-b),[-20,-10,0,0,10,20])
  for(const id of role){
    const {b,heroes:[hero],enemies}=scenario(jobs,[id])
    for(const rival of enemies){
      for(const [u,v] of [[hero,rival],[rival,hero]]){
        v.hp=v.max=1000
        const pct=MatchupBonus.percent(u.type,v.type)
        const armor=u.kind==='마법'?v.resist:v.defense
        // 고정 난수로 치명타, 회피, 무작위 편차가 없다.
        b.damage(u,v,100,false,{area:true})
        assert.equal(v.hp,1000-Math.round((100+pct)*(1-armor/100)),u.id+' → '+v.id)
        b.damage(u,v,100,false,{poison:true,area:true})
        assert.equal(v.hp,1000-Math.round((100+pct)*(1-armor/100))-100+v.resist)
      }
    }
  }
}
// 확장 직업의 각 기술을 한 번 발동한다. 지연 타격은 게임의 전투 시계로 처리한다.
function trial(id,ids=['boar','imp','slime','ghost'],party=[id]){
  const result=scenario(ids,party)
  const {b,heroes:[u],enemies,events}=result
  for(const a of b.units){
    a.wait=10;a.rush=false
    a.max=a.hp=10000
  }
  function cast(){
    const target=Tactics.choose(u,enemies,true)
    b.strike(u,target,true)
    for(let t=0;t<90;t++)b.tick(1/60)
    return events.filter(e=>e.type==='hit')
  }
  return {...result,u,cast}
}
for(const [id,scale] of [['blade',1.65],['scout',1.75],['crossbow',1.4]]){
  const {cast,u,enemies:[boar,imp]}=trial(id,['boar','imp'])
  if(id==='scout')imp.hp=500
  const hits=cast()
  assert.equal(hits.length,2,id)
  const target=id==='scout'?imp:boar
  const armor=id==='crossbow'?0:target.defense
  assert(hits.every(e=>e.v===target&&e.total===Math.round(u.power*scale*(1-armor/100))),id)
}
{
  const {cast,u}=trial('biseong')
  const hits=cast()
  assert.equal(hits.length,3)
  assert(hits.every(e=>!e.v.airborne&&e.total===Math.round(u.magic*1.5)))
}
{
  const {cast,u,heroes:[,front,back]}=trial('guard',['imp'],['guard','blade','medic'])
  cast()
  assert.equal(u.shield,Math.round(u.magic*2.3))
  assert.equal(front.shield,u.shield)
  assert.equal(back.shield,0)
  const lone=trial('guard',['imp'])
  lone.u.back=true
  lone.cast()
  assert(lone.u.shield>0)
}
{
  const {b,cast,u,heroes,enemies:[slime]}=trial('haetae',['slime'],['haetae','blade','medic'])
  for(const a of heroes)Skills.poison(b,slime,a)
  assert(heroes.every(a=>a.poison))
  cast()
  assert(heroes.every(a=>!a.poison&&a.shield===Math.round(u.magic*1.4)))
}
{
  const {cast,u,enemies:[boar,archer]}=trial('goblin',['boar','archer'])
  archer.shield=1000
  const [hit]=cast()
  assert.equal(hit.v,archer)
  assert.equal(u.shield,Math.round(u.power*2))
  assert.equal(archer.shield,1000-u.shield-hit.total)
  assert.equal(boar.hp,boar.max)
  const miss=trial('goblin',['archer'])
  miss.enemies[0].shield=100
  miss.b.rng=()=>.999
  assert.equal(miss.cast().length,0)
  assert.equal(miss.u.shield,0)
}
{
  const {cast,b,enemies}=trial('sunbow',['shield','archer','herbalist','dosa','boar'])
  b.rng=()=>.999
  const hits=cast()
  assert.equal(hits.length,3)
  assert.deepEqual(new Set(hits.map(e=>e.v)),new Set(enemies.filter(a=>a.back)))
}
{
  const {cast,enemies:[target]}=trial('talisman',['dosa'])
  target.charge=2
  cast()
  assert.equal(target.charge,1)
  const windup=trial('talisman',['dosa'])
  const [caster]=windup.enemies
  Object.assign(caster,{charge:3,special:true,wind:.7,aim:windup.u})
  windup.cast()
  assert(!windup.events.some(e=>e.type==='skill'&&e.u===caster))
  assert.equal(caster.charge,3)
  const empty=trial('talisman',['king'])
  empty.enemies[0].charge=0
  empty.cast()
  assert.equal(empty.enemies[0].charge,0)
}
{
  // 홀림도 호위한 장수에게 적용되며, 장수가 아군을 칠 때 자기 자신을 막지 않는다.
  const {b,u,enemies:[guard,medic]}=trial('fox',['shield','herbalist'])
  b.strike(u,medic,true)
  for(let t=0;t<15;t++)b.tick(1/60)
  assert(guard.charmed&&!medic.charmed)
  const before=guard.hp
  b.strike(guard,u,false)
  for(let t=0;t<15;t++)b.tick(1/60)
  assert(!guard.charmed&&before===guard.hp&&medic.hp<medic.max)
}
{
  const {cast,enemies}=trial('dragon')
  assert.deepEqual(new Set(cast().map(e=>e.v)),new Set(enemies))
}
for(const id of ['medic','seonnyeo']){
  const {cast,u,heroes:[,front,back]}=trial(id,['imp'],[id,'blade','archer'])
  u.hp=9000;front.hp=2000;back.hp=1000
  cast()
  const amount=Math.round(u.magic*(id==='medic'?2.6:2))
  assert.equal(front.hp,2000+amount)
  assert.equal(back.hp,1000+amount)
  assert.equal(u.hp,id==='medic'?9000:9000+amount)
  assert.equal(back.shield,id==='medic'?0:Math.round(u.magic*1.6))
  assert(!front.shield&&!u.shield)
}
console.log('24직업 × 적군 6병종 양방향 상성·독 예외, 추가 12직업 일반 및 희귀 기술 검증 통과')
