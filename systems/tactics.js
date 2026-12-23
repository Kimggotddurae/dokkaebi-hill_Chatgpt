// 병종, 상대 특성과 자동 조준 규칙. 정보창과 전투에서 같은 값을 쓴다.
window.Tactics=(()=>{
  // 병종 · 주 공격 · 다른 공격력의 비율 · 물리/마법 피해 감소율 · 명중 · 회피 · 특기
  const jobs={
    hwarang:['무사','물리',.36,14,8,99,8,'근접한 적을 한 번에 벱니다.'],
    spear:['무사','물리',.35,18,7,101,5,'정면 돌진 1회 차단 · 전직 후 반격'],
    monk:['수비','물리',.97,18,25,99,4,'마법 공격력으로 전원 보호막'],
    shield:['수비','물리',.51,32,10,96,3,'바로 뒤 동료의 단일 공격을 대신 맞습니다.'],
    tiger:['기습','물리',.32,9,7,103,17,'남은 체력이 가장 낮은 적 추격'],
    reaper:['기습','마법',.68,9,16,104,13,'도깨비불 주문 1회 차단 · 후열 우선'],
    archer:['사격','물리',.38,6,8,111,11,'비행 우선 · 도깨비불에 피해 +40%'],
    gunner:['사격','물리',.46,11,5,97,4,'포탄이 같은 줄의 갑옷을 관통합니다.'],
    dosa:['술법','마법',.3,4,22,104,6,'멧돼지와 도깨비왕 우선 · 번개 연쇄'],
    fox:['술법','마법',.34,5,19,103,14,'홀린 적이 같은 편을 공격합니다.'],
    mudang:['치유','마법',.42,6,20,102,7,'살아 있는 동료 모두 회복'],
    herbalist:['치유','마법',.45,10,16,102,9,'체력이 위급한 한 명 회복 · 해독']
  }
  function get(id){
    const [type,kind,ratio,defense,resist,accuracy,evade,counter]=jobs[id]
    return {type,kind,ratio,defense,resist,accuracy,evade,counter}
  }
  function hero(s,p){
    const info=get(p.id),main=Run.power(s,p),other=Math.round(main*info.ratio)
    const physical=info.kind==='물리'?main:other
    const magic=info.kind==='마법'?main:other
    const speed=Math.round(100*(s.relics.includes('drum')?1.22:1)/DB.heroes[p.id][4])
    return {...info,physical,magic,hp:Run.health(p),speed}
  }
  // 물리 방어가 높은 멧돼지와 왕을 상대로는 마법이 잘 통한다.
  const enemy={
    imp:['물리',3,3,100,5],slime:['물리',4,9,96,1],
    ghost:['마법',3,22,102,13],boar:['물리',31,2,100,2],
    king:['물리',26,9,104,6]
  }
  function foe(id){
    const [kind,defense,resist,accuracy,evade]=enemy[id]
    return {kind,defense,resist,accuracy,evade}
  }
  // 요괴도 3열씩 두 줄로 배치한다. 돌진과 주문의 자리를 먼저 정하고 빈칸을 채운다.
  function deploy(ids){
    const slots=Array(ids.length),used=new Set()
    const place=(i,order)=>{
      const slot=order.find(n=>!used.has(n))
      slots[i]=slot;used.add(slot)
    }
    ids.forEach((id,i)=>{
      if(id==='boar'||id==='king')place(i,[1,0,2])
      if(id==='ghost')place(i,[3,5,4])
    })
    ids.forEach((id,i)=>{
      if(slots[i]===undefined)place(i,ids.length===1?[1]:[0,2,1,4,3,5])
    })
    return slots
  }
  function scout(stage){
    const wave=Journey.wave(stage)[1]
    if(stage===1)return '첫 대결은 1대1 · 어느 자리에서든 공격해요.'
    if(wave.includes('king'))return '도깨비왕의 갑옷엔 술법, 강타엔 승려의 보호막!'
    if(wave.includes('boar'))return '가운데로 돌진! 창병을 앞줄 가운데에 두세요.'
    if(wave.includes('ghost'))return '도깨비불은 뒷줄을 노려요. 궁수나 저승사자가 유리해요.'
    return '적이 몰려와요. 화랑을 앞에, 치유를 뒤에 두세요.'
  }
  const dist=(u,v)=>Math.hypot(v.x-u.x,.74*(v.y-u.y))
  // 공중에 있을 때는 원거리만 사격할 수 있다. 시전 뒤 착지하면 근접 공격도 가능하다.
  const reachable=(u,v)=>!v.airborne||u.range>=100
  function choose(u,foes,special){
    function score(v){
      const d=dist(u,v)
      if(!reachable(u,v))return 10000+d
      if(u.id==='ghost')return (v.back?0:600)+d
      if(u.id==='archer'&&v.id==='ghost')return d-800
      if(u.id==='dosa'&&v.defense>=25)return d-600
      if(u.id==='reaper'&&v.back)return d-600
      if(special&&u.id==='tiger')return v.hp/(v.hp+1)
      if(special&&u.id==='gunner')return d-450*foes.filter(a=>a.lane===v.lane).length
      // 같은 줄을 먼저 마주치고, 앞줄이 무너지면 뒷줄까지 진출한다.
      return d+(v.lane!==u.lane?24:0)+(u.enemy&&v.back?390:0)
    }
    let best=foes[0],weight=score(best)
    for(let i=1;i<foes.length;i++){
      const n=score(foes[i])
      if(n<weight){best=foes[i];weight=n}
    }
    return best
  }
  return {get,hero,foe,deploy,scout,choose,dist,reachable}
})()
