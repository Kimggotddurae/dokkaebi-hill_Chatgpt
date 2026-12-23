// 앞줄 0·1·2, 뒷줄 3·4·5. 출전 인원 상한과 진형의 빈칸은 별개다.
// 전투와 보상은 s.party만 사용한다. 대기 동료는 s.reserve에서 성장 기록을 유지한다.
window.Formation=(()=>{
  const stages=[1,2,3,5,7,9]
  const cap=stage=>stages.filter(n=>n<=stage).length||1
  const next=stage=>stages.find(n=>n>stage)
  const all=s=>s.party.concat(s.reserve||[])
  const valid=n=>Number.isInteger(n)&&n>=0&&n<6
  const front=[1,0,2,4,3,5],back=[4,3,5,1,0,2]
  function vacant(p,used){
    const order=DB.heroes[p.id][5]>=100?back:front
    return order.find(n=>!used.has(n))
  }
  function add(s,p){
    s.reserve??=[]
    if(s.party.length<cap(s.stage)){
      p.slot=vacant(p,new Set(s.party.map(q=>q.slot)))
      s.party.push(p)
    }else{
      delete p.slot
      s.reserve.push(p)
    }
    return p
  }
  function restore(s){
    // 이전 원정의 초과 인원은 자르지 않고 대기로 옮긴다. 새로 열린 칸은 직접 채운다.
    s.reserve??=[]
    const extra=s.party.splice(cap(s.stage))
    s.reserve.unshift(...extra)
    if(!s.party.length&&s.reserve.length)s.party.push(s.reserve.shift())
    const used=new Set(),missing=[]
    for(const p of s.party){
      if(valid(p.slot)&&!used.has(p.slot))used.add(p.slot)
      else missing.push(p)
    }
    for(const p of missing){
      p.slot=vacant(p,used)
      used.add(p.slot)
    }
    for(const p of s.reserve)delete p.slot
    return s
  }
  const slot=(s,p)=>valid(p.slot)?p.slot:front[s.party.indexOf(p)]
  function at(s,key){
    if(/^r\d+$/.test(key))return s.reserve?.[Number(key.slice(1))]
    if(/^[0-5]$/.test(key))return s.party.find(p=>slot(s,p)===Number(key))
  }
  // 빈 칸 이동, 출전끼리 교환, 대기와 교대를 같은 순서로 처리한다.
  // 결과에 오류가 있으면 저장/전투 갱신을 하지 않도록 문자열로 사유를 반환한다.
  function move(s,from,to){
    const a=at(s,from),b=at(s,to)
    if(!a||a===b)return '먼저 옮길 동료를 선택하세요.'
    const active=s.party.includes(a)
    if(to==='bench'){
      if(!active)return '이미 대기 중이에요.'
      if(s.party.length<2)return '한 명은 출전해야 해요.'
      s.party.splice(s.party.indexOf(a),1)
      delete a.slot
      s.reserve.push(a)
    }else if(!b){
      if(!/^[0-5]$/.test(to))return '진형 안의 빈칸을 선택하세요.'
      if(!active){
        if(s.party.length>=cap(s.stage))return '인원이 가득 찼어요. 교대할 출전 동료를 눌러 주세요.'
        s.reserve.splice(s.reserve.indexOf(a),1)
        s.party.push(a)
      }
      a.slot=Number(to)
    }else if(active&&s.party.includes(b)){
      const old=a.slot
      a.slot=b.slot
      b.slot=old
    }else if(!active&&!s.party.includes(b)){
      return '교대할 출전 동료를 눌러 주세요.'
    }else{
      const [out,into]=active?[a,b]:[b,a]
      s.party[s.party.indexOf(out)]=into
      s.reserve[s.reserve.indexOf(into)]=out
      into.slot=out.slot
      delete out.slot
    }
    return ''
  }
  return {stages,cap,next,all,slot,at,add,restore,move}
})()
