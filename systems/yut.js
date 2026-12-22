// 흰 배가 보이면 true, 가위표가 있는 등이 보이면 false.
// 16개의 면 조합은 동률이다. 행운이 발동하면 맨 앞 가락과 같은 면으로 맞춘다.
window.Yut=(()=>{
  const table=[
    {name:'모',reward:'attack',amount:35,art:'flower',extra:true,ways:1},
    {name:'도',reward:'gold',amount:30,art:'coin',ways:4},
    {name:'개',reward:'shield',amount:24,art:'bead',ways:6},
    {name:'걸',reward:'xp',amount:1,art:'scroll',ways:4},
    {name:'윷',reward:'heal',amount:35,art:'leaf',extra:true,ways:1}
  ]
  const labels={gold:'엽전 +@냥',shield:'보호막 +@%',xp:'경험치 +@',heal:'회복 @%',attack:'공격 +@%'}
  const order=[1,2,3,4,0]
  const price=35
  const describe=(k,n)=>labels[k].replace('@',n)
  const result=faces=>table[faces.filter(Boolean).length]
  const last=s=>s.throws.length?result(s.throws.at(-1)):null
  const paid=s=>s.throws.slice(0,-1).some(row=>!result(row).extra)
  const cost=s=>!last(s)||last(s).extra?0:paid(s)?Infinity:price
  function odds(s,row){
    const luck=Run.luck(s)
    return (100-luck)*row.ways/16+(row.extra?luck/2:0)
  }
  function toss(s,rng=Challenge.rng(s,'yut')){
    const due=cost(s)
    if(due>s.gold)return false
    const mask=Math.floor(rng()*16)
    const faces=[1,2,4,8].map(bit=>Boolean(mask&bit))
    if(rng()*100<Run.luck(s))faces.fill(faces[0])
    s.gold-=due
    s.throws.push(faces)
    return true
  }
  function rewards(s){
    const bonus={gold:0,xp:0,attack:0,shield:0,heal:0}
    for(const row of s.throws){
      const {reward,amount}=result(row)
      bonus[reward]+=amount
    }
    bonus.heal=Math.min(100,bonus.heal)
    return bonus
  }
  // 윷이 공중에 있을 때는 이전까지 공개된 보상만 보여 준다.
  // 직전 합계와 비교해 회복 상한에 걸린 경우에도 실제로 늘어난 수치를 돌려준다.
  function summary(s,rolling=false){
    const rows=rolling?s.throws.slice(0,-1):s.throws
    const n=rows.length
    const total=rewards({throws:rows})
    const latest=n?result(rows[n-1]):null
    const previous=rewards({throws:rows.slice(0,-1)})
    const gain=latest?total[latest.reward]-previous[latest.reward]:0
    return {n,total,latest,gain}
  }
  function commit(s){
    const bonus=rewards(s)
    s.gold+=bonus.gold
    for(const p of s.party){
      Run.grow(p,bonus.xp)
      p.hp=Math.min(Run.health(p),p.hp+Math.round(Run.health(p)*bonus.heal/100))
    }
    return bonus
  }
  return {table,order,price,describe,result,last,cost,odds,toss,rewards,summary,commit}
})()
