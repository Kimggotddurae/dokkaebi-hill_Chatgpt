// 방문 권한과 가격은 화면과 실제 구매에서 같은 기준을 쓴다.
window.Village=(()=>{
  const open=s=>s.access&&s.stage>1&&s.status==='ready'&&!s.draft.length
  const rank=s=>Math.min(7,Journey.tier(s.stage))
  const limits=s=>({weapon:Journey.tier(s.stage),armor:Journey.tier(s.stage)})
  const materials=['무쇠','청동','강철','백금','벼락']
  const metal=n=>materials[Math.min(4,n-1)]
  function offers(s,tab){
    const n=Journey.tier(s.stage)
    if(!open(s))return []
    if(tab==='inn')return [
      {id:'leaf',title:'따끈한 국밥',info:'동료 모두의 체력을 가득 채웁니다.',price:40,
        lock:Formation.all(s).every(p=>p.hp===Run.health(p))&&'회복 완료'},
      {id:'clover',title:'행운의 약과',info:'행운 +5 · 기본 행운을 20까지 높일 수 있어요.',price:65,
        lock:s.luck>=20&&'한도 도달'}]
    if(tab==='forge')return ['weapon','armor'].map((id,i)=>({
      id,icon:i?'jade':'fight',title:metal(n)+(i?' 갑옷':' 무기')+' · '+s[id]+'단',
      info:'전원 '+(i?'최대 체력':'공격력')+' +'+25*s[id]+'%'+(s[id]>=limits(s)[id]?' · 다음 마을에서 강화 가능':' → +'+25*(s[id]+1)+'%'),
      price:70+10*s[id],lock:s[id]>=limits(s)[id]&&'최고 단계'}))
    if(tab==='hire'){
      const ceiling=rank(s)
      return Formation.all(s).map(p=>{
        const cur=Recruit.detail(p.grade).rank,full=cur>=ceiling
        const to=full?p.grade:Recruit.at(cur+1).id
        const info=full?p.grade+' 등급 · 훈련 한도 '+Recruit.at(ceiling).id:p.grade+' → '+to+' 등급으로 승급'
        return {id:p.id,actor:true,to,info,title:Run.names(p),price:60+cur*12,lock:full&&'훈련 완료'}
      })
    }
    if(tab==='shop')return s.stock.map(id=>({id,title:DB.relics[id][0],info:DB.relics[id][1],price:130,
      lock:s.relics.includes(id)?'보유 중':s.relics.length>=5?'가득 참':false}))
    return []
  }
  function prepare(s,tab){
    if(open(s)&&tab==='shop'&&!s.stock.length){
      s.stock=Run.stock(s).slice(0,3)
      Run.save(s)
    }
  }
  function buy(s,tab,id){
    const item=offers(s,tab).find(it=>it.id===id)
    if(!item||item.lock||s.gold<item.price)return
    s.gold-=item.price
    let message=item.title+' 획득!'
    if(id==='leaf'){
      Formation.all(s).forEach(p=>p.hp=Run.health(p));message='모두 회복했어요.'
    }else if(id==='clover'){
      s.luck+=5;message='행운 +5'
    }else if(tab==='forge'){
      s[id]++
      if(id==='armor')for(const p of Formation.all(s))Run.improve(p,{armor:s.armor})
      message=(id==='armor'?'갑옷':'무기')+' '+s[id]+'단 강화!'
    }else if(tab==='hire'){
      const p=Formation.all(s).find(p=>p.id===id)
      Run.improve(p,{grade:item.to})
      message=item.to+' 등급 '+item.title+' 승급!'
    }else s.relics.push(id)
    Run.save(s)
    return message
  }
  return {open,offers,rank,prepare,buy}
})()
