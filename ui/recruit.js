// 추첨과 저장은 연출 시작 전에 끝낸다. 화면을 다시 열어도 같은 윷 결과와 동료가 보인다.
window.RecruitUI=(()=>{
  const tag=id=>id?'<strong style="color:'+Recruit.detail(id).color+'">'+id+'</strong>':''
  const lucky=r=>r.rare||['X','SSR','SR','S'].includes(r.grade)
  const price=s=>Recruit.firstReady(s)?'합류':Recruit.cost(s)?Recruit.cost(s)+'냥':'무료'
  const limit=(s,top)=>s.stage+'고개 · '+(top.id==='F'?'F 등급만':top.id==='X'?'전 등급':top.id+' 등급까지')
  const name=mask=>Yut.result(Recruit.faces(mask)).name
  function tile(s,idle){
    const hint=!idle?'전투 준비 때 열려요':Recruit.firstReady(s)?'첫 동료 정보 보기':s.party.length?'동료를 만나러 가기':'첫 동료를 만나러 가기'
    return '<span class="summonArt">'+actor('hwarang')+actor('tiger')+'</span>'+
      '<span class="summonLabel"><b>동료 윷뽑기</b><span>'+hint+'</span></span>'+
      (idle?'<strong>'+price(s)+'</strong>':'')
  }
  // 역할별 세 일반 직업과 금빛 희귀 직업. 명단은 공개만 하고 직접 고르지 않는다.
  function lineup(selected){
    return '<div class="lineup">'+Jobs.byRole.map(row=>{
      const members=row.map(id=>'<div class="member'+(Jobs.rare(id)?' unusual':'')+(id===selected?' chosen':'')+'">'+
        actor(id)+DB.heroes[id][0]+'</div>').join('')
      return '<div class="'+(row.includes(selected)?'picked':'')+'"><b>'+Tactics.get(row[0]).type+'</b>'+members+'</div>'
    }).join('')+'</div>'
  }
  function result(s,casting){
    const r=casting?null:s.receipt
    if(!r)return '<div class="invite"><span class="summonCharm" aria-hidden="true"></span>'+
      '<b>'+(casting?'인연을 부르는 중…':'누가 합류할까요?')+'</b>'+
      '<span>윷 → 윷 또는 모 → 모<br>금빛 희귀 직업 등장!</span></div>'
    const all=Formation.all(s),index=all.findIndex(p=>p.id===r.id),hero=all[index]
    if(!hero)return ''
    const level=Run.level(hero)
    const status=!r.dup?(s.party.includes(hero)?'새 동료 합류!':'대기 합류!'):(r.kept!==r.previous?'등급 상승':'등급 유지')+' · 경험치 +1'
    // 이전 저장의 영수증에는 윷 기록이 없으므로 결과를 지어내지 않는다.
    const roll=r.casts?'<span class="castLabel">'+r.casts.map(name).join(' → ')+(r.rare?' · 희귀 직업!':' · 일반 직업')+'</span>':''
    return btn('summoned','<span class="revealHero">'+actor(r.id,level>=3)+'</span>'+
      '<span class="drawText">'+roll+'<span class="drawStatus">'+tag(r.grade)+' <span>'+status+'</span></span><b>'+Run.names(hero)+'</b>'+
      '<span>현재 '+tag(hero.grade)+' 등급 · Lv.'+level+'</span><em>동료 정보 보기  〉</em></span>','meetHero',index)
  }
  function display(s,casting,anim=false){
    const r=casting?null:s.receipt
    const header='<div class="drawHeader"><span>'+icon('coin')+Journey.short(s.gold)+'냥</span>'+
      '<b class="drawLimit">'+limit(s,Recruit.pool(s).top)+'</b>'+
      btn('rates','뽑기 확률','mini','',casting)+'</div>'
    const stage='<div class="summonStage '+(anim?'opening ':'')+(r&&lucky(r)?'lucky ':'')+(r?.rare?'unusual':'')+'">'+
      '<canvas id="drawMat" width="184" height="210" aria-hidden="true"></canvas>'+result(s,casting)+'</div>'
    const opening=!s.party.length||Recruit.firstReady(s)
    const note='<p class="note">'+(opening?'첫 고개는 1대1이에요. 일반 18종과 금빛 희귀 6종 중 한 명이 무작위로 합류해요.':
      '전투마다 한 번 무료예요. 중복이면 새 칸은 비워 두고 높은 등급과 경험치 +1을 받아요.')+'</p>'
    const action=btn('draw',icon('toss')+(casting?'던지는 중…':'윷 던져 뽑기 <small>'+price(s)+'</small>'),
      'primary','',casting||s.gold<Recruit.cost(s))
    const back=btn('close','전투 준비','primary green','',casting)
    Dialogs.show('동료 윷뽑기',header+stage+lineup(r?.id)+'<div class="drawBtns">'+
      (opening&&r?back:action+(!opening?(casting?'':btn('formation','편성','primary toFormation'))+back:''))+'</div>'+note,casting?'casting':'summon',!casting)
    const scene=Art.make(400,228)
    scene.className='scenery';paintLandscape(scene.getContext('2d'),7)
    const mat=$('drawMat')
    mat.parentNode.prepend(scene)
    const fx=SummonFx.mount(mat.parentNode,r,casting)
    return {ctx:mat.getContext('2d'),fx}
  }
  function show(s,anim=false){
    const {ctx}=display(s,false,anim)
    paintYut(ctx,Recruit.faces(s.receipt?.casts?.at(-1)??0))
  }
  function cast(s,card,opt,onLand){
    const {ctx,fx}=display(s,true)
    function toss(index){
      const faces=Recruit.faces(card.casts[index])
      const before=Recruit.faces(card.casts[index-1]??0)
      const start=performance.now()
      const plan=ThrowTiming.plan(faces,{summon:true})
      const {duration}=plan
      Sounds.play('toss',{plan,duration,summon:true})
      function frame(now){
        const p=Math.max(0,Math.min(1,(now-start)/(duration*1000)))
        fx(p)
        paintYut(ctx,p<.32?before:faces,p,opt,plan)
        if(p<1)return requestAnimationFrame(frame)
        if(index+1<card.casts.length){
          const hint=ctx.canvas.parentNode.querySelector('.invite')
          hint.querySelector('b').textContent=name(card.casts[index])+'! 한 번 더'
          hint.classList.add('again')
          return setTimeout(()=>toss(index+1),390)
        }
        Sounds.play(lucky(card)?'jackpot':'evolve')
        onLand()
      }
      frame(start)
    }
    toss(0)
  }
  function rates(s){
    const {percent,top}=Recruit.pool(s)
    const fmt=n=>Number(n.toFixed(5))+'%'
    const table=Recruit.grades.slice().reverse().map(row=>{
      const odds=percent(row)
      return '<div class="'+(odds?'available':'locked')+'">'+tag(row.id)+
        (odds?'':'<small>잠김 · '+row.unlock+'고개부터</small>')+'<b>'+fmt(odds)+'</b></div>'
    }).join('')
    const rare=Recruit.rarePercent,ordinary=100-rare
    const shares=(label,chance,ids)=>'<div><b>'+label+' '+ids.length+'종 · '+fmt(chance)+'</b><span>직업당 약 '+fmt(chance/ids.length)+'</span></div>'
    Dialogs.show('동료 윷뽑기 · 확률',
      '<p>첫 윷이나 모에 한 번 더 던져요. 윷 → 윷, 모 → 모는 각각 '+rare/2+'%로 희귀 직업이 나와요. 나머지는 모두 일반 직업이에요.</p>'+
      '<div class="jobRates">'+shares('일반',ordinary,Jobs.ordinary)+shares('희귀',rare,Jobs.unusual)+'</div>'+
      '<h3 class="drawLimit">'+limit(s,top)+'</h3>'+
      '<div class="rates">'+table+'</div><p>등급은 직업과 별도로 뽑아요. 한 등급마다 기본 체력과 공격력이 '+Recruit.increase+'%씩 올라요. X는 Expert 등급이에요.</p>'+
      '<p class="note">무료·추가·자동 모두 중복 가능 · 행운 보정과 확정 횟수 없음 · 확률 반올림</p>'+
      btn('close','윷뽑기로 돌아가기','primary green'),'odds',true,()=>show(s))
  }
  return {tag,tile,show,cast,rates}
})()
