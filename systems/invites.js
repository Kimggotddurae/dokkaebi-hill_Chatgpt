// 출전 정원이 늘어나는 고개의 무료 영입. 선택과 등급 추첨을 따로 저장한다.
window.Invites=(()=>{
  const pending=s=>!!(s.freeDraw&&s.invite?.stage===s.stage&&s.invite.ids.length)
  const chosen=s=>pending(s)&&s.invite.ids.includes(s.invite.choice)?s.invite.choice:null
  function refill(s){
    if(!s.freeDraw||s.invite?.stage!==s.stage){s.invite=null;return}
    const available=Run.available(s),invite=s.invite
    const ids=[...new Set(invite.ids)].filter(id=>available.includes(id)).slice(0,3)
    const pool=available.filter(id=>!ids.includes(id))
    if(ids.length<3&&pool.length){
      const rng=Challenge.rng(s,'invite')
      while(pool.length&&ids.length<3)ids.push(pool.splice(Math.floor(rng()*pool.length),1)[0])
    }
    if(!ids.length){s.invite=null;return}
    invite.ids=ids
    if(!ids.includes(invite.choice))invite.choice=null
  }
  function unlock(s){
    s.invite=null
    if(s.stage>1&&Formation.stages.includes(s.stage)&&s.freeDraw){
      s.invite={stage:s.stage,ids:[],choice:null}
      refill(s)
    }
  }
  function select(s,id){
    if(!pending(s)||!s.invite.ids.includes(id)||!Run.available(s).includes(id))return false
    s.invite.choice=id
    return true
  }
  return {pending,chosen,refill,unlock,select}
})()
