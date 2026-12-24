// 원정대와 윷뽑기에서 같은 동료 카드를 연다. 열려 있는 동안 기존 대화창이 전투를 멈춘다.
window.HeroUI=(()=>{
  const number=n=>Math.round(n).toLocaleString('ko-KR')
  function portrait(id,evolved){
    const tile=Art.make(96,84),ctx=tile.getContext('2d')
    const scene=Art.make(400,228)
    paintLandscape(scene.getContext('2d'),HeroProfiles[id].scene)
    ctx.imageSmoothingEnabled=false
    ctx.drawImage(scene,65,0,260,228,0,0,96,84)
    ctx.fillStyle='#28163738';ctx.fillRect(0,0,96,84)
    ctx.fillStyle='#24153085';ctx.fillRect(28,69,40,3);ctx.fillRect(31,68,34,5)
    ctx.translate(16,11);ctx.scale(2,2)
    drawActor(ctx,id,'idle',evolved)
    $('modal').querySelector('.heroArt').append(tile)
  }
  function identity(p,info){
    const h=DB.heroes[p.id],level=Run.level(p),xp=p.xp%3
    const {type,kind}=Tactics.get(p.id)
    const next=level>=3?h[0]+'에서 전직 완료':'Lv.3에 '+h[1]+' 전직'
    return '<div class="heroBio"><div class="heroArt" aria-hidden="true"></div><div>'+
      '<div class="heroName"><h3>'+Run.names(p)+'</h3><b>Lv.'+level+'</b><span>'+RecruitUI.tag(Recruit.detail(p.grade).id)+' 등급</span></div>'+
      '<div class="heroType">'+(Jobs.rare(p.id)?'희귀 · ':'')+type+' · '+(h[5]>=100?'원거리':'근거리')+' '+kind+'<b>특성 · '+info.trait+'</b></div>'+
      '<p>'+info.story+'</p></div></div>'+
      '<div class="heroGrowth">경험치 '+xp+' / 3 <div aria-hidden="true">'+
      [0,1,2].map(n=>'<i class="'+(n<xp?'gained':'')+'"></i>').join('')+'</div><b>'+next+'</b></div>'
  }
  function stats(s,p,live){
    const base=Tactics.hero(s,p),hp=live?.hp??p.hp,max=base.hp
    const physical=live?.physical??base.physical,magic=live?.magic??base.magic
    const shield=live?.shield?'<span class="heroShield">보호막 +'+number(live.shield)+'</span>':''
    const pct=Math.max(0,Math.min(100,100*hp/max))
    const cell=(key,value,unit='',main=false)=>'<div'+(main?' class="heroMain"':'')+'><span>'+key+'</span><b>'+number(value)+unit+'</b></div>'
    return '<div class="heroStats'+(max>=1e8?' bigValues':'')+'">'+
      '<div class="heroLife"><span>'+icon('heart')+'체력</span><b>'+number(hp)+' / '+number(max)+'</b>'+
      '<div class="hp"><em style="width:'+pct+'%"></em></div>'+shield+'</div>'+
      cell('물리 공격',physical,'',base.kind==='물리')+cell('마법 공격',magic,'',base.kind==='마법')+
      cell('물리 방어',base.defense,'%')+cell('마법 방어',base.resist,'%')+
      cell('행동 속도',base.speed)+cell('명중',base.accuracy)+cell('회피',base.evade)+cell('치명타',Run.crit(s),'%')+'</div>'+
      '<div class="heroCounter">'+icon('scroll')+'<b>전술</b><span>'+base.counter+'<br>추가 피해 · '+MatchupBonus.label(base.type)+'</span></div>'
  }
  function skill(s,p,live,info){
    const h=DB.heroes[p.id]
    const turn=!live?'기본 공격 3회 후 자동 발동':
      !live.hp?'전투 불능':live.charge>=3?'다음 공격에 발동':'기본 공격 '+(3-live.charge)+'회 후 발동'
    const buffs=[]
    if(Jobs.rare(p.id)){
      const paired=Jobs.byRole.find(row=>row[3]===p.id)[2]
      buffs.push('희귀 · '+DB.heroes[paired][0]+'보다 기본 체력과 공격력이 약 '+Jobs.bonus+'% 높아요.')
    }
    if(!live&&s.relics.includes('bead'))buffs.push('용왕의 구슬 · 첫 기술은 기본 공격 2회 후 발동')
    if(s.relics.includes('fan'))buffs.push('바람 부채 · 기술 효과 +50%')
    return '<div class="heroSkill"><div>'+icon(info.icon)+'<h3>'+h[7]+'</h3><b>'+turn+'</b></div>'+
      '<p>'+h[8]+'</p>'+(buffs.length?'<p class="note">'+buffs.join('<br>')+'</p>':'')+'</div>'
  }
  function show(s,index,battle=null,returnTo=null,backLabel='뽑기로 돌아가기'){
    const p=Formation.all(s)[index]
    if(!p)return
    const info=HeroProfiles[p.id],live=battle?.units.find(u=>!u.enemy&&u.i===index&&u.id===p.id)
    const html=identity(p,info)+stats(s,p,live)+skill(s,p,live,info)+
      '<div class="rowBtns">'+btn('close',returnTo?backLabel:'닫기','mini')+'</div>'
    Dialogs.show('동료 정보',html,'heroProfile',true,returnTo)
    portrait(p.id,Run.level(p)>=3)
  }
  return {show}
})()
