// 저장하는 통계 설정은 동의 여부 한 가지뿐이다. 수집 중단 시 대기 기록도 버린다.
window.Stats=(()=>{
  const config=window.StatsConfig
  const key='dokkaebi.stats.optin.v1'
  const connected=!!(config&&window.GameCounters&&window.StatsQueue&&window.crypto?.getRandomValues&&
    location.origin==='https://kimggotddurae.github.io'&&location.pathname.startsWith('/dokkaebi-hill_Chatgpt/')&&
    /^https:\/\/script\.google\.com\/macros\/s\/[\w-]{20,}\/exec$/.test(config.endpoint))
  let counters=null,queue=null,timer=null,observed=null,ended=null,answered=false
  const enabled=()=>counters!==null
  function read(){
    try{return connected&&localStorage.getItem(key)==='yes'}catch{return false}
  }
  function flush(){if(enabled())queue.flush()}
  function activate(on){
    if(!connected||on===enabled())return
    if(!on){
      clearInterval(timer)
      queue?.clear()
      counters=queue=observed=ended=null
      answered=false
      return
    }
    queue=StatsQueue.create(config)
    // 현재 공개 수신기 3.1은 기존 여섯 이름만 허용한다. 미지원 직업 통계로 전송 묶음 전체가 거부되지 않도록 한다.
    const supported=new Set(['화랑','도사','무녀','승려','아기 범','궁수'])
    counters=GameCounters.create((sheet,row)=>{
      if((sheet==='Gacha'||sheet==='Heroes')&&!supported.has(row[2]))return
      queue.add(sheet,row)
    })
    counters.visit()
    timer=setInterval(flush,90000)
  }
  function setConsent(on){
    if(!connected||typeof on!=='boolean')return
    try{
      if(on)localStorage.setItem(key,'yes')
      else localStorage.removeItem(key)
    }catch{} // 저장이 차단된 경우 현재 창에서만 적용한다.
    activate(on)
  }
  function event(type,...args){
    if(!counters)return
    try{
      if(type==='start'){
        observed=args[1]
        ended=null
        answered=false
      }else if(type==='finish'){
        const [s,battle,won]=args
        if(observed!==battle)return
        observed=null
        if(!won&&s.lives===1)ended=s
      }else if(type==='retry'){
        if(!ended||args[0]!==ended)return
        ended=null
      }
      counters[type](...args)
    }catch{} // 통계 오류가 전투나 조작을 중단하지 않도록 한다.
  }
  const canAnswer=s=>enabled()&&!!s&&s===ended&&s.status==='lost'&&!answered
  function answer(s,rating,reason){
    if(!canAnswer(s)||!counters.feedback(s,rating,reason))return false
    answered=true
    flush()
    return true
  }
  if(connected){
    activate(read())
    window.addEventListener('storage',e=>{if(e.key===key||e.key===null)activate(read())})
    window.addEventListener('pageshow',e=>{if(e.persisted)activate(read())})
    window.addEventListener('pagehide',flush)
    document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()})
  }
  return Object.freeze({ready:()=>connected,enabled,setConsent,event,canAnswer,answer})
})()
