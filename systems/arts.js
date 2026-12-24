// 확장 직업의 기술. 피해와 회복은 기본 직업과 같은 공통 판정을 통과한다.
window.Arts=(()=>{
  const mostWounded=allies=>[...allies].sort((a,b)=>a.hp/a.max-b.hp/b.max)
  function cast({b,u,v,allies,foes,mod,hit,sweep,grant}){
    const heal=(a,scale)=>grant(b,u,a,u.magic*mod*scale,true)
    const protect=(a,scale)=>grant(b,u,a,u.magic*mod*scale,false)
    function projectile(a,scale,options){
      if(!u.hp||!a.hp)return
      const t=Math.max(.08,Math.abs(u.x-a.x)/490)
      b.emit('orb',{u,v:a,t})
      b.after(t,()=>hit(a,scale,options))
    }
    switch(u.id){
      case 'blade':
      case 'scout':{
        const scale=u.id==='blade'?1.65:1.75
        const cut=()=>{
          if(!u.hp||!v.hp||!Tactics.reachable(u,v))return
          sweep();hit(v,scale)
        }
        cut();b.after(.13,cut)
        break
      }
      case 'biseong':{
        const close=foes.filter(a=>Tactics.reachable(u,a))
          .sort((a,c)=>Tactics.dist(a,v)-Tactics.dist(c,v)).slice(0,3)
        sweep()
        for(const a of close){
          b.emit('bolt',{u,v:a})
          hit(a,1.5,{area:true,pierce:true})
        }
        break
      }
      case 'guard':{
        const front=allies.filter(a=>!a.back)
        for(const a of front.length?front:[u])protect(a,2.3)
        break
      }
      case 'haetae':
        for(const a of allies){
          if(a.poison){a.poison=null;b.note(u,a,'해독',3)}
          protect(a,1.4)
        }
        break
      case 'goblin':
        sweep()
        hit(v,2.7,{onHit:a=>{
          const stolen=Math.min(a.shield,Math.round(u.power*mod*2))
          if(!stolen)return
          a.shield-=stolen
          grant(b,u,u,stolen,false)
          b.note(u,a,'보호막 흡수',3)
        }})
        break
      case 'crossbow':
        projectile(v,1.4,{pierce:true})
        b.after(.14,()=>{
          const target=v.hp?v:b.targets(u)[0]
          if(target)projectile(target,1.4,{pierce:true})
        })
        break
      case 'sunbow':{
        const marked=[...foes].sort((a,c)=>Number(c.back)-Number(a.back)||Tactics.dist(u,a)-Tactics.dist(u,c))
        for(const a of marked.slice(0,3))projectile(a,1.5,{sure:true,area:true})
        break
      }
      case 'talisman':
        projectile(v,2.6,{onHit:a=>{
          if(!a.charge||(!a.boss&&!a.rival&&a.enemy))return
          a.charge--
          // 시전 준비 중이면 이번 공격은 평타로 전환한다. 이미 발사한 공격은 취소하지 않는다.
          if(a.wind>0&&a.special)a.special=false
          b.note(u,a,'기술 지연',3)
        }})
        break
      case 'dragon':
        for(const a of foes)projectile(a,1.15,{area:true})
        break
      case 'medic':
        for(const a of mostWounded(allies).slice(0,2))heal(a,2.6)
        break
      case 'seonnyeo':{
        const weakest=mostWounded(allies)[0]
        for(const a of allies)heal(a,2)
        protect(weakest,1.6)
        break
      }
    }
  }
  return {cast}
})()
