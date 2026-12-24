// 실제 전송은 하지 않는다. 공개 수신기 3.1에서 모르는 이름이 묶음에 섞이지 않아야 한다.
const assert=require('node:assert/strict')
require('./bootstrap.cjs')
require('../analytics/counters.js')
const rows=[]
const collect=sheet=>rows.filter(r=>r.sheet===sheet).map(r=>r.row)
global.StatsConfig={endpoint:'https://script.google.com/macros/s/'+'a'.repeat(32)+'/exec'}
global.StatsQueue={create:()=>({add:(sheet,row)=>rows.push({sheet,row}),flush(){},clear(){}})}
global.location={origin:'https://kimggotddurae.github.io',pathname:'/dokkaebi-hill_Chatgpt/'}
global.document={addEventListener(){}}
global.addEventListener=()=>{}
global.crypto??=require('node:crypto').webcrypto
require('../analytics/tracker.js')
assert.ok(Stats.ready()&&!Stats.enabled())
const s=Run.fresh()
s.stage=9
const draw=id=>Stats.event('draw',s,{id,grade:'F',dup:false},40)
draw('archer')
assert.equal(rows.length,0)
Stats.setConsent(true)
try{
  for(const id of Recruit.group){
    draw(id)
    s.party=[]
    Run.recruit(s,id)
    const b=new Battle(s)
    Stats.event('start',s,b)
    Stats.event('finish',s,b,true,1)
  }
  for(const sheet of ['Gacha','Heroes']){
    assert.deepEqual(collect(sheet).map(row=>row[2]),['화랑','도사','무녀','승려','아기 범','궁수'])
  }
  assert.equal(collect('Stages').length,2*Recruit.group.length)
  assert.equal(collect('Economy').filter(row=>row[3]===40).length,Recruit.group.length)
}finally{Stats.setConsent(false)}
assert.ok(!Stats.enabled())
console.log('수신기 3.1 허용 직업 6종, 직업 24종 공통 통계, 미동의·철회 및 무전송 검증 통과')
