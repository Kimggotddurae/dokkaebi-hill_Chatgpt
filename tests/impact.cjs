// node tests/impact.cjs
const assert=require('node:assert/strict')
global.window=global
const calls=[]
global.Sounds={play:id=>calls.push(id)}
for(const f of ['data/game','systems/journey','rendering/impact','rendering/effects'])require('../'+f+'.js')
const u={x:100,y:142,scale:1.08,id:'hwarang',face:1}
const v={x:150,y:153,scale:1.08,id:'imp',enemy:true}
const crit=()=>Effects.emit('hit',{u,v,crit:true,total:64,block:0})
const opts=['flash','stop','wave','recoil','particles','numbers','shake','audio']
for(const flag of opts){
  Impact.configure({fx:{[flag]:false}})
  for(const k of opts)assert.equal(Impact.enabled(k),flag!==k)
}
Impact.configure()
crit()
assert(Effects.freeze&&Effects.shake>0)
assert(Impact.pose(v).flash&&Impact.pose(v).x>0)
assert.deepEqual(calls,['crit'])
let samples=0
const ctx={drawImage(){samples++},fillRect(){}}
Effects.tick(.07)
Impact.distort(ctx,{width:400,height:228})
assert(samples>0)
assert(!Effects.freeze&&!Impact.pose(v).flash)
Effects.tick(.5)
assert(!Impact.pose(v))
const before=samples
Effects.clear()
// 이전 설정이 남아 있어도 개별 타격 옵션만 반영한다.
Impact.configure({reduce:true,fx:{audio:false}})
for(const key of opts)assert.equal(Impact.enabled(key),key!=='audio')
Impact.configure({fx:{audio:false,flash:false,shake:false,stop:false,recoil:false,wave:false}})
crit()
assert(!Effects.freeze&&!Effects.shake)
assert(!Impact.pose(v).flash&&!Impact.pose(v).x)
Impact.distort(ctx,{width:400,height:228})
assert.equal(samples,before)
assert.deepEqual(calls,['crit'])
assert.equal(v.x,150)
assert.equal(v.y,153)
console.log('타격 연출 8종, 반동 방향, 충격파, 예전 설정 호환 통과')
