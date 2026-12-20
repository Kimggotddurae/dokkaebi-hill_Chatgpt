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
  const price=40
  const cost=s=>s.freeDraw?0:price
  function sample(n){
    for(const grade of grades)if((n-=grade.weight)<0)return grade
    throw new Error('동료 등급 가중치의 합을 확인하세요.')
  }
  function draw(s,rng=Challenge.rng(s,'draw')){
    const due=cost(s)
    if(s.gold<due)return null
    const grade=sample(Math.floor(rng()*1000))
    const group=Object.keys(DB.heroes)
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
  return {step,grades,at,detail,scale,price,cost,sample,draw}
})()
