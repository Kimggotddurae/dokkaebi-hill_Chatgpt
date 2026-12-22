const assert=require('node:assert/strict')
require('./bootstrap.cjs')
const atTown=day=>{
  const s=Run.fresh(day)
  Run.recruit(s,'archer')
  const party=()=>s.party.map(p=>({...p}))
  assert.equal(Vault.move(s,'in',10),0)
  Run.finish(s,party(),true)
  assert(Village.open(s))
  return s
}
const s=atTown('')
const original=s.gold
for(const amount of [0,-10,NaN,Infinity,2.5,'10',original+1]){
  assert.equal(Vault.move(s,'in',amount),0)
}
assert.equal(Vault.move(s,'other',1),0)
assert.equal(s.gold,original)
assert.equal(Vault.move(s,'in',100),100)
assert.equal(Vault.move(s,'out',101),0)
assert.equal(Vault.move(s,'out',1),1)
assert.equal(s.vault.balance,99)
assert.equal(Vault.move(s,'in','all'),original-99)
assert.equal(s.gold,0)
assert.equal(Vault.move(s,'in','all'),0)
assert(!Village.buy(s,'inn','clover'))
Run.save(s)
assert.deepEqual(Run.load().vault,s.vault)
assert.equal(Vault.move(s,'out','all'),original)
assert.equal(s.gold,original)
assert.deepEqual(s.vault,Vault.empty())
const old={...s}
delete old.vault
Run.save(old)
assert.deepEqual(Run.load(),s)
const daily=atTown('2026-12-22')
assert.equal(Vault.move(daily,'in',100),100)
Run.save(daily)
assert.equal(Run.load().vault.balance,0)
assert.equal(Run.load(daily.day).vault.balance,100)
assert.deepEqual(Run.fresh(daily.day).vault,Vault.empty())
console.log('금고 입출금, 잔액 검증, 기존 저장·일일 도전 분리 통과')

function finish(run,won){
  const result=Run.finish(run,new Battle(run).units,won)
  if(run.draft.length){
    run.relics.push(run.draft[0]);run.draft=[];Run.save(run)
  }
  return result.interest
}
for(const day of ['','2026-12-22']){
  let run=atTown(day)
  Vault.move(run,'in',100)
  assert.equal(Vault.next(run),10)
  assert.equal(finish(run,true),10)
  assert.deepEqual(run.vault,{balance:110,last:10,interest:10})
  run=Run.load(day)
  assert.equal(run.vault.balance,110)
  Village.prepare(run,'shop')
  run=Run.load(day)
  assert.equal(run.vault.balance,110)
  run.auto=true
  assert.equal(finish(run,true),11)
  assert.deepEqual(run.vault,{balance:121,last:11,interest:21})
  assert(!run.arrival)
  assert.equal(finish(run,false),0)
  assert.equal(Vault.move(run,'out','all'),0)
  assert.deepEqual(Run.load(day).vault,{balance:121,last:0,interest:21})
  assert.equal(finish(run,true),12)
  assert.equal(run.vault.balance,133)
  assert.equal(Vault.move(run,'out',124),124)
  assert.equal(finish(run,true),0)
  assert.equal(run.vault.balance,9)
  assert.equal(Vault.move(run,'in',1),1)
  assert.equal(finish(run,true),1)
  assert.equal(Vault.move(run,'out','all'),11)
  assert.equal(run.vault.interest,34)
  assert.equal(finish(run,true),0)
  assert.equal(run.vault.balance,0)
  assert.deepEqual(Run.fresh(day).vault,Vault.empty())
}
console.log('10% 복리, 승패·재시도·연속 전투, 재방문과 새 원정, 1냥 미만 절사 통과')
