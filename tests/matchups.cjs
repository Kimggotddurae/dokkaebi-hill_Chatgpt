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
