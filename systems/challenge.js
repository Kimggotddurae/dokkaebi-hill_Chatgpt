// 도전은 한국 시각 자정마다 갱신한다. 일반 원정과 오늘의 도전은 서로 다른 칸에 저장한다.
window.Challenge=(()=>{
  const today=(t=Date.now())=>new Date(t+9*3600000).toISOString().slice(0,10)
  const get=key=>{try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
  const set=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value))}catch{}}
  const key=day=>day?'hill.today':'palja.v1'
  const active=()=>get('hill.mode')===today()?today():''
  const select=day=>set('hill.mode',day)
  const recordKey=day=>day?'hill.record.daily':'hill.record.free'
  const best=day=>{
    const r=get(recordKey(day))
    return r?.day===day?r.cleared:0
  }
  function record(s){
    const cleared=s.stage-1
    const old=best(s.day)
    if(cleared>old)set(recordKey(s.day),{day:s.day,cleared})
    s.best=Math.max(s.best||0,old,cleared)
    return s.target>0&&s.target+1===cleared
  }
  function seed(str){
    let h=17
    for(const c of str)h=(Math.imul(h,31)+c.charCodeAt(0))>>>0
    return h
  }
  const dailyGift=day=>Object.keys(DB.relics)[seed(day)%Object.keys(DB.relics).length]
  // 전투·동료 윷뽑기·윷점·장터·유물의 난수를 분리해 소리나 파편 수가 바뀌어도 같은 조건을 만든다.
  function rng(s,channel){
    if(!s.day)return Math.random
    const rolls=s.rolls
    let state=rolls[channel]??seed(s.day+'/'+channel)
    return ()=>{
      state=(state+0x6d2b79f5)>>>0
      rolls[channel]=state
      let v=Math.imul(state^(state>>>15),state|1)
      v^=v+Math.imul(v^(v>>>7),v|61)
      return ((v^(v>>>14))>>>0)/4294967296
    }
  }
  // 전투 시뮬레이션은 미리보기를 만들 때나 새로고침할 때마다 같은 지점에서 시작한다.
  const battleRng=s=>rng({day:s.day,rolls:{}},'battle/'+s.stage+'/'+s.lives)
  return {today,get,set,key,active,select,best,record,dailyGift,rng,battleRng}
})()
