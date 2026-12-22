// 이름, 천분율 가중치, 등급색. 수치와 등급표는 동일한 데이터를 사용한다.
window.Recruit=(()=>{
  const step=4.55
  const grades=[
    ['X',1,'#ffcf4d'],['SSR',5,'#ff9870'],['SR',10,'#f69eda'],
    ['S',20,'#cd9aff'],['R',34,'#8bbfff'],['A',50,'#6be8e1'],
    ['B',80,'#88edaf'],['C',120,'#d2e597'],['D',170,'#f2d59a'],
    ['E',220,'#ebc1a3'],['F',290,'#d4cbdc']
  ].map(([id,weight,color],i,all)=>({id,weight,color,rank:all.length-1-i}))
  const detail=id=>grades.find(g=>g.id===id)||grades.at(-1)
  const at=rank=>grades[Math.max(0,grades.length-1-rank)]
  const scale=p=>step**detail(p.grade).rank
  // 밝은 면 둘의 위치를 서로 다른 여섯 가지 동료 윷으로 표시한다.
  // 동료의 기존 추첨 순서와 난수 소비량은 유지한다. 전투용 윷점과 별개다.
  const group=Object.keys(DB.heroes)
  const patterns=[3,5,9,6,10,12]
  const faces=id=>[0,1,2,3].map(i=>!!(patterns[group.indexOf(id)]&(1<<i)))
  const price=40
  // 새 원정의 첫 전투에는 첫 윷으로 얻은 한 명만 출전한다.
  // 예전 세 명 출발 저장의 추가 영입은 그대로 허용한다.
  const firstReady=s=>s.stage===1&&s.lives===3&&s.party.length===1&&!s.freeDraw
  const cost=s=>firstReady(s)?Infinity:s.freeDraw?0:price
  function sample(n){
    for(const grade of grades)if((n-=grade.weight)<0)return grade
    throw new Error('동료 등급 가중치의 합을 확인하세요.')
  }
  function draw(s,rng=Challenge.rng(s,'draw')){
    const due=cost(s)
    if(s.gold<due)return null
    const grade=sample(Math.floor(rng()*1000))
    const id=group[Math.floor(rng()*group.length)]
    let p=s.party.find(p=>p.id===id)
    const dup=!!p,previous=p?.grade
    if(!dup)p=Run.recruit(s,id)
    else Run.grow(p,1)
    if(grade.rank>detail(p.grade).rank)Run.improve(p,{grade:grade.id})
    s.gold-=due
    s.freeDraw=false
    s.receipt={id,dup,grade:grade.id,previous,kept:p.grade}
    return s.receipt
  }
  return {group,faces,firstReady,step,grades,at,detail,scale,price,cost,sample,draw}
})()
