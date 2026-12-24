// 영웅의 특기와 요괴의 상태 효과. 지연 공격은 전투 시계로 예약한다.
window.Skills=(()=>{
  const support=id=>['mudang','monk','herbalist','guard','haetae','medic','seonnyeo'].includes(id)
  function grant(b,u,v,value,heal){
    const total=heal?Math.min(Math.round(value),v.max-v.hp):Math.round(value)
    if(heal)v.hp+=total
    else v.shield+=total
    b.emit(heal?'heal':'guard',{u,v,total})
  }
  function cast(b,u,v,allies,foes){
    const mod=!u.enemy&&b.has('fan')?1.5:1
    const hit=(a,scale,options)=>b.damage(u,a,u.power*mod*scale,true,options)
    const sweep=()=>b.emit('sweep',{u,v})
    if(u.boss){
      b.emit('slam',{u,v})
      for(const a of foes)b.damage(u,a,u.power*(u.id==='king'?1.24:.96),true,{area:true})
      return
    }
    switch(u.id){
      case 'mudang':
        for(const a of allies)grant(b,u,a,u.magic*mod*2.25,true)
        break
      case 'monk':
        for(const a of allies)grant(b,u,a,u.magic*mod*1.55,false)
        break
      case 'herbalist':{
        const patient=allies.reduce((a,c)=>a.hp/a.max<=c.hp/c.max?a:c)
        if(patient.poison){
          patient.poison=null
          b.note(u,patient,'해독',3)
        }
        grant(b,u,patient,u.magic*mod*4.3,true)
        break
      }
      case 'archer':
        for(let i=0;i<3;i++)b.after(i*.115,()=>{
          const target=v.hp>0?v:b.targets(u)[0]
          if(!target||!u.hp)return
          const t=Math.max(.085,Math.abs(u.x-target.x)/410)
          b.emit('orb',{u,v:target,t})
          b.after(t,()=>hit(target,1.48))
        })
        break
      case 'dosa':
        foes.sort((a,c)=>Math.abs(v.x-a.x)-Math.abs(v.x-c.x)).slice(0,3).forEach((a,i)=>b.after(.085*i,()=>{
          if(a.hp>0){b.emit('bolt',{u,v:a});hit(a,1.72,{area:true})}
        }))
        break
      case 'fox':
        b.emit('orb',{u,v,t:.17})
        b.after(.17,()=>{
          let target
          if(hit(v,1.94,{onHit:a=>{target=a}})&&target.hp>0&&b.targets(u).length>1){
            target.charmed=true
            b.note(u,target,'홀림',2)
          }
        })
        break
      case 'gunner':{
        const line=foes.filter(a=>a.lane===v.lane)
        for(const target of line){
          const t=Math.max(.06,Math.abs(u.x-target.x)/480)
          b.emit('orb',{u,v:target,t})
          b.after(t,()=>hit(target,2.48,{pierce:true}))
        }
        if(line.length>1)b.note(u,v,'관통',2)
        break
      }
      case 'shield':
        grant(b,u,u,(u.power+u.magic)*mod*1.85,false)
        sweep();hit(v,1.92)
        break
      case 'spear':
        sweep()
        for(const a of foes){
          if(a===v||(Tactics.reachable(u,a)&&a.lane===v.lane&&(a.x-u.x)*u.face>=0&&Math.abs(a.x-u.x)<140))hit(a,2.05,{area:true})
        }
        break
      case 'reaper':
        sweep();hit(v,v.back?3.72:2.62)
        break
      case 'tiger':
        sweep();hit(v,3.85)
        break
      case 'hwarang':{
        const near=foes.filter(a=>Math.abs(a.x-v.x)<61&&Tactics.reachable(u,a))
        sweep()
        const n=near.filter(a=>hit(a,1.8,{area:true})).length
        if(n>=2)b.note(u,v,n+'명 베기',2)
        break
      }
      default:
        Arts.cast({b,u,v,allies,foes,mod,hit,sweep,grant})
    }
  }
  // 저승사자는 첫 시전을 한 번 끊고, 도깨비불은 주문에 성공하거나 실패한 뒤 착지한다.
  function interrupt(b,u){
    if(u.id!=='ghost')return false
    if(u.airborne){u.airborne=false;u.landedUntil=b.time+2.8}
    const reaper=b.targets(u).find(a=>a.id==='reaper'&&!a.interrupted)
    if(!reaper)return false
    reaper.interrupted=true
    reaper.punch=.2
    b.emit('sweep',{u:reaper,v:u})
    b.note(reaper,u,'주문 차단',4)
    return true
  }
  // 독은 적중한 시점부터 세 번만 맥동한다. 같은 대상에게 중첩되지 않는다.
  function poison(b,u,v){
    if(u.id!=='slime'||b.s.stage<3||v.hp<=0||v.poison)return
    v.poison={u,remaining:3,next:b.time+.72}
    b.emit('tactic',{u,v,text:'중독'})
  }
  function tick(b,v){
    if(v.id==='ghost'&&b.time>=v.landedUntil)v.airborne=true
    const venom=v.poison
    if(!venom||b.time<venom.next)return
    venom.next+=.72
    if(--venom.remaining===0)v.poison=null
    b.damage(venom.u,v,venom.u.power*.23,false,{poison:true,area:true})
  }
  return {cast,interrupt,poison,tick,support}
})()
