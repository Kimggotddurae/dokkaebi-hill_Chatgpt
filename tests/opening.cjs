// node tests/opening.cjs
const assert=require('node:assert/strict')
const {trio}=require('./bootstrap.cjs')
const values=(...a)=>()=>a.shift()

// 새 무한 원정과 오늘의 도전 모두 첫 동료를 직접 뽑는다.
for(const day of ['','2026-04-05']){
  const s=Run.fresh(day)
  assert.deepEqual(s.party,[])
  assert.equal(s.receipt,null)
  assert.equal(Recruit.cost(s),0)
  Run.save(s)
  assert.deepEqual(Run.load(day),s)
  const card=Recruit.draw(s)
  assert.equal(card.grade,'F')
  assert.equal(s.party.length,1)
  assert.equal(s.party[0].id,card.id)
  assert.equal(s.party[0].grade,card.grade)
  assert.equal(s.gold,120)
  assert(Recruit.firstReady(s))
  assert.equal(Recruit.draw(s),null)
  assert.equal(s.gold,120)
  assert.equal(s.party.length,1)
  Run.save(s)
  // 첫 영입 영수증에는 이전 등급이 없으므로 JSON은 undefined 필드를 생략한다.
  assert.deepEqual(Run.load(day),JSON.parse(JSON.stringify(s)))
}

// 두 번 던질 때의 256가지 등확률 조합을 검사한다. 첫 윷·모가 아니면 두 번째 난수는 소비하지 않는다.
const rarePairs=[],singles=new Set()
for(let first=0;first<16;first++)for(let second=0;second<16;second++){
  const s=Run.fresh()
  s.stage=26
  s.luck=20
  s.relics=['bell']
  s.freeDraw=false
  const masks=[first,second]
  const r=Recruit.draw(s,values(.99,.5),()=>masks.shift()/16)
  const extra=first===0||first===15
  assert.deepEqual(r.casts,extra?[first,second]:[first])
  assert.equal(masks.length,extra?0:1)
  if(r.rare)rarePairs.push(r.casts)
  else if(!extra)singles.add(Yut.result(Recruit.faces(first)).name)
  assert.equal(r.rare,Jobs.rare(r.id))
  assert.equal(s.gold,80) // 연속으로 던져도 한 번만 과금
  assert.deepEqual(s.throws,[]) // 전투 윷점과 분리
}
assert.deepEqual(rarePairs,[[0,0],[15,15]])
assert.deepEqual(singles,new Set(['도','개','걸']))
assert.equal(Recruit.rarePercent,100*rarePairs.length/256)
assert.equal(Jobs.ordinary.length,18)
assert.equal(Jobs.unusual.length,6)
assert.equal(new Set(Jobs.byRole.flat()).size,24)
assert.deepEqual(new Set(Jobs.byRole.flat()),new Set(Recruit.group))
function draw(s,id,grade){
  const pool=Jobs.rare(id)?Jobs.unusual:Jobs.ordinary
  return Recruit.draw(s,values(grade,(pool.indexOf(id)+.5)/pool.length),()=>Jobs.rare(id)?.99:.25)
}
// 일반과 희귀 직업 모두 등급 확률표를 그대로 사용한다.
for(const id of Recruit.group){
  for(let k=0;k<1000;k++){
    const s=Run.fresh()
    s.stage=26
    const card=draw(s,id,(k+.5)/1000)
    assert.equal(card.id,id)
    assert.equal(card.grade,Recruit.sample(k).id)
  }
}
const next=Run.fresh()
next.stage=2
Recruit.draw(next,values(0,0),()=>.25)
assert.equal(Recruit.cost(next),40)
assert(Recruit.draw(next,values(.99,.99),()=>.25))
assert.equal(next.gold,80)
assert.equal(next.party.length,2)

// 기존 편성은 최초 입장이나 재접속을 이유로 지우지 않는다.
const old=trio()
old.party[1].grade='SR'
old.party[2].xp=5
old.party[0].hp=81
Run.save(old)
assert.deepEqual(Run.load(),old)

// 유물, 장비, 유료 뽑기 없이 첫 두 전투에서 가장 불리한 피해 편차를 적용한다.
// 두 번째 무료 뽑기에서도 같은 F 등급이 나와 끝까지 한 명인 경우다.
const heroes=Object.keys(DB.heroes)
const results={}
for(const id of heroes){
  const s=Run.fresh()
  for(const stage of [1,2]){
    const card=draw(s,id,.999)
    assert.equal(card.id,id)
    assert.equal(card.grade,'F')
    assert.equal(card.dup,stage===2)
    assert.equal(s.party.length,1)
    assert.equal(s.stage,stage)
    assert(Yut.toss(s,values(1/16,.99))) // 도는 엽전만 주므로 전투 능력이 오르지 않는다.
    const b=new Battle(s,Yut.commit(s))
    const damage=b.damage.bind(b)
    b.damage=(u,...args)=>{
      b.rng=u.enemy?values(.999):values(.999,0) // 아군 치명타 없음
      damage(u,...args)
    }
    while(!b.done&&b.time<66)b.tick(1/60)
    assert.equal(b.done,'win',id+' 첫 원정 '+stage+'고개')
    const ally=b.units[0]
    assert(ally.hp/ally.max>.5)
    if(stage===1){
      assert(b.time<12)
      results[id]=+b.time.toFixed(2)
    }
    Run.finish(s,b.units,true)
    assert.equal(Recruit.cost(s),0)
    if(stage===1)assert(Village.open(s))
    else assert.equal(s.draft.length,3)
  }
}

// 첫 보스 이후에는 초반 편성을 되풀이하지 않는다.
for(let stage=1;stage<=20;stage++){
  assert(Journey.strength(stage+1)>Journey.strength(stage))
  if(stage%5===0)assert.deepEqual(Journey.wave(stage),DB.waves[(stage-1)%10])
  else if(stage>=3){
    const ids=Journey.wave(stage)[1].split(' ')
    assert(ids.length<=6)
    assert(ids.some(id=>Object.hasOwn(DB.foes,id)))
    assert(ids.some(id=>Rivals.has(id)))
  }
}
console.log('동료 윷 256조합·24직업 24,000등급 구간·저장 호환·F 1명으로 2고개 승리 통과. 첫 전투 시간(초)',results)
