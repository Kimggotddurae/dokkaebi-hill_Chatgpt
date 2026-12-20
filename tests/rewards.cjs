// node tests/rewards.cjs
const assert=require('node:assert/strict')
require('./bootstrap.cjs')
const values=(...a)=>()=>a.shift()

// 이전 저장 데이터에서 지출한 엽전만 한 번 돌려준다.
const old={...Run.fresh(),version:1,stage:6,gold:44,spins:3,board:[],locks:[]}
Challenge.set('palja.v1',old)
assert.equal(Run.load().version,3)
assert.equal(Run.load().stage,6)
assert.equal(Run.load().gold,104)
assert.equal(Run.load().gold,104)
assert.equal(Run.load().board,undefined)

// 표에 있는 확률과 판정이 모든 행운 수치에서 같은지 확인한다.
for(const luck of [0,5,10,15,20,17,22,27,32]){
  const counts=[0,0,0,0,0]
  const state=Run.fresh()
  state.luck=luck
  for(let mask=0;mask<16;mask++)for(let i=0;i<100;i++){
    state.throws=[]
    assert(Yut.toss(state,values(mask/16,(i+.5)/100)))
    counts[state.throws[0].filter(Boolean).length]++
  }
  counts.forEach((n,i)=>assert.equal(n,Yut.odds(state,Yut.table[i])*16))
}
// 윷 → 모 → 걸, 유료 추가 던지기 → 윷 → 개
const s=Run.fresh()
const mask=n=>Yut.toss(s,values((n+.1)/16,.99))
assert(mask(15));assert.equal(Yut.last(s).name,'윷')
assert(mask(0));assert.equal(Yut.last(s).name,'모')
assert(mask(7));assert.equal(Yut.cost(s),Yut.price)
assert(mask(15));assert.equal(Yut.cost(s),0)
assert(mask(3));assert.equal(Yut.cost(s),Infinity)
assert.equal(mask(1),false)
assert.equal(s.gold,120-Yut.price)
Run.save(s);assert.deepEqual(Run.load().throws,s.throws)
s.party[0].hp=1
assert.deepEqual(Yut.commit(s),{gold:0,xp:1,attack:35,shield:24,heal:70})
assert.equal(s.party[0].hp,107)
const noGold=Run.fresh()
noGold.gold=0
Yut.toss(noGold,values(.07,.8))
assert.equal(Yut.toss(noGold),false)
assert.equal(Yut.commit(noGold).gold,30)
assert.equal(noGold.gold,30)

const counts={}
for(let i=0;i<1000;i++){
  const grade=Recruit.sample(i)
  counts[grade.id]=(counts[grade.id]||0)+1
}
assert.deepEqual(counts,{X:1,SSR:5,SR:10,S:20,R:34,A:50,B:80,C:120,D:170,E:220,F:290})
const fresh=Run.fresh()
const pull=(n,m)=>Recruit.draw(fresh,values(n,m))
assert.equal(pull(0,.99).grade,'X')
assert.equal(fresh.gold,120)
assert.equal(fresh.party.length,4)
assert.equal(pull(.99,.99).kept,'X')
assert.equal(fresh.party[3].xp,1)
assert.equal(pull(.007,.7).grade,'SR')
assert.equal(fresh.party.length,5)
assert.equal(pull(.002,.7).kept,'SSR')
assert.equal(fresh.gold,0)
assert.equal(pull(0,0),null)
assert.equal(fresh.party.length,5)
console.log('윷점 14,400개 조합, 연속 보상, 이전 저장, 등급 1,000칸, 중복 영입 통과')
