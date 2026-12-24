const assert=require('node:assert/strict')
const {trio}=require('./bootstrap.cjs')
require('../analytics/counters.js')
const keys={Users:8,Stages:12,Yut:13,Gacha:9,Economy:13,Heroes:14,Feedback:5}
const rows=Object.fromEntries(Object.keys(keys).map(k=>[k,[]]))
function collect(k,row) {
  assert.equal(row.length,keys[k])
  assert(row.every(n=>typeof n==='string'||(Number.isSafeInteger(n)&&n>=0&&n<=1e15)),JSON.stringify(row))
  if(k==='Economy')assert.equal(row[10],row.slice(3,10).reduce((a,b)=>a+b,0))
  rows[k].push(row)
}
function sum(table,c){return rows[table].reduce((a,b)=>a+b[c],0)}
const t=GameCounters.create(collect)
t.visit();t.visit()
t.seconds(.65);t.seconds(.85);t.seconds(.5);t.seconds(-10);t.seconds(Infinity)
assert.equal(sum('Users',0),1)
assert.equal(sum('Users',1),2)
const s=trio()
function next(...a){return ()=>a.shift()}
for(const [i,mask] of [15,0,15,15,3,1].entries()){
  let due=Yut.cost(s)
  assert(Yut.toss(s,next(mask/16,.95)))
  t.toss(s,i%2===0,due)
}
assert.deepEqual(rows.Yut.map(x=>x[11]),[1,2,3,4,0,0])
assert.deepEqual([2,3,4,5,6,7,8,9,10,12].map(i=>sum('Yut',i)),[6,3,3,1,1,1,0,3,1,1])
assert.equal(sum('Economy',4),35)
const first=Run.fresh()
t.draw(first,Recruit.draw(first,next(0,.01),()=>.2),0)
s.stage=26
for(const [x,y] of [[.001,.01],[0,.01],[.001,(Jobs.ordinary.indexOf('archer')+.5)/Jobs.ordinary.length]]){
  let due=Recruit.cost(s),card=Recruit.draw(s,next(x,y),()=>.2)
  t.draw(s,card,due)
}
assert.deepEqual(rows.Gacha,[
  ['무한',1,'화랑','F',1,1,0,0,0],
  ['무한',26,'화랑','SSR',1,1,0,1,1],
  ['무한',26,'화랑','X',1,0,1,1,1],
  ['무한',26,'궁수','SSR',1,0,1,0,0]
])
assert.equal(sum('Economy',3),80)
for(const [i,tab] of ['inn','hire','hire','forge','shop'].entries()){
  t.buy(s,tab,'',100,i===2)
  assert.equal(rows.Economy.at(-1)[5+i],100)
}
const fresh=trio()
fresh.day='2026-01-05';fresh.auto=true;fresh.lives=1;fresh.stage=10
fresh.relics=['knot']
Run.recruit(fresh,'monk')
const battle=new Battle(fresh,{},(type,data)=>t.effect(type,data,battle.time))
const [h,d,m,k,e]=battle.units
t.start(fresh,battle,{gold:30})
battle.time=1.2
h.shield=50
battle.rng=()=>.5
battle.damage(e,h,100,false)
const wound=100-(e.kind==='마법'?h.resist:h.defense)-50
assert.equal(h.hp,h.max-wound)
battle.strike(m,e,true)
const hp=h.hp
battle.strike(k,e,true)
const shield=h.shield
battle.damage(e,h,99999,false)
assert.equal(h.hp,h.max/2)
battle.time=2.2
battle.damage(e,h,99999,false)
assert.equal(h.hp,0)
battle.damage(d,e,99999,false)
battle.time=4.1
const before=JSON.stringify(fresh)
t.finish(fresh,battle,false,0)
t.finish(fresh,battle,false,0)
assert.equal(JSON.stringify(fresh),before)
assert.equal(rows.Heroes.length,4)
assert.equal(rows.Heroes[0][8],wound+hp+h.max/2)
assert.equal(rows.Heroes[0][12],2)
assert.equal(rows.Heroes[1][7],e.max)
assert.equal(rows.Heroes[2][9],hp-(h.max-wound))
assert.equal(rows.Heroes[3][10],shield*4)
assert.equal(rows.Heroes[3][11],1)
assert.equal(sum('Economy',12),1)
assert.equal(sum('Economy',11),fresh.gold)
assert.equal(sum('Economy',2),30)
t.retry()
t.start(fresh,new Battle(fresh))
assert.deepEqual(Object.keys(rows.Users[0]).map(i=>sum('Users',i)),[1,2,1,1,1,1,2,2])
fresh.stage=1001
t.feedback(fresh,4,'없음')
t.feedback(fresh,2,'=FORMULA')
t.feedback(fresh,1.5,'없음')
assert.deepEqual(rows.Feedback,[['도전',51,4,'없음',1]])
// Same daily battles should be identical regardless of telemetry.
function play(record){
  localStorage.clear()
  const run=Run.fresh('2026-05-08'), log=[]
  const counter=record?GameCounters.create(collect):null
  for(let i=0;run.status==='ready'&&i<45;i++){
    do{Yut.toss(run);counter?.toss(run,false,0)}while(!Yut.cost(run))
    const card=Recruit.draw(run)
    counter?.draw(run,card,0)
    const bonus=Yut.commit(run)
    let enemyHealing=0
    const b=new Battle(run,bonus,(type,data)=>{
      if(type==='heal'&&data.v.enemy)enemyHealing+=data.total
      counter?.effect(type,data,b.time)
    })
    counter?.start(run,b,bonus)
    const hit=sum('Heroes',7)
    while(!b.done)b.tick(1/60)
    const won=b.done==='win'
    counter?.finish(run,b,won,won?Journey.reward(run):0)
    if(record)assert.equal(sum('Heroes',7)-hit,enemyHealing+b.units.filter(u=>u.enemy).reduce((n,u)=>n+u.max-u.hp,0))
    Run.finish(run,b.units,won)
    if(run.draft.length){run.relics.push(run.draft[0]);run.draft=[]}
    log.push([run.stage,b.time,run.party.map(p=>p.hp),run.gold,run.lives])
  }
  return log
}
const expected=play(false)
assert.deepEqual(play(true),expected)
console.log('All schema, activity, costs, yut streaks, damage, guard, revival, questionnaire checks passed.')
console.log('Daily battles matched:',expected.length,'Total rows:',Object.values(rows).flat().length)
