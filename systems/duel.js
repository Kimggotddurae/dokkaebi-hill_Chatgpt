// 동일 직업·레벨의 기본 공격 대련. 양쪽은 같은 시점에 한 번씩 공격한다.
// 원정과 동일한 체력, 공격력, 피해 판정을 사용한다. 위치, 기술, 치명타, 피해 편차는 통제한다.
window.Duel=(()=>{
  function simulate(rank,count){
    const low=Recruit.at(rank).id,high=Recruit.at(rank+1).id
    const s=Run.fresh()
    // 대련의 인원은 실제 원정의 첫 고개 제한과 독립적이다.
    s.stage=2
    for(let i=0;i<count;i++){
      const ally=Run.recruit(s,'hwarang',low)
      ally.xp=0;ally.hp=Run.health(ally)
    }
    const b=new Battle(s)
    b.rng=()=>.5
    const allies=b.units.filter(u=>!u.enemy)
    const p={id:'hwarang',grade:high,xp:0}
    const boss={...allies[0],hp:Run.health(p),max:Run.health(p),power:Run.power(s,p),enemy:true}
    const frames=[]
    const snapshot=()=>frames.push({troop:allies.map(a=>a.hp),boss:boss.hp})
    snapshot()
    while(boss.hp>0&&allies.some(a=>a.hp>0)){
      const lead=allies.find(a=>a.hp>0)
      allies.filter(a=>a.hp>0).forEach(a=>b.damage(a,boss,a.power,false))
      b.damage(boss,lead,boss.power,false)
      snapshot()
    }
    return {frames,low,high,lowPower:allies[0].power,highPower:boss.power,win:!boss.hp&&allies.some(a=>a.hp>0)}
  }
  return {simulate}
})()
