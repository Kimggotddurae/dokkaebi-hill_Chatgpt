// 동료 윷뽑기와 확률표. 추첨은 시스템에서 한 번만 하고 연출은 저장된 결과를 읽는다.
window.RecruitUI=(()=>{
  const tag=id=>id?'<strong style="color:'+Recruit.detail(id).color+'">'+id+'</strong>':''
  const rare=r=>['X','SSR','SR','S'].includes(r.grade)
  const price=s=>Recruit.firstReady(s)?'합류':Recruit.cost(s)?Recruit.cost(s)+'냥':'무료'
  const limit=(s,top)=>s.stage+'고개 · '+(top.id==='F'?'F 등급만':top.id==='X'?'전 등급':top.id+' 등급까지')
  function tile(s,idle){
    const hint=!idle?'전투 준비 때 열려요':Invites.pending(s)?'새 동료 선택하기':Recruit.firstReady(s)?'첫 동료 정보 보기':s.party.length?'동료를 만나러 가기':'첫 동료를 만나러 가기'
    return '<span class="summonArt">'+actor('hwarang')+actor('tiger')+'</span>'+
      '<span class="summonLabel"><b>동료 윷뽑기</b><span>'+hint+'</span></span>'+
      (idle?'<strong>'+price(s)+'</strong>':'')
  }
  function result(s,casting){
    const r=casting?null:s.receipt
    if(!r)return '<div class="invite"><span class="summonCharm" aria-hidden="true"></span>'+
      (casting?'<b>인연을 부르는 중…</b>':'<b>누구와 떠날까요?</b>')+
      '<span>밝은 두 면은<br>병종을 알려줘요</span></div>'
    const all=Formation.all(s),index=all.findIndex(p=>p.id===r.id),hero=all[index]
    if(!hero)return ''
    const level=Run.level(hero)
    const status=!r.dup?(s.party.includes(hero)?'새 동료 합류!':'대기 합류!'):(r.kept!==r.previous?'등급 상승':'등급 유지')+'<br>경험치 +1'
    return btn('summoned','<span class="revealHero">'+actor(r.id,level>=3)+'</span>'+
      '<span class="drawText"><span class="drawStatus">'+tag(r.grade)+' <span>'+status+'</span></span><b>'+Run.names(hero)+'</b>'+
      '<span>현재 '+tag(hero.grade)+' 등급 · Lv.'+level+'</span><em>동료 정보 보기  〉</em></span>','meetHero',index)
  }
  function display(s,casting,anim=false){
    const r=casting?null:s.receipt
    const header='<div class="drawHeader"><span>'+icon('coin')+Journey.short(s.gold)+'냥</span>'+
      '<b class="drawLimit">'+limit(s,Recruit.pool(s).top)+'</b>'+
      btn('rates','등급 확률','mini','',casting)+'</div>'
    if(!casting&&Invites.pending(s)){
      const id=Invites.chosen(s)
      const action=btn('draw',id?icon('toss')+DB.heroes[id][0]+' 등급 뽑기':'동료를 선택하세요','primary','',!id)
      const body=header+InviteUI.prompt(s)+InviteUI.cards(s)+'<div class="drawBtns">'+action+'</div>'+
        '<p class="note">이번 고개의 무료 영입이에요. 던지기 전까지 바꿀 수 있어요. '+(s.party.length>=Formation.cap(s.stage)?'새 동료는 대기 명단으로 합류해요.':'새 동료가 빈 자리에 합류해요.')+'</p>'
      Dialogs.show('동료 선택 · 무료',body,'summon')
      return null
    }
    const stage='<div class="summonStage '+(anim?'opening ':'')+(r&&rare(r)?'lucky':'')+'">'+
      '<canvas id="drawMat" width="184" height="210" aria-hidden="true"></canvas>'+result(s,casting)+'</div>'
    const opening=!s.party.length||Recruit.firstReady(s)
    const note='<p class="note">'+(opening?'첫 고개는 1대1이에요. 승리하면 후보 중 다음 동료를 골라요.':
      '전투마다 한 번 무료예요. 중복 시 높은 등급을 유지하고 경험치 1을 얻어요.')+'</p>'
    const action=btn('draw',icon('toss')+(casting?'던지는 중…':'윷 던져 뽑기 <small>'+price(s)+'</small>'),
      'primary','',casting||s.gold<Recruit.cost(s))
    const back=btn('close','전투 준비','primary green','',casting)
    Dialogs.show('동료 윷뽑기',header+stage+InviteUI.lineup(r?.id)+'<div class="drawBtns">'+
      (opening&&r?back:action+(!opening?(casting?'':btn('formation','편성','primary toFormation'))+back:''))+'</div>'+note,casting?'casting':'summon',!casting)
    const scene=Art.make(400,228)
    scene.className='scenery';paintLandscape(scene.getContext('2d'),7)
    const mat=$('drawMat')
    mat.parentNode.prepend(scene)
    const fx=SummonFx.mount(mat.parentNode,r,casting)
    return {ctx:mat.getContext('2d'),fx}
  }
  function show(s,anim=false){
    const scene=display(s,false,anim)
    if(!scene)return
    const {ctx}=scene
    paintYut(ctx,s.receipt?Recruit.faces(s.receipt.id):[false,false,false,false])
  }
  function cast(s,card,opt,onLand){
    const {ctx,fx}=display(s,true)
    const faces=Recruit.faces(card.id)
    const start=performance.now()
    const plan=ThrowTiming.plan(faces,{summon:true,reduce:opt.reduce})
    const {duration}=plan
    Sounds.play('toss',{plan,duration,reduce:opt.reduce,summon:true})
    function frame(now){
      const p=Math.max(0,Math.min(1,(now-start)/(duration*1000)))
      fx(p)
      paintYut(ctx,p<(opt.reduce ? .86 : .32)?[false,false,false,false]:faces,p,opt,plan)
      if(p<1)return requestAnimationFrame(frame)
      Sounds.play(rare(card)?'jackpot':'evolve')
      onLand()
    }
    frame(start)
  }
  function rates(s){
    const {percent,top}=Recruit.pool(s)
    const fmt=n=>Number(n.toFixed(4))+'%'
    const table=Recruit.grades.slice().reverse().map(row=>{
      const odds=percent(row)
      return '<div class="'+(odds?'available':'locked')+'">'+tag(row.id)+
        (odds?'':'<small>잠김 · '+row.unlock+'고개부터</small>')+'<b>'+fmt(odds)+'</b></div>'
    }).join('')
    const n=Recruit.group.length,specific=percent(Recruit.detail('X'))/n
    const note=specific?'특정 동료가 X로 나올 확률은 약 '+fmt(specific)+'예요.':'열린 등급의 가중치에 비례해 뽑아요.'
    Dialogs.show('동료 윷뽑기 · 등급 확률',
      '<h3 class="drawLimit">'+limit(s,top)+'</h3>'+
      '<p>'+(Invites.pending(s)?'선택한 동료가 확정되고 등급만 아래 확률로 정해져요.':'밝은 두 면으로 병종을 표시해요. 6병종에 2직업씩, 직업별 확률은 1/'+n+'이에요. 등급은 따로 뽑아요.')+'</p>'+
      '<div class="rates">'+table+'</div><p>등급마다 기본 체력과 공격력이 '+Recruit.increase+'%씩 올라요. X는 Expert 등급이에요.</p>'+
      '<p class="note">'+note+' 매번 독립 추첨하며 행운 보정과 확정 횟수는 없어요. 표시 확률은 반올림했어요.</p>'+
      btn('close','윷뽑기로 돌아가기','primary green'),'odds',true,()=>show(s))
  }
  return {tag,tile,show,cast,rates}
})()
