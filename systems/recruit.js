// 이름, 기본 가중치, 등급색, 등장하는 첫 고개. 수치와 등급표는 동일한 데이터를 사용한다.
window.Recruit=(()=>{
  // 반올림은 레벨·장비를 합친 최종 능력치에서 한 번만 한다.
  const increase=35
  const step=1+increase/100
  const grades=[
    ['X',1,'#ffcf4d',26],['SSR',5,'#ff9870',26],['SR',10,'#f69eda',26],
    ['S',20,'#cd9aff',26],['R',34,'#8bbfff',22],['A',50,'#6be8e1',18],
    ['B',80,'#88edaf',14],['C',120,'#d2e597',10],['D',170,'#f2d59a',6],
    ['E',220,'#ebc1a3',2],['F',290,'#d4cbdc',1]
  ].map(([id,weight,color,unlock],i,all)=>({id,weight,color,unlock,rank:all.length-1-i}))
  const detail=id=>grades.find(g=>g.id===id)||grades.at(-1)
  const at=rank=>grades[Math.max(0,grades.length-1-rank)]
  const scale=p=>step**detail(p.grade).rank
  const group=Object.keys(DB.heroes)
  // 전투 윷점과 달리 행운 보정·보상 없이 던진다. 윷과 모만 한 번 더 던진다.
  const outcomes=16
  const faces=mask=>[1,2,4,8].map(bit=>!!(mask&bit))
  const rarePercent=100*2/(outcomes*outcomes)
  function roll(rng){
    const toss=()=>Math.floor(rng()*outcomes)
    const first=toss()
    const casts=[first]
    if(first===0||first===outcomes-1)casts.push(toss())
    return {casts,rare:casts[1]===first}
  }
  const price=40
  // 새 원정의 첫 전투에는 첫 윷으로 얻은 한 명만 출전한다.
  const firstReady=s=>s.stage===1&&s.lives===3&&s.party.length===1&&!s.freeDraw
  const cost=s=>firstReady(s)?Infinity:s.freeDraw?0:price
  // 이번 고개에서 뽑을 수 있는 등급끼리만 기본 가중치를 나눠 가진다.
  function pool(s){
    const active=grades.filter(g=>s.stage>=g.unlock)
    const total=active.reduce((sum,g)=>sum+g.weight,0)
    const percent=g=>active.includes(g)?100*g.weight/total:0
    return {active,total,percent,top:active[0]}
  }
  function sample(n,active=grades){
    for(const grade of active)if((n-=grade.weight)<0)return grade
    throw new Error('동료 등급 가중치의 합을 확인하세요.')
  }
  function draw(s,rng=Challenge.rng(s,'draw'),castRng=Challenge.rng(s,'summon')){
    const due=cost(s)
    if(s.gold<due)return null
    const {active,total}=pool(s)
    // 첫 동료·새 칸·자동·유료 모두 같은 규칙이다. 추가 던지기도 등급 난수는 소모하지 않는다.
    const {casts,rare}=roll(castRng)
    const jobs=rare?Jobs.unusual:Jobs.ordinary
    const grade=sample(Math.floor(rng()*total),active)
    const id=jobs[Math.floor(rng()*jobs.length)]
    let p=Formation.all(s).find(p=>p.id===id)
    const dup=!!p,previous=p?.grade
    if(!dup)p=Run.recruit(s,id)
    else Run.grow(p,1)
    if(grade.rank>detail(p.grade).rank)Run.improve(p,{grade:grade.id})
    s.gold-=due
    s.freeDraw=false
    s.receipt={id,dup,grade:grade.id,previous,kept:p.grade,casts,rare}
    return s.receipt
  }
  return {group,faces,rarePercent,firstReady,increase,step,grades,at,detail,scale,price,cost,pool,sample,draw}
})()
