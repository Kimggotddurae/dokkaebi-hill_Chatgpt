// node tests/grades.cjs
const assert=require('node:assert/strict')
require('./bootstrap.cjs')
const unlock={F:1,E:2,D:6,C:10,B:14,A:18,R:22,S:26,SR:26,SSR:26,X:26}
const weights={F:290,E:220,D:170,C:120,B:80,A:50,R:34,S:20,SR:10,SSR:5,X:1}
const values=(...a)=>()=>a.shift()

// 각 고개의 실제 뽑기 구간을 전부 순회한다. 26고개 이후 첫 고개와 같은 지형에서도 상한은 유지된다.
for(const stage of [...Array.from({length:27},(_,i)=>i+1),31,101]){
  const s=Run.fresh()
  s.stage=stage
  const pool=Recruit.pool(s)
  const allowed=Object.keys(unlock).filter(id=>stage>=unlock[id])
  const total=allowed.reduce((n,id)=>n+weights[id],0)
  assert.equal(pool.total,total)
  assert.equal(pool.top.id,allowed.at(-1))
  const actual={}
  for(let i=0;i<total;i++){
    s.freeDraw=true
    const {grade}=Recruit.draw(s,values((i+.5)/total,.99),()=>.2)
    actual[grade]=(actual[grade]||0)+1
  }
  for(const [id,first] of Object.entries(unlock)){
    const expected=stage>=first?weights[id]:0
    assert.equal(actual[id]||0,expected)
    assert.equal(pool.percent(Recruit.detail(id)),100*expected/total)
  }
  if(stage>1){
    assert.equal(Recruit.draw(s,values(0,.99),()=>.2).grade,pool.top.id)
    assert.equal(s.gold,120-Recruit.price)
  }
}

// 기보유 B 궁수는 초반에도 그대로 남고 더 낮은 등급이 중복되면 경험치만 받는다.
const old=Run.fresh()
old.stage=2
const archer=Run.recruit(old,'archer','B')
const xp=archer.xp
Run.save(old)
const restored=Run.load()
const card=Recruit.draw(restored,values(0,(Jobs.ordinary.indexOf('archer')+.5)/Jobs.ordinary.length),()=>.2)
assert.equal(card.grade,'E')
assert.equal(card.kept,'B')
assert.equal(restored.party.length,1)
assert.equal(restored.party[0].xp,xp+1)

// 등급 후보가 한 개여도 추첨마다 난수 두 개만 소비한다. 확률표 조회와 거절된 뽑기는 소비하지 않는다.
const s=Run.fresh('2026-12-22')
const ref=Run.fresh(s.day)
const rng=Challenge.rng(ref,'draw'),flip=Challenge.rng(ref,'summon')
for(const stage of Object.values(unlock)){
  s.stage=stage
  s.freeDraw=true
  Recruit.pool(s)
  rng()
  const first=Math.floor(flip()*16)
  const rare=(first===0||first===15)&&Math.floor(flip()*16)===first
  const jobs=rare?Jobs.unusual:Jobs.ordinary
  const expected=jobs[Math.floor(rng()*jobs.length)]
  assert.equal(Recruit.draw(s).id,expected)
  if(stage===1)assert.equal(Recruit.draw(s),null)
  assert.deepEqual(s.rolls,ref.rolls)
}
console.log('고개별 등급 개방·가중치·확률표·유료 추가 뽑기·이전 등급 유지·도전 난수 통과')

// T006(배율 필드 없음)과 T007 저장의 부상 비율은 처음 한 번만 변환한다.
assert.equal(Recruit.step,1.35)
assert.equal(Recruit.increase,35)
for(const previousStep of [undefined,4.48]){
  for(const day of ['','2026-12-22']){
    for(const {id:grade,rank} of Recruit.grades){
      for(const ratio of [0,.00001,.01,.43,1]){
        const state=Run.fresh(day)
        state.stage=14
        state.armor=2
        state.gold=987
        state.vault.balance=330
        const member=Run.recruit(state,'archer',grade)
        const lv=Run.level(member)
        const prev=Math.round(DB.heroes.archer[2]*(1+.17*(lv-1)+.14)*(previousStep??4.55)**rank*1.5)
        member.hp=ratio===0?0:Math.max(1,Math.round(prev*ratio))
        state.gradeStep=previousStep
        Run.save(state)
        const migrated=Run.load(day)
        const p=migrated.party[0]
        assert.equal(p.grade,grade)
        assert.equal(p.xp,member.xp)
        assert.equal(migrated.gradeStep,Recruit.step)
        assert.equal(migrated.gold,987)
        assert.equal(migrated.vault.balance,330)
        assert.equal(p.hp,ratio===0?0:Math.max(1,Math.round(Run.health(p)*member.hp/prev)))
        assert(p.hp>=0&&p.hp<=Run.health(p))
        Run.save(migrated)
        assert.deepEqual(Run.load(day),migrated)
      }
    }
  }
}
const plain=Run.fresh()
const expectedPower={F:16,E:22,D:29,C:39,B:53,A:72,R:97,S:131,SR:177,SSR:238,X:322}
for(const {id:grade,rank} of Recruit.grades){
  const p={grade,id:'archer',xp:0}
  assert.equal(Run.power(plain,p),expectedPower[grade])
  assert.equal(Run.health(p),Math.round(112*Recruit.step**rank))
}
console.log('모든 등급의 기존 부상 비율, 재저장, 공격력·체력 배율 통과')
