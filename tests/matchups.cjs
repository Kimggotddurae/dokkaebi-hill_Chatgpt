const assert=require('node:assert/strict')
require('./bootstrap.cjs')
require('../art/matchups.js')
const rows=MatchupArt.units()
assert.equal(rows.length,6)
assert.deepEqual(new Set(rows.map(r=>r.job)),new Set(Recruit.group.map(id=>Tactics.get(id).type)))
assert.deepEqual(rows.map(r=>[r.id,r.enemy]),[
  ['spear','boar'],['shield','imp'],['archer','ghost'],
  ['reaper','ghost'],['dosa','king'],['herbalist','slime']
])
for(const r of rows){
  assert(r.danger.startsWith(DB.foes[r.enemy][0]))
  for(const s of [r.name,r.job,r.tip,r.danger])assert.ok(MatchupArt.describe().includes(s))
}
assert.match(rows.find(r=>r.id==='archer').tip,/40%/)
console.log('병종 6종, 대표 직업과 요괴, 상성도 대체 설명 검증 통과')

const types=Object.keys(MatchupBonus.table)
for(const type of types){
  for(const values of [types.map(t=>MatchupBonus.percent(type,t)),types.map(t=>MatchupBonus.percent(t,type))]){
    assert.deepEqual(values.sort((a,b)=>a-b),[0,0,0,0,10,20])
  }
  assert.equal(MatchupBonus.percent(type,type),0)
  for(const other of types)if(MatchupBonus.percent(type,other))assert.equal(MatchupBonus.percent(other,type),0)
}
const found=new Set()
for(let stage=1;stage<=60;stage++){
  const ids=Journey.wave(stage)[1].split(' ')
  assert.ok(ids.length<=6&&ids.every(id=>Rivals.name(id)))
  const rivals=ids.filter(Rivals.has)
  assert.equal(!!rivals.length,stage>2&&stage%5!==0)
  assert.ok(rivals.length<ids.length)
  for(const id of rivals)found.add(Tactics.get(id).type)
}
assert.deepEqual(found,new Set(types))
console.log('36개 병종 조합과 60고개의 혼합 편성 검증 통과')
