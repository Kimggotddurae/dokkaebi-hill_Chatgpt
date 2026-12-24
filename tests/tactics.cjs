// node tests/tactics.cjs
const assert=require('node:assert/strict')
require('./bootstrap.cjs')

function fixture(stage,ids,slots=[]){
  const s=Run.fresh()
  s.stage=stage
  for(const [i,id] of ids.entries()){
    const p=Run.recruit(s,id)
    if(slots[i]!==undefined)p.slot=slots[i]
  }
  const events=[]
  const b=new Battle(s,{},(type,event)=>events.push({...event,type,time:b.time}))
  b.rng=()=>.5
  const find=id=>b.units.find(u=>u.id===id)
  return {b,s,events,find}
}
function advance(b,until=66){
  while(!b.done&&b.time<until)b.tick(1/60)
  assert(b.units.every(a=>Number.isFinite(a.x+a.y+a.hp+a.shield)&&a.hp>=0&&a.hp<=a.max))
}
const jobs=Object.keys(DB.heroes)
assert.equal(jobs.length,24)
assert.deepEqual(new Set(Jobs.byRole.flat()),new Set(jobs))
for(const row of Jobs.byRole){
  assert.equal(row.length,4)
  assert.equal(new Set(row.map(id=>Tactics.get(id).type)).size,1)
  assert.equal(row.filter(Jobs.rare).length,1)
  const [,,normal,rare]=row
  for(const key of [2,3])assert.equal(DB.heroes[rare][key],Math.round(DB.heroes[normal][key]*(1+Jobs.bonus/100)))
}
assert.equal(new Set(jobs.map(id=>Tactics.get(id).type)).size,6)
for(const id of jobs){
  const {s,b}=fixture(1,[id])
  assert.equal(b.units.length,2)
  const stats=Tactics.hero(s,s.party[0])
  for(const key of ['physical','magic','speed','hp','accuracy','evade','defense','resist'])assert(stats[key]>0,key)
  assert.equal(stats.hp,b.units[0].hp)
  assert.equal(100/stats.speed,b.units[0].cd)
  assert.equal(b.units[0].power,stats.kind==='마법'?stats.magic:stats.physical)
  advance(b)
  assert.equal(b.done,'win',id)
  // 비행 요괴와 근접 한 명만 남았을 때도 상대가 내려오면 공격할 수 있다.
  const lone=fixture(2,[id])
  lone.find('slime').hp=0
  advance(lone.b)
  assert.equal(lone.b.done,'win',id)
}
for(let stage=1;stage<=20;stage++){
  const {b}=fixture(stage,['monk'])
  const foes=b.units.filter(a=>a.enemy)
  assert.equal(new Set(foes.map(a=>a.x+','+a.y)).size,foes.length)
  assert(Tactics.scout(stage))
}
// 같은 편성에서 가운데 무사만 교체한다. 후열 궁수에게 닿는 돌진 피해와 광역 적중 수를 확인한다.
const scenario=(id,slots=[1,0,3,4])=>fixture(5,[id,'shield','mudang','archer'],slots)
const brace=scenario('spear'),slash=scenario('hwarang'),off=scenario('spear',[0,1,3,4])
for(const trial of [brace,slash,off])advance(trial.b)
const chargeDamage=trial=>trial.events.filter(e=>e.type==='hit'&&e.u.id==='boar'&&e.v.id==='archer'&&e.time<2).reduce((sum,e)=>sum+e.total,0)
assert.equal(chargeDamage(brace),0)
assert(chargeDamage(slash)>0&&chargeDamage(off)>0)
assert.equal(brace.events.filter(e=>e.text==='돌진 차단').length,1)
assert.match(brace.b.report,/돌진 차단/)
assert.match(slash.b.report,/[2-6]명 베기/)
assert.equal(brace.b.done,'win')
assert.equal(slash.b.done,'win')
assert(slash.b.time<brace.b.time)

// 호위는 방패장수의 바로 뒷칸에만 적용된다. 도사의 번개와 물리 공격은 다른 방어 수치를 본다.
{
  const {b,find}=fixture(5,['shield','dosa','tiger','reaper'],[1,4,5,0])
  const guard=find('shield'),caster=find('dosa'),spy=find('tiger'),boar=find('boar'),ghost=find('ghost')
  b.damage(ghost,caster,100,false)
  assert.equal(caster.hp,caster.max)
  assert.equal(guard.hp,guard.max-100+guard.resist)
  b.damage(ghost,spy,100,false)
  assert.equal(spy.hp,spy.max-100+spy.resist)
  b.damage(guard,boar,100,false)
  b.damage(caster,boar,100,false)
  assert.equal(boar.hp,boar.max-200+boar.defense+boar.resist)
  b.rng=()=>.999
  assert.equal(b.damage(ghost,spy,100,false),false)
  b.rng=()=>.5
  b.strike(ghost,caster,false)
  assert(!ghost.airborne&&find('reaper').interrupted)
  assert.equal(b.queue.length,0)
  b.strike(ghost,caster,false)
  assert.equal(b.queue.length,1)
}
{
  const {b,find}=fixture(5,['herbalist','spear','archer','dosa'])
  const patient=find('spear'),herb=find('herbalist'),slime=find('slime')
  b.damage(slime,patient,95,false)
  const hp=patient.hp
  assert(patient.poison)
  b.time=1;Skills.tick(b,patient)
  assert(patient.hp<hp)
  b.strike(herb,slime,true)
  assert(patient.hp>hp&&!patient.poison)
  const targets=b.targets(herb)
  assert.equal(Tactics.choose(find('archer'),targets,false).id,'ghost')
  assert.equal(Tactics.choose(find('dosa'),targets,false).id,'boar')
}
{
  const {b,find}=fixture(5,['fox','gunner'])
  const imp=find('imp'),boar=find('boar'),fox=find('fox')
  b.strike(fox,imp,true)
  advance(b,.2)
  assert(imp.charmed)
  b.strike(imp,fox,false)
  advance(b,.38)
  assert(!imp.charmed&&boar.hp<boar.max)
  const ghost=find('ghost')
  assert.equal(imp.lane,ghost.lane)
  const hp=imp.hp
  b.strike(find('gunner'),imp,true)
  advance(b,1.2)
  assert(imp.hp<hp&&ghost.hp<ghost.max)
}
console.log('24직업·6병종, 1대1·비행 대응, 진형, 호위, 해독, 홀림, 연쇄 조준, 관통, 명중/회피 통과')
console.log('5고개 창병/화랑 비교', [brace,slash].map(a=>({report:a.b.report,charge:chargeDamage(a),time:+a.b.time.toFixed(2)})))
