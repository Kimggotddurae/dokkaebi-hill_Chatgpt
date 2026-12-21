// node tests/receiver.cjs · Google에 접속하지 않고 Apps Script의 시트와 캐시를 모의한다.
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const source=require('../integration/modules.js').map(name=>fs.readFileSync(path.join(__dirname,'../integration/receiver',name+'.gs'),'utf8')).join('\n')
const schema={Users:10, Stages:14, Yut:15, Gacha:11, Economy:15, Heroes:16, Feedback:7}
const fields={
 Users:[1,60,1,1,0,0,0,1],
 Stages:['무한',1,1,1,0,12,0,3,4,0,0,0],
 Yut:['무한',5,4,3,1,0,0,1,0,2,1,3,1],
 Gacha:['무한',1,'아기 범','F',2,1,1,1,0],
 Economy:['무한',1,30,40,35,0,0,0,0,0,75,250,1],
 Heroes:['무한',1,'화랑','F',2,1,1,50,20,0,0,2,13,2],
 Feedback:['도전',10,4,'전투 속도',1]
}
const full=Object.fromEntries(Object.entries(fields).map(([k,r])=>[k,[r]]))
const copy=x=>JSON.parse(JSON.stringify(x))
function fake() {
 const state={env:{},cache:new Map(),busy:false,now:Date.parse('2026-01-01T14:59:59Z'),writes:0}
 const tabs={Dashboard:{}}
 for (const [name,width] of Object.entries(schema)) {
  const rows=new Map([[5,['날짜','버전',...Array(width-2).fill('지표')]]])
  tabs[name]={rows,fail:0,max:3000,formula:false,
   getLastRow(){return Math.max(...rows.keys())},
   getMaxColumns(){return width},
   getMaxRows(){return this.max},
   getRange(i,j,n,m) {
    assert(i>=5 && i+n-1<=this.max && j>0 && j+m-1<=width)
    const self=this
    return {
     getValues(){return Array.from({length:n},(_,k)=>(rows.get(i+k)??Array(width).fill('')).slice(j-1,j-1+m))},
     getFormulas(){return [[self.formula?'=1+1':'']]},
     setValues(data){
      assert.equal(state.busy,true)
      assert(i>=6 && j===1 && m===width)
      if(self.fail>0){self.fail--;throw new Error('mock write fail')}
      state.writes++
      assert.equal(data.length,n)
      data.forEach((row,k)=>{
       assert.equal(row.length,m)
       if(row.every(v=>v===''))rows.delete(i+k)
       else rows.set(i+k,copy(row))
      })
     }
    }
   }
  }
 }
 const book={getSheetByName:n=>tabs[n],getId:()=>'mock-id',getSpreadsheetTimeZone:()=>'Asia/Seoul'}
 const props={
  getProperties:()=>({...state.env}),
  getProperty:k=>state.env[k],
  setProperty:(k,v)=>{state.env[k]=v},
  setProperties:obj=>Object.assign(state.env,obj)
 }
 class FakeDate extends Date { static now(){return state.now} }
 const app={
  Date:FakeDate,
  Utilities:{
   newBlob:x=>({getBytes:()=>Buffer.from(x)}),
   formatDate:(date,zone,format)=>{assert.equal(zone,'Asia/Seoul');assert.equal(format,'yyyy-MM-dd');return new Date(+date+9*3600e3).toISOString().slice(0,10)}
  },
  LockService:{getScriptLock:()=>({
   tryLock(){if (state.busy)return false;state.busy=true;return true},
   releaseLock(){state.busy=false}
  })},
  ContentService:{MimeType:{JSON:'JSON'},createTextOutput:txt=>({setMimeType:()=>JSON.parse(txt)})},
  CacheService:{getScriptCache:()=>({
   get:k=>state.cache.get(k),
   put(k,value,ttl){assert.equal(ttl,600);state.cache.set(k,value)}
  })},
  PropertiesService:{getScriptProperties:()=>props},
  SpreadsheetApp:{
   getActiveSpreadsheet:()=>book,
   openById(id){assert.equal(id,'mock-id');return book},
   flush(){}
  }
 }
 vm.runInNewContext(source,app,{filename:'Receiver.gs'})
 let seq=0
 const packet=(rows=full)=>({version:'3.1',batch:(++seq).toString(16).padStart(24,'0'),rows})
 const post=(obj,type='text/plain;charset=utf-8')=>app.doPost({postData:{type,contents:typeof obj==='string'?obj:JSON.stringify(obj)}})
 return {app,state,packet,tabs,post,at:(k,i=6)=>tabs[k].rows.get(i),FakeDate}
}
{
 const {app,state,packet,tabs,post,at,FakeDate}=fake()
 assert.deepEqual(app.doGet(),{version:'3.1',ready:false})
 assert(!post(packet()).ok)
 app.setup();assert.deepEqual(app.doGet(),{version:'3.1',ready:true})
 const data=packet()
 assert(post(data).ok)
 assert.equal(state.writes,7)
 const serial=Date.parse('2026-01-01T00:00:00Z')/86400e3+25569
 for (const name of Object.keys(fields))assert.deepEqual(at(name),[serial,'3.1',...fields[name]])
 app.setup()
 assert(post(data).ok)
 assert.equal(state.writes,7)
 assert.equal(state.env.HILL_USED,'1')
 assert(!JSON.stringify(state.env).includes(data.batch))
 assert(!JSON.stringify(Object.values(fields).map((_,i)=>at(Object.keys(fields)[i]))).includes(data.batch))
 assert(!JSON.stringify(app.doGet()).includes('mock-id'))
 assert(post(packet()).ok)
 assert.equal(at('Yut')[4],8)
 assert.equal(at('Yut')[13],3)
 assert.equal(at('Yut')[14],2)
 assert.equal(at('Heroes')[9],100)
 assert.equal(at('Users')[2],2)
 assert.equal(at('Stages')[4],2)
 // 시트에 표시된 날짜가 Date로 반환되는 경우, 숫자로 읽힌 버전도 허용한다.
 at('Users')[0]=new FakeDate('2025-12-31T15:00:00Z');at('Users')[1]=3.1
 assert(post(packet({Users:[fields.Users]})).ok)
 assert.equal(at('Users')[2],3)
 const extra=copy(fields.Gacha)
 extra[2]='궁수';extra[3]='X'
 assert(post(packet({Gacha:[extra,extra]})).ok)
 assert.equal(at('Gacha',7)[4],'궁수')
 assert.equal(at('Gacha',7)[6],4)
 assert.equal(at('Gacha',6)[4],'아기 범')
 assert.equal(tabs.Gacha.rows.size,3)
 app.stopCollection()
 assert(!app.doGet().ready)
 assert(!post(packet()).ok)
 app.setup();assert(!app.doGet().ready)
 app.startCollection()
 assert(app.doGet().ready)
 state.busy=true
 assert(!post(packet()).ok)
 state.busy=false
 state.env.HILL_USED='999'
 assert(post(packet()).ok)
 assert.equal(state.env.HILL_USED,'1000')
 assert(!post(packet()).ok)
 state.now+=1000
 assert(post(packet()).ok)
 assert.equal(at('Users',7)[0],serial+1)
 assert.equal(state.env.HILL_USED,'1')
 assert.equal(state.busy,false)
}
{
 const {app,post,state,packet}=fake()
 app.setup()
 const bad=[
  'undefined', '[]', 'null', 'x'.repeat(49153), '한'.repeat(17000),
  packet({}), packet({Users:[]}), packet({Users:[[]]}),
  packet({Users:Array(201).fill(fields.Users)}),
  packet({Other:[fields.Users]}),packet(JSON.parse('{"__proto__":[["value"]]}')),
  {...packet(),version:'3.2'}, {...packet(),user:'unknown'},
  {...packet(),batch:'=IMPORTDATA(1)'},{...packet(),batch:'A'.repeat(24)}
 ]
 for (const [tab,i,x] of [
  ['Users',0,-1],['Users',0,0.9],['Users',0,null],['Users',1,86401],['Users',0,10001],
  ['Stages',0,'무한 '],['Stages',1,0],['Stages',1,52],['Stages',1,'1'],
  ['Heroes',2,'=1+1'],['Heroes',3,'UR'],['Heroes',7,1e15+1],
  ['Feedback',2,5],['Feedback',3,'개인정보'],['Feedback',3,'=1+1'],
  ['Yut',1,33],['Yut',3,0],['Yut',6,1],['Economy',10,88],['Gacha',5,0]
 ]) {
  const row=copy(fields[tab]);row[i]=x
  bad.push(packet({[tab]:[row]}))
 }
 bad.forEach(item=>assert(!post(item).ok))
 assert(!post(packet(),'application/json').ok)
 assert.equal(state.writes,0)
 assert.equal(state.busy,false)
}
{
 const {app,post,state,packet,tabs,at}=fake()
 app.setup()
 assert(post(packet()).ok)
 const before=copy(at('Users'))
 tabs.Gacha.fail=1
 const failing=packet()
 assert(!post(failing).ok)
 assert.deepEqual(at('Users'),before)
 assert(app.doGet().ready)
 assert(post(failing).ok)
 assert.equal(at('Users')[2],2)
 // 직접 입력된 수식, 부족한 공간 및 헤더 문제는 모든 탭을 쓰기 전에 거절한다.
 const count=state.writes
 tabs.Feedback.formula=true
 assert(!post(packet()).ok)
 tabs.Feedback.formula=false
 tabs.Feedback.max=6
 const req=copy(full)
 req.Feedback[0][2]=2
 assert(!post(packet(req)).ok)
 tabs.Feedback.max=3000
 tabs.Feedback.rows.get(5)[0]='오류'
 assert(!post(packet()).ok)
 assert.equal(state.writes,count)
 tabs.Feedback.rows.get(5)[0]='날짜'
 tabs.Feedback.fail=2
 assert(!post(packet()).ok)
 assert(!app.doGet().ready)
}
console.log('Receiver mock OK · 7 tabs, day rollover, dedup, caps, input rules, locking, rollback and stop/start')

// node tests/receiver.cjs mock-sample.json
// 브라우저 테스트가 가로챈 실제 전송 본문 한 건 또는 여러 건의 배열을 별도 모의 시트에 반영한다.
if(process.argv[2]){
 const input=JSON.parse(fs.readFileSync(process.argv[2],'utf8'))
 const packets=Array.isArray(input)?input:[input]
 const prefix={Users:0,Stages:2,Yut:2,Gacha:4,Economy:2,Heroes:4,Feedback:4}
 const {app,state,post,tabs}=fake()
 app.setup()
 const expected=new Map(),batchIds=new Set()
 assert(packets.length>0)
 for(const [i,raw] of packets.entries()){
  const packet=typeof raw==='string'?JSON.parse(raw):raw
  assert(post(packet).ok,'Receiver rejected packet '+(i+1))
  const writes=state.writes
  assert(post(packet).ok)
  assert.equal(state.writes,writes,'Replaying a packet must be a no-op')
  if(batchIds.has(packet.batch))continue
  batchIds.add(packet.batch)
  for(const [name,rows] of Object.entries(packet.rows)){
   const k=prefix[name]
   if(!expected.has(name))expected.set(name,new Map())
   const dest=expected.get(name)
   for(const row of rows){
    const key=JSON.stringify(row.slice(0,k))
    const prev=dest.get(key)
    dest.set(key,prev?row.map((n,c)=>c<k?n:name==='Yut'&&c===11?Math.max(n,prev[c]):n+prev[c]):row)
   }
  }
 }
 assert.equal(Number(state.env.HILL_USED),batchIds.size)
 const counts={}
 for(const [name,width] of Object.entries(schema)){
  const rows=Array.from(tabs[name].rows.values()).slice(1)
  const wanted=Array.from(expected.get(name)?.values()??[])
  assert.deepEqual(rows.map(r=>r.slice(2)),wanted,name+' aggregate mismatch')
  assert(rows.every(r=>r.length===width&&Number.isInteger(r[0])&&r[1]==='3.1'))
  counts[name]=rows.length
 }
 console.log('Payload replay OK ·',batchIds.size,'distinct batches · row counts',counts)
}
