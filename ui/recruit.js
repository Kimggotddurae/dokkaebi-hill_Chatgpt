// 등급과 용병은 독립 추첨. 설명과 확률은 판정에 쓰는 데이터에서 생성한다.
window.RecruitUI=(()=>{
  const tag=id=>id?'<strong style="color:'+Recruit.detail(id).color+'">'+id+'</strong>':''
  function result(s){
    const r=s.receipt
    if(!r)return '<div class="bagPreview">'+Object.keys(DB.heroes).map(id=>actor(id)).join('')+'</div><b>도깨비의 복주머니</b>'
    const hero=s.party.find(p=>p.id===r.id)
    const what=!r.dup?'새 동료 합류!':!r.previous?'등급 획득':r.kept!==r.previous?'등급 상승':'등급 유지'
    return '<div class="revealHero">'+actor(r.id,Run.level(hero)>=3)+'</div><div class="drawText"><b>'+tag(r.grade)+' '+Run.names(hero)+'</b><br>'+what+(r.dup?' · 경험치 +1':'')+'<br>현재 '+tag(hero.grade)+' 등급 · Lv.'+Run.level(hero)+'</div>'
  }
  function show(s,anim=false){
    const cost=Recruit.cost(s)
    const table=Recruit.grades.map(row=>'<div>'+tag(row.id)+'<b>'+row.weight/10+'%</b><small>'+(row.rank+1)+'단계</small></div>').join('')
    const n=Object.keys(DB.heroes).length
    const specific=Number((Recruit.detail('X').weight/10/n).toFixed(4))
    const header='<div class="drawHeader"><b>동료 '+n+'종 · 각각 1/'+n+'</b><span>'+icon('coin')+s.gold+'냥</span></div>'
    const rare=anim&&['X','SSR','SR','S'].includes(s.receipt?.grade)
    const reveal='<div class="summonStage '+(anim?'opening ':'')+(rare?'lucky':'')+'">'+(anim?'<div class="bundle">'+icon('bag')+'</div>':'')+result(s)+'</div>'
    const button=btn('draw',icon('bag')+'한 명 뽑기 <small>'+(cost?cost+'냥':'무료')+'</small>','primary','',s.gold<cost)
    const note='<p>전투마다 첫 뽑기는 무료예요. 남기면 전투 시작 때 자동으로 뽑아요. 같은 동료는 더 높은 등급을 유지하고 경험치 1을 얻습니다.</p>'
    Dialogs.show('동료 뽑기',header+reveal+button+note+'<div class="drawHeader"><b>등급별 확률</b><small>단계마다 체력·공격력 ×'+Recruit.step+'</small></div><div class="rates">'+table+'</div><p class="note">X는 Expert 등급이에요. 특정 동료가 X로 나올 확률은 약 '+specific+'%입니다. 매회 독립 추첨하며 행운 보정과 확정 횟수는 없어요. 동료와 등급은 이번 원정에만 유지돼요.</p>','summon')
    const c=Art.make(400,228)
    c.className='scenery';paintLandscape(c.getContext('2d'),7)
    document.querySelector('.summonStage').prepend(c)
    // 복주머니가 열리기도 전에 다음 뽑기로 결과가 사라지는 일을 막는다.
    const bag=document.querySelector('.bundle')
    const buttonEl=$('modal').querySelector('[data-action=draw]')
    if(bag&&bag.getAnimations().length&&!buttonEl.disabled){
      buttonEl.disabled=true
      Promise.allSettled(bag.getAnimations().map(a=>a.finished)).then(()=>buttonEl.disabled=false)
    }
  }
  return {tag,show}
})()
